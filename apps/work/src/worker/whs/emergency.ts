// BIZOMAT WHS, Release W2, stream C: emergency plans and drills (docs/whs/design/design-w2.md, sections 3 E and 6.3).
// One plan in use per site and area, with its procedures checklist, the plan document as a Controlled document (read
// only), the coordinator and wardens, alarms, numbers, assembly points, testing, the emergency equipment as Maintenance
// assets (read only) and training (a Training course, read only). Drills and tests are recorded on a phone by WHS staff,
// the coordinator or a warden, each sent once, and their findings become WHS actions in the same transaction.
//
//   GET  /c/:company/emergency?siteId=&status=, GET /emergency/:id     every person in the company
//   POST /c/:company/emergency, PATCH /emergency/:id                    registers
//   POST /c/:company/emergency/:id/activate, POST .../retire            approve
//   POST /c/:company/emergency/:id/people, POST .../people/:pid/remove  registers
//   POST /c/:company/emergency/:id/equipment                            registers
//   POST /c/:company/emergency/:id/drills                               registers, the coordinator or a warden of the plan
//   GET  /c/:company/drills/:id, PATCH /drills/:id                      every person; the recorder or registers to change
//
// BIZOMAT never decides whether a plan is adequate, and contacts no emergency service.
import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, andAll, body, newId, notFound, now } from '../lib/util';
import { assertWhs, drillRights, requireWhs, type WhsAccess } from './access';
import { actionsOf, alertAssigned, newActionStmts, zActionInput } from './actions';
import type { FileTarget, W2FileKind } from './file-kinds';
import { DRILL_KINDS, PLAN_CONSIDERED, PLAN_PROCEDURES, PLAN_ROLES, PLAN_STATUS, addMonths, retentionOf } from './lists-w2';
import { WHS_KIND_LABEL, copiesOf, eventStmt, failIfStmt, filesOf, historyOf, likeOf, linkStmt, linksOf, nextNumber, registerIntervals, reviewsOf, searchText, todayFrom, zDate, zKind, zLong, zText } from './util';
import { assertSharedDoc, assertSite, clientKeyOf, notFuture, optionalBody, personOrName, runW2, sitePacks } from './w2';

export const emergencyRoutes = new Hono<AppEnv>();

const zId = z.string().max(64);
const zChecklist = <T extends Record<string, string>>(keys: T) => z.record(z.string(), zLong(5000)).refine((o) => Object.keys(o).every((k) => Object.hasOwn(keys, k)), 'Use the plan’s own headings');

function json(v: string | null | undefined): Record<string, string> {
  try {
    const o = JSON.parse(v || '{}');
    return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  } catch {
    return {};
  }
}

function planDTO(p: any, months: { drill: number; review: number }, today: string, lastReview: string | null) {
  const drillMonths = p.drill_months ?? months.drill;
  const drillDue = p.last_drill ? addMonths(p.last_drill, drillMonths) : null;
  const reviewBase = lastReview ?? (p.activated_at ? new Date(p.activated_at).toISOString().slice(0, 10) : null);
  const reviewDue = reviewBase ? addMonths(reviewBase, months.review) : null;
  const procedures = json(p.procedures_json);
  return {
    id: p.id,
    number: p.number,
    siteId: p.site_id,
    siteName: p.site_name ?? null,
    area: p.area,
    title: p.title,
    docId: p.doc_id,
    status: p.status,
    statusLabel: WHS_KIND_LABEL(PLAN_STATUS, p.status),
    coordinatorId: p.coordinator_user_id,
    coordinatorName: p.coordinator_name,
    procedures,
    // which headings of the checklist have nothing written: shown, never scored
    proceduresMissing: Object.keys(PLAN_PROCEDURES).filter((k) => !(procedures[k] ?? '').trim()),
    considered: json(p.considered_json),
    alarms: p.alarms,
    numbers: p.numbers,
    assembly: p.assembly,
    displayedAt: p.displayed_at,
    testing: p.testing,
    drillMonths: p.drill_months,
    training: p.training,
    trainingCourseId: p.training_course_id,
    lastDrill: p.last_drill ?? null,
    drillDue,
    drillOverdue: p.status === 'active' && (!drillDue || drillDue < today),
    reviewDue,
    reviewOverdue: p.status === 'active' && !!reviewDue && reviewDue < today,
    activatedAt: p.activated_at,
    retiredAt: p.retired_at,
    updatedAt: p.updated_at,
  };
}

