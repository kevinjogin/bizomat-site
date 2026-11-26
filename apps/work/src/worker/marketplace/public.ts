// The public Marketplace (Phase 1; docs/marketplace/README.md, "Public search"): no session, GET only, under
// /api/marketplace-public (the website's pages at bizomat.ai/marketplace/ call /erp/api/marketplace-public/...).
//
//   GET /status               whether the public Marketplace is open (flag marketplace_public)
//   GET /categories           the taxonomy, with the number of listed suppliers in each
//   GET /suppliers            search: q (words), category (with its children), state, page
//   GET /suppliers/:slug      one approved supplier's public profile
//
// What these read and nothing more: mkt_published (the snapshot a platform admin approved), mkt_published_categories,
// mkt_categories, published mkt_listings of listed suppliers, and passed checks (util.ts publicChecks). A supplier is
// listed while its record is approved and its company is neither suspended nor deleted. Rate limited per address.

import { Hono, type Context } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, clientIp } from '../lib/util';
import { rateLimit } from '../auth/rate-limit';
import { AU_STATES, MARKETPLACE_DISCLAIMER } from '../../shared/marketplace';
import { monitorPublic } from './monitor';
import { categoryAndChildren, categoryRows, categoryTree, publicChecks, publicOn, readProfile } from './util';

export const marketplacePublicRoutes = new Hono<AppEnv>();
// Every public answer is counted for the staff console's Monitoring panel (monitor.ts): no address or search words kept.
marketplacePublicRoutes.use('*', monitorPublic);

const PAGE = 20;

/** The public's view: listed suppliers only. Every query that reads mkt_published joins this. */
const LISTED = `JOIN mkt_suppliers s ON s.company_id = p.company_id AND s.status = 'approved'
  JOIN companies k ON k.id = p.company_id AND k.deleted_at IS NULL AND k.suspended_at IS NULL
  JOIN co_companies cc ON cc.id = p.company_id AND cc.deleted_at IS NULL AND cc.suspended_at IS NULL`;

async function open(c: Context<AppEnv>) {
  await rateLimit(c.env.DB, `mkt-public:${clientIp(c)}`, 120, 60_000);
  if (!(await publicOn(c.env.DB))) throw new HttpError(404, 'The BIZOMAT Marketplace is not open to the public yet.', { code: 'MARKETPLACE_CLOSED' });
}

const cache = (c: Context<AppEnv>) => c.header('Cache-Control', 'public, max-age=60');

marketplacePublicRoutes.get('/status', async (c) => {
  await rateLimit(c.env.DB, `mkt-public:${clientIp(c)}`, 120, 60_000);
  cache(c);
  return c.json({ open: await publicOn(c.env.DB), disclaimer: MARKETPLACE_DISCLAIMER });
});

marketplacePublicRoutes.get('/categories', async (c) => {
  await open(c);
  const db = c.env.DB;
  const [rows, counts] = await Promise.all([
    categoryRows(db),
    db.prepare(`SELECT pc.category_id, COUNT(*) AS n FROM mkt_published_categories pc JOIN mkt_published p ON p.company_id = pc.company_id ${LISTED} GROUP BY pc.category_id`).all<{ category_id: string; n: number }>(),
  ]);
  const n = new Map(counts.results.map((r) => [r.category_id, Number(r.n)]));
  cache(c);
  return c.json({ categories: categoryTree(rows).map((t) => ({ ...t, suppliers: n.get(t.id) ?? 0, children: t.children.map((x) => ({ ...x, suppliers: n.get(x.id) ?? 0 })) })) });
});

const searchSchema = z.object({
  q: z.string().trim().max(120).default(''),
  category: z.string().max(60).regex(/^[a-z0-9-]*$/).default(''),
  state: z.string().max(3).default(''),
  page: z.coerce.number().int().min(1).max(100).default(1),
});

