// Supplier onboarding and verification (owner's task "Supplier Registration, Onboarding and Verification", 26 Nov 2026;
// docs/marketplace/README.md, "Supplier onboarding"; migration 0049).
//
// The application's stage is worked out from what is recorded, never stored apart (so it cannot disagree with the
// records): draft, submitted, identity check pending, evidence review pending, more information required, approved,
// rejected, suspended, withdrawn. Only BIZOMAT's staff change the status (console.ts); the business's own routes only
// edit, submit and withdraw.
//
// The identity look-up uses the registry service BIZOMAT already has (company/verification.ts: ABN Lookup with
// ABR_GUID; Companies House with COMPANIES_HOUSE_API_KEY). Its outcome is verified, unsuccessful or unavailable, stored
// with its source and time (mkt_identity_lookups, append only). Verified records an automated identity check (checked by
// "BIZOMAT automated check", kept apart from staff checks). Unsuccessful and unavailable never reject anyone: the
// application waits for a staff member's own check. Nothing is invented: without the service set up the outcome is
// unavailable, with the reason. An identity check says who the business is, never that its work, finances or
// capabilities are good.

import type { Env } from '../env';
import { newId, now } from '../lib/util';
import { lookup, matchNames, providerConfigured } from '../company/verification';
import { providerFor } from '../company/countries';
import { mktEventStmt } from './util';
import type { SupplierRow } from './util';

/** The Marketplace participation statement the person accepts at registration (not legal terms: those wait for the owner's legal review). */
export const PARTICIPATION_VERSION = 1;
export const PARTICIPATION_STATEMENT =
  'I may register this business, and what it publishes will be accurate. Registration, the profile and listings are free. BIZOMAT may check the business identity and sight documents; that is not a certification and says nothing about the quality of the work. Buyers and suppliers agree, contract, invoice and pay each other directly.';

export const APPLICATION_STAGES = {
  draft: 'Draft',
  info_required: 'More information required',
  submitted: 'Submitted: waiting for BIZOMAT’s decision',
  identity_check_pending: 'Submitted: identity check pending',
  evidence_review_pending: 'Submitted: documents waiting for review',
  approved: 'Approved',
  rejected: 'Rejected',
  suspended: 'Suspended',
  withdrawn: 'Withdrawn',
} as const;
export type ApplicationStage = keyof typeof APPLICATION_STAGES;

export interface StageFacts {
  identityPassed: boolean;
  evidencePending: number;
}

/** The stage of an application, from its status and what has been checked. */
export function applicationStage(s: Pick<SupplierRow, 'status' | 'submitted_at'> & { info_requested_at?: number | null }, f: StageFacts): ApplicationStage {
  if (s.status === 'draft') return s.info_requested_at && (!s.submitted_at || s.info_requested_at >= s.submitted_at) ? 'info_required' : 'draft';
  if (s.status !== 'submitted') return s.status as ApplicationStage;
  if (!f.identityPassed) return 'identity_check_pending';
  if (f.evidencePending > 0) return 'evidence_review_pending';
  return 'submitted';
}

/** Whether an identity check stands (passed, not revoked), and how many current documents wait for a staff review. */
export async function stageFacts(db: D1Database, companyId: string): Promise<StageFacts> {
  const [id, ev] = await Promise.all([
    db.prepare("SELECT COUNT(*) AS n FROM mkt_checks WHERE company_id = ? AND area = 'identity' AND result = 'passed' AND revoked_at IS NULL").bind(companyId).first<{ n: number }>(),
    db
      .prepare("SELECT COUNT(*) AS n FROM mkt_evidence e WHERE e.company_id = ? AND e.removed_at IS NULL AND NOT EXISTS (SELECT 1 FROM mkt_checks k WHERE k.company_id = e.company_id AND k.evidence_id = e.id AND k.revoked_at IS NULL)")
      .bind(companyId)
      .first<{ n: number }>(),
  ]);
  return { identityPassed: Number(id?.n ?? 0) > 0, evidencePending: Number(ev?.n ?? 0) };
}

export type EvidenceReview = 'pending' | 'verified' | 'rejected' | 'expired';
export const EVIDENCE_REVIEW_LABELS: Record<EvidenceReview, string> = { pending: 'Waiting for BIZOMAT’s review', verified: 'Sighted by BIZOMAT', rejected: 'Not accepted by BIZOMAT', expired: 'Expired' };

