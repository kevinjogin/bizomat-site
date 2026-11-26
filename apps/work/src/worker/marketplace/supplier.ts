// BIZOMAT Marketplace, Phase 1: a registered company's own supplier record (docs/marketplace/README.md). Under
// /api/marketplace/c/:company (signed in, browser sessions only, the company in the address; util.ts requireSupplier):
//
//   GET    /                          the company's record, what the person may do, and what submission still needs
//   POST   /register                  register the company as a supplier (owner and administrators)
//   PUT    /profile                   the business profile (owner, administrators and managers)
//   POST   /locations, PUT/DELETE /locations/:id
//   POST   /capabilities, PUT/DELETE /capabilities/:id
//   POST   /listings, PUT /listings/:id, POST /listings/:id/publish | unpublish | remove
//   POST   /evidence (multipart), GET /evidence/:id/file, POST /evidence/:id/remove   (owner and administrators)
//   POST   /submit, POST /withdraw    (owner and administrators)
//   GET    /events                    the Marketplace history of this company
//
// Free: nothing here is billed, and the billing gate never applies to /api/marketplace (billing/entitlements.ts).

import { notify } from './notify';
import { APPLICATION_STAGES, EVIDENCE_REVIEW_LABELS, PARTICIPATION_STATEMENT, PARTICIPATION_VERSION, applicationStage, evidenceReviews, identityLookups, runIdentityLookup, stageFacts } from './onboarding';
import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, clientIp, newId, notFound, now } from '../lib/util';
import { rateLimit } from '../auth/rate-limit';
import { auditStmt } from '../services/audit';
import { requireCompany } from '../company/access';
import { deny, makeLink, storeDocument } from './files';
import { searchSuppliers } from './public';
import {
  AU_STATES,
  CHECK_TYPES,
  EMPLOYEE_BANDS,
  EVIDENCE_KINDS,
  EVIDENCE_KIND_LABELS,
  LISTING_KINDS,
  LOCATION_KINDS,
  LOCATION_KIND_LABELS,
  SUPPLIER_STATUS_LABELS,
  expiryState,
  slugify,
  type CheckTypeKey,
  type SupplierStatus,
} from '../../shared/marketplace';
import {
  assertNotSuspended,
  categoryRows,
  categoryTree,
  liveCategory,
  marketplaceOn,
  mktEventStmt,
  pendingStmt,
  registered,
  requireSupplier,
  supplierCan,
  zDate,
  zText,
  type SupplierAccess,
  type SupplierRow,
} from './util';

export const supplierRoutes = new Hono<AppEnv>();

const MAX_LOCATIONS = 20;
const MAX_CAPABILITIES = 50;
const MAX_LISTINGS = 200;
const MAX_DOCUMENTS = 30;

const by = (a: SupplierAccess) => ({ companyId: a.companyId, actorId: a.userId, actorName: a.userName, actorKind: 'business' as const });

// ------------------------------------------------------------------ the record

export function supplierDTO(s: SupplierRow) {
  return {
    slug: s.slug,
    status: s.status as SupplierStatus,
    statusLabel: SUPPLIER_STATUS_LABELS[s.status as SupplierStatus],
    displayName: s.display_name,
    summary: s.summary,
    description: s.description,
    website: s.website,
    publicEmail: s.public_email,
    publicPhone: s.public_phone,
    yearEstablished: s.year_established,
    employees: s.employees,
    primaryCategoryId: s.primary_category_id,
    changesPending: !!s.changes_pending,
    changesSubmitted: s.status === 'approved' && !!s.changes_pending && !!s.submitted_at && (!s.approved_at || s.submitted_at > s.approved_at),
    submittedAt: s.submitted_at,
    decision: s.decision,
    decisionNote: s.decision_note,
    decidedAt: s.decided_at,
    approvedAt: s.approved_at,
    createdAt: s.created_at,
    updatedAt: s.updated_at,
    // onboarding (migration 0049): the business's private contact for BIZOMAT, never published
    contactName: s.contact_name ?? '',
    contactEmail: s.contact_email ?? '',
    contactPhone: s.contact_phone ?? '',
    areasServed: s.areas_served ?? '',
    infoRequest: s.info_request ?? '',
    infoRequestedAt: s.info_requested_at ?? null,
    participationVersion: s.terms_version ?? null,
    participationAcceptedAt: s.terms_accepted_at ?? null,
  };
}

const locationDTO = (r: any) => ({ id: r.id, kind: r.kind, kindLabel: LOCATION_KIND_LABELS[r.kind as keyof typeof LOCATION_KIND_LABELS], label: r.label, addressLine: r.address_line, suburb: r.suburb, state: r.state, postcode: r.postcode, country: r.country });
const capabilityDTO = (r: any) => ({ id: r.id, categoryId: r.category_id, title: r.title, description: r.description, processes: r.processes ?? '', equipment: r.equipment ?? '', materials: r.materials, capacity: r.capacity, standards: r.standards });
export const listingDTO = (r: any) => ({
  id: r.id,
  kind: r.kind,
  title: r.title,
  summary: r.summary,
  description: r.description,
  categoryId: r.category_id,
  reference: r.reference,
  status: r.status,
  publishedAt: r.published_at,
  removedAt: r.removed_at,
  removedByAdmin: !!r.removed_by_admin,
  removedReason: r.removed_reason,
  updatedAt: r.updated_at,
});
export const evidenceDTO = (r: any, at = Date.now()) => ({
  id: r.id,
  kind: r.kind,
  kindLabel: EVIDENCE_KIND_LABELS[r.kind as keyof typeof EVIDENCE_KIND_LABELS],
  title: r.title,
  issuer: r.issuer,
  reference: r.reference,
  issuedOn: r.issued_on,
  expiresOn: r.expires_on,
  expiry: expiryState(r.expires_on, at),
  fileName: r.file_name,
  size: r.size,
  scanStatus: r.scan_status,
  documentId: r.document_id ?? null,
  uploadedAt: r.uploaded_at,
  removedAt: r.removed_at,
});

