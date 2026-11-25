// BIZOMAT WHS, Release 1: who may do what in a company's Work Health & Safety records. Every route resolves the
// caller's ERP access to the company in the address first (erp/access.ts loadErpAccess): people outside the company
// (and people who only share a tool with it) get 404, so another company's existence is never revealed. Every query
// then filters on that company's id, and what a person may see of each record comes from the scopes below, never from
// the client.
//
// WHS roles are ERP roles, given in Administration > ERP roles (erp_role_grants; the code checks the names):
//   whs_manager      everything in WHS: settings (risk matrix, site jurisdictions, hours worked, company policies),
//                    approvals (risk assessments, investigations, closing incidents), the notification decision and
//                    the submission record, confidential reports. Not medical details (below).
//   whs_officer      supervisors and safety officers: assess hazards, classify incidents, draft risk assessments,
//                    investigate, raise, verify and close actions. Never confidential reports or medical details.
//   whs_investigator investigates incidents (team, timeline, statements, evidence, root cause).
//   whs_hsr          health and safety representative: reads the registers and adds consultation comments.
//   health_officer   the only role that reads confidential health information (medical treatment details), and the
//                    confidential reports.
// Release W2 (the registers; docs/whs/design/): every person in the company reads the hazardous chemicals register and
// safety data sheets, the asbestos registers and plans, the emergency plans, the first aiders and kits and the open
// safety talks (report); WHS managers, WHS officers and ERP administrators keep the registers (registers). Health
// information (first aid treatment, help to evacuate, first aid needs, a person of an incident's health details) is read
// only by health officers, the person themself and, for the two kinds of need they chose to share, the named wardens or
// first aiders of their sites (the scopes at the end of this file).
// Every person in the company may report a hazard or an incident and follows their own reports, and sees what is
// assigned to them (a hazard or action they are responsible for, an investigation they are on, a notification they are
// to make). ERP administrators (the company's owner and administrators) may do what a WHS manager does except read
// medical details, and read confidential reports only while nobody in the company is a WHS manager or health officer.
// Executives read the registers. Other ERP roles report and follow their own, like every member.
//
// Medical details: only health officers. A WHS manager does not read them: the incident's own classification (outcome,
// body part, nature of injury, severity) is enough to manage it and to decide whether it is notifiable, and keeping
// medical records with the one role that needs them follows the brief (section 20: supervisors never, private health
// information apart from ordinary reporting). In a company of one person (own and example companies, or a registered
// company with one membership: a suspended member or a disabled account still counts) that person holds every WHS
// capability.

import type { Context } from 'hono';
import type { AppEnv } from '../env';
import { HttpError } from '../lib/util';
import { can as erpCan, companyPeople, loadErpAccess, type ErpAccess, type ErpRole } from '../erp/access';
import { WARDEN_ROLES } from './lists-w2';

export const WHS_ROLES = ['whs_manager', 'whs_officer', 'whs_investigator', 'whs_hsr', 'health_officer'] as const;
export type WhsRole = (typeof WHS_ROLES)[number];