function personDTO(x: any) {
  return { id: x.id, role: x.role, roleLabel: WHS_KIND_LABEL(PLAN_ROLES, x.role), userId: x.user_id, name: x.name, area: x.area, contact: x.contact };
}

function drillDTO(d: any) {
  return {
    id: d.id,
    number: d.number,
    planId: d.plan_id,
    planNumber: d.plan_number ?? null,
    heldOn: d.held_on,
    heldAt: d.held_at,
    kind: d.kind,
    kindLabel: WHS_KIND_LABEL(DRILL_KINDS, d.kind),
    scenario: d.scenario,
    peopleCount: d.people_count,
    evacMinutes: d.evac_minutes,
    findings: d.findings,
    asPlanned: d.as_planned === null || d.as_planned === undefined ? null : !!d.as_planned,
    recordedById: d.recorded_by,
    recordedByName: d.recorded_by_name,
    createdAt: d.created_at,
  };
}

const PLAN_SELECT = `SELECT p.*, s.name AS site_name, (SELECT MAX(d.held_on) FROM whs_drills d WHERE d.company_id = p.company_id AND d.plan_id = p.id) AS last_drill
  FROM whs_emergency_plans p JOIN mt_sites s ON s.company_id = p.company_id AND s.id = p.site_id`;

async function loadPlan(db: D1Database, a: WhsAccess, id: string) {
  const p = await db.prepare(`${PLAN_SELECT} WHERE p.company_id = ? AND p.id = ?`).bind(a.companyId, id).first<any>();
  if (!p) throw notFound('Emergency plan');
  return p;
}

async function months(db: D1Database, companyId: string) {
  const i = await registerIntervals(db, companyId);
  return { drill: i.drillMonths, review: i.emergencyPlanReviewMonths };
}

async function lastReviewOf(db: D1Database, companyId: string, id: string) {
  const r = await db.prepare("SELECT MAX(reviewed_on) AS d FROM whs_reviews WHERE company_id = ? AND entity_type = 'emergency_plan' AND entity_id = ?").bind(companyId, id).first<{ d: string | null }>();
  return r?.d ?? null;
}

async function peopleOf(db: D1Database, companyId: string, planId: string) {
  const rows = await db.prepare('SELECT * FROM whs_plan_people WHERE company_id = ? AND plan_id = ? AND removed_at IS NULL ORDER BY CASE role WHEN \'chief_warden\' THEN 0 WHEN \'deputy_warden\' THEN 1 WHEN \'warden\' THEN 2 ELSE 3 END, name').bind(companyId, planId).all<any>();
  return rows.results.map(personDTO);
}

async function assertCourse(db: D1Database, companyId: string, id: string) {
  if (!(await db.prepare("SELECT 1 FROM erp_objects WHERE company_id = ? AND id = ? AND object = 'tr_course'").bind(companyId, id).first())) throw new HttpError(400, 'The training must be one of this company’s Training courses');
}

const notRetired = (db: D1Database, companyId: string, id: string) => failIfStmt(db, companyId, "EXISTS (SELECT 1 FROM whs_emergency_plans WHERE company_id = ? AND id = ? AND status = 'retired')", [companyId, id]);
const ACTIVE_PLAN = { whs_emergency_plans: 'This site already has a plan in use for that area: retire it first' };

// ------------------------------------------------------------------ plans

