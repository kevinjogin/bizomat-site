// Complaints and reports (Phase 2 and 4; docs/marketplace/README.md, "Complaints"): a signed-in person reports a
// supplier, a listing, a request for quotation they received, a quotation they received, or a problem (access, delivery,
// other). BIZOMAT's staff handle them in the console. POST /api/marketplace/reports, GET /api/marketplace/reports (mine).
// A report may name only something the person can see: a listed supplier or listing, an RFQ their company was invited
// to, a quotation to their company's RFQ.

import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, newId, now } from '../lib/util';
import { rateLimit } from '../auth/rate-limit';
import { mktEventStmt } from './util';

export const reportRoutes = new Hono<AppEnv>();

const schema = z.object({
  targetType: z.enum(['supplier', 'listing', 'rfq', 'quote', 'other']),
  // a supplier's slug, a listing id, an RFQ id or a quotation id
  target: z.string().trim().max(64).nullable().default(null),
  reason: z.enum(['misleading', 'spam', 'fraud', 'inappropriate', 'privacy', 'access', 'delivery', 'other']),
  details: z.string().trim().min(10, 'Describe the problem in a sentence or two').max(2000),
});

const member = (db: D1Database, companyId: string, userId: string) => db.prepare('SELECT 1 FROM co_members WHERE company_id = ? AND user_id = ?').bind(companyId, userId).first();

reportRoutes.post('/reports', async (c) => {
  if (c.get('authKind') !== 'session') throw new HttpError(403, 'Reports are made from a signed-in browser session.');
  const user = c.get('user');
  const db = c.env.DB;
  await rateLimit(db, `mkt-report:${user.id}`, 10, 3_600_000);
  const input = await body(c, schema);
  let companyId: string | null = null;
  let reporterCompany: string | null = null;
  let targetId: string | null = null;
  const notFound = () => new HttpError(404, 'Not found');
  if (input.targetType !== 'other' && !input.target) throw new HttpError(400, 'Say what the report is about');
  if (input.targetType === 'supplier') {
    const s = await db.prepare("SELECT s.company_id FROM mkt_suppliers s JOIN mkt_published p ON p.company_id = s.company_id WHERE s.slug = ? AND s.status = 'approved'").bind(input.target).first<{ company_id: string }>();
    if (!s) throw notFound();
    companyId = s.company_id;
    targetId = s.company_id;
  } else if (input.targetType === 'listing') {
    const l = await db.prepare("SELECT l.company_id, l.id FROM mkt_listings l JOIN mkt_suppliers s ON s.company_id = l.company_id AND s.status = 'approved' WHERE l.id = ? AND l.status = 'published'").bind(input.target).first<{ company_id: string; id: string }>();
    if (!l) throw notFound();
    companyId = l.company_id;
    targetId = l.id;
  } else if (input.targetType === 'rfq') {
    // Only a member of an invited supplier can report the request it received.
    const rows = await db.prepare("SELECT i.company_id, i.supplier_company_id FROM mkt_rfq_invitations i JOIN mkt_rfqs r ON r.company_id = i.company_id AND r.id = i.rfq_id WHERE i.rfq_id = ? AND i.status <> 'selected' AND r.status <> 'draft'").bind(input.target).all<{ company_id: string; supplier_company_id: string }>();
    for (const r of rows.results) if (await member(db, r.supplier_company_id, user.id)) {
      companyId = r.company_id;
      reporterCompany = r.supplier_company_id;
    }
    if (!companyId) throw notFound();
    targetId = input.target;
  } else if (input.targetType === 'quote') {
    const q = await db.prepare('SELECT company_id, supplier_company_id, id FROM mkt_quotes WHERE id = ?').bind(input.target).first<{ company_id: string; supplier_company_id: string; id: string }>();
    if (!q || !(await member(db, q.company_id, user.id))) throw notFound();
    companyId = q.supplier_company_id;
    reporterCompany = q.company_id;
    targetId = q.id;
  }
  const id = newId();
  const t = now();
  await db.batch([
    db
      .prepare('INSERT INTO mkt_reports (id, reporter_user_id, reporter_company_id, target_type, target_id, company_id, reason, details, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, user.id, reporterCompany, input.targetType, targetId, companyId, input.reason, input.details, 'open', t, t),
    mktEventStmt(db, { companyId, area: input.targetType === 'rfq' || input.targetType === 'quote' ? 'rfq' : 'supplier', actorId: user.id, actorName: user.name, actorKind: 'business', action: 'report.made', entityType: 'report', entityId: id, summary: `Report made about a ${input.targetType} (${input.reason})`, at: t }),
  ]);
  return c.json({ id, status: 'open' }, 201);
});

reportRoutes.get('/reports', async (c) => {
  const user = c.get('user');
  const rows = await c.env.DB.prepare('SELECT id, target_type, reason, status, resolution, created_at, resolved_at, company_id FROM mkt_reports WHERE reporter_user_id = ? ORDER BY created_at DESC LIMIT 100').bind(user.id).all<any>();
  return c.json({ reports: rows.results.map((r) => ({ id: r.id, targetType: r.target_type, reason: r.reason, status: r.status, resolution: r.status === 'resolved' || r.status === 'dismissed' ? r.resolution : '', createdAt: r.created_at, resolvedAt: r.resolved_at })) });
});