export const WHS_CAPABILITIES = {
  /** Report a hazard or an incident, follow one's own reports. Every person in the company. */
  report: [],
  /** Read the registers (records that are not confidential). */
  view: ['whs_manager', 'whs_officer', 'whs_investigator', 'whs_hsr', 'health_officer', 'executive', 'erp_admin'],
  /** Assess hazards, classify incidents, draft risk assessments, raise, verify and close actions. */
  assess: ['whs_manager', 'whs_officer', 'erp_admin'],
  /** Investigate incidents. */
  investigate: ['whs_manager', 'whs_officer', 'whs_investigator', 'erp_admin'],
  /** Approve risk assessments and investigations, close incidents. */
  approve: ['whs_manager', 'erp_admin'],
  /** Record the notification decision and the submission. */
  notify: ['whs_manager', 'erp_admin'],
  /** WHS settings: the risk matrix, site jurisdictions, hours worked, company policies. */
  manage: ['whs_manager', 'erp_admin'],
  /** Consultation comments on records. */
  consult: ['whs_manager', 'whs_officer', 'whs_investigator', 'whs_hsr', 'health_officer', 'erp_admin'],
  /**
   * Release W2: keep the registers (hazardous chemicals, asbestos, emergency plans, first aid, consultation and safety
   * talks): add and change their entries, record reviews, copies given, label checks, drills, kit checks, talks and
   * consultations, and link safety data sheets and products. Every person in the company reads them (report).
   */
  registers: ['whs_manager', 'whs_officer', 'erp_admin'],
} as const satisfies Record<string, readonly (ErpRole | WhsRole)[]>;
export type WhsCapability = keyof typeof WHS_CAPABILITIES | 'confidential' | 'health';

export interface WhsAccess extends ErpAccess {
  can: Record<WhsCapability, boolean>;
}

const NEEDED: Record<WhsCapability, string> = {
  report: 'You do not have access to health and safety in this company',
  view: 'Only WHS staff, health and safety representatives, executives and ERP administrators can read the WHS registers',
  assess: 'Only WHS officers, WHS managers and ERP administrators can do that',
  investigate: 'Only investigators, WHS officers, WHS managers and ERP administrators can investigate incidents',
  approve: 'Only WHS managers and ERP administrators can approve or close this',
  notify: 'Only WHS managers and ERP administrators can record a notification decision or submission',
  manage: 'Only WHS managers and ERP administrators can change the WHS settings',
  consult: 'Only WHS staff, health and safety representatives and ERP administrators can add consultation comments',
  registers: 'Only WHS officers, WHS managers and ERP administrators can change the health and safety registers',
  confidential: 'This report is confidential: only WHS managers and health officers can read it',
  health: 'Health details are confidential: only health officers can read them',
};

const has = (roles: readonly string[], allowed: readonly string[]) => roles.some((r) => allowed.includes(r));

/** Whether anyone in a registered company holds the roles that read confidential reports (else administrators may). */
async function confidentialHolders(db: D1Database, companyId: string): Promise<number> {
  const r = await db
    .prepare("SELECT COUNT(DISTINCT g.user_id) AS n FROM erp_role_grants g JOIN co_members m ON m.company_id = g.company_id AND m.user_id = g.user_id WHERE g.company_id = ? AND g.role IN ('whs_manager', 'health_officer')")
    .bind(companyId)
    .first<{ n: number }>();
  return Number(r?.n ?? 0);
}

/**
 * Whether the person is the company's one member for WHS: an own or example company, or a registered company with one
 * membership of any status. WHS gives that person every capability, health records included, so this counts every
 * membership: suspending a member or disabling an account never hands the remaining person WHS rights. ERP approvals
 * leave out disabled accounts, and suspended members where suspension is enforced (ErpAccess.solo, companyAlone), which
 * WHS does not follow here.
 */
async function onlyMember(db: D1Database, a: ErpAccess): Promise<boolean> {
  if (a.kind !== 'registered') return true;
  const r = await db.prepare('SELECT COUNT(*) AS n FROM co_members WHERE company_id = ?').bind(a.companyId).first<{ n: number }>();
  return Number(r?.n ?? 0) <= 1;
}

export async function loadWhsAccess(db: D1Database, companyId: string, user: { id: string; name: string }): Promise<WhsAccess> {
  const erp = await loadErpAccess(db, companyId, user);
  const a: ErpAccess = { ...erp, solo: await onlyMember(db, erp) };
  const roles = a.roles as readonly string[];
  const can = Object.fromEntries((Object.keys(WHS_CAPABILITIES) as (keyof typeof WHS_CAPABILITIES)[]).map((k) => [k, a.solo || k === 'report' || has(roles, WHS_CAPABILITIES[k])])) as Record<WhsCapability, boolean>;
  can.health = a.solo || roles.includes('health_officer');
  can.confidential = a.solo || roles.includes('whs_manager') || roles.includes('health_officer') || (roles.includes('erp_admin') && a.kind === 'registered' && (await confidentialHolders(db, a.companyId)) === 0);
  return { ...a, can };
}