/** What submission still needs, in plain words. */
async function submissionProblems(db: D1Database, s: SupplierRow): Promise<string[]> {
  const [loc, cap] = await db.batch([
    db.prepare('SELECT COUNT(*) AS n FROM mkt_locations WHERE company_id = ?').bind(s.company_id),
    db.prepare('SELECT COUNT(*) AS n FROM mkt_capabilities WHERE company_id = ?').bind(s.company_id),
  ]);
  const n = (r: D1Result) => Number((r.results[0] as { n: number } | undefined)?.n ?? 0);
  const out: string[] = [];
  if (s.summary.trim().length < 20) out.push('Write a summary of at least 20 characters.');
  if (!s.primary_category_id) out.push('Choose the main category of the business.');
  if (n(loc) === 0) out.push('Add at least one location.');
  if (n(cap) === 0) out.push('Add at least one capability.');
  return out;
}

supplierRoutes.get('/c/:company', async (c) => {
  if (c.get('authKind') !== 'session') throw new HttpError(403, 'The Marketplace answers signed-in browser sessions only.', { code: 'SESSION_ONLY' });
  // The switch first, so a person of a company where the Marketplace is not open sees that rather than an error.
  const pre = await requireCompany(c, 'member');
  if (!(await marketplaceOn(c.env.DB, pre.companyId, pre.company.country))) return c.json({ enabled: false });
  const a = await requireSupplier(c, 'view');
  const db = c.env.DB;
  const s = a.supplier;
  const reg = await db.prepare('SELECT registration_status FROM companies WHERE id = ?').bind(a.companyId).first<{ registration_status: string }>();
  const base = {
    enabled: true,
    company: { id: a.companyId, name: a.company.name, legalName: a.company.legal_name, abn: a.company.abn, abnStatus: a.company.abn_status, registrationStatus: reg?.registration_status ?? 'not_registered' },
    role: a.role,
    can: { edit: supplierCan(a.role, 'edit'), manage: supplierCan(a.role, 'manage') },
    categories: categoryTree(await categoryRows(db)),
    checkTypes: Object.fromEntries(Object.entries(CHECK_TYPES).map(([k, v]) => [k, { area: v.area, label: v.publicLabel }])),
  };
  if (!s) return c.json({ ...base, supplier: null });
  const manage = supplierCan(a.role, 'manage');
  const [locs, caps, lists, evidence, checks, published] = await Promise.all([
    db.prepare('SELECT * FROM mkt_locations WHERE company_id = ? ORDER BY position, created_at').bind(a.companyId).all(),
    db.prepare('SELECT * FROM mkt_capabilities WHERE company_id = ? ORDER BY position, created_at').bind(a.companyId).all(),
    db.prepare('SELECT * FROM mkt_listings WHERE company_id = ? ORDER BY updated_at DESC LIMIT 500').bind(a.companyId).all(),
    manage
      ? db.prepare('SELECT m.*, d.file_name, d.size, d.scan_status FROM mkt_evidence m JOIN company_evidence d ON d.id = m.document_id AND d.company_id = m.company_id WHERE m.company_id = ? ORDER BY m.uploaded_at DESC').bind(a.companyId).all()
      : Promise.resolve({ results: [] as any[] }),
    // The business sees what was checked and the result; never the platform admin's note.
    db.prepare('SELECT id, area, check_type, result, subject, valid_until, checked_by, checked_at, revoked_at, revoked_reason FROM mkt_checks WHERE company_id = ? ORDER BY checked_at DESC').bind(a.companyId).all<any>(),
    db.prepare('SELECT version, approved_at FROM mkt_published WHERE company_id = ?').bind(a.companyId).first<{ version: number; approved_at: number }>(),
  ]);
  const reviews = await evidenceReviews(db, a.companyId);
  const stage = applicationStage(s, await stageFacts(db, a.companyId));
  return c.json({
    ...base,
    supplier: supplierDTO(s),
    locations: locs.results.map(locationDTO),
    capabilities: caps.results.map(capabilityDTO),
    listings: lists.results.map(listingDTO),
    evidence: manage ? evidence.results.map((r) => ({ ...evidenceDTO(r), review: reviews.get(r.id) ?? null, reviewLabel: EVIDENCE_REVIEW_LABELS[reviews.get(r.id)?.status ?? 'pending'] })) : null,
    checks: checks.results.map((r) => ({ id: r.id, area: r.area, type: r.check_type, label: CHECK_TYPES[r.check_type as CheckTypeKey]?.label ?? r.check_type, result: r.result, subject: r.subject, validUntil: r.valid_until, checkedAt: r.checked_at, automated: !r.checked_by, revokedAt: r.revoked_at, revokedReason: r.revoked_reason })),
    application: { stage, label: APPLICATION_STAGES[stage], infoRequest: stage === 'info_required' ? (s.info_request ?? '') : '' },
    identityLookups: await identityLookups(db, a.companyId),
    alerts: (await db.prepare("SELECT title, link, created_at FROM erp_alerts WHERE company_id = ? AND user_id = ? AND kind = 'marketplace' ORDER BY created_at DESC LIMIT 10").bind(a.companyId, a.userId).all<{ title: string; link: string; created_at: number }>()).results.map((x) => ({ title: x.title, link: x.link, at: x.created_at })),
    participation: { version: PARTICIPATION_VERSION, statement: PARTICIPATION_STATEMENT },
    published: published ? { version: published.version, approvedAt: published.approved_at, url: `/marketplace/supplier/?s=${encodeURIComponent(s.slug)}` } : null,
    problems: await submissionProblems(db, s),
  });
});

