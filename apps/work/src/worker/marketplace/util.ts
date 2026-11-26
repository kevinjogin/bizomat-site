// BIZOMAT Marketplace, Phase 1 (docs/marketplace/README.md): what the supplier, admin and public routes share. The
// switches, who may do what in a company, the Marketplace history, the approved snapshot a platform admin publishes, and
// the public view of a supplier's checks.
//
// The public reads only mkt_published (the approved snapshot), mkt_published_categories, mkt_categories, published
// mkt_listings and passed mkt_checks (with their document's issuer and expiry). Nothing else of the database is
// reachable from the public routes (test/marketplace.test.ts and test-node/marketplace-migration.test.ts check it).

import type { Context } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, newId, now, parseJson } from '../lib/util';
import { flagOn } from '../platform/flags';
import { requireCompany, type CompanyAccess, type CompanyRole } from '../company/access';
import { CATEGORIES, CHECK_TYPES, LOCATION_KIND_LABELS, expiryState, isPast, type CheckTypeKey, type LocationKind } from '../../shared/marketplace';

// ------------------------------------------------------------------ switches

export async function marketplaceOn(db: D1Database, companyId: string, country: string | null): Promise<boolean> {
  return flagOn(db, 'marketplace_enabled', { companyId, country }).catch(() => false);
}

export async function publicOn(db: D1Database): Promise<boolean> {
  return flagOn(db, 'marketplace_public').catch(() => false);
}

// ------------------------------------------------------------------ who may do what

/** view: read the supplier record; edit: the profile, locations, capabilities and listings; manage: register, submit,
 * withdraw and the private documents. */
export type SupplierCap = 'view' | 'edit' | 'manage';
const CAN: Record<CompanyRole, SupplierCap[]> = {
  owner: ['view', 'edit', 'manage'],
  admin: ['view', 'edit', 'manage'],
  manager: ['view', 'edit'],
  employee: ['view'],
  read_only: ['view'],
};
export const supplierCan = (role: CompanyRole, cap: SupplierCap) => CAN[role].includes(cap);

export interface SupplierRow {
  company_id: string;
  slug: string;
  status: string;
  display_name: string;
  summary: string;
  description: string;
  website: string;
  public_email: string;
  public_phone: string;
  year_established: number | null;
  employees: string;
  primary_category_id: string | null;
  changes_pending: number;
  submitted_at: number | null;
  submitted_by: string | null;
  decided_at: number | null;
  decided_by: string | null;
  decision: string | null;
  decision_note: string;
  approved_at: number | null;
  created_by: string | null;
  created_at: number;
  updated_at: number;
  updated_by: string | null;
  // migration 0049 (onboarding)
  info_request?: string;
  info_requested_at?: number | null;
  info_requested_by?: string | null;
  contact_name?: string;
  contact_email?: string;
  contact_phone?: string;
  areas_served?: string;
  terms_version?: number | null;
  terms_accepted_at?: number | null;
  terms_accepted_by?: string | null;
}

export interface SupplierAccess extends CompanyAccess {
  supplier: SupplierRow | null;
}

/**
 * The company in the address, for a person of that company with the capability. Browser sessions only (as the supplier
 * portal): an API token answers 403. Someone outside the company gets 404 (requireCompany); with the Marketplace off for
 * the company, 404 MARKETPLACE_OFF.
 */
export async function requireSupplier(c: Context<AppEnv>, cap: SupplierCap): Promise<SupplierAccess> {
  if (c.get('authKind') !== 'session') throw new HttpError(403, 'The Marketplace answers signed-in browser sessions only.', { code: 'SESSION_ONLY' });
  const a = await requireCompany(c, 'member');
  if (!(await marketplaceOn(c.env.DB, a.companyId, a.company.country))) throw new HttpError(404, 'The Marketplace is not open for this company yet.', { code: 'MARKETPLACE_OFF' });
  if (!supplierCan(a.role, cap)) {
    throw new HttpError(403, cap === 'manage' ? 'Only the company’s owner and administrators can do that in the Marketplace.' : 'Your company role can only view the Marketplace profile.', { code: 'ROLE_FORBIDS' });
  }
  const supplier = await c.env.DB.prepare('SELECT * FROM mkt_suppliers WHERE company_id = ?').bind(a.companyId).first<SupplierRow>();
  return { ...a, supplier };
}