/** The company in the route (":company") with the caller's WHS access, cached on the request; 403 without `cap`. */
export async function requireWhs(c: Context<AppEnv>, cap: WhsCapability = 'report'): Promise<WhsAccess> {
  const id = c.req.param('company') ?? '';
  const cached = (c as any).__whsAccess as WhsAccess | undefined;
  const a = cached && cached.companyId === id ? cached : await loadWhsAccess(c.env.DB, id, c.get('user'));
  (c as any).__whsAccess = a;
  assertWhs(a, cap);
  return a;
}

export function assertWhs(a: WhsAccess, cap: WhsCapability) {
  if (!a.can[cap]) throw new HttpError(403, NEEDED[cap]);
}

/** Who reads confidential reports in the company: said to a reporter before they mark a report confidential. */
export async function confidentialReaders(db: D1Database, a: WhsAccess): Promise<{ names: string[]; fallback: boolean }> {
  const people = await companyPeople(db, a);
  if (a.solo) return { names: people.map((p) => p.name), fallback: false };
  const holders = people.filter((p) => (p.roles as readonly string[]).some((r) => r === 'whs_manager' || r === 'health_officer'));
  if (holders.length) return { names: holders.map((p) => p.name), fallback: false };
  return { names: people.filter((p) => p.roles.includes('erp_admin')).map((p) => p.name), fallback: true };
}

/** People of the company holding one of `roles` (ERP administrators count for WHS manager duties when `admins`). */
export async function peopleWith(db: D1Database, a: Pick<ErpAccess, 'companyId' | 'kind'>, roles: readonly string[], admins = true): Promise<string[]> {
  const people = await companyPeople(db, a);
  const direct = people.filter((p) => (p.roles as readonly string[]).some((r) => roles.includes(r)));
  if (direct.length || !admins) return direct.map((p) => p.id);
  return people.filter((p) => p.roles.includes('erp_admin')).map((p) => p.id);
}

/** A person named on a record must be in the company. */
export async function assertPerson(db: D1Database, a: Pick<ErpAccess, 'companyId' | 'kind'>, userId: string | null | undefined, label: string) {
  if (!userId) return;
  const p = (await companyPeople(db, a)).find((x) => x.id === userId);
  if (!p) throw new HttpError(400, `${label} must be a person in this company`);
}

// ------------------------------------------------------------------ what each person may see

/** Hazards: the register for WHS readers (confidential ones only for confidential readers); else one's own and assigned. */
export function hazardScope(a: WhsAccess, alias = 'h'): { sql: string; args: unknown[] } {
  if (a.can.view && a.can.confidential) return { sql: '1', args: [] };
  if (a.can.view) return { sql: `(${alias}.confidential = 0 OR ${alias}.reported_by = ? OR ${alias}.responsible_id = ?)`, args: [a.userId, a.userId] };
  return { sql: `(${alias}.reported_by = ? OR ${alias}.responsible_id = ?)`, args: [a.userId, a.userId] };
}

