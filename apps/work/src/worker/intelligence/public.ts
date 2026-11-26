// BIZOMAT Intelligence: research publications for everyone (docs/intelligence/README.md, "Publications"). No session,
// GET only, under /api/intelligence-public (the website's pages at bizomat.ai/intelligence/ call
// /erp/api/intelligence-public/...). Flag intelligence_public.
//
//   GET /publications          published and superseded publications (newest first)
//   GET /publications/:slug    one publication with its source references, definitions, methodology, sample size and
//                              limitations, and its results exactly as approved (small groups already suppressed)
//
// Only approved publications are reachable; drafts, review notes, survey answers and people never are.

import { Hono, type Context } from 'hono';
import type { AppEnv } from '../env';
import { HttpError, clientIp, parseJson } from '../lib/util';
import { rateLimit } from '../auth/rate-limit';
import { monitorPublic } from '../marketplace/monitor';
import { flagOn } from '../platform/flags';

export const intelligencePublicRoutes = new Hono<AppEnv>();
intelligencePublicRoutes.use('*', monitorPublic);

async function open(c: Context<AppEnv>) {
  await rateLimit(c.env.DB, `intel-public:${clientIp(c)}`, 120, 60_000);
  if (!(await flagOn(c.env.DB, 'intelligence_public').catch(() => false))) throw new HttpError(404, 'BIZOMAT research is not published yet.', { code: 'INTELLIGENCE_CLOSED' });
  c.header('Cache-Control', 'public, max-age=300');
}

intelligencePublicRoutes.get('/status', async (c) => {
  await rateLimit(c.env.DB, `intel-public:${clientIp(c)}`, 120, 60_000);
  return c.json({ open: await flagOn(c.env.DB, 'intelligence_public').catch(() => false) });
});

intelligencePublicRoutes.get('/publications', async (c) => {
  await open(c);
  const rows = await c.env.DB
    .prepare("SELECT slug, title, summary, status, data_period, published_on, sample_size FROM intel_publications WHERE status IN ('published', 'superseded') ORDER BY published_at DESC LIMIT 200")
    .all<any>();
  return c.json({ publications: rows.results.map((p) => ({ slug: p.slug, title: p.title, summary: p.summary, superseded: p.status === 'superseded', dataPeriod: p.data_period, publishedOn: p.published_on, sampleSize: p.sample_size })) });
});

intelligencePublicRoutes.get('/publications/:slug', async (c) => {
  await open(c);
  const db = c.env.DB;
  const slug = c.req.param('slug');
  if (!/^[a-z0-9-]{3,80}$/.test(slug)) throw new HttpError(404, 'Publication not found');
  const p = await db.prepare("SELECT * FROM intel_publications WHERE slug = ? AND status IN ('published', 'superseded')").bind(slug).first<any>();
  if (!p) throw new HttpError(404, 'Publication not found');
  const [sources, newer] = await Promise.all([
    db
      .prepare("SELECT s.title, s.publisher, s.url, s.dataset_name, s.published_on, s.data_period, s.licence, s.permitted_use, s.version, s.limitations, s.geographic_coverage, s.industry_coverage, s.methodology, s.collected_on, ps.note FROM intel_publication_sources ps JOIN intel_sources s ON s.id = ps.source_id WHERE ps.publication_id = ? ORDER BY s.title")
      .bind(p.id)
      .all<any>(),
    db.prepare("SELECT slug, title FROM intel_publications WHERE supersedes_id = ? AND status = 'published'").bind(p.id).first<{ slug: string; title: string }>(),
  ]);
  return c.json({
    publication: {
      slug: p.slug,
      title: p.title,
      summary: p.summary,
      body: p.body,
      superseded: p.status === 'superseded',
      supersededBy: newer ? { slug: newer.slug, title: newer.title } : null,
      dataPeriod: p.data_period,
      definitions: p.definitions,
      methodology: p.methodology,
      limitations: p.limitations,
      sampleSize: p.sample_size,
      publishedOn: p.published_on,
      results: parseJson(p.results_json, {}),
    },
    sources: sources.results.map((s) => ({ title: s.title, publisher: s.publisher, url: s.url, datasetName: s.dataset_name, publishedOn: s.published_on, dataPeriod: s.data_period, licence: s.licence, permittedUse: s.permitted_use, version: s.version, limitations: s.limitations, geographicCoverage: s.geographic_coverage, industryCoverage: s.industry_coverage, methodology: s.methodology, accessedOn: s.collected_on, note: s.note })),
  });
});