/** The supplier record, or 404 when the company has not registered. */
export function registered(a: SupplierAccess): SupplierRow {
  if (!a.supplier) throw new HttpError(404, 'This company is not registered as a supplier yet.', { code: 'NOT_REGISTERED' });
  return a.supplier;
}

/** A suspended supplier cannot change anything until BIZOMAT reinstates it. */
export function assertNotSuspended(s: SupplierRow) {
  if (s.status === 'suspended') throw new HttpError(409, 'BIZOMAT has suspended this supplier profile. Nothing can be changed until it is reinstated.', { code: 'SUSPENDED' });
}

// ------------------------------------------------------------------ the Marketplace history

export interface MktEvent {
  /** The business the event is about; null for platform-level actions (categories, staff roles, research). */
  companyId: string | null;
  area?: 'supplier' | 'rfq' | 'research' | 'admin';
  actorId: string | null;
  actorName: string;
  actorKind: 'business' | 'admin' | 'participant' | 'system';
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  before?: unknown;
  after?: unknown;
  at?: number;
}

export function mktEventStmt(db: D1Database, e: MktEvent) {
  return db
    .prepare('INSERT INTO mkt_events (id, company_id, area, actor_id, actor_name, actor_kind, action, entity_type, entity_id, summary, before_json, after_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(newId(), e.companyId, e.area ?? 'supplier', e.actorId, e.actorName.slice(0, 200), e.actorKind, e.action, e.entityType, e.entityId ?? null, e.summary.slice(0, 500), e.before === undefined ? null : JSON.stringify(e.before), e.after === undefined ? null : JSON.stringify(e.after), e.at ?? now());
}

/** The business's own edits since the last approval are pending until a platform admin approves them. */
export function pendingStmt(db: D1Database, s: SupplierRow, userId: string, at = now()) {
  return db.prepare("UPDATE mkt_suppliers SET changes_pending = CASE WHEN status = 'approved' THEN 1 ELSE changes_pending END, updated_at = ?, updated_by = ? WHERE company_id = ?").bind(at, userId, s.company_id);
}

// ------------------------------------------------------------------ categories

const CATEGORY_NAMES = new Map<string, string>(CATEGORIES.flatMap((c) => [[c.id, c.name] as [string, string], ...c.children.map((x) => [x.id, x.name] as [string, string])]));

export interface CategoryRow {
  id: string;
  parent_id: string | null;
  name: string;
  position: number;
  archived_at: number | null;
}

export async function categoryRows(db: D1Database): Promise<CategoryRow[]> {
  return (await db.prepare('SELECT id, parent_id, name, position, archived_at FROM mkt_categories ORDER BY position, name').all<CategoryRow>()).results;
}

export function categoryTree(rows: CategoryRow[], opts: { archived?: boolean } = {}) {
  const live = rows.filter((r) => opts.archived || !r.archived_at);
  return live
    .filter((r) => !r.parent_id)
    .map((r) => ({ id: r.id, name: r.name, archived: !!r.archived_at, children: live.filter((x) => x.parent_id === r.id).map((x) => ({ id: x.id, name: x.name, archived: !!x.archived_at })) }));
}

/** A category that exists and is not archived, or 400. */
export async function liveCategory(db: D1Database, id: string): Promise<CategoryRow> {
  const r = await db.prepare('SELECT id, parent_id, name, position, archived_at FROM mkt_categories WHERE id = ?').bind(id).first<CategoryRow>();
  if (!r || r.archived_at) throw new HttpError(400, 'Choose a category from the list.', { code: 'BAD_CATEGORY' });
  return r;
}

/** A category and, for a top-level one, its children (the filter "Machining" finds "CNC milling" too). */
export async function categoryAndChildren(db: D1Database, id: string): Promise<string[]> {
  const rows = await db.prepare('SELECT id FROM mkt_categories WHERE id = ? OR parent_id = ?').bind(id, id).all<{ id: string }>();
  return rows.results.map((r) => r.id);
}

// ------------------------------------------------------------------ validation shared by the routes

export const zDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date like 2027-06-30')
  .refine((s) => !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s, 'Use a real date');

export const zText = (max: number) => z.string().trim().max(max).default('');

// ------------------------------------------------------------------ the approved snapshot

export interface PublicLocation {
  kind: LocationKind;
  kindLabel: string;
  label: string;
  suburb: string;
  state: string;
  postcode: string;
  country: string;
}

export interface PublicCapability {
  title: string;
  description: string;
  processes: string;
  equipment: string;
  materials: string;
  capacity: string;
  standards: string;
  category: { id: string; name: string };
}

/** The approved fields, exactly as the public profile shows them (mkt_published.profile_json). */
export interface PublicProfile {
  slug: string;
  displayName: string;
  legalName: string;
  abn: string | null;
  summary: string;
  description: string;
  website: string;
  publicEmail: string;
  publicPhone: string;
  yearEstablished: number | null;
  employees: string;
  primaryCategory: { id: string; name: string } | null;
  locations: PublicLocation[];
  capabilities: PublicCapability[];
}

/**
 * The snapshot of a supplier's current record that a platform admin is approving, with what the search and filters use.
 * Only the fields named here ever reach the public: never the street address, documents, notes or anything of the ERP.
 */
export async function buildSnapshot(db: D1Database, companyId: string) {
  const [s, co, locs, caps, cats] = await Promise.all([
    db.prepare('SELECT * FROM mkt_suppliers WHERE company_id = ?').bind(companyId).first<SupplierRow>(),
    db.prepare('SELECT legal_name, name, abn FROM co_companies WHERE id = ?').bind(companyId).first<{ legal_name: string; name: string; abn: string | null }>(),
    db.prepare('SELECT kind, label, suburb, state, postcode, country FROM mkt_locations WHERE company_id = ? ORDER BY position, created_at').bind(companyId).all<{ kind: LocationKind; label: string; suburb: string; state: string; postcode: string; country: string }>(),
    db.prepare('SELECT title, description, processes, equipment, materials, capacity, standards, category_id FROM mkt_capabilities WHERE company_id = ? ORDER BY position, created_at').bind(companyId).all<{ title: string; description: string; processes: string; equipment: string; materials: string; capacity: string; standards: string; category_id: string }>(),
    categoryRows(db),
  ]);
  if (!s) throw new HttpError(404, 'Supplier not found');
  const name = (id: string | null) => (id ? (cats.find((c) => c.id === id)?.name ?? CATEGORY_NAMES.get(id) ?? id) : '');
  const parentOf = (id: string) => cats.find((c) => c.id === id)?.parent_id ?? null;
  const profile: PublicProfile = {
    slug: s.slug,
    displayName: s.display_name,
    legalName: co?.legal_name || co?.name || '',
    abn: co?.abn ?? null,
    summary: s.summary,
    description: s.description,
    website: s.website,
    publicEmail: s.public_email,
    publicPhone: s.public_phone,
    yearEstablished: s.year_established,
    employees: s.employees,
    primaryCategory: s.primary_category_id ? { id: s.primary_category_id, name: name(s.primary_category_id) } : null,
    locations: locs.results.map((l) => ({ kind: l.kind, kindLabel: LOCATION_KIND_LABELS[l.kind], label: l.label, suburb: l.suburb, state: l.state, postcode: l.postcode, country: l.country })),
    capabilities: caps.results.map((x) => ({ title: x.title, description: x.description, processes: x.processes, equipment: x.equipment, materials: x.materials, capacity: x.capacity, standards: x.standards, category: { id: x.category_id, name: name(x.category_id) } })),
  };
  const categoryIds = new Set<string>();
  const addCategory = (id: string | null) => {
    if (!id) return;
    categoryIds.add(id);
    const p = parentOf(id);
    if (p) categoryIds.add(p);
  };
  addCategory(s.primary_category_id);
  for (const x of caps.results) addCategory(x.category_id);
  const states = [...new Set(locs.results.filter((l) => l.country === 'AU').map((l) => l.state))].sort();
  const search = [
    profile.displayName,
    profile.legalName,
    profile.summary,
    profile.description,
    ...profile.capabilities.flatMap((x) => [x.title, x.processes ?? '', x.equipment ?? '', x.materials, x.standards, x.category.name]),
    ...profile.locations.map((l) => `${l.suburb} ${l.state} ${l.postcode}`),
    profile.primaryCategory?.name ?? '',
  ]
    .join(' ')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .slice(0, 20_000);
  return { supplier: s, profile, categoryIds: [...categoryIds], states: states.length ? `,${states.join(',')},` : '', search };
}

/** Statements that write the approved snapshot and its categories (version + 1). */
export async function publishStmts(db: D1Database, companyId: string, adminId: string, at: number) {
  const snap = await buildSnapshot(db, companyId);
  const prev = await db.prepare('SELECT version FROM mkt_published WHERE company_id = ?').bind(companyId).first<{ version: number }>();
  const version = (prev?.version ?? 0) + 1;
  return {
    snap,
    version,
    stmts: [
      db.prepare('DELETE FROM mkt_published_categories WHERE company_id = ?').bind(companyId),
      db
        .prepare(
          `INSERT INTO mkt_published (company_id, slug, display_name, summary, primary_category_id, states, profile_json, search, version, approved_by, approved_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT (company_id) DO UPDATE SET slug = excluded.slug, display_name = excluded.display_name, summary = excluded.summary, primary_category_id = excluded.primary_category_id,
             states = excluded.states, profile_json = excluded.profile_json, search = excluded.search, version = excluded.version, approved_by = excluded.approved_by, approved_at = excluded.approved_at`,
        )
        .bind(companyId, snap.profile.slug, snap.profile.displayName, snap.profile.summary, snap.profile.primaryCategory?.id ?? null, snap.states, JSON.stringify(snap.profile), snap.search, version, adminId, at),
      ...snap.categoryIds.map((id) => db.prepare('INSERT INTO mkt_published_categories (company_id, category_id) VALUES (?, ?)').bind(companyId, id)),
    ],
  };
}

// ------------------------------------------------------------------ checks as the public sees them

export interface PublicChecks {
  identity: { type: CheckTypeKey; label: string; checkedAt: number }[];
  documents: { type: CheckTypeKey; label: string; subject: string; issuer: string; expiresOn: string | null; checkedAt: number }[];
}

/**
 * The passed, unrevoked checks a public profile shows. A document check counts only while its document is held (not
 * withdrawn) and neither the document nor the check has expired; an expired one disappears from the profile the day after
 * its date, with nobody having to act. Notes, references and files are never part of it.
 */
export async function publicChecks(db: D1Database, companyId: string, at = Date.now()): Promise<PublicChecks> {
  const rows = await db
    .prepare(
      `SELECT k.check_type, k.area, k.subject, k.valid_until, k.checked_at, e.issuer, e.expires_on, e.removed_at AS evidence_removed, k.evidence_id
         FROM mkt_checks k LEFT JOIN mkt_evidence e ON e.company_id = k.company_id AND e.id = k.evidence_id
        WHERE k.company_id = ? AND k.result = 'passed' AND k.revoked_at IS NULL
        ORDER BY k.checked_at DESC`,
    )
    .bind(companyId)
    .all<{ check_type: string; area: string; subject: string; valid_until: string | null; checked_at: number; issuer: string | null; expires_on: string | null; evidence_removed: number | null; evidence_id: string | null }>();
  const today = new Date(at).toISOString().slice(0, 10);
  const out: PublicChecks = { identity: [], documents: [] };
  const seen = new Set<string>();
  for (const r of rows.results) {
    const def = CHECK_TYPES[r.check_type as CheckTypeKey];
    if (!def || isPast(r.valid_until, today)) continue;
    if (r.area === 'identity') {
      if (seen.has(r.check_type)) continue;
      seen.add(r.check_type);
      out.identity.push({ type: r.check_type as CheckTypeKey, label: def.publicLabel, checkedAt: r.checked_at });
    } else {
      if (!r.evidence_id || r.evidence_removed || expiryState(r.expires_on, at) === 'expired') continue;
      const expires = [r.valid_until, r.expires_on].filter((d): d is string => !!d).sort()[0] ?? null;
      out.documents.push({ type: r.check_type as CheckTypeKey, label: def.publicLabel, subject: r.subject, issuer: r.issuer ?? '', expiresOn: expires, checkedAt: r.checked_at });
    }
  }
  return out;
}

export const readProfile = (json: string): PublicProfile => parseJson<PublicProfile>(json, {} as PublicProfile);
