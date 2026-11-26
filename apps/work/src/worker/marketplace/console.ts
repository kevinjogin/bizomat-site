// The Marketplace and Intelligence staff console (Phase 4; docs/marketplace/README.md, "Staff console"), at
// /api/mkt-admin (signed in; staff.ts staffGate: a staff role, else 404; two-factor sign-in). Every action is checked
// against the person's roles on the server (staff.ts PERMISSIONS) and recorded in mkt_events (and the platform audit log
// for decisions and sensitive openings).
//
//   GET  /me, /security/*                          my roles and permissions; two-factor enrolment and proof
//   GET  /dashboard                                the metrics
//   GET  /suppliers, /suppliers/:company           applications and suppliers; one supplier's whole record
//   POST /suppliers/:company/evidence/:id/link     a five-minute link to a document (scanned clean)
//   POST /suppliers/:company/checks, /checks/:id/revoke
//   POST /suppliers/:company/approve | reject | suspend | reinstate
//   GET  /listings, POST /listings/:company/:id/remove | restore
//   GET/POST /categories, PUT /categories/:id
//   GET  /rfqs, /rfqs/:id, POST /rfqs/:id/release | reject, POST /rfqs/:id/files/:fid/link
//   GET  /complaints, PUT /complaints/:id
//   GET  /notifications, /access-log, /organisations/:company, /audit, /flags
//   GET/POST /staff, POST /staff/:id/revoke
//   /research/*                                    Intelligence (intelligence/staff.ts)

import { Hono, type Context } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, clientIp, newId, notFound, now, parseJson } from '../lib/util';
import { auditStmt } from '../services/audit';
import { rateLimit } from '../auth/rate-limit';
import { FLAGS, flagValue } from '../platform/flags';
import { requireReauth, securityRoutes } from '../platform/security';
import { CHECK_TYPES, CHECK_TYPE_KEYS, SUPPLIER_STATUS_LABELS, expiryState, type CheckTypeKey, type SupplierStatus } from '../../shared/marketplace';
import { STAFF_ROLES, STAFF_ROLE_LABELS, assertNoConflict, requireStaff, staffGate, staffOf, staffPermissions, type StaffAccess } from './staff';
import { categoryRows, categoryTree, mktEventStmt, publishStmts, publicChecks, zDate, type SupplierRow } from './util';
import { evidenceDTO, eventDTO, listingDTO, supplierDTO } from './supplier';
import { searchHealth } from './monitor';
import { APPLICATION_STAGES, EVIDENCE_REVIEW_LABELS, applicationStage, evidenceReviews, identityLookups, possibleDuplicates, runIdentityLookup, type ApplicationStage } from './onboarding';
import { scannerState } from '../company/scan';
import { marketplaceEmailUsage, queueMarketplaceEmail, recipientsOf, recordStmt } from './notify';
import { NOTIFY_CATEGORIES, NOTIFY_CATEGORY_KEYS, PLATFORM_EMAIL_CEILING, categoryOf, emailOptedOut, notifySettings, saveNotifySettings } from './notify-settings';
import { flagOn } from '../platform/flags';
import { makeLink } from './files';
import { quoteDTO, sendRfq, type RfqRow } from './rfq';
import { notify } from './notify';
import { researchStaffRoutes } from '../intelligence/staff';

export const staffRoutes = new Hono<AppEnv>();
staffRoutes.use('*', staffGate);
staffRoutes.route('/security', securityRoutes);
staffRoutes.route('/research', researchStaffRoutes);

const asStaff = (s: StaffAccess) => ({ actorId: s.userId, actorName: s.userName, actorKind: 'admin' as const });
const today = () => new Date().toISOString().slice(0, 10);

staffRoutes.get('/me', (c) => {
  const s = staffOf(c);
  return c.json({ roles: s.roles.map((r) => ({ role: r, label: STAFF_ROLE_LABELS[r] })), can: staffPermissions(s.roles) });
});

// ------------------------------------------------------------------ dashboard

/** Every figure is one query on the records themselves (test/marketplace-console.test.ts reconciles them). */
staffRoutes.get('/dashboard', async (c) => {
  requireStaff(c, 'dashboard.view');
  const db = c.env.DB;
  const soon = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
  const one = async (sql: string, ...args: unknown[]) => Number((await db.prepare(sql).bind(...args).first<{ n: number }>())?.n ?? 0);
  const [pending, changes, approved, suspended, listings, expiring, expired, rfqSubmitted, rfqHeld, rfqSent, awaiting, invited, responded, quotes, complaints, responses, consentsWithdrawn, pubs, notifFailed] = await Promise.all([
    one("SELECT COUNT(*) AS n FROM mkt_suppliers WHERE status = 'submitted'"),
    one("SELECT COUNT(*) AS n FROM mkt_suppliers WHERE status = 'approved' AND changes_pending = 1 AND submitted_at IS NOT NULL AND (approved_at IS NULL OR submitted_at > approved_at)"),
    one("SELECT COUNT(*) AS n FROM mkt_suppliers WHERE status = 'approved'"),
    one("SELECT COUNT(*) AS n FROM mkt_suppliers WHERE status = 'suspended'"),
    one("SELECT COUNT(*) AS n FROM mkt_listings l JOIN mkt_suppliers s ON s.company_id = l.company_id AND s.status = 'approved' WHERE l.status = 'published'"),
    one('SELECT COUNT(*) AS n FROM mkt_evidence WHERE removed_at IS NULL AND expires_on IS NOT NULL AND expires_on >= ? AND expires_on <= ?', today(), soon),
    one('SELECT COUNT(*) AS n FROM mkt_evidence WHERE removed_at IS NULL AND expires_on IS NOT NULL AND expires_on < ?', today()),
    one('SELECT COUNT(*) AS n FROM mkt_rfqs WHERE submitted_at IS NOT NULL'),
    one("SELECT COUNT(*) AS n FROM mkt_rfqs WHERE status = 'submitted'"),
    one("SELECT COUNT(*) AS n FROM mkt_rfqs WHERE status = 'sent'"),
    one("SELECT COUNT(*) AS n FROM mkt_rfq_invitations i JOIN mkt_rfqs r ON r.company_id = i.company_id AND r.id = i.rfq_id WHERE r.status = 'sent' AND i.status IN ('invited', 'viewed', 'accepted', 'clarification')"),
    one("SELECT COUNT(*) AS n FROM mkt_rfq_invitations WHERE status <> 'selected'"),
    one("SELECT COUNT(*) AS n FROM mkt_rfq_invitations WHERE status IN ('declined', 'quoted', 'withdrawn')"),
    one('SELECT COUNT(*) AS n FROM mkt_quotes'),
    one("SELECT COUNT(*) AS n FROM mkt_reports WHERE status IN ('open', 'investigating')"),
    one('SELECT COUNT(*) AS n FROM intel_responses WHERE withdrawn_at IS NULL'),
    one("SELECT COUNT(*) AS n FROM intel_consents WHERE kind = 'participation' AND action = 'withdrawn'"),
    one("SELECT COUNT(*) AS n FROM intel_publications WHERE status = 'approval'"),
    one("SELECT COUNT(*) AS n FROM mkt_notifications WHERE status = 'failed'"),
  ]);
  const outcomes = await db.prepare("SELECT COALESCE(outcome, 'none') AS outcome, COUNT(*) AS n FROM mkt_rfqs WHERE status IN ('sent', 'closed', 'expired') GROUP BY COALESCE(outcome, 'none')").all<{ outcome: string; n: number }>();
  const surveys = await db.prepare("SELECT s.id, s.title, s.status, (SELECT COUNT(*) FROM intel_responses r WHERE r.survey_id = s.id AND r.withdrawn_at IS NULL) AS responses FROM intel_surveys s WHERE s.status IN ('open', 'closed') ORDER BY s.closes_on DESC LIMIT 10").all<any>();
  // Pilot operations (Phase 6): the document scan queue, today's Marketplace email against its limits, public search
  // health, surveys whose answers are due for deletion, and which switches are on (globally).
  const scan = await db.prepare("SELECT scan_status AS status, COUNT(*) AS n, MIN(uploaded_at) AS oldest FROM company_evidence WHERE purpose IN ('marketplace', 'rfq') GROUP BY scan_status").all<{ status: string; n: number; oldest: number }>();
  const byScan = Object.fromEntries(scan.results.map((r) => [r.status, Number(r.n)]));
  const oldestPending = scan.results.find((r) => r.status === 'pending')?.oldest ?? null;
  const emailUsage = await marketplaceEmailUsage(db);
  const emailLimits = (await notifySettings(db)).limits;
  const health = await searchHealth(db);
  const dueSurveys = await one("SELECT COUNT(*) AS n FROM intel_surveys WHERE retention_days IS NOT NULL AND answers_deleted_at IS NULL AND EXISTS (SELECT 1 FROM intel_responses r WHERE r.survey_id = intel_surveys.id) AND date(closes_on, '+' || (retention_days + 1) || ' days') <= date('now', '+30 days')");
  const switches = Object.fromEntries(await Promise.all(['marketplace_enabled', 'marketplace_public', 'marketplace_rfq', 'marketplace_email', 'intelligence_enabled', 'intelligence_public', 'evidence_scanning'].map(async (k) => [k, (await flagValue(db, k).catch(() => 'off')) === 'on'] as const)));
  const scanner = await scannerState(db);
  // Applications by stage, and what each reviewer did in the last 30 days (Phase 6, onboarding).
  const apps = await db
    .prepare(
      `SELECT s.status, s.submitted_at, s.info_requested_at,
              (SELECT COUNT(*) FROM mkt_checks k WHERE k.company_id = s.company_id AND k.revoked_at IS NULL AND k.result = 'passed' AND k.area = 'identity') AS identity_passed,
              (SELECT COUNT(*) FROM mkt_evidence e WHERE e.company_id = s.company_id AND e.removed_at IS NULL AND NOT EXISTS (SELECT 1 FROM mkt_checks k2 WHERE k2.company_id = e.company_id AND k2.evidence_id = e.id AND k2.revoked_at IS NULL)) AS evidence_pending
         FROM mkt_suppliers s WHERE s.status = 'submitted' OR (s.status = 'draft' AND s.info_requested_at IS NOT NULL)`,
    )
    .all<any>();
  const stages: Record<string, number> = { submitted: 0, identity_check_pending: 0, evidence_review_pending: 0, info_required: 0 };
  for (const r of apps.results) {
    const st2 = applicationStage(r, { identityPassed: Number(r.identity_passed) > 0, evidencePending: Number(r.evidence_pending) });
    if (st2 in stages) stages[st2]++;
  }
  const reviewers = await db
    .prepare("SELECT actor_name AS name, SUM(CASE WHEN action LIKE 'supplier.%' THEN 1 ELSE 0 END) AS decisions, SUM(CASE WHEN action LIKE 'check.%' THEN 1 ELSE 0 END) AS checks FROM mkt_events WHERE actor_kind = 'admin' AND area = 'supplier' AND created_at >= ? GROUP BY actor_name ORDER BY decisions + checks DESC LIMIT 20")
    .bind(Date.now() - 30 * 86_400_000)
    .all<{ name: string; decisions: number; checks: number }>();
  const attention = [
    ...(byScan.pending && !switches.evidence_scanning ? [`${byScan.pending} document(s) wait for a malware scan, and scanning (evidence_scanning) is off: nobody can open them`] : []),
    ...(scanner.state === 'unavailable' ? [`The malware scanner has not asked for work ${scanner.lastPollAt ? 'for more than 10 minutes' : 'yet'}: documents wait and nobody can open them`] : []),
    ...(oldestPending && Date.now() - oldestPending > 3_600_000 && switches.evidence_scanning ? ['A document has waited more than an hour for its malware scan'] : []),
    ...(byScan.failed ? [`${byScan.failed} document(s) could not be scanned`] : []),
    ...(byScan.infected ? [`${byScan.infected} document(s) were found infected and are blocked`] : []),
    ...(emailUsage.platform >= emailLimits.platformPerDay ? ['Today’s Marketplace email limit is reached: alerts stay in BIZOMAT ERP until tomorrow'] : []),
    ...(notifFailed ? [`${notifFailed} notification(s) failed`] : []),
    ...health.attention.map((a) => `Public search: ${a}`),
  ];
  return c.json({
    attention,
    switches,
    documents: { scanner: scanner.state, scannerLastPollAt: scanner.lastPollAt, scan: { pending: byScan.pending ?? 0, scanning: byScan.scanning ?? 0, clean: byScan.clean ?? 0, failed: byScan.failed ?? 0, infected: byScan.infected ?? 0, oldestPendingAt: oldestPending } },
    email: { today: emailUsage.platform, limits: emailLimits },
    search: { routes: health.routes, attention: health.attention, slowMs: health.slowMs },
    retention: { surveysDueWithin30Days: dueSurveys },
    applications: { stages, labels: APPLICATION_STAGES, reviewers: reviewers.results.map((r) => ({ name: r.name, decisions: Number(r.decisions), checks: Number(r.checks) })) },
    suppliers: { pendingApplications: pending, changesWaiting: changes, approved, suspended },
    listings: { active: listings },
    evidence: { expiringIn30Days: expiring, expired },
    rfqs: { submitted: rfqSubmitted, heldForReview: rfqHeld, open: rfqSent, invitationsAwaitingResponse: awaiting, invitations: invited, responded, responseRate: invited ? Math.round((responded / invited) * 1000) / 10 : null, quotationsReceived: quotes, outcomes: Object.fromEntries(outcomes.results.map((o) => [o.outcome, Number(o.n)])) },
    complaints: { open: complaints },
    research: { surveyResponses: responses, consentWithdrawals: consentsWithdrawn, publicationsAwaitingApproval: pubs, surveys: surveys.results.map((s) => ({ id: s.id, title: s.title, status: s.status, responses: Number(s.responses) })) },
    notifications: { failed: notifFailed },
  });
});