/** Each document's review: the latest standing staff check on it, or expired, or pending. */
export async function evidenceReviews(db: D1Database, companyId: string, at = now()): Promise<Map<string, { status: EvidenceReview; reviewer: string | null; reviewedAt: number | null }>> {
  const today = new Date(at).toISOString().slice(0, 10);
  const [ev, checks] = await Promise.all([
    db.prepare('SELECT id, expires_on FROM mkt_evidence WHERE company_id = ?').bind(companyId).all<{ id: string; expires_on: string | null }>(),
    db.prepare('SELECT evidence_id, result, checked_by_name, checked_at FROM mkt_checks WHERE company_id = ? AND evidence_id IS NOT NULL AND revoked_at IS NULL ORDER BY checked_at').bind(companyId).all<{ evidence_id: string; result: string; checked_by_name: string; checked_at: number }>(),
  ]);
  const out = new Map<string, { status: EvidenceReview; reviewer: string | null; reviewedAt: number | null }>();
  for (const e of ev.results) {
    const last = checks.results.filter((k) => k.evidence_id === e.id).at(-1);
    const status: EvidenceReview = e.expires_on && e.expires_on < today ? 'expired' : !last ? 'pending' : last.result === 'passed' ? 'verified' : 'rejected';
    out.set(e.id, { status, reviewer: last?.checked_by_name ?? null, reviewedAt: last?.checked_at ?? null });
  }
  return out;
}

export interface LookupResult {
  outcome: 'verified' | 'unsuccessful' | 'unavailable';
  source: 'abn_lookup' | 'companies_house' | 'none';
  detail: string;
}

/**
 * Looks the business up on its national register where BIZOMAT has a configured service, records the outcome, and on
 * a verified result records an automated identity check. Never rejects; never invents a result.
 */