// ------------------------------------------------------------------ registration

const registerSchema = z.object({
  displayName: z.string().trim().min(2, 'Enter the name buyers know the business by').max(120),
  summary: zText(300),
  primaryCategoryId: z.string().max(60).nullable().optional(),
  // The person confirms they may act for the business and that what it publishes is accurate.
  confirm: z.literal(true, { message: 'Confirm that you may register this business and that its details are accurate' }),
});

supplierRoutes.post('/c/:company/register', async (c) => {
  const a = await requireSupplier(c, 'manage');
  const db = c.env.DB;
  await rateLimit(db, `mkt-register:${a.userId}`, 10, 3_600_000);
  if (a.supplier) throw new HttpError(409, 'This company is already registered as a supplier.', { code: 'ALREADY_REGISTERED' });
  const input = await body(c, registerSchema);
  if (input.primaryCategoryId) await liveCategory(db, input.primaryCategoryId);
  // A unique public address from the name: acme-fabrication, then acme-fabrication-2, ...
  const base = slugify(input.displayName);
  let slug = base;
  for (let i = 2; await db.prepare('SELECT 1 FROM mkt_suppliers WHERE slug = ?').bind(slug).first(); i++) {
    if (i > 50) throw new HttpError(409, 'Choose a more distinctive name: too many businesses share it.');
    slug = `${base}-${i}`;
  }
  const t = now();
  await db.batch([
    db
      .prepare('INSERT INTO mkt_suppliers (company_id, slug, status, display_name, summary, primary_category_id, terms_version, terms_accepted_at, terms_accepted_by, created_by, created_at, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(a.companyId, slug, 'draft', input.displayName, input.summary, input.primaryCategoryId ?? null, PARTICIPATION_VERSION, t, a.userId, a.userId, t, t, a.userId),
    mktEventStmt(db, { ...by(a), action: 'supplier.registered', entityType: 'supplier', entityId: a.companyId, summary: `${input.displayName} registered as a supplier; participation statement version ${PARTICIPATION_VERSION} accepted`, after: { slug, displayName: input.displayName, participationVersion: PARTICIPATION_VERSION }, at: t }),
    auditStmt(db, { actorId: a.userId, action: 'marketplace.supplier_registered', targetType: 'company', targetId: a.companyId, ip: clientIp(c) }),
  ]);
  return c.json({ supplier: supplierDTO((await db.prepare('SELECT * FROM mkt_suppliers WHERE company_id = ?').bind(a.companyId).first<SupplierRow>())!) }, 201);
});

// ------------------------------------------------------------------ the profile

const profileSchema = z.object({
  displayName: z.string().trim().min(2).max(120),
  summary: zText(300),
  description: zText(5000),
  website: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === '' || /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/[^\s]*)?$/i.test(v), 'Use a full https:// address')
    .default(''),
  publicEmail: z.union([z.literal(''), z.string().trim().toLowerCase().email().max(254)]).default(''),
  publicPhone: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v === '' || /^[0-9+() -]{6,30}$/.test(v), 'Use digits, spaces, brackets and +')
    .default(''),
  yearEstablished: z.number().int().min(1800).max(new Date().getUTCFullYear()).nullable().default(null),
  employees: z.enum(EMPLOYEE_BANDS).default(''),
  primaryCategoryId: z.string().max(60).nullable().default(null),
  // the business's contact for BIZOMAT (never published) and where it works; left as they are when not sent
  contactName: z.string().trim().max(120).optional(),
  contactEmail: z.union([z.literal(''), z.string().trim().toLowerCase().email().max(254)]).optional(),
  contactPhone: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v === '' || /^[0-9+() -]{6,30}$/.test(v), 'Use digits, spaces, brackets and +')
    .optional(),
  areasServed: z.string().trim().max(300).optional(),
});