/**
 * A Marketplace or RFQ document that could not be scanned goes back in the queue (attempts start again). Never for an
 * infected one (it is deleted), and never makes anything clean: only the scanner's verdict does.
 */
staffRoutes.post('/documents/:id/rescan', async (c) => {
  const st = requireStaff(c, 'evidence.open');
  const db = c.env.DB;
  const input = await body(c, z.object({ reason: z.string().trim().min(3, 'Say why it is scanned again').max(300) }));
  const d = await db.prepare("SELECT id, company_id, scan_status FROM company_evidence WHERE id = ? AND purpose IN ('marketplace', 'rfq')").bind(c.req.param('id')).first<{ id: string; company_id: string; scan_status: string }>();
  if (!d) throw notFound('Document');
  if (d.scan_status !== 'failed') throw new HttpError(409, d.scan_status === 'infected' ? 'An infected document is never scanned again: the business uploads a clean copy.' : 'Only a document that could not be scanned is sent back to the scanner.', { code: 'NOT_FAILED' });
  const t = now();
  await db.batch([
    db.prepare("UPDATE company_evidence SET scan_status = 'pending', scan_attempts = 0, scan_claimed_at = NULL, scan_detail = NULL WHERE company_id = ? AND id = ? AND scan_status = 'failed'").bind(d.company_id, d.id),
    mktEventStmt(db, { companyId: d.company_id, area: 'admin', actorId: st.userId, actorName: st.userName, actorKind: 'admin', action: 'document.rescan', entityType: 'document', entityId: d.id, summary: `Document sent back to the malware scanner: ${input.reason}`.slice(0, 500), at: t }),
    auditStmt(db, { actorId: st.userId, action: 'marketplace.document_rescan', targetType: 'company', targetId: d.company_id, metadata: { document: d.id, reason: input.reason } }),
  ]);
  return c.json({ ok: true, scanStatus: 'pending' });
});

/** Public search monitoring: the last 24 hours (or up to a week) by route and hour (monitor.ts). */
staffRoutes.get('/monitoring', async (c) => {
  requireStaff(c, 'dashboard.view');
  const hours = Math.min(168, Math.max(1, Number(c.req.query('hours')) || 24));
  return c.json(await searchHealth(c.env.DB, Date.now(), hours));
});

// ------------------------------------------------------------------ suppliers

staffRoutes.get('/suppliers', async (c) => {
  requireStaff(c, 'suppliers.view');
  const status = c.req.query('status') ?? '';
  const q = (c.req.query('q') ?? '').trim().slice(0, 80);
  const where: string[] = [];
  const args: unknown[] = [];
  const stageFilter = (Object.keys(APPLICATION_STAGES) as ApplicationStage[]).includes(status as ApplicationStage) && !['draft', 'approved', 'rejected', 'suspended', 'withdrawn'].includes(status) ? (status as ApplicationStage) : null;
  if (status === 'changes') where.push("s.status = 'approved' AND s.changes_pending = 1 AND s.submitted_at IS NOT NULL AND (s.approved_at IS NULL OR s.submitted_at > s.approved_at)");
  else if (stageFilter === 'info_required') where.push("s.status = 'draft' AND s.info_requested_at IS NOT NULL");
  else if (stageFilter) where.push("s.status = 'submitted'");
  else if (status) {
    where.push('s.status = ?');
    args.push(status);
  }
  if (q) {
    where.push('(s.display_name LIKE ? OR cc.name LIKE ? OR cc.abn = ?)');
    args.push(`%${q}%`, `%${q}%`, q.replace(/\s/g, ''));
  }
  const rows = await c.env.DB
    .prepare(
      `SELECT s.company_id, s.slug, s.status, s.display_name, s.submitted_at, s.decided_at, s.changes_pending, s.approved_at, cc.name AS company_name, cc.abn, cc.abn_status, k.registration_status,
              (SELECT COUNT(*) FROM mkt_evidence e WHERE e.company_id = s.company_id AND e.removed_at IS NULL) AS documents,
              (SELECT COUNT(*) FROM mkt_checks k2 WHERE k2.company_id = s.company_id AND k2.revoked_at IS NULL AND k2.result = 'passed') AS checks,
              (SELECT COUNT(*) FROM mkt_checks k3 WHERE k3.company_id = s.company_id AND k3.revoked_at IS NULL AND k3.result = 'passed' AND k3.area = 'identity') AS identity_passed,
              (SELECT COUNT(*) FROM mkt_evidence e2 WHERE e2.company_id = s.company_id AND e2.removed_at IS NULL AND NOT EXISTS (SELECT 1 FROM mkt_checks k4 WHERE k4.company_id = e2.company_id AND k4.evidence_id = e2.id AND k4.revoked_at IS NULL)) AS evidence_pending,
              s.info_requested_at
         FROM mkt_suppliers s LEFT JOIN co_companies cc ON cc.id = s.company_id LEFT JOIN companies k ON k.id = s.company_id
         ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY COALESCE(s.submitted_at, s.updated_at) DESC LIMIT 300`,
    )
    .bind(...args)
    .all<any>();
  const withStage = rows.results.map((r) => ({ r, stage: applicationStage(r, { identityPassed: Number(r.identity_passed) > 0, evidencePending: Number(r.evidence_pending) }) }));
  return c.json({
    suppliers: withStage.filter((x) => !stageFilter || x.stage === stageFilter).map(({ r, stage }) => ({
      stage,
      stageLabel: APPLICATION_STAGES[stage],
      companyId: r.company_id,
      slug: r.slug,
      status: r.status,
      statusLabel: SUPPLIER_STATUS_LABELS[r.status as SupplierStatus],
      displayName: r.display_name,
      companyName: r.company_name,
      abn: r.abn,
      abnStatus: r.abn_status,
      registrationStatus: r.registration_status,
      submittedAt: r.submitted_at,
      decidedAt: r.decided_at,
      changesWaiting: r.status === 'approved' && !!r.changes_pending && !!r.submitted_at && (!r.approved_at || r.submitted_at > r.approved_at),
      documents: Number(r.documents),
      passedChecks: Number(r.checks),
    })),
  });
});