/** Incidents: as hazards, plus the investigation team and the person responsible for a notification. */
export function incidentScope(a: WhsAccess, alias = 'i'): { sql: string; args: unknown[] } {
  const assigned = `EXISTS (SELECT 1 FROM whs_investigations sv JOIN whs_inv_team st ON st.company_id = sv.company_id AND st.investigation_id = sv.id WHERE sv.company_id = ${alias}.company_id AND sv.incident_id = ${alias}.id AND st.user_id = ?)
    OR EXISTS (SELECT 1 FROM whs_investigations sl WHERE sl.company_id = ${alias}.company_id AND sl.incident_id = ${alias}.id AND sl.lead_id = ?)
    OR EXISTS (SELECT 1 FROM whs_reg_notices sn WHERE sn.company_id = ${alias}.company_id AND sn.incident_id = ${alias}.id AND sn.responsible_id = ?)`;
  if (a.can.view && a.can.confidential) return { sql: '1', args: [] };
  if (a.can.view) return { sql: `(${alias}.confidential = 0 OR ${alias}.reported_by = ? OR ${assigned})`, args: [a.userId, a.userId, a.userId, a.userId] };
  return { sql: `(${alias}.reported_by = ? OR ${assigned})`, args: [a.userId, a.userId, a.userId, a.userId] };
}

/** Actions: the register for WHS readers (confidential sources only for confidential readers); else one's own. */
export function actionScope(a: WhsAccess, alias = 'x'): { sql: string; args: unknown[] } {
  if (a.can.view && a.can.confidential) return { sql: '1', args: [] };
  if (a.can.view) return { sql: `(${alias}.confidential = 0 OR ${alias}.responsible_id = ? OR ${alias}.created_by = ?)`, args: [a.userId, a.userId] };
  return { sql: `(${alias}.responsible_id = ? OR ${alias}.created_by = ?)`, args: [a.userId, a.userId] };
}

/** Risk assessments: WHS readers (confidential ones for confidential readers); else those one drafted or is responsible for. */
export function raScope(a: WhsAccess, alias = 'r'): { sql: string; args: unknown[] } {
  if (a.can.view && a.can.confidential) return { sql: '1', args: [] };
  if (a.can.view) return { sql: `(${alias}.confidential = 0 OR ${alias}.drafted_by = ? OR ${alias}.responsible_id = ?)`, args: [a.userId, a.userId] };
  return { sql: `(${alias}.drafted_by = ? OR ${alias}.responsible_id = ?)`, args: [a.userId, a.userId] };
}

/**
 * Segregation of duties: refused when the person did the step being checked, unless they are alone in the company
 * (the exception is then recorded). Returns true when the exception applies.
 */
export function segregation(a: WhsAccess, parties: [string | null | undefined, string][], decision: string): boolean {
  const hit = parties.find(([id]) => !!id && id === a.userId);
  if (!hit) return false;
  if (a.solo) return true;
  throw new HttpError(403, `You ${hit[1]}, so someone else must ${decision} (segregation of duties)`);
}

// ------------------------------------------------------------------ Release W2: the registers' per-record rights
//
// Worked out on the server from the records, never from the client. Every statement names the company (company_id).

const inList = (ids: readonly string[]) => ids.map(() => '?').join(', ');

/** The sites where the person is a warden (a chief warden, deputy or warden named with their account on an active plan). */
export async function wardenSites(db: D1Database, a: Pick<WhsAccess, 'companyId' | 'userId'>): Promise<string[]> {
  const rows = await db
    .prepare(
      `SELECT DISTINCT p.site_id FROM whs_plan_people pp JOIN whs_emergency_plans p ON p.company_id = pp.company_id AND p.id = pp.plan_id
        WHERE pp.company_id = ? AND pp.user_id = ? AND pp.removed_at IS NULL AND p.status = 'active' AND pp.role IN (${inList(WARDEN_ROLES)})`,
    )
    .bind(a.companyId, a.userId, ...WARDEN_ROLES)
    .all<{ site_id: string }>();
  return rows.results.map((r) => r.site_id);
}

/** The sites where the person is an active first aider (a whs_first_aiders row with their account). */
export async function firstAiderSites(db: D1Database, a: Pick<WhsAccess, 'companyId' | 'userId'>): Promise<string[]> {
  const rows = await db.prepare("SELECT DISTINCT site_id FROM whs_first_aiders WHERE company_id = ? AND user_id = ? AND status = 'active'").bind(a.companyId, a.userId).all<{ site_id: string }>();
  return rows.results.map((r) => r.site_id);
}