supplierRoutes.put('/c/:company/profile', async (c) => {
  const a = await requireSupplier(c, 'edit');
  const s = registered(a);
  assertNotSuspended(s);
  const db = c.env.DB;
  const input = await body(c, profileSchema);
  if (input.primaryCategoryId) await liveCategory(db, input.primaryCategoryId);
  const before = supplierDTO(s);
  const t = now();
  await db.batch([
    db
      .prepare(
        `UPDATE mkt_suppliers SET display_name = ?, summary = ?, description = ?, website = ?, public_email = ?, public_phone = ?, year_established = ?, employees = ?, primary_category_id = ?,
           contact_name = ?, contact_email = ?, contact_phone = ?, areas_served = ?,
           changes_pending = CASE WHEN status = 'approved' THEN 1 ELSE changes_pending END, updated_at = ?, updated_by = ? WHERE company_id = ?`,
      )
      .bind(input.displayName, input.summary, input.description, input.website, input.publicEmail, input.publicPhone, input.yearEstablished, input.employees, input.primaryCategoryId, input.contactName ?? s.contact_name ?? '', input.contactEmail ?? s.contact_email ?? '', input.contactPhone ?? s.contact_phone ?? '', input.areasServed ?? s.areas_served ?? '', t, a.userId, a.companyId),
    mktEventStmt(db, {
      ...by(a),
      action: 'profile.changed',
      entityType: 'supplier',
      entityId: a.companyId,
      summary: `Profile of ${input.displayName} changed`,
      before: { displayName: before.displayName, summary: before.summary, description: before.description, website: before.website, publicEmail: before.publicEmail, publicPhone: before.publicPhone, yearEstablished: before.yearEstablished, employees: before.employees, primaryCategoryId: before.primaryCategoryId },
      after: input,
      at: t,
    }),
  ]);
  return c.json({ supplier: supplierDTO((await db.prepare('SELECT * FROM mkt_suppliers WHERE company_id = ?').bind(a.companyId).first<SupplierRow>())!) });
});

// ------------------------------------------------------------------ locations

const locationSchema = z
  .object({
    kind: z.enum(LOCATION_KINDS),
    label: zText(80),
    addressLine: zText(200),
    suburb: z.string().trim().min(2, 'Enter the suburb or town').max(80),
    state: z.string().trim().min(2).max(60),
    postcode: zText(12),
    country: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/).default('AU'),
  })
  .superRefine((v, ctx) => {
    if (v.country !== 'AU') return;
    if (!(AU_STATES as readonly string[]).includes(v.state.toUpperCase())) ctx.addIssue({ code: 'custom', path: ['state'], message: 'Choose an Australian state or territory' });
    if (!/^\d{4}$/.test(v.postcode)) ctx.addIssue({ code: 'custom', path: ['postcode'], message: 'Enter a 4-digit postcode' });
  })
  .transform((v) => ({ ...v, state: v.country === 'AU' ? v.state.toUpperCase() : v.state }));