async function supplierRow(db: D1Database, companyId: string): Promise<SupplierRow> {
  const s = await db.prepare('SELECT * FROM mkt_suppliers WHERE company_id = ?').bind(companyId).first<SupplierRow>();
  if (!s) throw notFound('Supplier');
  return s;
}

staffRoutes.get('/suppliers/:company', async (c) => {
  const st = requireStaff(c, 'suppliers.view');
  const db = c.env.DB;
  const id = c.req.param('company');
  const s = await supplierRow(db, id);
  const [co, reg, locs, caps, lists, evidence, checks, published, events, conflict] = await Promise.all([
    db.prepare('SELECT name, legal_name, trading_name, abn, acn, abn_status, abr_entity_name, abr_checked_at, email, email_verified_at, phone, address_line1, suburb, state, postcode, country, website, created_at, suspended_at FROM co_companies WHERE id = ?').bind(id).first<any>(),
    db.prepare('SELECT registration_status, status_source, verified_at FROM companies WHERE id = ?').bind(id).first<any>(),
    db.prepare('SELECT * FROM mkt_locations WHERE company_id = ? ORDER BY position').bind(id).all<any>(),
    db.prepare('SELECT * FROM mkt_capabilities WHERE company_id = ? ORDER BY position').bind(id).all<any>(),
    db.prepare('SELECT * FROM mkt_listings WHERE company_id = ? ORDER BY updated_at DESC LIMIT 500').bind(id).all<any>(),
    db.prepare('SELECT m.*, d.file_name, d.size, d.scan_status FROM mkt_evidence m JOIN company_evidence d ON d.id = m.document_id AND d.company_id = m.company_id WHERE m.company_id = ? ORDER BY m.uploaded_at DESC').bind(id).all<any>(),
    db.prepare('SELECT k.*, u.name AS revoker FROM mkt_checks k LEFT JOIN users u ON u.id = k.revoked_by WHERE k.company_id = ? ORDER BY k.checked_at DESC').bind(id).all<any>(),
    db.prepare('SELECT version, approved_at, profile_json FROM mkt_published WHERE company_id = ?').bind(id).first<any>(),
    db.prepare('SELECT id, actor_name, actor_kind, action, entity_type, entity_id, summary, created_at FROM mkt_events WHERE company_id = ? ORDER BY created_at DESC, id DESC LIMIT 300').bind(id).all<any>(),
    db.prepare('SELECT 1 FROM co_members WHERE company_id = ? AND user_id = ?').bind(id, st.userId).first(),
  ]);
  const reviews = await evidenceReviews(db, id);
  const stage = applicationStage(s, {
    identityPassed: checks.results.some((k) => k.area === 'identity' && k.result === 'passed' && !k.revoked_at),
    evidencePending: evidence.results.filter((e) => !e.removed_at && !checks.results.some((k) => k.evidence_id === e.id && !k.revoked_at)).length,
  });
  return c.json({
    supplier: supplierDTO(s),
    company: co ? { ...co, registrationStatus: reg?.registration_status ?? 'not_registered', registrationSource: reg?.status_source ?? 'none', verifiedAt: reg?.verified_at ?? null } : null,
    locations: locs.results.map((l) => ({ id: l.id, kind: l.kind, label: l.label, addressLine: l.address_line, suburb: l.suburb, state: l.state, postcode: l.postcode, country: l.country })),
    capabilities: caps.results.map((x) => ({ id: x.id, categoryId: x.category_id, title: x.title, description: x.description, processes: x.processes ?? '', equipment: x.equipment ?? '', materials: x.materials, capacity: x.capacity, standards: x.standards })),
    listings: lists.results.map(listingDTO),
    evidence: evidence.results.map((r) => ({ ...evidenceDTO(r), review: reviews.get(r.id) ?? null, reviewLabel: EVIDENCE_REVIEW_LABELS[reviews.get(r.id)?.status ?? 'pending'] })),
    application: { stage, label: APPLICATION_STAGES[stage], infoRequest: s.info_request ?? '', infoRequestedAt: s.info_requested_at ?? null, participationVersion: s.terms_version ?? null, participationAcceptedAt: s.terms_accepted_at ?? null },
    identityLookups: await identityLookups(db, id),
    possibleDuplicates: await possibleDuplicates(db, id),
    checks: checks.results.map((k) => ({ id: k.id, automated: !k.checked_by, area: k.area, type: k.check_type, label: CHECK_TYPES[k.check_type as CheckTypeKey]?.label ?? k.check_type, result: k.result, evidenceId: k.evidence_id, subject: k.subject, note: k.note, validUntil: k.valid_until, checkedBy: k.checked_by_name, checkedAt: k.checked_at, revokedAt: k.revoked_at, revokedBy: k.revoker, revokedReason: k.revoked_reason })),
    publicChecks: await publicChecks(db, id),
    published: published ? { version: published.version, approvedAt: published.approved_at, profile: parseJson(published.profile_json, {}) } : null,
    events: events.results.map(eventDTO),
    conflictOfInterest: !!conflict,
    checkTypes: CHECK_TYPE_KEYS.map((k) => ({ key: k, ...CHECK_TYPES[k] })),
  });
});

staffRoutes.post('/suppliers/:company/evidence/:id/link', async (c) => {
  const st = requireStaff(c, 'evidence.open');
  const db = c.env.DB;
  const company = c.req.param('company');
  const e = await db
    .prepare("SELECT m.id, m.title, d.scan_status FROM mkt_evidence m JOIN company_evidence d ON d.id = m.document_id AND d.company_id = m.company_id WHERE m.company_id = ? AND m.id = ? AND d.purpose = 'marketplace'")
    .bind(company, c.req.param('id'))
    .first<{ id: string; title: string; scan_status: string }>();
  if (!e) throw notFound('Document');
  const link = await makeLink(c, { fileId: e.id, fileKind: 'evidence', companyId: company, role: 'staff', scanStatus: e.scan_status, detail: 'Supplier review' });
  await db.batch([
    auditStmt(db, { actorId: st.userId, action: 'marketplace.evidence_opened', targetType: 'company', targetId: company, metadata: { evidenceId: e.id }, ip: clientIp(c) }),
    mktEventStmt(db, { ...asStaff(st), companyId: company, area: 'supplier', action: 'evidence.opened_by_staff', entityType: 'evidence', entityId: e.id, summary: `A document was opened by BIZOMAT for review: ${e.title}` }),
  ]);
  return c.json(link);
});

const checkSchema = z.object({
  checkType: z.enum(CHECK_TYPE_KEYS as [CheckTypeKey, ...CheckTypeKey[]]),
  result: z.enum(['passed', 'failed']),
  evidenceId: z.string().max(64).nullable().default(null),
  subject: z.string().trim().max(160).default(''),
  note: z.string().trim().max(1000).default(''),
  validUntil: zDate.nullable().default(null),
});