emergencyRoutes.get('/c/:company/emergency', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const today = todayFrom(c.req.query('today'));
  const where: string[] = [];
  const args: unknown[] = [a.companyId];
  const site = c.req.query('siteId');
  if (site) {
    where.push('p.site_id = ?');
    args.push(site);
  }
  const status = c.req.query('status');
  if (status && Object.hasOwn(PLAN_STATUS, status)) {
    where.push('p.status = ?');
    args.push(status);
  }
  const q = c.req.query('q');
  if (q?.trim()) {
    where.push('p.search LIKE ?');
    args.push(likeOf(q));
  }
  const rows = await db.prepare(`${PLAN_SELECT} WHERE p.company_id = ?${andAll(where)} ORDER BY CASE p.status WHEN 'active' THEN 0 WHEN 'draft' THEN 1 ELSE 2 END, s.name, p.area LIMIT 500`).bind(...args).all<any>();
  const m = await months(db, a.companyId);
  const list = await Promise.all(rows.results.map(async (p) => planDTO(p, m, today, await lastReviewOf(db, a.companyId, p.id))));
  return c.json({ plans: list, can: { edit: a.can.registers, approve: a.can.approve } });
});

const zPlan = z.object({
  siteId: zId,
  area: zText(200).optional(),
  title: zText(200).min(1, 'Give the plan a title'),
  docId: zId.nullable().optional(),
  coordinatorId: zId.nullable().optional(),
  coordinatorName: zText(200).optional(),
  procedures: zChecklist(PLAN_PROCEDURES).optional(),
  considered: zChecklist(PLAN_CONSIDERED).optional(),
  alarms: zLong(2000).optional(),
  numbers: zLong(2000).optional(),
  assembly: zLong(2000).optional(),
  displayedAt: zText(500).optional(),
  testing: zLong(2000).optional(),
  drillMonths: z.number().int().min(1).max(60).nullable().optional(),
  training: zLong(2000).optional(),
  trainingCourseId: zId.nullable().optional(),
});