supplierRoutes.post('/c/:company/locations', async (c) => {
  const a = await requireSupplier(c, 'edit');
  const s = registered(a);
  assertNotSuspended(s);
  const db = c.env.DB;
  const input = await body(c, locationSchema);
  const n = await db.prepare('SELECT COUNT(*) AS n FROM mkt_locations WHERE company_id = ?').bind(a.companyId).first<{ n: number }>();
  if (Number(n?.n ?? 0) >= MAX_LOCATIONS) throw new HttpError(409, `A supplier can list up to ${MAX_LOCATIONS} locations.`);
  const id = newId();
  const t = now();
  await db.batch([
    db
      .prepare('INSERT INTO mkt_locations (id, company_id, kind, label, address_line, suburb, state, postcode, country, position, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, a.companyId, input.kind, input.label, input.addressLine, input.suburb, input.state, input.postcode, input.country, Number(n?.n ?? 0), t, t),
    pendingStmt(db, s, a.userId, t),
    mktEventStmt(db, { ...by(a), action: 'location.added', entityType: 'location', entityId: id, summary: `Location added: ${input.suburb} ${input.state}`, after: input, at: t }),
  ]);
  return c.json({ location: locationDTO((await db.prepare('SELECT * FROM mkt_locations WHERE company_id = ? AND id = ?').bind(a.companyId, id).first())!) }, 201);
});

supplierRoutes.put('/c/:company/locations/:id', async (c) => {
  const a = await requireSupplier(c, 'edit');
  const s = registered(a);
  assertNotSuspended(s);
  const db = c.env.DB;
  const cur = await db.prepare('SELECT * FROM mkt_locations WHERE company_id = ? AND id = ?').bind(a.companyId, c.req.param('id')).first();
  if (!cur) throw notFound('Location');
  const input = await body(c, locationSchema);
  const t = now();
  await db.batch([
    db.prepare('UPDATE mkt_locations SET kind = ?, label = ?, address_line = ?, suburb = ?, state = ?, postcode = ?, country = ?, updated_at = ? WHERE company_id = ? AND id = ?').bind(input.kind, input.label, input.addressLine, input.suburb, input.state, input.postcode, input.country, t, a.companyId, cur.id),
    pendingStmt(db, s, a.userId, t),
    mktEventStmt(db, { ...by(a), action: 'location.changed', entityType: 'location', entityId: String(cur.id), summary: `Location changed: ${input.suburb} ${input.state}`, before: locationDTO(cur), after: input, at: t }),
  ]);
  return c.json({ location: locationDTO((await db.prepare('SELECT * FROM mkt_locations WHERE company_id = ? AND id = ?').bind(a.companyId, cur.id).first())!) });
});

supplierRoutes.delete('/c/:company/locations/:id', async (c) => {
  const a = await requireSupplier(c, 'edit');
  const s = registered(a);
  assertNotSuspended(s);
  const db = c.env.DB;
  const cur = await db.prepare('SELECT * FROM mkt_locations WHERE company_id = ? AND id = ?').bind(a.companyId, c.req.param('id')).first();
  if (!cur) throw notFound('Location');
  const t = now();
  await db.batch([
    db.prepare('DELETE FROM mkt_locations WHERE company_id = ? AND id = ?').bind(a.companyId, cur.id),
    pendingStmt(db, s, a.userId, t),
    mktEventStmt(db, { ...by(a), action: 'location.removed', entityType: 'location', entityId: String(cur.id), summary: `Location removed: ${cur.suburb} ${cur.state}`, before: locationDTO(cur), at: t }),
  ]);
  return c.json({ ok: true });
});

// ------------------------------------------------------------------ capabilities

const capabilitySchema = z.object({
  categoryId: z.string().min(2).max(60),
  title: z.string().trim().min(2, 'Name the capability').max(120),
  description: zText(2000),
  // Optional: only what applies to the business (a service business may have no equipment or capacity to state).
  processes: zText(300),
  equipment: zText(300),
  materials: zText(300),
  capacity: zText(300),
  standards: zText(300),
});

supplierRoutes.post('/c/:company/capabilities', async (c) => {
  const a = await requireSupplier(c, 'edit');
  const s = registered(a);
  assertNotSuspended(s);
  const db = c.env.DB;
  const input = await body(c, capabilitySchema);
  await liveCategory(db, input.categoryId);
  const n = await db.prepare('SELECT COUNT(*) AS n FROM mkt_capabilities WHERE company_id = ?').bind(a.companyId).first<{ n: number }>();
  if (Number(n?.n ?? 0) >= MAX_CAPABILITIES) throw new HttpError(409, `A supplier can list up to ${MAX_CAPABILITIES} capabilities.`);
  const id = newId();
  const t = now();
  await db.batch([
    db
      .prepare('INSERT INTO mkt_capabilities (id, company_id, category_id, title, description, processes, equipment, materials, capacity, standards, position, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, a.companyId, input.categoryId, input.title, input.description, input.processes, input.equipment, input.materials, input.capacity, input.standards, Number(n?.n ?? 0), t, t),
    pendingStmt(db, s, a.userId, t),
    mktEventStmt(db, { ...by(a), action: 'capability.added', entityType: 'capability', entityId: id, summary: `Capability added: ${input.title}`, after: input, at: t }),
  ]);
  return c.json({ capability: capabilityDTO((await db.prepare('SELECT * FROM mkt_capabilities WHERE company_id = ? AND id = ?').bind(a.companyId, id).first())!) }, 201);
});

supplierRoutes.put('/c/:company/capabilities/:id', async (c) => {
  const a = await requireSupplier(c, 'edit');
  const s = registered(a);
  assertNotSuspended(s);
  const db = c.env.DB;
  const cur = await db.prepare('SELECT * FROM mkt_capabilities WHERE company_id = ? AND id = ?').bind(a.companyId, c.req.param('id')).first();
  if (!cur) throw notFound('Capability');
  const input = await body(c, capabilitySchema);
  await liveCategory(db, input.categoryId);
  const t = now();
  await db.batch([
    db.prepare('UPDATE mkt_capabilities SET category_id = ?, title = ?, description = ?, processes = ?, equipment = ?, materials = ?, capacity = ?, standards = ?, updated_at = ? WHERE company_id = ? AND id = ?').bind(input.categoryId, input.title, input.description, input.processes, input.equipment, input.materials, input.capacity, input.standards, t, a.companyId, cur.id),
    pendingStmt(db, s, a.userId, t),
    mktEventStmt(db, { ...by(a), action: 'capability.changed', entityType: 'capability', entityId: String(cur.id), summary: `Capability changed: ${input.title}`, before: capabilityDTO(cur), after: input, at: t }),
  ]);
  return c.json({ capability: capabilityDTO((await db.prepare('SELECT * FROM mkt_capabilities WHERE company_id = ? AND id = ?').bind(a.companyId, cur.id).first())!) });
});

supplierRoutes.delete('/c/:company/capabilities/:id', async (c) => {
  const a = await requireSupplier(c, 'edit');
  const s = registered(a);
  assertNotSuspended(s);
  const db = c.env.DB;
  const cur = await db.prepare('SELECT * FROM mkt_capabilities WHERE company_id = ? AND id = ?').bind(a.companyId, c.req.param('id')).first();
  if (!cur) throw notFound('Capability');
  const t = now();
  await db.batch([
    db.prepare('DELETE FROM mkt_capabilities WHERE company_id = ? AND id = ?').bind(a.companyId, cur.id),
    pendingStmt(db, s, a.userId, t),
    mktEventStmt(db, { ...by(a), action: 'capability.removed', entityType: 'capability', entityId: String(cur.id), summary: `Capability removed: ${cur.title}`, before: capabilityDTO(cur), at: t }),
  ]);
  return c.json({ ok: true });
});

// ------------------------------------------------------------------ listings (products and services)

const listingSchema = z.object({
  kind: z.enum(LISTING_KINDS),
  title: z.string().trim().min(2, 'Name the product or service').max(120),
  summary: zText(300),
  description: zText(5000),
  categoryId: z.string().min(2).max(60),
  reference: zText(80),
});
const listingSearch = (v: { title: string; summary: string; description: string; reference: string }) => `${v.title} ${v.summary} ${v.description} ${v.reference}`.toLowerCase().replace(/\s+/g, ' ').slice(0, 6000);

async function listingOf(db: D1Database, companyId: string, id: string) {
  const r = await db.prepare('SELECT * FROM mkt_listings WHERE company_id = ? AND id = ?').bind(companyId, id).first<any>();
  if (!r) throw notFound('Listing');
  return r;
}

supplierRoutes.post('/c/:company/listings', async (c) => {
  const a = await requireSupplier(c, 'edit');
  const s = registered(a);
  assertNotSuspended(s);
  const db = c.env.DB;
  const input = await body(c, listingSchema);
  await liveCategory(db, input.categoryId);
  const n = await db.prepare("SELECT COUNT(*) AS n FROM mkt_listings WHERE company_id = ? AND status <> 'removed'").bind(a.companyId).first<{ n: number }>();
  if (Number(n?.n ?? 0) >= MAX_LISTINGS) throw new HttpError(409, `A supplier can have up to ${MAX_LISTINGS} listings.`);
  const id = newId();
  const t = now();
  await db.batch([
    db
      .prepare("INSERT INTO mkt_listings (id, company_id, kind, title, summary, description, category_id, reference, status, search, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?, ?)")
      .bind(id, a.companyId, input.kind, input.title, input.summary, input.description, input.categoryId, input.reference, listingSearch(input), a.userId, t, t),
    mktEventStmt(db, { ...by(a), action: 'listing.created', entityType: 'listing', entityId: id, summary: `Listing drafted: ${input.title}`, after: input, at: t }),
  ]);
  return c.json({ listing: listingDTO(await listingOf(db, a.companyId, id)) }, 201);
});

supplierRoutes.put('/c/:company/listings/:id', async (c) => {
  const a = await requireSupplier(c, 'edit');
  const s = registered(a);
  assertNotSuspended(s);
  const db = c.env.DB;
  const cur = await listingOf(db, a.companyId, c.req.param('id'));
  if (cur.status === 'removed') throw new HttpError(409, 'This listing was removed. Create a new one instead.', { code: 'LISTING_REMOVED' });
  const input = await body(c, listingSchema);
  await liveCategory(db, input.categoryId);
  const t = now();
  await db.batch([
    db.prepare('UPDATE mkt_listings SET kind = ?, title = ?, summary = ?, description = ?, category_id = ?, reference = ?, search = ?, updated_at = ? WHERE company_id = ? AND id = ?').bind(input.kind, input.title, input.summary, input.description, input.categoryId, input.reference, listingSearch(input), t, a.companyId, cur.id),
    mktEventStmt(db, { ...by(a), action: 'listing.changed', entityType: 'listing', entityId: cur.id, summary: `Listing changed: ${input.title}`, before: listingDTO(cur), after: input, at: t }),
  ]);
  return c.json({ listing: listingDTO(await listingOf(db, a.companyId, cur.id)) });
});

supplierRoutes.post('/c/:company/listings/:id/:action{publish|unpublish|remove}', async (c) => {
  const action = c.req.param('action') as 'publish' | 'unpublish' | 'remove';
  const a = await requireSupplier(c, 'edit');
  const s = registered(a);
  assertNotSuspended(s);
  const db = c.env.DB;
  const cur = await listingOf(db, a.companyId, c.req.param('id'));
  if (cur.status === 'removed') throw new HttpError(409, cur.removed_by_admin ? 'BIZOMAT removed this listing. It cannot be published again.' : 'This listing was removed. Create a new one instead.', { code: 'LISTING_REMOVED' });
  const t = now();
  let stmt: D1PreparedStatement;
  let summary: string;
  if (action === 'publish') {
    if (cur.status === 'published') return c.json({ listing: listingDTO(cur) });
    stmt = db.prepare("UPDATE mkt_listings SET status = 'published', published_at = ?, published_by = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status = 'draft'").bind(t, a.userId, t, a.companyId, cur.id);
    summary = `Listing published: ${cur.title}`;
  } else if (action === 'unpublish') {
    if (cur.status === 'draft') return c.json({ listing: listingDTO(cur) });
    stmt = db.prepare("UPDATE mkt_listings SET status = 'draft', updated_at = ? WHERE company_id = ? AND id = ? AND status = 'published'").bind(t, a.companyId, cur.id);
    summary = `Listing taken off the Marketplace: ${cur.title}`;
  } else {
    const input = await body(c, z.object({ reason: zText(500) }));
    stmt = db.prepare("UPDATE mkt_listings SET status = 'removed', removed_at = ?, removed_by = ?, removed_by_admin = 0, removed_reason = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status <> 'removed'").bind(t, a.userId, input.reason, t, a.companyId, cur.id);
    summary = `Listing removed by the business: ${cur.title}`;
  }
  await db.batch([stmt, mktEventStmt(db, { ...by(a), action: `listing.${action === 'publish' ? 'published' : action === 'unpublish' ? 'unpublished' : 'removed'}`, entityType: 'listing', entityId: cur.id, summary, before: { status: cur.status }, at: t })]);
  return c.json({ listing: listingDTO(await listingOf(db, a.companyId, cur.id)) });
});

// ------------------------------------------------------------------ documents (private evidence)

const evidenceSchema = z
  .object({
    kind: z.enum(EVIDENCE_KINDS),
    title: z.string().trim().min(2, 'Name the document').max(160),
    issuer: zText(160),
    reference: zText(120),
    issuedOn: zDate.nullable().default(null),
    expiresOn: zDate.nullable().default(null),
  })
  .refine((v) => !v.issuedOn || !v.expiresOn || v.expiresOn >= v.issuedOn, { path: ['expiresOn'], message: 'The expiry date is before the issue date' });

/**
 * A document for BIZOMAT's review: PDF, PNG or JPEG up to 2 MB (10 a person), checked by its first bytes. It is a company_evidence row
 * (purpose 'marketplace') in the company's private store, scanned for malware before anyone can open it (company/scan.ts);
 * the Marketplace keeps what it is, who issued it and when it expires. Never public.
 */
supplierRoutes.post('/c/:company/evidence', async (c) => {
  const a = await requireSupplier(c, 'manage');
  const s = registered(a);
  assertNotSuspended(s);
  const db = c.env.DB;
  await rateLimit(db, `mkt-evidence:${a.userId}`, 30, 3_600_000);
  const form = await c.req.formData().catch(() => null);
  if (!form) throw new HttpError(400, 'Send the document as a form');
  const str = (k: string) => {
    const v = form.get(k);
    return typeof v === 'string' && v.trim() !== '' ? v.trim() : undefined;
  };
  const parsed = evidenceSchema.safeParse({ kind: str('kind'), title: str('title'), issuer: str('issuer'), reference: str('reference'), issuedOn: str('issuedOn') ?? null, expiresOn: str('expiresOn') ?? null });
  if (!parsed.success) throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Check the document details', { issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) });
  const input = parsed.data;
  const n = await db.prepare('SELECT COUNT(*) AS n FROM mkt_evidence WHERE company_id = ? AND removed_at IS NULL').bind(a.companyId).first<{ n: number }>();
  if (Number(n?.n ?? 0) >= MAX_DOCUMENTS) throw new HttpError(409, `A supplier can hold up to ${MAX_DOCUMENTS} documents. Withdraw one first.`);
  const { doc, stmt } = await storeDocument(c, a.companyId, 'marketplace', form.get('file'), a.userId);
  const id = newId();
  const t = now();
  await db.batch([
    stmt,
    db
      .prepare('INSERT INTO mkt_evidence (id, company_id, document_id, kind, title, issuer, reference, issued_on, expires_on, uploaded_by, uploaded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, a.companyId, doc.documentId, input.kind, input.title, input.issuer, input.reference, input.issuedOn, input.expiresOn, a.userId, t),
    mktEventStmt(db, { ...by(a), action: 'evidence.uploaded', entityType: 'evidence', entityId: id, summary: `Document added: ${input.title}`, after: { kind: input.kind, title: input.title, issuer: input.issuer, issuedOn: input.issuedOn, expiresOn: input.expiresOn, fileName: doc.name }, at: t }),
  ]);
  const row = await db.prepare('SELECT m.*, d.file_name, d.size, d.scan_status FROM mkt_evidence m JOIN company_evidence d ON d.id = m.document_id AND d.company_id = m.company_id WHERE m.company_id = ? AND m.id = ?').bind(a.companyId, id).first();
  return c.json({ evidence: evidenceDTO(row) }, 201);
});

/** A five-minute, single-use link for this person to the company's own document (once it is scanned clean). */
supplierRoutes.post('/c/:company/evidence/:id/link', async (c) => {
  const a = await requireSupplier(c, 'manage');
  registered(a);
  const e = await c.env.DB
    .prepare("SELECT m.id, d.scan_status FROM mkt_evidence m JOIN company_evidence d ON d.id = m.document_id AND d.company_id = m.company_id WHERE m.company_id = ? AND m.id = ? AND d.purpose = 'marketplace'")
    .bind(a.companyId, c.req.param('id'))
    .first<{ id: string; scan_status: string }>();
  if (!e) return deny(c, c.req.param('id'), 'evidence', a.companyId, 'Not a document of this company');
  return c.json(await makeLink(c, { fileId: e.id, fileKind: 'evidence', companyId: a.companyId, role: 'business', scanStatus: e.scan_status }));
});

supplierRoutes.post('/c/:company/evidence/:id/remove', async (c) => {
  const a = await requireSupplier(c, 'manage');
  registered(a);
  const db = c.env.DB;
  const cur = await db.prepare('SELECT * FROM mkt_evidence WHERE company_id = ? AND id = ?').bind(a.companyId, c.req.param('id')).first<any>();
  if (!cur) throw notFound('Document');
  if (cur.removed_at) return c.json({ ok: true });
  const t = now();
  await db.batch([
    db.prepare('UPDATE mkt_evidence SET removed_at = ?, removed_by = ? WHERE company_id = ? AND id = ? AND removed_at IS NULL').bind(t, a.userId, a.companyId, cur.id),
    mktEventStmt(db, { ...by(a), action: 'evidence.withdrawn', entityType: 'evidence', entityId: cur.id, summary: `Document withdrawn: ${cur.title}`, at: t }),
  ]);
  return c.json({ ok: true });
});

// ------------------------------------------------------------------ submission and withdrawal

supplierRoutes.post('/c/:company/submit', async (c) => {
  const a = await requireSupplier(c, 'manage');
  const s = registered(a);
  assertNotSuspended(s);
  const db = c.env.DB;
  const problems = await submissionProblems(db, s);
  if (problems.length) throw new HttpError(400, problems[0], { code: 'NOT_READY', problems });
  const t = now();
  let action: string;
  let stmt: D1PreparedStatement;
  if (s.status === 'approved') {
    if (!s.changes_pending) throw new HttpError(409, 'Nothing has changed since the profile was approved.', { code: 'NO_CHANGES' });
    stmt = db.prepare("UPDATE mkt_suppliers SET submitted_at = ?, submitted_by = ?, updated_at = ? WHERE company_id = ? AND status = 'approved'").bind(t, a.userId, t, a.companyId);
    action = 'supplier.changes_submitted';
  } else if (s.status === 'submitted') {
    throw new HttpError(409, 'The profile is already waiting for review.', { code: 'ALREADY_SUBMITTED' });
  } else {
    stmt = db.prepare("UPDATE mkt_suppliers SET status = 'submitted', submitted_at = ?, submitted_by = ?, updated_at = ? WHERE company_id = ? AND status IN ('draft', 'rejected', 'withdrawn')").bind(t, a.userId, t, a.companyId);
    action = 'supplier.submitted';
  }
  await db.batch([
    stmt,
    mktEventStmt(db, { ...by(a), action, entityType: 'supplier', entityId: a.companyId, summary: action === 'supplier.submitted' ? `${s.display_name} submitted for review` : `Changes to ${s.display_name} submitted for review`, before: { status: s.status }, at: t }),
    auditStmt(db, { actorId: a.userId, action: `marketplace.${action}`, targetType: 'company', targetId: a.companyId, ip: clientIp(c) }),
  ]);
  // A new application: look the business up on its register where a service is set up (never a rejection).
  if (action === 'supplier.submitted') {
    const r = await runIdentityLookup(c.env, a.companyId, a.userId, t).catch(() => null);
    if (r && r.outcome !== 'unavailable') await notify(c.env, { companyId: a.companyId, area: 'supplier', kind: 'supplier_identity_checked', entityId: a.companyId, title: r.outcome === 'verified' ? 'BIZOMAT’s identity check of your business is done' : 'BIZOMAT’s identity check needs a reviewer: the register did not confirm it', body: r.detail, link: `/c/${a.companyId}/marketplace`, dedupe: `identity:${a.companyId}:${t}`, roles: ['owner', 'admin'] }).catch(() => undefined);
  }
  await notify(c.env, { companyId: a.companyId, area: 'supplier', kind: 'supplier_submitted', entityId: a.companyId, title: action === 'supplier.submitted' ? 'BIZOMAT received your supplier application' : 'BIZOMAT received the changes to your supplier profile', body: 'BIZOMAT reviews it and tells you here when it is decided, or if more information is needed.', link: `/c/${a.companyId}/marketplace`, dedupe: `submitted:${a.companyId}:${t}`, roles: ['owner', 'admin'] }).catch(() => undefined);
  return c.json({ supplier: supplierDTO((await db.prepare('SELECT * FROM mkt_suppliers WHERE company_id = ?').bind(a.companyId).first<SupplierRow>())!) });
});

supplierRoutes.post('/c/:company/withdraw', async (c) => {
  const a = await requireSupplier(c, 'manage');
  const s = registered(a);
  assertNotSuspended(s);
  if (s.status !== 'approved' && s.status !== 'submitted') throw new HttpError(409, 'Only a submitted or listed profile can be withdrawn.');
  const db = c.env.DB;
  const t = now();
  await db.batch([
    db.prepare("UPDATE mkt_suppliers SET status = 'withdrawn', updated_at = ?, updated_by = ? WHERE company_id = ? AND status IN ('approved', 'submitted')").bind(t, a.userId, a.companyId),
    mktEventStmt(db, { ...by(a), action: 'supplier.withdrawn', entityType: 'supplier', entityId: a.companyId, summary: `${s.display_name} withdrawn from the Marketplace by the business`, before: { status: s.status }, at: t }),
    auditStmt(db, { actorId: a.userId, action: 'marketplace.supplier_withdrawn', targetType: 'company', targetId: a.companyId, ip: clientIp(c) }),
  ]);
  return c.json({ supplier: supplierDTO((await db.prepare('SELECT * FROM mkt_suppliers WHERE company_id = ?').bind(a.companyId).first<SupplierRow>())!) });
});

// ------------------------------------------------------------------ history

export const eventDTO = (r: any) => ({ id: r.id, actorName: r.actor_name, actorKind: r.actor_kind, action: r.action, entityType: r.entity_type, entityId: r.entity_id, summary: r.summary, at: r.created_at });

supplierRoutes.get('/c/:company/events', async (c) => {
  const a = await requireSupplier(c, 'view');
  const rows = await c.env.DB.prepare('SELECT id, actor_name, actor_kind, action, entity_type, entity_id, summary, created_at FROM mkt_events WHERE company_id = ? ORDER BY created_at DESC, id DESC LIMIT 200').bind(a.companyId).all();
  return c.json({ events: rows.results.map(eventDTO) });
});

/** The directory a signed-in buyer chooses suppliers from: the listed suppliers, as the public search finds them, while
 * the Marketplace is open for the company (whether or not the public directory is). */
supplierRoutes.get('/c/:company/directory', async (c) => {
  const a = await requireSupplier(c, 'view');
  await rateLimit(c.env.DB, `mkt-directory:${a.userId}`, 300, 60_000);
  return c.json(await searchSuppliers(c.env.DB, c.req.query()));
});