const like = (term: string) => `%${term.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;

/** The search of listed suppliers: the public's, and the signed-in directory buyers choose suppliers from. */
export async function searchSuppliers(db: D1Database, query: Record<string, string>) {
  const parsed = searchSchema.safeParse(query);
  if (!parsed.success) throw new HttpError(400, 'Check the search');
  const q = parsed.data;
  const where: string[] = [];
  const args: unknown[] = [];
  // Every word must appear in the profile or in one of the supplier's published listings.
  const terms = q.q.toLowerCase().split(/\s+/).filter((t) => t.length >= 2).slice(0, 6);
  for (const t of terms) {
    where.push(`(p.search LIKE ? ESCAPE '\\' OR EXISTS (SELECT 1 FROM mkt_listings l WHERE l.company_id = p.company_id AND l.status = 'published' AND l.search LIKE ? ESCAPE '\\'))`);
    args.push(like(t), like(t));
  }
  if (q.category) {
    const ids = await categoryAndChildren(db, q.category);
    if (!ids.length) throw new HttpError(400, 'Unknown category');
    const ph = ids.map(() => '?').join(', ');
    where.push(`(EXISTS (SELECT 1 FROM mkt_published_categories pc WHERE pc.company_id = p.company_id AND pc.category_id IN (${ph})) OR EXISTS (SELECT 1 FROM mkt_listings l WHERE l.company_id = p.company_id AND l.status = 'published' AND l.category_id IN (${ph})))`);
    args.push(...ids, ...ids);
  }
  if (q.state) {
    const st = q.state.toUpperCase();
    if (!(AU_STATES as readonly string[]).includes(st)) throw new HttpError(400, 'Unknown state');
    where.push('p.states LIKE ?');
    args.push(`%,${st},%`);
  }
  const cond = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [total, rows] = await db.batch([
    db.prepare(`SELECT COUNT(*) AS n FROM mkt_published p ${LISTED} ${cond}`).bind(...args),
    db
      .prepare(
        `SELECT p.company_id, p.slug, p.display_name, p.summary, p.primary_category_id, p.states, p.approved_at,
                (SELECT COUNT(*) FROM mkt_listings l WHERE l.company_id = p.company_id AND l.status = 'published') AS listings
           FROM mkt_published p ${LISTED} ${cond}
          ORDER BY p.display_name COLLATE NOCASE, p.company_id LIMIT ? OFFSET ?`,
      )
      .bind(...args, PAGE, (q.page - 1) * PAGE),
  ]);
  const cats = await categoryRows(db);
  const name = (id: string | null) => (id ? (cats.find((x) => x.id === id)?.name ?? '') : '');
  return {
    total: Number((total.results[0] as { n: number } | undefined)?.n ?? 0),
    page: q.page,
    pageSize: PAGE,
    results: (rows.results as any[]).map((r) => ({
      slug: r.slug,
      displayName: r.display_name,
      summary: r.summary,
      primaryCategory: r.primary_category_id ? { id: r.primary_category_id, name: name(r.primary_category_id) } : null,
      states: String(r.states).split(',').filter(Boolean),
      listings: Number(r.listings ?? 0),
    })),
  };
}

marketplacePublicRoutes.get('/suppliers', async (c) => {
  await open(c);
  const out = await searchSuppliers(c.env.DB, c.req.query());
  cache(c);
  return c.json(out);
});

/**
 * The product and service directory: published listings of listed suppliers only, by words, kind, category (with its
 * sub-categories) and state; 20 a page. Each result names its supplier and links to the supplier's public profile.
 */
const listingSearchSchema = searchSchema.extend({ kind: z.enum(['', 'product', 'service']).default('') });
marketplacePublicRoutes.get('/listings', async (c) => {
  await open(c);
  const db = c.env.DB;
  const parsed = listingSearchSchema.safeParse(c.req.query());
  if (!parsed.success) throw new HttpError(400, 'Check the search');
  const q = parsed.data;
  const where = ["l.status = 'published'"];
  const args: unknown[] = [];
  for (const t of q.q.toLowerCase().split(/\s+/).filter((x) => x.length >= 2).slice(0, 6)) {
    where.push("l.search LIKE ? ESCAPE '\\'");
    args.push(like(t));
  }
  if (q.kind) {
    where.push('l.kind = ?');
    args.push(q.kind);
  }
  if (q.category) {
    const ids = await categoryAndChildren(db, q.category);
    if (!ids.length) throw new HttpError(400, 'Unknown category');
    where.push(`l.category_id IN (${ids.map(() => '?').join(', ')})`);
    args.push(...ids);
  }
  if (q.state) {
    const st = q.state.toUpperCase();
    if (!(AU_STATES as readonly string[]).includes(st)) throw new HttpError(400, 'Unknown state');
    where.push('p.states LIKE ?');
    args.push(`%,${st},%`);
  }
  const cond = `WHERE ${where.join(' AND ')}`;
  const [total, rows] = await db.batch([
    db.prepare(`SELECT COUNT(*) AS n FROM mkt_listings l JOIN mkt_published p ON p.company_id = l.company_id ${LISTED} ${cond}`).bind(...args),
    db
      .prepare(`SELECT l.id, l.kind, l.title, l.summary, l.category_id, p.slug, p.display_name, p.states FROM mkt_listings l JOIN mkt_published p ON p.company_id = l.company_id ${LISTED} ${cond} ORDER BY l.title COLLATE NOCASE, l.id LIMIT ? OFFSET ?`)
      .bind(...args, PAGE, (q.page - 1) * PAGE),
  ]);
  const cats = await categoryRows(db);
  const name = (id: string | null) => (id ? (cats.find((x) => x.id === id)?.name ?? '') : '');
  cache(c);
  return c.json({
    total: Number((total.results[0] as { n: number } | undefined)?.n ?? 0),
    page: q.page,
    pageSize: PAGE,
    results: (rows.results as any[]).map((r) => ({ id: r.id, kind: r.kind, title: r.title, summary: r.summary, category: { id: r.category_id, name: name(r.category_id) }, supplier: { slug: r.slug, displayName: r.display_name, states: String(r.states).split(',').filter(Boolean) } })),
  });
});

marketplacePublicRoutes.get('/suppliers/:slug', async (c) => {
  await open(c);
  const db = c.env.DB;
  const slug = c.req.param('slug');
  if (!/^[a-z0-9-]{3,60}$/.test(slug)) throw new HttpError(404, 'Supplier not found');
  const p = await db.prepare(`SELECT p.company_id, p.profile_json, p.version, p.approved_at FROM mkt_published p ${LISTED} WHERE p.slug = ?`).bind(slug).first<{ company_id: string; profile_json: string; version: number; approved_at: number }>();
  if (!p) throw new HttpError(404, 'Supplier not found');
  const [listings, checks, cats] = await Promise.all([
    db
      .prepare("SELECT id, kind, title, summary, description, category_id, reference, published_at FROM mkt_listings WHERE company_id = ? AND status = 'published' ORDER BY kind, title COLLATE NOCASE LIMIT 200")
      .bind(p.company_id)
      .all<{ id: string; kind: string; title: string; summary: string; description: string; category_id: string; reference: string; published_at: number }>(),
    publicChecks(db, p.company_id),
    categoryRows(db),
  ]);
  const name = (id: string) => cats.find((x) => x.id === id)?.name ?? '';
  const profile = readProfile(p.profile_json);
  cache(c);
  return c.json({
    profile,
    approvedAt: p.approved_at,
    version: p.version,
    listings: listings.results.map((l) => ({ id: l.id, kind: l.kind, title: l.title, summary: l.summary, description: l.description, category: { id: l.category_id, name: name(l.category_id) }, reference: l.reference, publishedAt: l.published_at })),
    checks,
    disclaimer: MARKETPLACE_DISCLAIMER,
  });
});
