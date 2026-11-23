// Data export (Stage 1, R7; brief 7.6 "Data export requirements"; docs/platform/compliance.md).
//
// Every person can export their own data at any time; a company's owner and administrators can export the company.
// An export is built by the 15-minute run (a background job), as a ZIP of JSON and CSV per module plus attached files,
// stored privately and fetched with a link that works for 7 days, only signed in as the person who asked (the link is
// useless to anyone else, so it carries no secret of its own). Asking, building and
// downloading are each written to the audit log. An export never holds another company's data or another person's
// personal data beyond what the person may see: a personal export holds the person's own records only, and records they
// made in a registered company's tools only where that company allows it (company setting export.personal_records).
// Neither ever holds a WHS health record or a confidential WHS report (WHS_EXPORT, below).

import { zipSync, strToU8 } from 'fflate';
import type { Env } from '../env';
import { HttpError, newId, now, parseJson } from '../lib/util';
import { auditStmt } from '../services/audit';
import { enqueueEmail } from '../services/email/outbox';
import { companyTools } from '../company/access';
import { companyOwnedTables } from '../platform/integrity';

export const LINK_DAYS = 7;
const MAX_ROWS = 100_000;
const MAX_FILE_BYTES = 50 * 1024 * 1024;
// Never exported: credentials and secrets, whoever asks.
const SECRET_COLUMN = /(password|hash|secret|token|_enc$|api_key|private_key)/i;

type Rows = Record<string, unknown>[];

function clean(rows: Rows): Rows {
  return rows.map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => !SECRET_COLUMN.test(k))));
}