/** Whether the person is an active first aider anywhere in the company (they record treatment, and read their own). */
export async function activeFirstAider(db: D1Database, a: Pick<WhsAccess, 'companyId' | 'userId'>): Promise<boolean> {
  return !!(await db.prepare("SELECT 1 FROM whs_first_aiders WHERE company_id = ? AND user_id = ? AND status = 'active' LIMIT 1").bind(a.companyId, a.userId).first());
}

/**
 * Health information for emergencies (whs_health_needs, alias `alias`): health officers read all of it; the person their
 * own (withdrawn ones too, which hold no text); the wardens of a chosen site the help to evacuate shared for it, and the
 * active first aiders of a chosen site the first aid needs shared for it, while consent stands. `sites` comes from
 * wardenSites and firstAiderSites.
 */
export function healthNeedScope(a: WhsAccess, sites: { warden: readonly string[]; firstAid: readonly string[] }, alias = 'n'): { sql: string; args: unknown[] } {
  if (a.can.health) return { sql: '1', args: [] };
  const parts = [`${alias}.person_user_id = ?`];
  const args: unknown[] = [a.userId];
  const ofSites = (kind: string, ids: readonly string[]) => {
    if (!ids.length) return;
    parts.push(
      `(${alias}.status = 'active' AND ${alias}.kind = '${kind}' AND EXISTS (SELECT 1 FROM whs_health_need_sites hs WHERE hs.company_id = ${alias}.company_id AND hs.need_id = ${alias}.id AND hs.site_id IN (${inList(ids)})))`,
    );
    args.push(...ids);
  };
  ofSites('evacuation', sites.warden);
  ofSites('first_aid', sites.firstAid);
  return { sql: `(${parts.join(' OR ')})`, args };
}

/**
 * First aid treatment (whs_fa_treatments, alias `alias`): health officers read every record; the person treated their
 * own; the first aider who gave or recorded it, only while they are an active first aider of the company. Nobody else
 * (WHS readers see counts by month, without names).
 */
export function treatmentScope(a: WhsAccess, alias = 't'): { sql: string; args: unknown[] } {
  if (a.can.health) return { sql: '1', args: [] };
  return {
    sql: `(${alias}.person_user_id = ? OR ((${alias}.first_aider_user_id = ? OR ${alias}.recorded_by = ?) AND EXISTS (SELECT 1 FROM whs_first_aiders fa WHERE fa.company_id = ${alias}.company_id AND fa.user_id = ? AND fa.status = 'active')))`,
    args: [a.userId, a.userId, a.userId, a.userId],
  };
}

/**
 * Consultation records (whs_consultations, alias `alias`): WHS readers read every record that is not confidential,
 * confidential readers every record; everyone else the ones displayed for the site's workers. The people who took part
 * (whs_consultation_people with their account), led or recorded one always read it, confidential or not.
 */
export function consultationScope(a: WhsAccess, alias = 'k'): { sql: string; args: unknown[] } {
  if (a.can.view && a.can.confidential) return { sql: '1', args: [] };
  const mine = `(${alias}.led_by = ? OR ${alias}.created_by = ? OR EXISTS (SELECT 1 FROM whs_consultation_people cp WHERE cp.company_id = ${alias}.company_id AND cp.consultation_id = ${alias}.id AND cp.user_id = ? AND cp.removed_at IS NULL))`;
  const args = [a.userId, a.userId, a.userId];
  if (a.can.view) return { sql: `(${alias}.confidential = 0 OR ${mine})`, args };
  return { sql: `((${alias}.displayed = 1 AND ${alias}.confidential = 0) OR ${mine})`, args };
}