staffRoutes.post('/suppliers/:company/checks', async (c) => {
  const st = requireStaff(c, 'checks.record');
  const db = c.env.DB;
  const company = c.req.param('company');
  await supplierRow(db, company);
  await assertNoConflict(db, st, company);
  const input = await body(c, checkSchema);
  const def = CHECK_TYPES[input.checkType];
  let expires: string | null = null;
  if (input.evidenceId) {
    const e = await db.prepare('SELECT m.expires_on, m.removed_at, d.scan_status FROM mkt_evidence m JOIN company_evidence d ON d.id = m.document_id AND d.company_id = m.company_id WHERE m.company_id = ? AND m.id = ?').bind(company, input.evidenceId).first<{ expires_on: string | null; removed_at: number | null; scan_status: string }>();
    if (!e) throw notFound('Document');
    if (e.removed_at) throw new HttpError(409, 'The business withdrew this document.', { code: 'EVIDENCE_WITHDRAWN' });
    if (input.result === 'passed' && e.scan_status !== 'clean') throw new HttpError(409, 'A document is relied on only after its malware scan is clean.', { code: 'NOT_SCANNED' });
    if (input.result === 'passed' && expiryState(e.expires_on) === 'expired') throw new HttpError(409, 'This document has expired: ask the business for a current one.', { code: 'EVIDENCE_EXPIRED' });
    expires = e.expires_on;
  } else if (def.needsDocument && input.result === 'passed') {
    throw new HttpError(400, 'Name the document this check rests on.', { code: 'DOCUMENT_REQUIRED' });
  }
  if (def.area === 'document' && input.result === 'passed' && !input.subject) throw new HttpError(400, 'Say what the document is for (for example the standard a certificate names).');
  const validUntil = input.validUntil ?? (def.area === 'document' ? expires : null);
  if (validUntil && validUntil < today()) throw new HttpError(400, 'The check cannot be valid only until a date that has passed.');
  const id = newId();
  const t = now();
  await db.batch([
    db
      .prepare('INSERT INTO mkt_checks (id, company_id, area, check_type, result, evidence_id, subject, note, valid_until, checked_by, checked_by_name, checked_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, company, def.area, input.checkType, input.result, input.evidenceId, input.subject, input.note, validUntil, st.userId, st.userName, t),
    mktEventStmt(db, { ...asStaff(st), companyId: company, area: 'supplier', action: 'check.recorded', entityType: 'check', entityId: id, summary: `${def.label}: ${input.result}`, after: { checkType: input.checkType, result: input.result, evidenceId: input.evidenceId, validUntil }, at: t }),
    auditStmt(db, { actorId: st.userId, action: 'marketplace.check_recorded', targetType: 'company', targetId: company, metadata: { checkType: input.checkType, result: input.result }, ip: clientIp(c) }),
  ]);
  // The business is told what was checked and the result (never the reviewer's internal note).
  await notify(c.env, {
    companyId: company,
    area: 'supplier',
    kind: input.evidenceId ? 'supplier_evidence_reviewed' : 'supplier_identity_checked',
    entityId: input.evidenceId ?? company,
    title: input.evidenceId ? `BIZOMAT reviewed one of your documents: ${input.result === 'passed' ? 'sighted' : 'not accepted'}` : `BIZOMAT recorded a check of your business: ${def.label.toLowerCase()} (${input.result})`,
    link: `/c/${company}/marketplace${input.evidenceId ? '/documents' : ''}`,
    dedupe: `check:${id}`,
    roles: ['owner', 'admin'],
  }).catch(() => undefined);
  return c.json({ id }, 201);
});

staffRoutes.post('/suppliers/:company/checks/:id/revoke', async (c) => {
  const st = requireStaff(c, 'checks.record');
  const db = c.env.DB;
  const company = c.req.param('company');
  await assertNoConflict(db, st, company);
  const input = await body(c, z.object({ reason: z.string().trim().min(3).max(500) }));
  const k = await db.prepare('SELECT id, check_type, revoked_at FROM mkt_checks WHERE company_id = ? AND id = ?').bind(company, c.req.param('id')).first<{ id: string; check_type: CheckTypeKey; revoked_at: number | null }>();
  if (!k) throw notFound('Check');
  if (k.revoked_at) return c.json({ ok: true });
  const t = now();
  await db.batch([
    db.prepare('UPDATE mkt_checks SET revoked_at = ?, revoked_by = ?, revoked_reason = ? WHERE company_id = ? AND id = ? AND revoked_at IS NULL').bind(t, st.userId, input.reason, company, k.id),
    mktEventStmt(db, { ...asStaff(st), companyId: company, area: 'supplier', action: 'check.revoked', entityType: 'check', entityId: k.id, summary: `${CHECK_TYPES[k.check_type]?.label ?? k.check_type}: revoked`, after: { reason: input.reason }, at: t }),
    auditStmt(db, { actorId: st.userId, action: 'marketplace.check_revoked', targetType: 'company', targetId: company, ip: clientIp(c) }),
  ]);
  return c.json({ ok: true });
});

const changesWaiting = (s: SupplierRow) => s.status === 'approved' && !!s.changes_pending && !!s.submitted_at && (!s.approved_at || s.submitted_at > s.approved_at);

async function decide(c: Context<AppEnv>, kind: 'approve' | 'reject' | 'suspend' | 'reinstate') {
  const st = requireStaff(c, 'suppliers.decide');
  const db = c.env.DB;
  const company = c.req.param('company')!;
  const s = await supplierRow(db, company);
  if (kind !== 'suspend') await assertNoConflict(db, st, company);
  const input = await body(c, z.object({ note: z.string().trim().max(1000).default('') }));
  if ((kind === 'reject' || kind === 'suspend' || kind === 'reinstate') && input.note.length < 3) throw new HttpError(400, 'Give the reason: the business is told it.');
  const t = now();
  const stmts: D1PreparedStatement[] = [];
  let decision: string;
  let status: SupplierStatus = s.status as SupplierStatus;
  let summary: string;
  if (kind === 'approve') {
    if (s.status !== 'submitted' && !changesWaiting(s)) throw new HttpError(409, 'Only a submitted profile, or changes submitted for review, can be approved.', { code: 'NOT_SUBMITTED' });
    const identity = await db.prepare("SELECT COUNT(*) AS n FROM mkt_checks WHERE company_id = ? AND area = 'identity' AND result = 'passed' AND revoked_at IS NULL AND (valid_until IS NULL OR valid_until >= ?)").bind(company, today()).first<{ n: number }>();
    if (!Number(identity?.n ?? 0)) throw new HttpError(409, 'Record at least one passed business identity check first.', { code: 'IDENTITY_CHECK_REQUIRED' });
    decision = s.status === 'submitted' ? 'approved' : 'changes_approved';
    status = 'approved';
    const pub = await publishStmts(db, company, st.userId, t);
    stmts.push(...pub.stmts);
    stmts.push(db.prepare("UPDATE mkt_suppliers SET status = 'approved', changes_pending = 0, decided_at = ?, decided_by = ?, decision = ?, decision_note = ?, approved_at = ?, updated_at = ? WHERE company_id = ?").bind(t, st.userId, decision, input.note, t, t, company));
    summary = decision === 'approved' ? `${s.display_name} approved and listed (version ${pub.version})` : `Changes to ${s.display_name} approved (version ${pub.version})`;
  } else if (kind === 'reject') {
    if (s.status === 'submitted') {
      decision = 'rejected';
      status = 'rejected';
      stmts.push(db.prepare("UPDATE mkt_suppliers SET status = 'rejected', decided_at = ?, decided_by = ?, decision = 'rejected', decision_note = ?, updated_at = ? WHERE company_id = ? AND status = 'submitted'").bind(t, st.userId, input.note, t, company));
      summary = `${s.display_name} not approved`;
    } else if (changesWaiting(s)) {
      decision = 'changes_rejected';
      stmts.push(db.prepare('UPDATE mkt_suppliers SET submitted_at = NULL, decided_at = ?, decided_by = ?, decision = ?, decision_note = ?, updated_at = ? WHERE company_id = ?').bind(t, st.userId, decision, input.note, t, company));
      summary = `Changes to ${s.display_name} not approved: the listed profile stays as it was`;
    } else throw new HttpError(409, 'Nothing is waiting for review.', { code: 'NOT_SUBMITTED' });
  } else if (kind === 'suspend') {
    if (s.status !== 'approved' && s.status !== 'submitted') throw new HttpError(409, 'Only a listed or submitted profile can be suspended.');
    decision = 'suspended';
    status = 'suspended';
    stmts.push(db.prepare("UPDATE mkt_suppliers SET status = 'suspended', decided_at = ?, decided_by = ?, decision = 'suspended', decision_note = ?, updated_at = ? WHERE company_id = ?").bind(t, st.userId, input.note, t, company));
    summary = `${s.display_name} suspended by BIZOMAT: hidden from the Marketplace`;
  } else {
    if (s.status !== 'suspended') throw new HttpError(409, 'Only a suspended profile can be reinstated.');
    const pub = await db.prepare('SELECT 1 FROM mkt_published WHERE company_id = ?').bind(company).first();
    status = pub ? 'approved' : 'draft';
    decision = 'reinstated';
    stmts.push(db.prepare('UPDATE mkt_suppliers SET status = ?, decided_at = ?, decided_by = ?, decision = ?, decision_note = ?, updated_at = ? WHERE company_id = ?').bind(status, t, st.userId, decision, input.note, t, company));
    summary = `${s.display_name} reinstated${pub ? ': listed again as last approved' : ''}`;
  }
  stmts.push(mktEventStmt(db, { ...asStaff(st), companyId: company, area: 'supplier', action: `supplier.${decision}`, entityType: 'supplier', entityId: company, summary, before: { status: s.status }, after: { status, note: input.note }, at: t }));
  stmts.push(auditStmt(db, { actorId: st.userId, action: `marketplace.supplier_${decision}`, targetType: 'company', targetId: company, metadata: { from: s.status, to: status }, ip: clientIp(c) }));
  await db.batch(stmts);
  await notify(c.env, { companyId: company, area: 'supplier', kind: `supplier_${decision}`, entityId: company, title: `BIZOMAT Marketplace: ${summary}`, body: input.note || undefined, link: `/c/${company}/marketplace`, dedupe: `decision:${company}:${t}` });
  return c.json({ supplier: supplierDTO(await supplierRow(db, company)) });
}

/**
 * More information required: a submitted application goes back to the business (status draft) with a note it sees.
 * It edits and submits again; the request and the resubmission are in the history.
 */
staffRoutes.post('/suppliers/:company/request-info', async (c) => {
  const st = requireStaff(c, 'suppliers.decide');
  const db = c.env.DB;
  const company = c.req.param('company');
  const s = await supplierRow(db, company);
  await assertNoConflict(db, st, company);
  const input = await body(c, z.object({ note: z.string().trim().min(10, 'Say what the business needs to add or change').max(1000) }));
  if (s.status !== 'submitted') throw new HttpError(409, 'Only a submitted application goes back for more information.', { code: 'NOT_SUBMITTED' });
  const t = now();
  await db.batch([
    db.prepare("UPDATE mkt_suppliers SET status = 'draft', info_request = ?, info_requested_at = ?, info_requested_by = ?, updated_at = ? WHERE company_id = ? AND status = 'submitted'").bind(input.note, t, st.userId, t, company),
    mktEventStmt(db, { ...asStaff(st), companyId: company, area: 'supplier', action: 'supplier.info_requested', entityType: 'supplier', entityId: company, summary: `More information requested: ${input.note}`.slice(0, 500), before: { status: s.status }, after: { status: 'draft' }, at: t }),
    auditStmt(db, { actorId: st.userId, action: 'marketplace.supplier_info_requested', targetType: 'company', targetId: company, ip: clientIp(c) }),
  ]);
  await notify(c.env, { companyId: company, area: 'supplier', kind: 'supplier_info_required', entityId: company, title: 'BIZOMAT needs more information about your supplier application', body: input.note, link: `/c/${company}/marketplace`, dedupe: `info:${company}:${t}`, roles: ['owner', 'admin'] }).catch(() => undefined);
  return c.json({ supplier: supplierDTO(await supplierRow(db, company)) });
});

/** Looks the business up on its register again (ABN Lookup or Companies House, where set up): never a rejection. */
staffRoutes.post('/suppliers/:company/identity-lookup', async (c) => {
  const st = requireStaff(c, 'checks.record');
  const db = c.env.DB;
  const company = c.req.param('company');
  await supplierRow(db, company);
  await assertNoConflict(db, st, company);
  await rateLimit(db, `mkt-lookup:${company}`, 10, 3_600_000);
  return c.json({ result: await runIdentityLookup(c.env, company, st.userId) });
});

staffRoutes.post('/suppliers/:company/approve', (c) => decide(c, 'approve'));
staffRoutes.post('/suppliers/:company/reject', (c) => decide(c, 'reject'));
staffRoutes.post('/suppliers/:company/suspend', (c) => decide(c, 'suspend'));
staffRoutes.post('/suppliers/:company/reinstate', (c) => decide(c, 'reinstate'));

// ------------------------------------------------------------------ listings

staffRoutes.get('/listings', async (c) => {
  requireStaff(c, 'suppliers.view');
  const status = c.req.query('status') ?? 'published';
  const rows = await c.env.DB
    .prepare('SELECT l.*, s.display_name FROM mkt_listings l JOIN mkt_suppliers s ON s.company_id = l.company_id WHERE l.status = ? ORDER BY l.updated_at DESC LIMIT 300')
    .bind(['draft', 'published', 'removed'].includes(status) ? status : 'published')
    .all<any>();
  return c.json({ listings: rows.results.map((r) => ({ ...listingDTO(r), companyId: r.company_id, supplier: r.display_name })) });
});

staffRoutes.post('/listings/:company/:id/:action{remove|restore}', async (c) => {
  const st = requireStaff(c, 'listings.moderate');
  const db = c.env.DB;
  const company = c.req.param('company');
  const action = c.req.param('action');
  const l = await db.prepare('SELECT * FROM mkt_listings WHERE company_id = ? AND id = ?').bind(company, c.req.param('id')).first<any>();
  if (!l) throw notFound('Listing');
  const input = await body(c, z.object({ reason: z.string().trim().min(3, 'Give the reason').max(500) }));
  const t = now();
  if (action === 'remove') {
    if (l.status === 'removed' && l.removed_by_admin) return c.json({ listing: listingDTO(l) });
    await db.batch([
      db.prepare("UPDATE mkt_listings SET status = 'removed', removed_at = ?, removed_by = ?, removed_by_admin = 1, removed_reason = ?, updated_at = ? WHERE company_id = ? AND id = ?").bind(t, st.userId, input.reason, t, company, l.id),
      mktEventStmt(db, { ...asStaff(st), companyId: company, area: 'supplier', action: 'listing.removed_by_staff', entityType: 'listing', entityId: l.id, summary: `Listing removed by BIZOMAT: ${l.title}`, before: { status: l.status }, after: { reason: input.reason }, at: t }),
      auditStmt(db, { actorId: st.userId, action: 'marketplace.listing_removed', targetType: 'company', targetId: company, metadata: { listingId: l.id }, ip: clientIp(c) }),
    ]);
    await notify(c.env, { companyId: company, area: 'supplier', kind: 'listing_removed', entityId: l.id, title: `BIZOMAT removed your listing: ${l.title}`, body: input.reason, link: `/c/${company}/marketplace/listings`, dedupe: `listing-removed:${l.id}:${t}`, roles: ['owner', 'admin', 'manager'] });
  } else {
    if (!(l.status === 'removed' && l.removed_by_admin)) throw new HttpError(409, 'Only a listing BIZOMAT removed can be restored.');
    await db.batch([
      db.prepare("UPDATE mkt_listings SET status = 'draft', removed_at = NULL, removed_by = NULL, removed_by_admin = 0, removed_reason = '', updated_at = ? WHERE company_id = ? AND id = ?").bind(t, company, l.id),
      mktEventStmt(db, { ...asStaff(st), companyId: company, area: 'supplier', action: 'listing.restored_by_staff', entityType: 'listing', entityId: l.id, summary: `Listing restored as a draft by BIZOMAT: ${l.title}`, after: { reason: input.reason }, at: t }),
      auditStmt(db, { actorId: st.userId, action: 'marketplace.listing_restored', targetType: 'company', targetId: company, metadata: { listingId: l.id }, ip: clientIp(c) }),
    ]);
  }
  return c.json({ listing: listingDTO((await db.prepare('SELECT * FROM mkt_listings WHERE company_id = ? AND id = ?').bind(company, l.id).first())!) });
});

// ------------------------------------------------------------------ categories

staffRoutes.get('/categories', async (c) => {
  requireStaff(c, 'suppliers.view');
  return c.json({ categories: categoryTree(await categoryRows(c.env.DB), { archived: true }) });
});

staffRoutes.post('/categories', async (c) => {
  const st = requireStaff(c, 'categories.manage');
  const db = c.env.DB;
  const input = await body(c, z.object({ id: z.string().regex(/^[a-z0-9-]{2,60}$/, 'Use lower-case letters, digits and hyphens'), name: z.string().trim().min(2).max(80), parentId: z.string().max(60).nullable().default(null) }));
  if (await db.prepare('SELECT 1 FROM mkt_categories WHERE id = ?').bind(input.id).first()) throw new HttpError(409, 'That id is taken (ids are never re-used).');
  if (input.parentId) {
    const p = await db.prepare('SELECT parent_id FROM mkt_categories WHERE id = ?').bind(input.parentId).first<{ parent_id: string | null }>();
    if (!p) throw new HttpError(400, 'Unknown parent category');
    if (p.parent_id) throw new HttpError(400, 'Categories have two levels: choose a top-level parent.');
  }
  const pos = await db.prepare('SELECT COALESCE(MAX(position), 0) + 1 AS n FROM mkt_categories WHERE parent_id IS ?').bind(input.parentId).first<{ n: number }>();
  const t = now();
  await db.batch([
    db.prepare('INSERT INTO mkt_categories (id, parent_id, name, position, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(input.id, input.parentId, input.name, Number(pos?.n ?? 1), st.userId, t, t),
    mktEventStmt(db, { ...asStaff(st), companyId: null, area: 'admin', action: 'category.created', entityType: 'category', entityId: input.id, summary: `Category added: ${input.name}`, after: input, at: t }),
  ]);
  return c.json({ categories: categoryTree(await categoryRows(db), { archived: true }) }, 201);
});

staffRoutes.put('/categories/:id', async (c) => {
  const st = requireStaff(c, 'categories.manage');
  const db = c.env.DB;
  const cur = await db.prepare('SELECT * FROM mkt_categories WHERE id = ?').bind(c.req.param('id')).first<any>();
  if (!cur) throw notFound('Category');
  const input = await body(c, z.object({ name: z.string().trim().min(2).max(80), archived: z.boolean().default(false), position: z.number().int().min(0).max(1000).optional() }));
  const t = now();
  await db.batch([
    db.prepare('UPDATE mkt_categories SET name = ?, archived_at = ?, position = ?, updated_at = ? WHERE id = ?').bind(input.name, input.archived ? (cur.archived_at ?? t) : null, input.position ?? cur.position, t, cur.id),
    mktEventStmt(db, { ...asStaff(st), companyId: null, area: 'admin', action: 'category.changed', entityType: 'category', entityId: cur.id, summary: `Category changed: ${input.name}${input.archived ? ' (archived)' : ''}`, before: { name: cur.name, archived: !!cur.archived_at }, after: input, at: t }),
  ]);
  return c.json({ categories: categoryTree(await categoryRows(db), { archived: true }) });
});

// ------------------------------------------------------------------ requests for quotation

staffRoutes.get('/rfqs', async (c) => {
  requireStaff(c, 'rfqs.view');
  const status = c.req.query('status') ?? '';
  const view = c.req.query('view') ?? '';
  const where: string[] = [];
  const args: unknown[] = [];
  if (status) {
    where.push('r.status = ?');
    args.push(status);
  }
  // Incomplete or stalled: drafts left for two weeks, or sent requests past their reply date with no response.
  if (view === 'incomplete') {
    where.push("((r.status = 'draft' AND r.updated_at < ?) OR (r.status = 'sent' AND r.reply_by < ? AND NOT EXISTS (SELECT 1 FROM mkt_rfq_invitations i2 WHERE i2.company_id = r.company_id AND i2.rfq_id = r.id AND i2.status IN ('quoted', 'declined', 'withdrawn'))))");
    args.push(now() - 14 * 86_400_000, today());
  }
  if (view === 'held') where.push("r.status = 'submitted'");
  if (view === 'reported') where.push("EXISTS (SELECT 1 FROM mkt_reports p WHERE p.target_type = 'rfq' AND p.target_id = r.id AND p.status IN ('open', 'investigating'))");
  const rows = await c.env.DB
    .prepare(
      `SELECT r.id, r.company_id, r.reference, r.title, r.status, r.review_reasons_json, r.submitted_at, r.sent_at, r.reply_by, r.expires_on, r.outcome, r.updated_at, cc.name AS buyer,
              (SELECT COUNT(*) FROM mkt_rfq_invitations i WHERE i.company_id = r.company_id AND i.rfq_id = r.id) AS invited,
              (SELECT COUNT(*) FROM mkt_rfq_invitations i WHERE i.company_id = r.company_id AND i.rfq_id = r.id AND i.status IN ('quoted', 'declined', 'withdrawn')) AS responded,
              (SELECT COUNT(*) FROM mkt_reports p WHERE p.target_type = 'rfq' AND p.target_id = r.id) AS reports
         FROM mkt_rfqs r LEFT JOIN co_companies cc ON cc.id = r.company_id ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY r.updated_at DESC LIMIT 300`,
    )
    .bind(...args)
    .all<any>();
  return c.json({ rfqs: rows.results.map((r) => ({ id: r.id, companyId: r.company_id, reference: r.reference, title: r.title, buyer: r.buyer, status: r.status, reviewReasons: parseJson<string[]>(r.review_reasons_json, []), submittedAt: r.submitted_at, sentAt: r.sent_at, replyBy: r.reply_by, expiresOn: r.expires_on, outcome: r.outcome, invited: Number(r.invited), responded: Number(r.responded), reports: Number(r.reports), updatedAt: r.updated_at })) });
});

/** One request as support sees it: the record, who was invited and where each stands, notifications and access. The
 * suppliers' prices stay out of it unless the staff member is a Marketplace Admin investigating a report. */
staffRoutes.get('/rfqs/:id', async (c) => {
  const st = requireStaff(c, 'rfqs.view');
  const db = c.env.DB;
  const r = await db.prepare('SELECT * FROM mkt_rfqs WHERE id = ?').bind(c.req.param('id')).first<RfqRow>();
  if (!r) throw notFound('Request');
  const [inv, files, notes, access, events, reports, quotes] = await Promise.all([
    db.prepare('SELECT i.*, s.display_name FROM mkt_rfq_invitations i LEFT JOIN mkt_suppliers s ON s.company_id = i.supplier_company_id WHERE i.company_id = ? AND i.rfq_id = ?').bind(r.company_id, r.id).all<any>(),
    db.prepare('SELECT f.id, f.kind, f.title, f.owner_company_id, f.supplier_company_id, f.uploaded_at, f.removed_at, d.file_name, d.size, d.scan_status FROM mkt_rfq_files f JOIN company_evidence d ON d.id = f.document_id WHERE f.company_id = ? AND f.rfq_id = ?').bind(r.company_id, r.id).all<any>(),
    db.prepare('SELECT n.*, u.name AS user_name, o.status AS email_status, o.last_error FROM mkt_notifications n LEFT JOIN users u ON u.id = n.user_id LEFT JOIN email_outbox o ON o.idempotency_key = n.email_key WHERE n.entity_id = ? ORDER BY n.created_at DESC LIMIT 200').bind(r.id).all<any>(),
    db.prepare("SELECT a.*, u.name AS user_name FROM mkt_file_access a LEFT JOIN users u ON u.id = a.user_id WHERE a.company_id = ? AND a.file_kind = 'rfq' AND a.file_id IN (SELECT id FROM mkt_rfq_files WHERE company_id = ? AND rfq_id = ?) ORDER BY a.created_at DESC LIMIT 200").bind(r.company_id, r.company_id, r.id).all<any>(),
    db.prepare("SELECT id, actor_name, actor_kind, action, entity_type, entity_id, summary, created_at FROM mkt_events WHERE company_id = ? AND area = 'rfq' AND (entity_id = ? OR entity_id IN (SELECT id FROM mkt_quotes WHERE company_id = ? AND rfq_id = ?) OR entity_id IN (SELECT id FROM mkt_rfq_files WHERE company_id = ? AND rfq_id = ?)) ORDER BY created_at DESC LIMIT 300").bind(r.company_id, r.id, r.company_id, r.id, r.company_id, r.id).all<any>(),
    db.prepare("SELECT id, reason, status, details, created_at FROM mkt_reports WHERE target_type = 'rfq' AND target_id = ? ORDER BY created_at DESC").bind(r.id).all<any>(),
    db.prepare('SELECT * FROM mkt_quotes WHERE company_id = ? AND rfq_id = ? ORDER BY supplier_company_id, version DESC').bind(r.company_id, r.id).all<any>(),
  ]);
  const prices = st.roles.includes('super_admin') || st.roles.includes('marketplace_admin');
  return c.json({
    rfq: { id: r.id, companyId: r.company_id, reference: r.reference, title: r.title, description: r.description, technicalRequirements: r.technical_requirements, status: r.status, reviewReasons: parseJson<string[]>(r.review_reasons_json, []), submittedAt: r.submitted_at, sentAt: r.sent_at, replyBy: r.reply_by, expiresOn: r.expires_on, outcome: r.outcome, cancelReason: r.cancel_reason },
    invitations: inv.results.map((i) => ({ supplierCompanyId: i.supplier_company_id, supplier: i.display_name, status: i.status, invitedAt: i.invited_at, viewedAt: i.viewed_at, respondedAt: i.responded_at })),
    files: files.results.map((f) => ({ id: f.id, kind: f.kind, title: f.title, fileName: f.file_name, size: f.size, scanStatus: f.scan_status, fromBuyer: f.owner_company_id === r.company_id, supplierCompanyId: f.supplier_company_id, uploadedAt: f.uploaded_at, removedAt: f.removed_at })),
    quotes: quotes.results.map((q) => (prices ? quoteDTO(q) : { id: q.id, supplierCompanyId: q.supplier_company_id, version: q.version, status: q.status, submittedAt: q.submitted_at })),
    notifications: notes.results.map((n) => ({ id: n.id, companyId: n.company_id, user: n.user_name, kind: n.kind, channel: n.channel, status: n.status, detail: n.detail, emailStatus: n.email_status ?? null, emailError: n.last_error ?? null, at: n.created_at })),
    access: access.results.map((a) => ({ fileId: a.file_id, user: a.user_name, role: a.actor_role, action: a.action, detail: a.detail, at: a.created_at })),
    events: events.results.map(eventDTO),
    reports: reports.results,
  });
});

staffRoutes.post('/rfqs/:id/:action{release|reject}', async (c) => {
  const st = requireStaff(c, 'rfqs.moderate');
  const db = c.env.DB;
  const r = await db.prepare('SELECT * FROM mkt_rfqs WHERE id = ?').bind(c.req.param('id')).first<RfqRow>();
  if (!r) throw notFound('Request');
  if (r.status !== 'submitted') throw new HttpError(409, 'Only a request held for review can be released or rejected.');
  await assertNoConflict(db, st, r.company_id);
  const input = await body(c, z.object({ note: z.string().trim().max(500).default('') }));
  const t = now();
  if (c.req.param('action') === 'release') {
    await db.batch([
      db.prepare('UPDATE mkt_rfqs SET released_at = ?, released_by = ?, updated_at = ? WHERE company_id = ? AND id = ?').bind(t, st.userId, t, r.company_id, r.id),
      mktEventStmt(db, { ...asStaff(st), companyId: r.company_id, area: 'rfq', action: 'rfq.released', entityType: 'rfq', entityId: r.id, summary: `${r.reference} released by BIZOMAT after review`, after: { note: input.note }, at: t }),
      auditStmt(db, { actorId: st.userId, action: 'marketplace.rfq_released', targetType: 'company', targetId: r.company_id, metadata: { rfqId: r.id }, ip: clientIp(c) }),
    ]);
    await sendRfq(c.env, r, { id: st.userId, name: st.userName, kind: 'admin' }, t);
  } else {
    if (input.note.length < 3) throw new HttpError(400, 'Give the reason: the buyer is told it.');
    await db.batch([
      db.prepare("UPDATE mkt_rfqs SET status = 'cancelled', cancelled_at = ?, cancelled_by = ?, cancel_reason = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status = 'submitted'").bind(t, st.userId, `Not sent by BIZOMAT: ${input.note}`.slice(0, 500), t, r.company_id, r.id),
      mktEventStmt(db, { ...asStaff(st), companyId: r.company_id, area: 'rfq', action: 'rfq.rejected_by_staff', entityType: 'rfq', entityId: r.id, summary: `${r.reference} not sent: rejected by BIZOMAT after review`, after: { note: input.note }, at: t }),
      auditStmt(db, { actorId: st.userId, action: 'marketplace.rfq_rejected', targetType: 'company', targetId: r.company_id, metadata: { rfqId: r.id }, ip: clientIp(c) }),
    ]);
    await notify(c.env, { companyId: r.company_id, area: 'rfq', kind: 'rfq_rejected', entityId: r.id, title: `BIZOMAT did not send request ${r.reference}`, body: input.note, link: `/c/${r.company_id}/marketplace/rfqs/${r.id}`, dedupe: `rfq-rejected:${r.id}`, userIds: [r.created_by] });
  }
  return c.json({ ok: true });
});

/** Support opens a request's document only with a reason (recorded with the access). */
staffRoutes.post('/rfqs/:id/files/:fid/link', async (c) => {
  const st = requireStaff(c, 'rfq_documents.open');
  const db = c.env.DB;
  const input = await body(c, z.object({ reason: z.string().trim().min(5, 'Say why you need to open it').max(300) }));
  const f = await db.prepare('SELECT f.id, f.company_id, d.scan_status FROM mkt_rfq_files f JOIN company_evidence d ON d.id = f.document_id WHERE f.rfq_id = ? AND f.id = ? AND f.removed_at IS NULL').bind(c.req.param('id'), c.req.param('fid')).first<{ id: string; company_id: string; scan_status: string }>();
  if (!f) throw notFound('Document');
  const link = await makeLink(c, { fileId: f.id, fileKind: 'rfq', companyId: f.company_id, role: 'staff', scanStatus: f.scan_status, detail: `Support: ${input.reason}` });
  await db.batch([
    auditStmt(db, { actorId: st.userId, action: 'marketplace.rfq_document_opened', targetType: 'company', targetId: f.company_id, metadata: { fileId: f.id, reason: input.reason }, ip: clientIp(c) }),
    mktEventStmt(db, { ...asStaff(st), companyId: f.company_id, area: 'rfq', action: 'rfq.document_opened_by_staff', entityType: 'rfq_file', entityId: f.id, summary: 'A request document was opened by BIZOMAT support', after: { reason: input.reason } }),
  ]);
  return c.json(link);
});

// ------------------------------------------------------------------ complaints

staffRoutes.get('/complaints', async (c) => {
  requireStaff(c, 'complaints.view');
  const status = c.req.query('status') ?? '';
  const rows = await c.env.DB
    .prepare(
      `SELECT p.*, u.name AS reporter, a.name AS assignee, cc.name AS company_name FROM mkt_reports p LEFT JOIN users u ON u.id = p.reporter_user_id LEFT JOIN users a ON a.id = p.assigned_to LEFT JOIN co_companies cc ON cc.id = p.company_id
        ${status ? 'WHERE p.status = ?' : ''} ORDER BY CASE p.status WHEN 'open' THEN 0 WHEN 'investigating' THEN 1 ELSE 2 END, p.created_at DESC LIMIT 300`,
    )
    .bind(...(status ? [status] : []))
    .all<any>();
  return c.json({ complaints: rows.results.map((p) => ({ id: p.id, targetType: p.target_type, targetId: p.target_id, companyId: p.company_id, companyName: p.company_name, reason: p.reason, details: p.details, status: p.status, reporter: p.reporter, assignee: p.assignee, resolution: p.resolution, createdAt: p.created_at, resolvedAt: p.resolved_at })) });
});

staffRoutes.put('/complaints/:id', async (c) => {
  const st = requireStaff(c, 'complaints.handle');
  const db = c.env.DB;
  const p = await db.prepare('SELECT * FROM mkt_reports WHERE id = ?').bind(c.req.param('id')).first<any>();
  if (!p) throw notFound('Complaint');
  const input = await body(c, z.object({ status: z.enum(['open', 'investigating', 'resolved', 'dismissed']), resolution: z.string().trim().max(2000).default(''), assignToMe: z.boolean().default(false) }));
  const closing = input.status === 'resolved' || input.status === 'dismissed';
  if (closing && input.resolution.length < 3) throw new HttpError(400, 'Record what was done.');
  const t = now();
  await db.batch([
    db
      .prepare('UPDATE mkt_reports SET status = ?, resolution = ?, assigned_to = COALESCE(?, assigned_to), resolved_by = ?, resolved_at = ?, updated_at = ? WHERE id = ?')
      .bind(input.status, input.resolution, input.assignToMe ? st.userId : null, closing ? st.userId : null, closing ? t : null, t, p.id),
    mktEventStmt(db, { ...asStaff(st), companyId: p.company_id, area: p.target_type === 'rfq' || p.target_type === 'quote' ? 'rfq' : 'supplier', action: 'complaint.updated', entityType: 'report', entityId: p.id, summary: `Complaint ${input.status}`, before: { status: p.status }, after: { status: input.status }, at: t }),
  ]);
  return c.json({ ok: true });
});

// ------------------------------------------------------------------ notifications, document access, organisations

staffRoutes.get('/notifications', async (c) => {
  requireStaff(c, 'notifications.view');
  const status = c.req.query('status') ?? '';
  const rows = await c.env.DB
    .prepare(
      `SELECT n.*, u.name AS user_name, cc.name AS company_name, o.status AS email_status, o.last_error FROM mkt_notifications n LEFT JOIN users u ON u.id = n.user_id
         LEFT JOIN co_companies cc ON cc.id = n.company_id LEFT JOIN email_outbox o ON o.idempotency_key = n.email_key ${status === 'pending' ? "WHERE n.status = 'queued' AND o.status IN ('queued', 'deferred', 'sending')" : status ? 'WHERE n.status = ?' : ''} ORDER BY n.created_at DESC LIMIT 300`,
    )
    .bind(...(status && status !== 'pending' ? [status] : []))
    .all<any>();
  const counts = await c.env.DB.prepare('SELECT channel, status, COUNT(*) AS n FROM mkt_notifications GROUP BY channel, status').all<{ channel: string; status: string; n: number }>();
  return c.json({
    counts: counts.results.map((r) => ({ channel: r.channel, status: r.status, n: Number(r.n) })),
    notifications: rows.results.map((n) => ({ id: n.id, companyId: n.company_id, company: n.company_name, user: n.user_name, area: n.area, kind: n.kind, category: categoryOf(n.kind), title: n.title, entityId: n.entity_id, channel: n.channel, status: n.status, detail: n.detail, emailStatus: n.email_status ?? null, emailError: n.last_error ?? null, retryOf: n.retry_of ?? null, retryable: n.channel === 'email' && !!n.title && ((n.status === 'failed' && !/bounced|blocked|not valid/.test(n.detail ?? '')) || (n.status === 'queued' && n.email_status === 'failed')), at: n.created_at })),
  });
});

// ------------------------------------------------------------------ notification settings and retries

/** The notification settings: email by category, the daily limits and the reminders (notify-settings.ts). */
staffRoutes.get('/notification-settings', async (c) => {
  requireStaff(c, 'notifications.view');
  const db = c.env.DB;
  return c.json({ settings: await notifySettings(db), categories: NOTIFY_CATEGORY_KEYS.map((k) => ({ key: k, ...NOTIFY_CATEGORIES[k] })), ceiling: PLATFORM_EMAIL_CEILING, emailSwitch: await flagOn(db, 'marketplace_email').catch(() => false) });
});

staffRoutes.put('/notification-settings', async (c) => {
  const st = requireStaff(c, 'notifications.manage');
  const db = c.env.DB;
  const limit = (max: number) => z.number().int().min(0).max(max);
  const input = await body(
    c,
    z.object({
      categories: z.object(Object.fromEntries(NOTIFY_CATEGORY_KEYS.map((k) => [k, z.boolean()])) as Record<(typeof NOTIFY_CATEGORY_KEYS)[number], z.ZodBoolean>),
      limits: z.object({ perPersonPerDay: limit(100), perCompanyPerDay: limit(PLATFORM_EMAIL_CEILING), platformPerDay: limit(PLATFORM_EMAIL_CEILING - 50) }),
      reminders: z.object({ replyByDays: z.number().int().min(0).max(14), evidenceExpiryDays: z.array(z.number().int().min(1).max(120)).max(4) }),
      reason: z.string().trim().min(3, 'Say why the settings change').max(300),
    }),
  );
  const before = await notifySettings(db);
  const { reason, ...settings } = input;
  await saveNotifySettings(db, settings);
  await db.batch([
    mktEventStmt(db, { companyId: null, area: 'admin', actorId: st.userId, actorName: st.userName, actorKind: 'admin', action: 'notifications.settings_changed', entityType: 'settings', entityId: 'notifications', summary: `Notification settings changed: ${reason}`.slice(0, 500), before, after: settings }),
    auditStmt(db, { actorId: st.userId, action: 'marketplace.notification_settings', targetType: 'platform', targetId: 'marketplace', metadata: { reason } }),
  ]);
  return c.json({ settings: await notifySettings(db) });
});

/**
 * Sends again an email that failed to queue or that the provider finally refused. Not for an address that bounced or
 * is invalid, nor for an email that was never meant to go (switched off, opted out, over a limit); at most three
 * retries of one notification; the person must still be an active member, and every rule of notify() is checked again.
 */
staffRoutes.post('/notifications/:id/retry', async (c) => {
  const st = requireStaff(c, 'notifications.retry');
  const db = c.env.DB;
  const n = await db
    .prepare("SELECT n.*, o.status AS outbox_status FROM mkt_notifications n LEFT JOIN email_outbox o ON o.idempotency_key = n.email_key WHERE n.id = ? AND n.channel = 'email'")
    .bind(c.req.param('id'))
    .first<any>();
  if (!n) throw notFound('Notification');
  const failedToQueue = n.status === 'failed' && !/bounced|blocked|not valid/.test(n.detail ?? '');
  const failedInOutbox = n.status === 'queued' && n.outbox_status === 'failed';
  if (!failedToQueue && !failedInOutbox) throw new HttpError(409, 'Only an email that failed can be sent again (not one that bounced, was switched off, opted out or over a limit).', { code: 'NOT_RETRYABLE' });
  if (!n.title || !n.link) throw new HttpError(409, 'This notification was recorded before retries were possible.', { code: 'NOT_RETRYABLE' });
  const tries = Number((await db.prepare('SELECT COUNT(*) AS n FROM mkt_notifications WHERE retry_of = ?').bind(n.id).first<{ n: number }>())?.n ?? 0);
  if (tries >= 3) throw new HttpError(409, 'This email has been tried three times already.', { code: 'RETRY_LIMIT' });
  const person = (await recipientsOf(db, n.company_id, ['owner', 'admin', 'manager', 'employee', 'read_only'], [])).find((p) => p.id === n.user_id);
  if (!person) throw new HttpError(409, 'The person is no longer an active member of the company.', { code: 'NOT_A_MEMBER' });
  const category = categoryOf(n.kind);
  if (!(await flagOn(db, 'marketplace_email', { companyId: n.company_id }))) throw new HttpError(409, 'Marketplace email is switched off for this company.', { code: 'EMAIL_OFF' });
  if (!(await notifySettings(db)).categories[category]) throw new HttpError(409, 'Email for this category is switched off.', { code: 'EMAIL_OFF' });
  if ((await emailOptedOut(db, [person.id], category)).has(person.id)) throw new HttpError(409, 'The person turned off emails of this kind.', { code: 'OPTED_OUT' });
  const key = `${n.email_key ?? `mkt:retry:${n.id}`}:retry:${tries + 1}`.slice(0, 300);
  const r = await queueMarketplaceEmail(c.env, { to: person, title: n.title, link: n.link, kind: n.kind, key });
  await db.batch([
    await recordStmt(c.env, { companyId: n.company_id, userId: person.id, area: n.area, kind: n.kind, entityId: n.entity_id, channel: 'email', status: r.status, detail: r.detail, emailKey: key, title: n.title, link: n.link, retryOf: n.id }),
    mktEventStmt(db, { companyId: n.company_id, area: 'admin', actorId: st.userId, actorName: st.userName, actorKind: 'admin', action: 'notifications.retried', entityType: 'notification', entityId: n.id, summary: `Email sent again (attempt ${tries + 2}): ${r.status}` }),
  ]);
  return c.json({ status: r.status, detail: r.detail ?? null });
});

staffRoutes.get('/access-log', async (c) => {
  requireStaff(c, 'access_log.view');
  const action = c.req.query('action') ?? '';
  const company = c.req.query('company') ?? '';
  const where: string[] = [];
  const args: unknown[] = [];
  if (action) {
    where.push('a.action = ?');
    args.push(action);
  }
  if (company) {
    where.push('a.company_id = ?');
    args.push(company);
  }
  const rows = await c.env.DB
    .prepare(`SELECT a.*, u.name AS user_name, u.email FROM mkt_file_access a LEFT JOIN users u ON u.id = a.user_id ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY a.created_at DESC LIMIT 500`)
    .bind(...args)
    .all<any>();
  return c.json({ access: rows.results.map((a) => ({ id: a.id, fileId: a.file_id, fileKind: a.file_kind, companyId: a.company_id, user: a.user_name, email: a.email, role: a.actor_role, action: a.action, detail: a.detail, ip: a.ip, at: a.created_at })) });
});

/** An organisation's people and their company roles (read only: the company's owner changes them in the company). */
staffRoutes.get('/organisations/:company', async (c) => {
  requireStaff(c, 'organisations.view');
  const db = c.env.DB;
  const id = c.req.param('company');
  const co = await db.prepare('SELECT id, name, legal_name, abn, abn_status, suspended_at, created_at FROM co_companies WHERE id = ?').bind(id).first<any>();
  if (!co) throw notFound('Organisation');
  const people = await db.prepare('SELECT m.role, m.joined_at, u.name, u.email, u.disabled_at FROM co_members m JOIN users u ON u.id = m.user_id WHERE m.company_id = ? ORDER BY m.role, u.name').bind(id).all<any>();
  const supplier = await db.prepare('SELECT status FROM mkt_suppliers WHERE company_id = ?').bind(id).first<{ status: string }>();
  const rfqs = await db.prepare('SELECT status, COUNT(*) AS n FROM mkt_rfqs WHERE company_id = ? GROUP BY status').bind(id).all<{ status: string; n: number }>();
  return c.json({
    organisation: co,
    supplierStatus: supplier?.status ?? null,
    rfqs: Object.fromEntries(rfqs.results.map((r) => [r.status, Number(r.n)])),
    people: people.results.map((p) => ({ name: p.name, email: p.email, role: p.role, joinedAt: p.joined_at, disabled: !!p.disabled_at, marketplace: p.role === 'owner' || p.role === 'admin' ? 'Manages the profile, documents and submissions' : p.role === 'manager' ? 'Edits the profile, listings and requests' : 'Reads only' })),
  });
});

// ------------------------------------------------------------------ audit log search

staffRoutes.get('/audit', async (c) => {
  requireStaff(c, 'audit.search');
  const q = (c.req.query('q') ?? '').trim().slice(0, 100);
  const area = c.req.query('area') ?? '';
  const company = c.req.query('company') ?? '';
  const from = Number(c.req.query('from') ?? 0) || 0;
  const to = Number(c.req.query('to') ?? 0) || 0;
  const where: string[] = [];
  const args: unknown[] = [];
  if (q) {
    where.push('(e.summary LIKE ? OR e.action LIKE ? OR e.actor_name LIKE ?)');
    args.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (area) {
    where.push('e.area = ?');
    args.push(area);
  }
  if (company) {
    where.push('e.company_id = ?');
    args.push(company);
  }
  if (from) {
    where.push('e.created_at >= ?');
    args.push(from);
  }
  if (to) {
    where.push('e.created_at <= ?');
    args.push(to);
  }
  const rows = await c.env.DB
    .prepare(`SELECT e.id, e.company_id, e.area, e.actor_name, e.actor_kind, e.action, e.entity_type, e.entity_id, e.summary, e.created_at, cc.name AS company_name FROM mkt_events e LEFT JOIN co_companies cc ON cc.id = e.company_id ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY e.created_at DESC, e.id DESC LIMIT 500`)
    .bind(...args)
    .all<any>();
  return c.json({ events: rows.results.map((e) => ({ ...eventDTO(e), area: e.area, companyId: e.company_id, company: e.company_name })) });
});

// ------------------------------------------------------------------ feature flags (read only here)

const OUR_FLAGS = ['marketplace_enabled', 'marketplace_public', 'marketplace_rfq', 'marketplace_email', 'intelligence_enabled', 'intelligence_public', 'evidence_scanning'];

staffRoutes.get('/flags', async (c) => {
  requireStaff(c, 'flags.view');
  const out = [];
  for (const key of OUR_FLAGS) {
    const def = FLAGS[key];
    if (!def) continue;
    const scoped = await c.env.DB.prepare('SELECT scope, scope_id, value FROM feature_flags WHERE key = ?').bind(key).all<{ scope: string; scope_id: string; value: string }>();
    out.push({ key, label: def.label, description: def.description, global: await flagValue(c.env.DB, key), settings: scoped.results });
  }
  return c.json({ flags: out, managedIn: '/erp/admin/controls', note: 'Platform admins change these in the Admin Control Centre, with a reason; every change is recorded there.' });
});

// ------------------------------------------------------------------ staff roles

staffRoutes.get('/staff', async (c) => {
  requireStaff(c, 'staff.manage');
  const rows = await c.env.DB
    .prepare('SELECT s.*, u.name, u.email, g.name AS granter, r.name AS revoker FROM mkt_staff_roles s JOIN users u ON u.id = s.user_id LEFT JOIN users g ON g.id = s.granted_by LEFT JOIN users r ON r.id = s.revoked_by ORDER BY s.revoked_at IS NOT NULL, u.name, s.role')
    .all<any>();
  const admins = await c.env.DB.prepare('SELECT p.role, u.name, u.email FROM platform_admins p JOIN users u ON u.id = p.user_id WHERE u.disabled_at IS NULL ORDER BY u.name').all<any>();
  return c.json({
    roles: STAFF_ROLES.map((r) => ({ role: r, label: STAFF_ROLE_LABELS[r] })),
    superAdmins: admins.results.map((a) => ({ name: a.name, email: a.email, platformRole: a.role })),
    grants: rows.results.map((s) => ({ id: s.id, userId: s.user_id, name: s.name, email: s.email, role: s.role, label: STAFF_ROLE_LABELS[s.role as keyof typeof STAFF_ROLE_LABELS], reason: s.reason, grantedBy: s.granter, grantedAt: s.granted_at, revokedAt: s.revoked_at, revokedBy: s.revoker, revokedReason: s.revoked_reason })),
  });
});

staffRoutes.post('/staff', async (c) => {
  const st = requireStaff(c, 'staff.manage');
  await requireReauth(c);
  const db = c.env.DB;
  const input = await body(c, z.object({ email: z.string().trim().toLowerCase().email(), role: z.enum(STAFF_ROLES), reason: z.string().trim().min(3).max(500) }));
  const u = await db.prepare('SELECT id, name, email_verified_at FROM users WHERE lower(email) = ? AND disabled_at IS NULL').bind(input.email).first<{ id: string; name: string; email_verified_at: number | null }>();
  if (!u) throw new HttpError(404, 'No active account has that email. Staff roles go to named accounts only.');
  if (u.id === st.userId) throw new HttpError(403, 'Nobody grants a role to themselves.');
  if (await db.prepare('SELECT 1 FROM mkt_staff_roles WHERE user_id = ? AND role = ? AND revoked_at IS NULL').bind(u.id, input.role).first()) throw new HttpError(409, 'That person already has this role.');
  const id = newId();
  const t = now();
  await db.batch([
    db.prepare('INSERT INTO mkt_staff_roles (id, user_id, role, reason, granted_by, granted_at) VALUES (?, ?, ?, ?, ?, ?)').bind(id, u.id, input.role, input.reason, st.userId, t),
    mktEventStmt(db, { ...asStaff(st), companyId: null, area: 'admin', action: 'staff.granted', entityType: 'staff_role', entityId: id, summary: `${STAFF_ROLE_LABELS[input.role]} granted to ${u.name}`, after: { userId: u.id, role: input.role, reason: input.reason }, at: t }),
    auditStmt(db, { actorId: st.userId, action: 'marketplace.staff_role_granted', targetType: 'user', targetId: u.id, metadata: { role: input.role }, ip: clientIp(c) }),
  ]);
  return c.json({ id }, 201);
});

staffRoutes.post('/staff/:id/revoke', async (c) => {
  const st = requireStaff(c, 'staff.manage');
  const db = c.env.DB;
  const input = await body(c, z.object({ reason: z.string().trim().min(3).max(500) }));
  const g = await db.prepare('SELECT s.*, u.name FROM mkt_staff_roles s JOIN users u ON u.id = s.user_id WHERE s.id = ?').bind(c.req.param('id')).first<any>();
  if (!g) throw notFound('Role grant');
  if (g.revoked_at) return c.json({ ok: true });
  const t = now();
  await db.batch([
    db.prepare('UPDATE mkt_staff_roles SET revoked_at = ?, revoked_by = ?, revoked_reason = ? WHERE id = ? AND revoked_at IS NULL').bind(t, st.userId, input.reason, g.id),
    mktEventStmt(db, { ...asStaff(st), companyId: null, area: 'admin', action: 'staff.revoked', entityType: 'staff_role', entityId: g.id, summary: `${STAFF_ROLE_LABELS[g.role as keyof typeof STAFF_ROLE_LABELS]} of ${g.name} revoked`, after: { reason: input.reason }, at: t }),
    auditStmt(db, { actorId: st.userId, action: 'marketplace.staff_role_revoked', targetType: 'user', targetId: g.user_id, metadata: { role: g.role }, ip: clientIp(c) }),
  ]);
  return c.json({ ok: true });
});