export function toCsv(rows: Rows): string {
  if (!rows.length) return '';
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const cell = (v: unknown) => {
    const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\r\n') + '\r\n';
}

class Bundle {
  files: Record<string, Uint8Array> = {};
  index: { module: string; rows: number }[] = [];
  /** Plain-language notes for README.json: what the export leaves out, and why. */
  notes: string[] = [];
  add(module: string, rows: Rows) {
    const safe = clean(rows);
    this.files[`${module}.json`] = strToU8(JSON.stringify(safe, null, 2));
    this.files[`${module}.csv`] = strToU8(toCsv(safe));
    this.index.push({ module, rows: safe.length });
  }
  zip(meta: Record<string, unknown>): Uint8Array {
    this.files['README.json'] = strToU8(JSON.stringify({ ...meta, ...(this.notes.length ? { notes: this.notes } : {}), modules: this.index }, null, 2));
    return zipSync(this.files, { level: 6 });
  }
}

// ------------------------------------------------------------------ BIZOMAT WHS in the company export
//
// The company export gives no more of BIZOMAT WHS than the app shows a person who reads the registers without the
// 'confidential' or 'health' capability (whs/access.ts), whoever asks for it. The owner and administrators who ask
// read medical details nowhere in the app (unless they are the company's only member), and confidential reports only
// while the company has no WHS manager or health officer; an export is a copy that leaves BIZOMAT, so it holds neither,
// ever:
//   - never the health records (whs_health: medical treatment details, read only by health officers; under the model
//     WHS Regulations, r 378(2), a worker's health monitoring results are not given to another person without the
//     worker's written consent), nor their files and history lines;
//   - never a record marked confidential (a hazard, risk assessment, incident or action: psychosocial reports such as
//     bullying or harassment), nor anything that belongs to one: an incident's tracked revisions, investigation (team,
//     timeline, witness statements), rule checks and notification records; an assessment's steps, hazards and
//     controls; the links, comments, files, alerts and history lines of any of them. An action counts as confidential
//     when its source record does (an action raised from the investigation of a confidential incident has no flag of
//     its own);
//   - a link, comment, file, alert or history line that cannot be tied to a record found in the company is left out.
// Release W2 (the registers; migrations/0043_whs_registers.sql): the registers are exported (chemicals, asbestos,
// emergency plans and drills, first aiders and kits, safety talks; every member reads them in the app), consultations
// that are not confidential with their people, and the reviews, copies given and label checks of an exported record;
// the people of an incident, its preservation record and its notice follow-ups only with an incident that is not
// confidential; never health information: first aid treatment (whs_fa_treatments), the health information people share
// for emergencies (whs_health_needs, whs_health_need_sites) and a person of an incident's health details
// (whs_incident_people_health), which only health officers, the person and the named wardens or first aiders read.
// Safety data sheets (erp_sds) go with the ERP's tables: they hold nothing confidential.
// Every other WHS row is exported as before. Witness statements of an incident that is not confidential stay in: they
// are for investigators and approvers, and the people who may ask for a company export (the owner and administrators)
// are ERP administrators, who investigate and approve in WHS. Every whs_ table is in this list
// (test/compliance.test.ts fails on one that is not), and a table missing from it is never exported.

type WhsExport = { export: 'all' } | { export: 'filtered'; keep: string } | { export: 'never'; why: string };

const ALL: WhsExport = { export: 'all' };
const keep = (sql: string): WhsExport => ({ export: 'filtered', keep: sql });
const never = (why: string): WhsExport => ({ export: 'never', why });

// In every filter, x is the row being exported (SELECT * FROM <table> x WHERE x.company_id = ?).

/** SQL: the record `id` of `table` is in the company and not marked confidential. */
const openIn = (table: string, id: string) => `EXISTS (SELECT 1 FROM ${table} o WHERE o.company_id = x.company_id AND o.id = ${id} AND o.confidential = 0)`;

/** SQL: the record `id` of `table` (an investigation or a notification record) belongs to an incident that is not confidential. */
const ofOpenIncident = (table: string, id: string) =>
  `EXISTS (SELECT 1 FROM ${table} ov JOIN whs_incidents oi ON oi.company_id = ov.company_id AND oi.id = ov.incident_id WHERE ov.company_id = x.company_id AND ov.id = ${id} AND oi.confidential = 0)`;

/** SQL: an action's source record (columns `type` and `id`), when it is a WHS record, is not confidential. */
const openSource = (type: string, id: string) => `(${id} IS NULL OR ${type} NOT IN ('hazard', 'incident', 'risk_assessment', 'investigation', 'consultation') OR CASE ${type}
    WHEN 'hazard' THEN ${openIn('whs_hazards', id)}
    WHEN 'incident' THEN ${openIn('whs_incidents', id)}
    WHEN 'risk_assessment' THEN ${openIn('whs_risk_assessments', id)}
    WHEN 'consultation' THEN ${openIn('whs_consultations', id)}
    ELSE ${ofOpenIncident('whs_investigations', id)} END)`;

/** SQL: the action of row alias `a` is not confidential, and neither is its source. */
const openAction = (a: string) => `(${a}.confidential = 0 AND ${openSource(`${a}.source_type`, `${a}.source_id`)})`;

/**
 * Records that are never confidential: WHS settings, sites, company policies and Maintenance work orders (links); and,
 * from Release W2, the registers every member reads (chemicals and their sites' registers, safety data sheets, asbestos
 * registers, entries and plans, emergency plans and drills, first aid arrangements, first aiders, kits and kit checks,
 * safety talks), Maintenance assets (links), the company's code lists and the warehouse to site mapping.
 */
const COMPANY_LEVEL =
  "('settings', 'site', 'policy', 'work_order', 'chemical', 'chemical_register', 'sds', 'asbestos_register', 'asbestos_item', 'asbestos_plan', 'emergency_plan', 'drill', 'fa_arrangement', 'first_aider', 'fa_kit', 'kit_check', 'talk', 'asset', 'code_list', 'warehouse')";

/**
 * SQL: the record a link, comment, file, alert or history line points at (columns `type` and `id`) is found in the
 * company and is neither confidential nor part of a confidential record. Health records never; unknown kinds never.
 */
const openRecord = (type: string, id: string) => `(CASE
    WHEN ${type} IN ${COMPANY_LEVEL} THEN 1
    WHEN ${type} = 'hazard' THEN ${openIn('whs_hazards', id)}
    WHEN ${type} = 'incident' THEN ${openIn('whs_incidents', id)}
    WHEN ${type} = 'risk_assessment' THEN ${openIn('whs_risk_assessments', id)}
    WHEN ${type} = 'investigation' THEN ${ofOpenIncident('whs_investigations', id)}
    WHEN ${type} = 'notice' THEN ${ofOpenIncident('whs_reg_notices', id)}
    WHEN ${type} = 'action' THEN EXISTS (SELECT 1 FROM whs_actions oa WHERE oa.company_id = x.company_id AND oa.id = ${id} AND ${openAction('oa')})
    WHEN ${type} = 'consultation' THEN ${openIn('whs_consultations', id)}
    WHEN ${type} = 'incident_person' THEN ${ofOpenIncident('whs_incident_people', id)}
    ELSE 0 END)`;

const PLATFORM = 'platform data (jurisdiction packs, their instruments and rules, and their legal history), not the company’s';

/** Every WHS table and what of it goes in a company export. */
export const WHS_EXPORT: Record<string, WhsExport> = {
  // the company's WHS settings and figures
  whs_counters: ALL,
  whs_hours: ALL,
  whs_hours_revisions: ALL,
  whs_matrices: ALL,
  whs_policies: ALL,
  whs_purges: ALL,
  whs_settings: ALL,
  whs_site_packs: ALL,
  // the registers: the records not marked confidential
  whs_hazards: keep('x.confidential = 0'),
  whs_risk_assessments: keep('x.confidential = 0'),
  whs_incidents: keep('x.confidential = 0'),
  whs_actions: keep(openAction('x')),
  // what belongs to a risk assessment, an incident or an investigation: only an open one's
  whs_ra_steps: keep(openIn('whs_risk_assessments', 'x.ra_id')),
  whs_ra_hazards: keep(openIn('whs_risk_assessments', 'x.ra_id')),
  whs_ra_controls: keep(openIn('whs_risk_assessments', 'x.ra_id')),
  whs_incident_revisions: keep(openIn('whs_incidents', 'x.incident_id')),
  whs_investigations: keep(openIn('whs_incidents', 'x.incident_id')),
  whs_rule_checks: keep(openIn('whs_incidents', 'x.incident_id')),
  whs_reg_notices: keep(openIn('whs_incidents', 'x.incident_id')),
  whs_inv_team: keep(ofOpenIncident('whs_investigations', 'x.investigation_id')),
  whs_inv_timeline: keep(ofOpenIncident('whs_investigations', 'x.investigation_id')),
  whs_inv_statements: keep(ofOpenIncident('whs_investigations', 'x.investigation_id')),
  // attached to a record: only an open record's
  whs_comments: keep(openRecord('x.entity_type', 'x.entity_id')),
  whs_files: keep(openRecord('x.entity_type', 'x.entity_id')),
  whs_alerts: keep(openRecord('x.entity_type', 'x.entity_id')),
  whs_events: keep(openRecord('x.entity_type', 'x.entity_id')),
  whs_links: keep(`${openRecord('x.a_type', 'x.a_id')} AND ${openRecord('x.b_type', 'x.b_id')}`),
  // Release W2, the registers (migrations/0043_whs_registers.sql)
  whs_done: ALL,
  whs_warehouse_sites: ALL,
  whs_code_lists: ALL,
  whs_reviews: keep(openRecord('x.entity_type', 'x.entity_id')),
  whs_label_checks: keep(openRecord('x.entity_type', 'x.entity_id')),
  whs_copies_given: keep(openRecord('x.entity_type', 'x.entity_id')),
  whs_notice_followups: keep(openIn('whs_incidents', 'x.incident_id')),
  whs_incident_preservation: keep(openIn('whs_incidents', 'x.incident_id')),
  whs_incident_people: keep(openIn('whs_incidents', 'x.incident_id')),
  whs_chemicals: ALL,
  whs_chemical_places: ALL,
  whs_asbestos_registers: ALL,
  whs_asbestos_items: ALL,
  whs_emergency_plans: ALL,
  whs_plan_people: ALL,
  whs_drills: ALL,
  whs_fa_arrangements: ALL,
  whs_first_aiders: ALL,
  whs_fa_kits: ALL,
  whs_fa_kit_checks: ALL,
  whs_consultations: keep('x.confidential = 0'),
  whs_consultation_people: keep(openIn('whs_consultations', 'x.consultation_id')),
  whs_talks: ALL,
  whs_talk_attendees: ALL,
  // never
  whs_health: never('medical treatment details: only health officers read them (whs/access.ts)'),
  whs_incident_people_health: never('health information: a person of an incident’s health details, read only by health officers (whs/access.ts)'),
  whs_fa_treatments: never('health information: first aid treatment, read only by health officers, the first aider while active and the person treated (whs/access.ts treatmentScope)'),
  whs_health_needs: never('health information shared for emergencies with consent: read only by the person, health officers and the named wardens or first aiders of their sites (whs/access.ts healthNeedScope)'),
  whs_health_need_sites: never('belongs to the health information shared for emergencies (whs_health_needs)'),
  whs_packs: never(PLATFORM),
  whs_instruments: never(PLATFORM),
  whs_rules: never(PLATFORM),
  whs_legal_events: never(PLATFORM),
  whs_meta: never(PLATFORM),
};

export const WHS_EXPORT_NOTE =
  'Confidential health and safety records are not in this export. Health records (medical treatment details, first aid treatment and the health information people share for emergencies), records marked confidential (such as psychosocial reports) and everything that belongs to them stay in BIZOMAT WHS, for the health officers and WHS staff who may read them.';

async function columns(db: D1Database, table: string): Promise<string[]> {
  return (await db.prepare(`SELECT name FROM pragma_table_info('${table}')`).all<{ name: string }>()).results.map((r) => r.name);
}

async function tablesWith(db: D1Database, prefix: RegExp, column: string): Promise<string[]> {
  const all = (await db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all<{ name: string }>()).results.map((r) => r.name);
  const out: string[] = [];
  for (const t of all) if (prefix.test(t) && /^[a-z_][a-z0-9_]*$/.test(t) && (await columns(db, t)).includes(column)) out.push(t);
  return out;
}

const rowsOf = async (db: D1Database, sql: string, ...args: unknown[]) => (await db.prepare(`${sql} LIMIT ${MAX_ROWS}`).bind(...args).all()).results as Rows;

/** May the person's records in this company's tools go in their personal export? Personal and example: yes. */
async function companyAllowsPersonal(db: D1Database, companyId: string | null): Promise<boolean> {
  if (!companyId) return true;
  const co = await db.prepare('SELECT type FROM companies WHERE id = ?').bind(companyId).first<{ type: string }>();
  if (!co || co.type !== 'registered') return true;
  const s = await db.prepare("SELECT value_json FROM company_settings WHERE company_id = ? AND key = 'export.personal_records'").bind(companyId).first<{ value_json: string }>();
  return parseJson<boolean>(s?.value_json, false) === true;
}

/**
 * A person's own data. It holds no BIZOMAT WHS records at all (no whs_ table): a WHS report is the company's record,
 * and the health and confidential ones are read only by the people WHS allows (whs/access.ts). WHS alerts are in
 * whs_alerts, not notifications, and WHS writes nothing to the audit log, so none reach this export either.
 */
async function personalBundle(env: Env, userId: string): Promise<Bundle> {
  const db = env.DB;
  const { companyOfTool } = await import('../platform/context');
  const b = new Bundle();
  b.add('profile', await rowsOf(db, 'SELECT * FROM users WHERE id = ?', userId));
  b.add('sign_in_methods', await rowsOf(db, 'SELECT provider, email, created_at FROM user_identities WHERE user_id = ?', userId));
  b.add('sessions', await rowsOf(db, 'SELECT provider, user_agent, ip, created_at, last_seen_at, ended_at, end_reason FROM sessions WHERE user_id = ? ORDER BY created_at DESC', userId));
  b.add('notification_preferences', await rowsOf(db, 'SELECT * FROM notification_preferences WHERE user_id = ?', userId));
  b.add('notifications', await rowsOf(db, 'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC', userId));
  b.add('activity', await rowsOf(db, 'SELECT action, target_type, target_id, metadata_json, ip, created_at FROM audit_log WHERE actor_id = ? ORDER BY created_at DESC', userId));
  // Records the person made in tools they are still in, where the tool's company allows it.
  const ws = (await db.prepare("SELECT workspace_id AS id FROM workspace_members WHERE user_id = ? AND status = 'active'").bind(userId).all<{ id: string }>()).results;
  const allowedWs: string[] = [];
  for (const w of ws) if (await companyAllowsPersonal(db, await companyOfTool(db, 'tasks', w.id))) allowedWs.push(w.id);
  const inList = (n: number) => Array(n).fill('?').join(',');
  if (allowedWs.length) {
    b.add('items_created', await rowsOf(db, `SELECT * FROM items WHERE created_by = ? AND workspace_id IN (${inList(allowedWs.length)})`, userId, ...allowedWs));
    b.add('updates_written', await rowsOf(db, `SELECT * FROM updates WHERE author_id = ? AND workspace_id IN (${inList(allowedWs.length)})`, userId, ...allowedWs).catch(() => []));
    b.add('documents_created', await rowsOf(db, `SELECT id, workspace_id, title, content_json, created_at, updated_at FROM documents WHERE created_by = ? AND workspace_id IN (${inList(allowedWs.length)})`, userId, ...allowedWs));
    b.add('time_entries', await rowsOf(db, `SELECT * FROM time_entries WHERE user_id = ? AND workspace_id IN (${inList(allowedWs.length)})`, userId, ...allowedWs).catch(() => []));
  }
  const crm = (await db.prepare('SELECT org_id AS id FROM crm_members WHERE user_id = ?').bind(userId).all<{ id: string }>()).results;
  const allowedCrm: string[] = [];
  for (const o of crm) if (await companyAllowsPersonal(db, await companyOfTool(db, 'crm', o.id))) allowedCrm.push(o.id);
  if (allowedCrm.length) {
    for (const t of ['crm_contacts', 'crm_companies', 'crm_leads', 'crm_deals', 'crm_notes']) {
      b.add(`${t}_created`, await rowsOf(db, `SELECT * FROM ${t} WHERE created_by = ? AND org_id IN (${inList(allowedCrm.length)})`, userId, ...allowedCrm).catch(() => []));
    }
  }
  return b;
}

async function companyBundle(env: Env, companyId: string): Promise<{ b: Bundle; files: { key: string; name: string }[] }> {
  const db = env.DB;
  const b = new Bundle();
  b.add('company', await rowsOf(db, 'SELECT * FROM co_companies WHERE id = ?', companyId));
  b.add('registration', await rowsOf(db, 'SELECT * FROM companies WHERE id = ?', companyId));
  b.add('people', await rowsOf(db, 'SELECT m.role, m.title, m.tasks_role, m.crm_role, m.fin_role, m.joined_at, u.name, u.email FROM co_members m JOIN users u ON u.id = m.user_id WHERE m.company_id = ?', companyId));
  // Every table of the company's own (ERP, Maintenance, WHS, company area), by its company_id; WHS's as WHS_EXPORT says.
  for (const t of await companyOwnedTables(db)) {
    if (t === 'co_members' || t === 'api_tokens') continue;
    const whs = t.startsWith('whs_') ? (WHS_EXPORT[t] ?? never('not in the list')) : ALL;
    if (whs.export === 'never') continue;
    b.add(`company/${t}`, await rowsOf(db, `SELECT * FROM ${t} x WHERE x.company_id = ?${whs.export === 'filtered' ? ` AND (${whs.keep})` : ''}`, companyId));
  }
  b.notes.push(WHS_EXPORT_NOTE);
  const tools = await companyTools(db, companyId);
  const files: { key: string; name: string }[] = [];
  if (tools.tasks) {
    for (const t of await tablesWith(db, /^(?!crm_|fin_|co_|erp_|mt_|whs_|billing_)/, 'workspace_id')) b.add(`projects/${t}`, await rowsOf(db, `SELECT * FROM ${t} WHERE workspace_id = ?`, tools.tasks));
    const att = await db.prepare('SELECT r2_key AS key, file_name AS name FROM attachments WHERE workspace_id = ? LIMIT 5000').bind(tools.tasks).all<{ key: string; name: string }>().catch(() => ({ results: [] as { key: string; name: string }[] }));
    files.push(...att.results);
  }
  if (tools.crm) for (const t of await tablesWith(db, /^crm_/, 'org_id')) b.add(`crm/${t}`, await rowsOf(db, `SELECT * FROM ${t} WHERE org_id = ?`, tools.crm));
  if (tools.finance) for (const t of await tablesWith(db, /^fin_/, 'org_id')) b.add(`finance/${t}`, await rowsOf(db, `SELECT * FROM ${t} WHERE org_id = ?`, tools.finance));
  return { b, files };
}

/** Asks for an export (one waiting or being built at a time per person). */
export async function requestExport(env: Env, userId: string, scope: 'personal' | 'company', companyId: string | null, ip: string | null) {
  const db = env.DB;
  const open = await db.prepare("SELECT id FROM data_exports WHERE user_id = ? AND status IN ('queued', 'running')").bind(userId).first<{ id: string }>();
  if (open) throw new HttpError(409, 'An export is already being prepared. You get an email when it is ready.', { code: 'EXPORT_PENDING' });
  const id = newId();
  const t = now();
  await db.batch([
    db.prepare("INSERT INTO data_exports (id, user_id, scope, company_id, status, created_at) VALUES (?, ?, ?, ?, 'queued', ?)").bind(id, userId, scope, companyId, t),
    auditStmt(db, { actorId: userId, action: 'export.requested', targetType: 'export', targetId: id, metadata: { scope, companyId }, ip: ip ?? undefined }),
  ]);
  return { id };
}

/** The background job (the 15-minute run): builds waiting exports, a couple a run, and expires old links. */
export async function runExports(env: Env, at = now(), max = 2) {
  const db = env.DB;
  const expired = await db.prepare("UPDATE data_exports SET status = 'expired' WHERE status = 'ready' AND expires_at <= ?").bind(at).run();
  const queued = await db.prepare("SELECT * FROM data_exports WHERE status = 'queued' ORDER BY created_at LIMIT ?").bind(max).all<{ id: string; user_id: string; scope: 'personal' | 'company'; company_id: string | null }>();
  let built = 0;
  for (const x of queued.results) {
    const claimed = await db.prepare("UPDATE data_exports SET status = 'running' WHERE id = ? AND status = 'queued'").bind(x.id).run();
    if (!claimed.meta.changes) continue;
    try {
      const meta = { bizomat: 'data export', scope: x.scope, createdAt: new Date(at).toISOString(), formats: 'JSON and CSV per module; attached files under files/' };
      let zip: Uint8Array;
      if (x.scope === 'personal') zip = (await personalBundle(env, x.user_id)).zip(meta);
      else {
        const { b, files } = await companyBundle(env, x.company_id!);
        let total = 0;
        const left: { key: string; name: string }[] = [];
        for (const f of files) {
          const obj = total < MAX_FILE_BYTES ? await env.FILES.get(f.key) : null;
          if (!obj) {
            left.push(f);
            continue;
          }
          const bytes = new Uint8Array(await obj.arrayBuffer());
          total += bytes.length;
          b.files[`files/${f.key.replace(/[^\w.-]+/g, '_')}_${f.name.replace(/[^\w.-]+/g, '_').slice(0, 80)}`] = bytes;
        }
        if (left.length) b.add('files_not_included', left.map((f) => ({ key: f.key, name: f.name, why: 'over the size limit of one export, or not found' })));
        zip = b.zip(meta);
      }
      const key = `exports/${x.user_id}/${x.id}.zip`;
      await env.FILES.put(key, zip, { httpMetadata: { contentType: 'application/zip' } });
      await db.batch([
        db.prepare("UPDATE data_exports SET status = 'ready', file_key = ?, size = ?, expires_at = ?, completed_at = ? WHERE id = ?").bind(key, zip.length, at + LINK_DAYS * 86_400_000, at, x.id),
        auditStmt(db, { actorId: x.user_id, action: 'export.built', targetType: 'export', targetId: x.id, metadata: { scope: x.scope, size: zip.length } }),
      ]);
      const u = await db.prepare('SELECT email, name FROM users WHERE id = ?').bind(x.user_id).first<{ email: string; name: string }>();
      if (u) {
        await enqueueEmail(env, {
          userId: x.user_id,
          to: u.email,
          toName: u.name,
          data: { template: 'notification', organisation: 'BIZOMAT', title: 'Your data export is ready', body: `Your ${x.scope} export is ready for ${LINK_DAYS} days. Download it from your account settings (Export your data) while signed in.`, url: null },
          idempotencyKey: `export:${x.id}`,
          sensitive: true,
        }).catch(() => null);
      }
      built++;
    } catch (e) {
      await db.prepare("UPDATE data_exports SET status = 'failed', error = ? WHERE id = ?").bind((e instanceof Error ? e.message : 'failed').slice(0, 200), x.id).run();
    }
  }
  return { built, expired: expired.meta.changes ?? 0 };
}