emergencyRoutes.post('/c/:company/emergency', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const input = await body(c, zPlan);
  const siteName = await assertSite(db, a.companyId, input.siteId);
  if (input.docId) await assertSharedDoc(db, a.companyId, input.docId, 'The plan document');
  if (input.trainingCourseId) await assertCourse(db, a.companyId, input.trainingCourseId);
  const coord = await personOrName(db, a, input.coordinatorId, input.coordinatorName, 'The coordinator', true);
  const id = newId();
  const number = await nextNumber(db, a.companyId, 'emergency_plan');
  const t = now();
  await runW2(db, [
    db
      .prepare(
        `INSERT INTO whs_emergency_plans (id, company_id, number, site_id, area, title, doc_id, status, coordinator_user_id, coordinator_name, procedures_json, considered_json, alarms, numbers, assembly, displayed_at, testing, drill_months, training, training_course_id, search, created_by, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(id, a.companyId, number, input.siteId, input.area ?? '', input.title, input.docId ?? null, coord.userId, coord.name, JSON.stringify(input.procedures ?? {}), JSON.stringify(input.considered ?? {}), input.alarms ?? '', input.numbers ?? '', input.assembly ?? '', input.displayedAt ?? '', input.testing ?? '', input.drillMonths ?? null, input.training ?? '', input.trainingCourseId ?? null, searchText(number, input.title, siteName, input.area), a.userId, t, t),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'emergency_plan.created', entityType: 'emergency_plan', entityId: id, summary: `${number} drafted for ${siteName}: ${input.title}`, at: t }),
  ]);
  return c.json(planDTO(await loadPlan(db, a, id), await months(db, a.companyId), todayFrom(c.req.query('today')), null), 201);
});

emergencyRoutes.get('/c/:company/emergency/:id', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const today = todayFrom(c.req.query('today'));
  const p = await loadPlan(db, a, c.req.param('id'));
  const drills = await db.prepare('SELECT d.*, ? AS plan_number FROM whs_drills d WHERE d.company_id = ? AND d.plan_id = ? ORDER BY d.held_on DESC, d.created_at DESC LIMIT 200').bind(p.number, a.companyId, p.id).all<any>();
  const rights = (await drillRights(db, a, p))!;
  const doc = p.doc_id ? await db.prepare("SELECT id, number, title, status FROM erp_objects WHERE company_id = ? AND id = ? AND object = 'doc_controlled'").bind(a.companyId, p.doc_id).first<any>() : null;
  const reviews = await reviewsOf(db, a.companyId, 'emergency_plan', p.id);
  return c.json({
    plan: planDTO(p, await months(db, a.companyId), today, reviews[0]?.reviewedOn ?? null),
    document: doc ? { id: doc.id, number: doc.number, title: doc.title, status: doc.status } : null,
    people: await peopleOf(db, a.companyId, p.id),
    drills: drills.results.map(drillDTO),
    // links: the emergency equipment (Maintenance assets) and anything else linked
    links: await linksOf(db, a, 'emergency_plan', p.id),
    retention: retentionOf('emergency_plan', { packs: await sitePacks(db, a.companyId, p.site_id) }),
    files: await filesOf(db, a.companyId, 'emergency_plan', p.id),
    reviews: a.can.view ? reviews : [],
    copies: a.can.view ? await copiesOf(db, a.companyId, 'emergency_plan', p.id) : [],
    history: a.can.view ? await historyOf(db, a.companyId, 'emergency_plan', p.id) : [],
    can: { edit: a.can.registers && p.status !== 'retired', approve: a.can.approve, recordDrill: rights.record, coordinator: rights.coordinator, warden: rights.warden, view: a.can.view },
  });
});

emergencyRoutes.patch('/c/:company/emergency/:id', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const p = await loadPlan(db, a, c.req.param('id'));
  if (p.status === 'retired') throw new HttpError(409, `${p.number} is retired: it is kept as it was`);
  const input = await body(c, zPlan.omit({ siteId: true }).partial());
  if (input.docId) await assertSharedDoc(db, a.companyId, input.docId, 'The plan document');
  if (input.trainingCourseId) await assertCourse(db, a.companyId, input.trainingCourseId);
  let coord: { userId: string | null; name: string } | null = null;
  if (input.coordinatorId !== undefined || input.coordinatorName !== undefined) coord = await personOrName(db, a, input.coordinatorId ?? null, input.coordinatorName ?? '', 'The coordinator', true);
  const next: Record<string, unknown> = {
    area: input.area ?? p.area,
    title: input.title ?? p.title,
    doc_id: input.docId !== undefined ? input.docId : p.doc_id,
    coordinator_user_id: coord ? coord.userId : p.coordinator_user_id,
    coordinator_name: coord ? coord.name : p.coordinator_name,
    procedures_json: input.procedures ? JSON.stringify(input.procedures) : p.procedures_json,
    considered_json: input.considered ? JSON.stringify(input.considered) : p.considered_json,
    alarms: input.alarms ?? p.alarms,
    numbers: input.numbers ?? p.numbers,
    assembly: input.assembly ?? p.assembly,
    displayed_at: input.displayedAt ?? p.displayed_at,
    testing: input.testing ?? p.testing,
    drill_months: input.drillMonths !== undefined ? input.drillMonths : p.drill_months,
    training: input.training ?? p.training,
    training_course_id: input.trainingCourseId !== undefined ? input.trainingCourseId : p.training_course_id,
  };
  const fields = Object.keys(next).filter((f) => next[f] !== p[f]);
  const today = todayFrom(c.req.query('today'));
  if (!fields.length) return c.json(planDTO(p, await months(db, a.companyId), today, null));
  const t = now();
  await runW2(
    db,
    [
      notRetired(db, a.companyId, p.id),
      db.prepare(`UPDATE whs_emergency_plans SET ${fields.map((f) => `${f} = ?`).join(', ')}, search = ?, updated_at = ? WHERE company_id = ? AND id = ?`).bind(...fields.map((f) => next[f]), searchText(p.number, String(next.title), p.site_name, String(next.area)), t, a.companyId, p.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'emergency_plan.updated', entityType: 'emergency_plan', entityId: p.id, summary: `${p.number} changed: ${fields.map((f) => f.replace(/_json$/, '')).join(', ')}`, after: { fields }, at: t }),
    ],
    { guard: 'The plan was retired meanwhile', unique: ACTIVE_PLAN },
  );
  return c.json(planDTO(await loadPlan(db, a, p.id), await months(db, a.companyId), today, null));
});

emergencyRoutes.post('/c/:company/emergency/:id/activate', async (c) => {
  const a = await requireWhs(c, 'approve');
  const db = c.env.DB;
  const p = await loadPlan(db, a, c.req.param('id'));
  if (p.status !== 'draft') throw new HttpError(409, p.status === 'active' ? `${p.number} is already in use` : `${p.number} is retired: draft a new plan`);
  const input = await optionalBody(c, z.object({ acknowledgeWarnings: z.boolean().optional() }));
  const warnings: string[] = [];
  if (p.doc_id) {
    const d = await db.prepare("SELECT number, status FROM erp_objects WHERE company_id = ? AND id = ? AND object = 'doc_controlled'").bind(a.companyId, p.doc_id).first<{ number: string; status: string }>();
    if (d && d.status !== 'approved') warnings.push(`The plan document ${d.number} is not approved yet.`);
  } else warnings.push('No plan document is linked.');
  const missing = Object.keys(PLAN_PROCEDURES).filter((k) => !(json(p.procedures_json)[k] ?? '').trim());
  if (missing.length) warnings.push(`Nothing is written for: ${missing.map((k) => WHS_KIND_LABEL(PLAN_PROCEDURES, k)).join('; ')}.`);
  if (warnings.length && !input.acknowledgeWarnings) throw new HttpError(409, `Read the warnings before putting the plan in use: ${warnings.join(' ')}`, { code: 'WARNINGS', warnings });
  const t = now();
  await runW2(
    db,
    [
      db.prepare("UPDATE whs_emergency_plans SET status = 'active', activated_by = ?, activated_at = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status = 'draft'").bind(a.userId, t, t, a.companyId, p.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'emergency_plan.activated', entityType: 'emergency_plan', entityId: p.id, summary: `${p.number} put in use${warnings.length ? ` with warnings read: ${warnings.join(' ')}` : ''}`, at: t }),
    ],
    { unique: ACTIVE_PLAN },
  );
  return c.json(planDTO(await loadPlan(db, a, p.id), await months(db, a.companyId), todayFrom(c.req.query('today')), null));
});

emergencyRoutes.post('/c/:company/emergency/:id/retire', async (c) => {
  const a = await requireWhs(c, 'approve');
  const db = c.env.DB;
  const p = await loadPlan(db, a, c.req.param('id'));
  if (p.status === 'retired') throw new HttpError(409, `${p.number} is already retired`);
  const t = now();
  const res = await runW2(db, [db.prepare("UPDATE whs_emergency_plans SET status = 'retired', retired_at = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status <> 'retired'").bind(t, t, a.companyId, p.id)]);
  if (!res[0].meta.changes) throw new HttpError(409, `${p.number} is already retired`);
  await db.batch([eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'emergency_plan.retired', entityType: 'emergency_plan', entityId: p.id, summary: `${p.number} retired`, at: t })]);
  return c.json(planDTO(await loadPlan(db, a, p.id), await months(db, a.companyId), todayFrom(c.req.query('today')), null));
});

emergencyRoutes.post('/c/:company/emergency/:id/people', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const p = await loadPlan(db, a, c.req.param('id'));
  if (p.status === 'retired') throw new HttpError(409, `${p.number} is retired`);
  const input = await body(c, z.object({ role: zKind(PLAN_ROLES, 'role'), userId: zId.nullable().optional(), name: zText(200).optional(), area: zText(200).optional(), contact: zText(200).optional() }));
  const who = await personOrName(db, a, input.userId, input.name, 'The person');
  // wardens read the help to evacuate shared for their site: WHS staff never name themselves, someone else does
  if (who.userId === a.userId && input.role !== 'contact' && !a.solo) throw new HttpError(403, 'You cannot name yourself a warden: another WHS officer or manager does, so health information is never opened to someone by their own choice');
  if (who.userId && (await db.prepare('SELECT 1 FROM whs_plan_people WHERE company_id = ? AND plan_id = ? AND user_id = ? AND role = ? AND removed_at IS NULL').bind(a.companyId, p.id, who.userId, input.role).first())) throw new HttpError(409, `${who.name} is already named as ${WHS_KIND_LABEL(PLAN_ROLES, input.role).toLowerCase()}`);
  const t = now();
  await runW2(
    db,
    [
      notRetired(db, a.companyId, p.id),
      db.prepare('INSERT INTO whs_plan_people (id, company_id, plan_id, role, user_id, name, area, contact, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(newId(), a.companyId, p.id, input.role, who.userId, who.name, input.area ?? '', input.contact ?? '', a.userId, t),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'emergency_plan.person_added', entityType: 'emergency_plan', entityId: p.id, summary: `${p.number}: ${who.name} named as ${WHS_KIND_LABEL(PLAN_ROLES, input.role).toLowerCase()}`, at: t }),
    ],
    { guard: 'The plan was retired meanwhile' },
  );
  return c.json({ people: await peopleOf(db, a.companyId, p.id) }, 201);
});

emergencyRoutes.post('/c/:company/emergency/:id/people/:pid/remove', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const p = await loadPlan(db, a, c.req.param('id'));
  if (p.status === 'retired') throw new HttpError(409, `${p.number} is retired`);
  const t = now();
  const res = await runW2(db, [db.prepare('UPDATE whs_plan_people SET removed_at = ?, removed_by = ? WHERE company_id = ? AND plan_id = ? AND id = ? AND removed_at IS NULL').bind(t, a.userId, a.companyId, p.id, c.req.param('pid'))]);
  if (!res[0].meta.changes) throw notFound('Person of the plan');
  await db.batch([eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'emergency_plan.person_removed', entityType: 'emergency_plan', entityId: p.id, summary: `${p.number}: a person was taken off the plan`, at: t })]);
  return c.json({ people: await peopleOf(db, a.companyId, p.id) });
});

emergencyRoutes.post('/c/:company/emergency/:id/equipment', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const p = await loadPlan(db, a, c.req.param('id'));
  const input = await body(c, z.object({ assetId: zId, remove: z.boolean().optional() }));
  const asset = await db.prepare('SELECT number, name FROM mt_assets WHERE company_id = ? AND id = ?').bind(a.companyId, input.assetId).first<{ number: string; name: string }>();
  if (!asset) throw new HttpError(400, 'The equipment must be one of this company’s Maintenance assets');
  const t = now();
  if (input.remove) {
    await db.batch([
      db.prepare("DELETE FROM whs_links WHERE company_id = ? AND ((a_type = 'emergency_plan' AND a_id = ? AND b_type = 'asset' AND b_id = ?) OR (b_type = 'emergency_plan' AND b_id = ? AND a_type = 'asset' AND a_id = ?))").bind(a.companyId, p.id, input.assetId, p.id, input.assetId),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'emergency_plan.equipment_removed', entityType: 'emergency_plan', entityId: p.id, summary: `${p.number}: ${asset.number} ${asset.name} is no longer listed as emergency equipment`, at: t }),
    ]);
  } else {
    await db.batch([
      linkStmt(db, a.companyId, ['emergency_plan', p.id], ['asset', input.assetId], a.userId, t),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'emergency_plan.equipment_added', entityType: 'emergency_plan', entityId: p.id, summary: `${p.number}: ${asset.number} ${asset.name} listed as emergency equipment`, at: t }),
    ]);
  }
  return c.json({ links: await linksOf(db, a, 'emergency_plan', p.id) });
});

// ------------------------------------------------------------------ drills

const zDrill = z.object({
  heldOn: zDate.optional(),
  heldAt: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a time like 10:30').or(z.literal('')).optional(),
  kind: zKind(DRILL_KINDS, 'kind of drill or test'),
  scenario: zLong(2000).optional(),
  peopleCount: z.number().int().min(0).max(100000).nullable().optional(),
  evacMinutes: z.number().min(0).max(1440).nullable().optional(),
  findings: zLong(5000).optional(),
  asPlanned: z.boolean().nullable().optional(),
  actions: z.array(zActionInput).max(20).optional(),
  clientKey: z.string().max(80).optional(),
});

emergencyRoutes.post('/c/:company/emergency/:id/drills', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const p = await loadPlan(db, a, c.req.param('id'));
  const rights = (await drillRights(db, a, p))!;
  if (p.status !== 'active') throw new HttpError(409, 'Drills are recorded against a plan in use');
  if (!rights.record) throw new HttpError(403, 'Only WHS staff, the plan’s coordinator and its wardens can record a drill');
  const input = await body(c, zDrill);
  const today = todayFrom(c.req.query('today'));
  const heldOn = input.heldOn ?? today;
  notFuture(heldOn, today, 'The date of the drill');
  const key = clientKeyOf(input.clientKey);
  if (key) {
    const first = await db.prepare('SELECT d.*, ? AS plan_number FROM whs_drills d WHERE d.company_id = ? AND d.client_key = ?').bind(p.number, a.companyId, key).first<any>();
    if (first && first.plan_id !== p.id) throw new HttpError(409, 'That drill was sent for another plan');
    if (first) return c.json({ drill: drillDTO(first), repeated: true });
  }
  const id = newId();
  const number = await nextNumber(db, a.companyId, 'drill');
  const t = now();
  // findings become WHS actions (source drill) in the same transaction; raising an action is WHS staff's (assess)
  const made: { id: string; number: string; title: string; responsibleId?: string | null }[] = [];
  const actionStmts: D1PreparedStatement[] = [];
  if (input.actions?.length) {
    assertWhs(a, 'assess');
    for (const x of input.actions) {
      const m = await newActionStmts(db, a, x, { type: 'drill', id }, t);
      made.push({ id: m.id, number: m.number, title: x.title, responsibleId: x.responsibleId });
      actionStmts.push(...m.stmts);
    }
  }
  try {
    await runW2(
      db,
      [
        failIfStmt(db, a.companyId, "EXISTS (SELECT 1 FROM whs_emergency_plans WHERE company_id = ? AND id = ? AND status <> 'active')", [a.companyId, p.id]),
        db
          .prepare('INSERT INTO whs_drills (id, company_id, number, plan_id, held_on, held_at, kind, scenario, people_count, evac_minutes, findings, as_planned, recorded_by, recorded_by_name, client_key, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
          .bind(id, a.companyId, number, p.id, heldOn, input.heldAt ?? '', input.kind, input.scenario ?? '', input.peopleCount ?? null, input.evacMinutes ?? null, input.findings ?? '', input.asPlanned === null || input.asPlanned === undefined ? null : input.asPlanned ? 1 : 0, a.userId, a.userName, key, t, t),
        eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'drill.recorded', entityType: 'emergency_plan', entityId: p.id, summary: `${number}: ${WHS_KIND_LABEL(DRILL_KINDS, input.kind)} on ${heldOn} recorded against ${p.number}${made.length ? `, ${made.length} action${made.length === 1 ? '' : 's'} raised` : ''}`, at: t }),
        ...actionStmts,
      ],
      { guard: 'The plan is no longer in use' },
    );
  } catch (e) {
    if (key && /UNIQUE constraint failed: whs_drills/i.test(String((e as Error)?.message ?? e))) {
      const first = await db.prepare('SELECT d.*, ? AS plan_number FROM whs_drills d WHERE d.company_id = ? AND d.plan_id = ? AND d.client_key = ?').bind(p.number, a.companyId, p.id, key).first<any>();
      if (first) return c.json({ drill: drillDTO(first), repeated: true });
    }
    throw e;
  }
  for (const m of made) await alertAssigned(c.env, a, m);
  const row = await db.prepare('SELECT d.*, ? AS plan_number FROM whs_drills d WHERE d.company_id = ? AND d.id = ?').bind(p.number, a.companyId, id).first<any>();
  return c.json({ drill: drillDTO(row), actions: made.map((m) => ({ id: m.id, number: m.number })), repeated: false }, 201);
});

async function loadDrill(db: D1Database, a: WhsAccess, id: string) {
  const d = await db.prepare('SELECT d.*, p.number AS plan_number, p.coordinator_user_id, p.status AS plan_status FROM whs_drills d JOIN whs_emergency_plans p ON p.company_id = d.company_id AND p.id = d.plan_id WHERE d.company_id = ? AND d.id = ?').bind(a.companyId, id).first<any>();
  if (!d) throw notFound('Drill');
  return d;
}

emergencyRoutes.get('/c/:company/drills/:id', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const d = await loadDrill(db, a, c.req.param('id'));
  return c.json({
    drill: drillDTO(d),
    actions: await actionsOf(db, a, 'drill', d.id, todayFrom(c.req.query('today'))),
    files: await filesOf(db, a.companyId, 'drill', d.id),
    history: a.can.view ? await historyOf(db, a.companyId, 'drill', d.id) : [],
    can: { edit: a.can.registers || d.recorded_by === a.userId },
  });
});

emergencyRoutes.patch('/c/:company/drills/:id', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const d = await loadDrill(db, a, c.req.param('id'));
  if (!a.can.registers && d.recorded_by !== a.userId) throw new HttpError(403, 'Only the person who recorded the drill and WHS staff can change it');
  const input = await body(c, zDrill.omit({ actions: true, clientKey: true, heldOn: true, kind: true }).partial());
  const next: Record<string, unknown> = {
    held_at: input.heldAt ?? d.held_at,
    scenario: input.scenario ?? d.scenario,
    people_count: input.peopleCount !== undefined ? input.peopleCount : d.people_count,
    evac_minutes: input.evacMinutes !== undefined ? input.evacMinutes : d.evac_minutes,
    findings: input.findings ?? d.findings,
    as_planned: input.asPlanned === undefined ? d.as_planned : input.asPlanned === null ? null : input.asPlanned ? 1 : 0,
  };
  const fields = Object.keys(next).filter((f) => next[f] !== d[f]);
  if (!fields.length) return c.json({ drill: drillDTO(d) });
  const t = now();
  await db.batch([
    db.prepare(`UPDATE whs_drills SET ${fields.map((f) => `${f} = ?`).join(', ')}, updated_at = ? WHERE company_id = ? AND id = ?`).bind(...fields.map((f) => next[f]), t, a.companyId, d.id),
    // findings are changed with their history
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'drill.updated', entityType: 'drill', entityId: d.id, summary: `${d.number} changed: ${fields.join(', ')}`, before: Object.fromEntries(fields.map((f) => [f, d[f]])), after: Object.fromEntries(fields.map((f) => [f, next[f]])), at: t }),
  ]);
  return c.json({ drill: drillDTO(await loadDrill(db, a, d.id)) });
});

// ------------------------------------------------------------------ files

/** Files of an emergency plan or a drill: every person in the company reads them; WHS staff, the coordinator or a warden add them. */
export async function emergencyFileAccess(db: D1Database, a: WhsAccess, kind: W2FileKind, id: string, write: boolean): Promise<FileTarget> {
  if (kind === 'drill') {
    const d = await loadDrill(db, a, id);
    if (write) {
      const rights = await drillRights(db, a, { id: d.plan_id, coordinator_user_id: d.coordinator_user_id, status: d.plan_status });
      if (!a.can.registers && d.recorded_by !== a.userId && !rights?.coordinator && !rights?.warden) throw new HttpError(403, 'Only WHS staff, the coordinator and the wardens can add files to this drill');
    }
    return { label: `drill ${d.number}`, entity: 'drill', locked: false };
  }
  const p = await loadPlan(db, a, id);
  if (write) assertWhs(a, 'registers');
  return { label: `emergency plan ${p.number}`, entity: 'emergency_plan', locked: p.status === 'retired' };
}