export async function runIdentityLookup(env: Env, companyId: string, requestedBy: string | null, at = now()): Promise<LookupResult> {
  const db = env.DB;
  const co = await db
    .prepare('SELECT k.country, k.registration_type, k.registration_number, cc.name, cc.legal_name FROM companies k LEFT JOIN co_companies cc ON cc.id = k.id WHERE k.id = ?')
    .bind(companyId)
    .first<{ country: string | null; registration_type: string | null; registration_number: string | null; name: string | null; legal_name: string | null }>();
  const number = (co?.registration_number ?? '').replace(/\s+/g, '');
  const country = co?.country ?? 'AU';
  const provider = co?.registration_type ? providerFor(country, co.registration_type) : null;
  const source: LookupResult['source'] = provider === 'abr' ? 'abn_lookup' : provider === 'companies_house' ? 'companies_house' : 'none';
  let result: LookupResult;
  let registeredStatus = '';
  let nameMatch: '' | 'exact' | 'close' | 'different' = '';
  if (!provider || !number) result = { outcome: 'unavailable', source, detail: `No automated register look-up for ${country}${number ? '' : ' without a registration number'}: a BIZOMAT reviewer checks it by hand` };
  else if (!providerConfigured(env, provider)) result = { outcome: 'unavailable', source, detail: `The ${provider === 'abr' ? 'ABN Lookup' : 'Companies House'} service is not set up on this server: a BIZOMAT reviewer checks it by hand` };
  else {
    const r = await lookup(env, provider, number);
    registeredStatus = r.outcome;
    if (r.outcome === 'unavailable') result = { outcome: 'unavailable', source, detail: `The register could not be reached (${r.error ?? 'no answer'}): a BIZOMAT reviewer checks it by hand` };
    else if (r.outcome === 'not_found') result = { outcome: 'unsuccessful', source, detail: 'The register has no record of this number' };
    else if (r.outcome === 'inactive') result = { outcome: 'unsuccessful', source, detail: 'The register shows this registration as not active' };
    else {
      nameMatch = matchNames(co?.legal_name || co?.name || '', r.names);
      result = nameMatch === 'different' ? { outcome: 'unsuccessful', source, detail: 'Active on the register, under a different name: a BIZOMAT reviewer compares them' } : { outcome: 'verified', source, detail: `Active on the register; the name matches${nameMatch === 'close' ? ' closely' : ''}` };
    }
  }
  const label = source === 'abn_lookup' ? 'ABN Lookup' : source === 'companies_house' ? 'Companies House' : 'no register';
  const stmts: D1PreparedStatement[] = [
    db
      .prepare('INSERT INTO mkt_identity_lookups (id, company_id, source, identifier, outcome, registered_status, name_match, detail, requested_by, checked_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(newId(), companyId, source, number.slice(0, 40), result.outcome, registeredStatus.slice(0, 40), nameMatch, result.detail.slice(0, 300), requestedBy, at),
    mktEventStmt(db, { companyId, area: 'supplier', actorId: requestedBy, actorName: 'BIZOMAT automated check', actorKind: 'system', action: `identity.lookup_${result.outcome}`, entityType: 'supplier', entityId: companyId, summary: `Identity look-up (${label}): ${result.outcome}. ${result.detail}`.slice(0, 500), at }),
  ];
  if (result.outcome === 'verified') {
    const type = source === 'abn_lookup' ? 'abn_registry' : 'company_register';
    stmts.push(
      db
        .prepare("INSERT INTO mkt_checks (id, company_id, area, check_type, result, subject, note, checked_by, checked_by_name, checked_at) VALUES (?, ?, 'identity', ?, 'passed', ?, ?, NULL, ?, ?)")
        .bind(newId(), companyId, type, number.slice(0, 160), `Automated: ${result.detail}`.slice(0, 1000), `BIZOMAT automated check (${label})`, at),
    );
  }
  await db.batch(stmts);
  return result;
}

/** The look-ups of a business, newest first (staff and the business see the outcome, source and time). */
export async function identityLookups(db: D1Database, companyId: string) {
  const rows = await db.prepare('SELECT source, identifier, outcome, registered_status, name_match, detail, checked_at FROM mkt_identity_lookups WHERE company_id = ? ORDER BY checked_at DESC LIMIT 20').bind(companyId).all<any>();
  return rows.results.map((r) => ({ source: r.source, identifier: r.identifier, outcome: r.outcome, registeredStatus: r.registered_status, nameMatch: r.name_match, detail: r.detail, checkedAt: r.checked_at, automated: true }));
}

/**
 * Possible duplicates of a business among other suppliers: the same registration number (the registry keeps it unique per
 * country, so this flags a second company only where the registry could not), the same name, website host or contact
 * email domain. A list for the reviewer, never a refusal.
 */
export async function possibleDuplicates(db: D1Database, companyId: string) {
  const me = await db
    .prepare('SELECT s.display_name, s.website, s.contact_email, s.public_email, k.registration_number FROM mkt_suppliers s LEFT JOIN companies k ON k.id = s.company_id WHERE s.company_id = ?')
    .bind(companyId)
    .first<{ display_name: string; website: string; contact_email: string; public_email: string; registration_number: string | null }>();
  if (!me) return [];
  const host = (u: string) => (u ? u.replace(/^https:\/\//, '').split('/')[0].replace(/^www\./, '').toLowerCase() : '');
  const domain = (e: string) => (e.includes('@') ? e.split('@')[1].toLowerCase() : '');
  const FREE = new Set(['gmail.com', 'outlook.com', 'hotmail.com', 'yahoo.com', 'icloud.com', 'bigpond.com', 'live.com']);
  const others = await db
    .prepare('SELECT s.company_id, s.display_name, s.status, s.website, s.contact_email, s.public_email, k.registration_number FROM mkt_suppliers s LEFT JOIN companies k ON k.id = s.company_id WHERE s.company_id <> ? LIMIT 5000')
    .bind(companyId)
    .all<{ company_id: string; display_name: string; status: string; website: string; contact_email: string; public_email: string; registration_number: string | null }>();
  const myDomains = [domain(me.contact_email), domain(me.public_email)].filter((d) => d && !FREE.has(d));
  const out: { companyId: string; displayName: string; status: string; reasons: string[] }[] = [];
  for (const o of others.results) {
    const reasons: string[] = [];
    if (me.registration_number && o.registration_number === me.registration_number) reasons.push('the same registration number');
    if (o.display_name.trim().toLowerCase() === me.display_name.trim().toLowerCase()) reasons.push('the same name');
    if (host(me.website) && host(o.website) === host(me.website)) reasons.push('the same website');
    if (myDomains.length && [domain(o.contact_email), domain(o.public_email)].some((d) => myDomains.includes(d))) reasons.push('the same email domain');
    if (reasons.length) out.push({ companyId: o.company_id, displayName: o.display_name, status: o.status, reasons });
  }
  return out.slice(0, 20);
}