/** What the person may do with a safety talk: a row (presenter_user_id, status) or its id (null when not in the company). */
export interface TalkRights {
  presenter: boolean;
  /** Change the talk (topics, notes, feedback): its presenter or WHS staff, while it is open. */
  edit: boolean;
  /** Add and remove names: as edit. */
  attendees: boolean;
  /** Close the talk: as edit. */
  close: boolean;
  /** Sign oneself on: every person in the company, while it is open. */
  signOn: boolean;
}
export async function talkRights(db: D1Database, a: WhsAccess, talk: string | { presenter_user_id: string | null; status: string }): Promise<TalkRights | null> {
  const t = typeof talk === 'string' ? await db.prepare('SELECT presenter_user_id, status FROM whs_talks WHERE company_id = ? AND id = ?').bind(a.companyId, talk).first<{ presenter_user_id: string | null; status: string }>() : talk;
  if (!t) return null;
  const open = t.status === 'open';
  const presenter = !!t.presenter_user_id && t.presenter_user_id === a.userId;
  const keep = open && (presenter || a.can.registers);
  return { presenter, edit: keep, attendees: keep, close: keep, signOn: open && a.can.report };
}

/** What the person may do with a first aid kit: a row (responsible_user_id, status) or its id. */
export interface KitRights {
  responsible: boolean;
  /** Record a check: WHS staff or the kit's responsible person, while the kit is in use. */
  check: boolean;
  /** Change or retire the kit: WHS staff. */
  edit: boolean;
}
export async function kitRights(db: D1Database, a: WhsAccess, kit: string | { responsible_user_id: string | null; status: string }): Promise<KitRights | null> {
  const k = typeof kit === 'string' ? await db.prepare('SELECT responsible_user_id, status FROM whs_fa_kits WHERE company_id = ? AND id = ?').bind(a.companyId, kit).first<{ responsible_user_id: string | null; status: string }>() : kit;
  if (!k) return null;
  const responsible = !!k.responsible_user_id && k.responsible_user_id === a.userId;
  return { responsible, check: k.status === 'active' && (responsible || a.can.registers), edit: a.can.registers };
}

/** What the person may do with an emergency plan's drills: a plan id, or a row (id, coordinator_user_id, status). */
export interface DrillRights {
  coordinator: boolean;
  /** A chief warden, deputy or warden named with their account on this plan. */
  warden: boolean;
  /** Record a drill or test: WHS staff, the plan's coordinator or one of its wardens, while the plan is in use. */
  record: boolean;
}
export async function drillRights(db: D1Database, a: WhsAccess, plan: string | { id: string; coordinator_user_id: string | null; status: string }): Promise<DrillRights | null> {
  const p = typeof plan === 'string' ? await db.prepare('SELECT id, coordinator_user_id, status FROM whs_emergency_plans WHERE company_id = ? AND id = ?').bind(a.companyId, plan).first<{ id: string; coordinator_user_id: string | null; status: string }>() : plan;
  if (!p) return null;
  const coordinator = !!p.coordinator_user_id && p.coordinator_user_id === a.userId;
  const warden = !!(await db
    .prepare(`SELECT 1 FROM whs_plan_people WHERE company_id = ? AND plan_id = ? AND user_id = ? AND removed_at IS NULL AND role IN (${inList(WARDEN_ROLES)}) LIMIT 1`)
    .bind(a.companyId, p.id, a.userId, ...WARDEN_ROLES)
    .first());
  return { coordinator, warden, record: p.status === 'active' && (coordinator || warden || a.can.registers) };
}

/**
 * Who adds and corrects a product's safety data sheets: product editors (ERP products.edit: engineers, engineering
 * approvers and ERP administrators) and the WHS registers' keepers. `whs` may be null where the person has no WHS
 * access worked out (the Products screens).
 */
export function canEditSds(erp: Pick<ErpAccess, 'roles'>, whs: Pick<WhsAccess, 'can'> | null | undefined): boolean {
  return erpCan(erp, 'products.edit') || !!whs?.can.registers;
}
