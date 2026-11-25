// BIZOMAT WHS, Release W2, stream D: first aid (docs/whs/design/design-w2.md, sections 3 H and 6.4): each site's
// arrangements (the needs assessment), first aiders with their qualification dates, kits and their checks on a phone,
// and first aid treatment records, which are health information.
//
//   GET  /c/:company/first-aid?siteId=                         every person (dates, arrangements and counts to WHS readers)
//   PUT  /c/:company/first-aid/sites/:siteId                   the needs assessment (registers)
//   POST /c/:company/first-aid/first-aiders, PATCH .../:id, POST .../:id/end          (registers)
//   POST /c/:company/first-aid/kits, PATCH .../:id, POST .../:id/retire, GET .../:id  (registers; every person reads)
//   POST /c/:company/first-aid/kits/:id/checks                 registers or the kit's responsible person; once per key
//   GET  /c/:company/first-aid/treatments, GET .../:id         treatmentScope only
//   POST /c/:company/first-aid/treatments, PATCH .../:id       health officers, or an active first aider (their own)
//
// Treatment records are read only by health officers, the person treated and the first aider who gave or recorded it
// while they are an active first aider (access.ts treatmentScope). WHS readers see counts by month, without names. The
// history of a treatment names the fields changed, never their values. BIZOMAT decides nothing about whether first aid
// is adequate.
import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, andAll, body, newId, notFound, now } from '../lib/util';
import { decodeSignature } from '../maintenance/signoff';
import { activeFirstAider, assertWhs, incidentScope, kitRights, requireWhs, treatmentScope, type WhsAccess } from './access';
import type { FileTarget, W2FileKind } from './file-kinds';
import { FA_ASSESSMENT, FIRST_AIDER_STATUS, KIT_CHECK_REASONS, KIT_KINDS, KIT_STATUS, REFERRALS, WORK_RELATED, addMonths } from './lists-w2';
import { WHS_KIND_LABEL, eventStmt, failIfStmt, filesOf, historyOf, nextNumber, registerIntervals, todayFrom, zDate, zKind, zLong, zText } from './util';
import { assertSite, clientKeyOf, notFuture, optionalBody, personOrName, runW2 } from './w2';

export const firstAidRoutes = new Hono<AppEnv>();

const zPerson = z.string().max(64).nullable().optional();
const zTime = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a time like 14:05').or(z.literal('')).optional();

// ------------------------------------------------------------------ DTOs

function firstAiderDTO(f: any, showDates: boolean, intervals: { cprMonths: number; firstAidRenewalMonths: number }, today: string) {
  const cprDue = f.cpr_on ? addMonths(f.cpr_on, intervals.cprMonths) : null;
  const renewalDue = f.attained_on ? addMonths(f.attained_on, intervals.firstAidRenewalMonths) : null;
  return {
    id: f.id,
    siteId: f.site_id,
    siteName: f.site_name ?? null,
    userId: f.user_id,
    name: f.name,
    areas: f.areas,
    shifts: f.shifts,
    contact: f.contact,
    status: f.status,
    statusLabel: WHS_KIND_LABEL(FIRST_AIDER_STATUS, f.status),
    // the qualification and its dates: WHS readers and the first aider only
    ...(showDates
      ? {
          qualification: f.qualification,
          attainedOn: f.attained_on,
          cprOn: f.cpr_on,
          appointedOn: f.appointed_on,
          endedOn: f.ended_on,
          cprDue,
          cprOverdue: f.status === 'active' && !!cprDue && cprDue < today,
          renewalDue,
          renewalOverdue: f.status === 'active' && !!renewalDue && renewalDue < today,
        }
      : {}),
  };
}

function kitDTO(k: any, kitCheckMonths: number, today: string) {
  const months = k.check_months ?? kitCheckMonths;
  const nextDue = k.last_check ? addMonths(k.last_check, months) : null;
  return {
    id: k.id,
    number: k.number,
    siteId: k.site_id,
    siteName: k.site_name ?? null,
    location: k.location,
    kind: k.kind,
    kindLabel: WHS_KIND_LABEL(KIT_KINDS, k.kind),
    modules: k.modules,
    responsibleId: k.responsible_user_id,
    responsibleName: k.responsible_name,
    checkMonths: k.check_months,
    status: k.status,
    statusLabel: WHS_KIND_LABEL(KIT_STATUS, k.status),
    lastCheck: k.last_check ?? null,
    nextDue,
    // a kit never checked is due now
    overdue: k.status === 'active' && (!nextDue || nextDue < today),
  };
}

function checkDTO(x: any) {
  let items: unknown[] = [];
  try {
    items = JSON.parse(x.items_json || '[]');
  } catch {
    items = [];
  }
  return { id: x.id, checkedOn: x.checked_on, reason: x.reason, reasonLabel: WHS_KIND_LABEL(KIT_CHECK_REASONS, x.reason), complete: !!x.complete, items, note: x.note, checkedByName: x.checked_by_name, signed: !!x.signature_file_id, signatureUrl: x.signature_file_id ? `/api/whs/c/${x.company_id}/files/${x.signature_file_id}` : null, createdAt: x.created_at };
}

function treatmentDTO(t: any) {
  return {
    id: t.id,
    number: t.number,
    siteId: t.site_id,
    siteName: t.site_name ?? null,
    treatedOn: t.treated_on,
    treatedAt: t.treated_at,
    personId: t.person_user_id,
    personName: t.person_name,
    firstAiderId: t.first_aider_user_id,
    firstAiderName: t.first_aider_name,
    whatHappened: t.what_happened,
    treatment: t.treatment,
    referred: t.referred,
    referredLabel: WHS_KIND_LABEL(REFERRALS, t.referred),
    workRelated: t.work_related,
    workRelatedLabel: WHS_KIND_LABEL(WORK_RELATED, t.work_related),
    incidentId: t.incident_id,
    incidentNumber: t.incident_number ?? null,
    createdAt: t.created_at,
    updatedAt: t.updated_at,
  };
}

const FA_SELECT = 'SELECT f.*, s.name AS site_name FROM whs_first_aiders f JOIN mt_sites s ON s.company_id = f.company_id AND s.id = f.site_id';
const KIT_SELECT = `SELECT k.*, s.name AS site_name, (SELECT MAX(c.checked_on) FROM whs_fa_kit_checks c WHERE c.company_id = k.company_id AND c.kit_id = k.id) AS last_check
  FROM whs_fa_kits k JOIN mt_sites s ON s.company_id = k.company_id AND s.id = k.site_id`;
const TREATMENT_SELECT = 'SELECT t.*, s.name AS site_name FROM whs_fa_treatments t LEFT JOIN mt_sites s ON s.company_id = t.company_id AND s.id = t.site_id';

/** The number of a treatment's incident, only when the person may open that incident (a confidential one stays hidden). */
async function withIncident(db: D1Database, a: WhsAccess, t: any) {
  if (!t?.incident_id) return t;
  const sc = incidentScope(a, 'i');
  const i = await db.prepare(`SELECT i.number FROM whs_incidents i WHERE i.company_id = ? AND i.id = ? AND ${sc.sql}`).bind(a.companyId, t.incident_id, ...sc.args).first<{ number: string }>();
  return { ...t, incident_number: i?.number ?? null, incident_id: i ? t.incident_id : null };
}

// ------------------------------------------------------------------ the overview

firstAidRoutes.get('/c/:company/first-aid', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const today = todayFrom(c.req.query('today'));
  const intervals = await registerIntervals(db, a.companyId);
  const site = c.req.query('siteId');
  const siteArgs = site ? [site] : [];
  const siteOf = (al: string) => (site ? ` AND ${al}.site_id = ?` : '');
  const [aiders, kits] = await Promise.all([
    db.prepare(`${FA_SELECT} WHERE f.company_id = ?${siteOf('f')} AND f.status = 'active' ORDER BY s.name, f.name`).bind(a.companyId, ...siteArgs).all<any>(),
    db.prepare(`${KIT_SELECT} WHERE k.company_id = ?${siteOf('k')} AND k.status = 'active' ORDER BY s.name, k.number`).bind(a.companyId, ...siteArgs).all<any>(),
  ]);
  const out: Record<string, unknown> = {
    firstAiders: aiders.results.map((f) => firstAiderDTO(f, a.can.view || f.user_id === a.userId, intervals, today)),
    kits: kits.results.map((k) => kitDTO(k, intervals.kitCheckMonths, today)),
    isFirstAider: await activeFirstAider(db, a),
    can: { edit: a.can.registers, treat: a.can.health || (await activeFirstAider(db, a)), view: a.can.view, health: a.can.health },
  };
  if (a.can.view) {
    const arr = await db.prepare(`SELECT x.*, s.name AS site_name FROM whs_fa_arrangements x JOIN mt_sites s ON s.company_id = x.company_id AND s.id = x.site_id WHERE x.company_id = ?${siteOf('x')} ORDER BY s.name`).bind(a.companyId, ...siteArgs).all<any>();
    out.arrangements = arr.results.map((r) => arrangementDTO(r, intervals.arrangementReviewMonths, today));
    // treatment counts by month: no names, no details
    const counts = await db.prepare(`SELECT substr(x.treated_on, 1, 7) AS month, COUNT(*) AS n FROM whs_fa_treatments x WHERE x.company_id = ?${siteOf('x')} GROUP BY month ORDER BY month DESC LIMIT 24`).bind(a.companyId, ...siteArgs).all<{ month: string; n: number }>();
    out.treatmentCounts = counts.results.map((r) => ({ month: r.month, count: Number(r.n) }));
  }
  return c.json(out);
});

function arrangementDTO(r: any, months: number, today: string) {
  let assessment: Record<string, string> = {};
  try {
    assessment = JSON.parse(r.assessment_json || '{}');
  } catch {
    assessment = {};
  }
  const nextReview = r.assessed_on ? addMonths(r.assessed_on, months) : null;
  return { siteId: r.site_id, siteName: r.site_name ?? null, assessment, firstAidersNeeded: r.first_aiders_needed, rooms: r.rooms, notes: r.notes, assessedOn: r.assessed_on, nextReview, reviewOverdue: !!nextReview && nextReview < today, updatedAt: r.updated_at };
}

// ------------------------------------------------------------------ arrangements

firstAidRoutes.get('/c/:company/first-aid/sites/:siteId', async (c) => {
  const a = await requireWhs(c, 'view');
  const db = c.env.DB;
  const siteId = c.req.param('siteId');
  const name = await assertSite(db, a.companyId, siteId);
  const intervals = await registerIntervals(db, a.companyId);
  const r = await db.prepare('SELECT x.*, ? AS site_name FROM whs_fa_arrangements x WHERE x.company_id = ? AND x.site_id = ?').bind(name, a.companyId, siteId).first<any>();
  return c.json({ arrangement: r ? arrangementDTO(r, intervals.arrangementReviewMonths, todayFrom(c.req.query('today'))) : null, siteName: name, history: await historyOf(db, a.companyId, 'fa_arrangement', siteId) });
});

firstAidRoutes.put('/c/:company/first-aid/sites/:siteId', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const siteId = c.req.param('siteId');
  const name = await assertSite(db, a.companyId, siteId);
  const today = todayFrom(c.req.query('today'));
  const input = await body(
    c,
    z.object({
      assessment: z.record(z.string(), zLong(3000)).refine((o) => Object.keys(o).every((k) => Object.hasOwn(FA_ASSESSMENT, k)), 'Use the needs assessment’s own headings').optional(),
      firstAidersNeeded: z.number().int().min(0).max(1000).nullable().optional(),
      rooms: zLong(2000).optional(),
      notes: zLong(5000).optional(),
      assessedOn: zDate.optional(),
    }),
  );
  notFuture(input.assessedOn, today, 'The date assessed');
  // injuries in the last 12 months, counted from the incident register at the time of saving
  const from = addMonths(today, -12);
  const injuries = await db.prepare("SELECT COUNT(*) AS n FROM whs_incidents WHERE company_id = ? AND site_id = ? AND occurred_date >= ? AND occurred_date <= ? AND outcome <> 'none'").bind(a.companyId, siteId, from, today).first<{ n: number }>();
  const assessment = { ...(input.assessment ?? {}), injuriesCounted: `${Number(injuries?.n ?? 0)} injuries and illnesses recorded from ${from} to ${today} (counted on ${today})` };
  const t = now();
  await runW2(db, [
    db
      .prepare(
        `INSERT INTO whs_fa_arrangements (company_id, site_id, assessment_json, first_aiders_needed, rooms, notes, assessed_on, assessed_by, updated_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(company_id, site_id) DO UPDATE SET assessment_json = excluded.assessment_json, first_aiders_needed = excluded.first_aiders_needed, rooms = excluded.rooms, notes = excluded.notes, assessed_on = excluded.assessed_on, assessed_by = excluded.assessed_by, updated_by = excluded.updated_by, updated_at = excluded.updated_at`,
      )
      .bind(a.companyId, siteId, JSON.stringify(assessment), input.firstAidersNeeded ?? null, input.rooms ?? '', input.notes ?? '', input.assessedOn ?? today, a.userId, a.userId, t, t),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'fa_arrangement.saved', entityType: 'fa_arrangement', entityId: siteId, summary: `First aid arrangements of ${name} saved`, at: t }),
  ]);
  const intervals = await registerIntervals(db, a.companyId);
  const r = await db.prepare('SELECT x.*, ? AS site_name FROM whs_fa_arrangements x WHERE x.company_id = ? AND x.site_id = ?').bind(name, a.companyId, siteId).first<any>();
  return c.json({ arrangement: arrangementDTO(r, intervals.arrangementReviewMonths, today) });
});

// ------------------------------------------------------------------ first aiders

const zFirstAider = z.object({
  siteId: z.string().max(64),
  userId: zPerson,
  name: zText(200).optional(),
  areas: zText(500).optional(),
  shifts: zText(500).optional(),
  contact: zText(200).optional(),
  qualification: zText(300).optional(),
  attainedOn: zDate.optional(),
  cprOn: zDate.optional(),
  appointedOn: zDate.optional(),
});

async function loadFirstAider(db: D1Database, a: WhsAccess, id: string) {
  const f = await db.prepare(`${FA_SELECT} WHERE f.company_id = ? AND f.id = ?`).bind(a.companyId, id).first<any>();
  if (!f) throw notFound('First aider');
  return f;
}

const ACTIVE_FA = { whs_first_aiders_active: 'That person is already an appointed first aider of this site' };

firstAidRoutes.post('/c/:company/first-aid/first-aiders', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const input = await body(c, zFirstAider);
  const today = todayFrom(c.req.query('today'));
  await assertSite(db, a.companyId, input.siteId);
  for (const [d, l] of [[input.attainedOn, 'The date attained'], [input.cprOn, 'The last CPR date']] as const) notFuture(d, today, l);
  const who = await personOrName(db, a, input.userId, input.name, 'The first aider');
  // first aiders read the first aid needs shared for their site: WHS staff never appoint themselves, someone else does
  if (who.userId === a.userId && !a.solo) throw new HttpError(403, 'You cannot appoint yourself a first aider: another WHS officer or manager does, so health information is never opened to someone by their own choice');
  const id = newId();
  const t = now();
  await runW2(
    db,
    [
      db
        .prepare('INSERT INTO whs_first_aiders (id, company_id, site_id, user_id, name, areas, shifts, contact, qualification, attained_on, cpr_on, appointed_on, status, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(id, a.companyId, input.siteId, who.userId, who.name, input.areas ?? '', input.shifts ?? '', input.contact ?? '', input.qualification ?? '', input.attainedOn ?? null, input.cprOn ?? null, input.appointedOn ?? today, 'active', a.userId, t, t),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'first_aider.appointed', entityType: 'first_aider', entityId: id, summary: `${who.name} appointed a first aider`, at: t }),
    ],
    { unique: { whs_first_aiders: ACTIVE_FA.whs_first_aiders_active } },
  );
  const intervals = await registerIntervals(db, a.companyId);
  return c.json(firstAiderDTO(await loadFirstAider(db, a, id), true, intervals, today), 201);
});

firstAidRoutes.patch('/c/:company/first-aid/first-aiders/:id', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const f = await loadFirstAider(db, a, c.req.param('id'));
  if (f.status !== 'active') throw new HttpError(409, 'This appointment has ended: appoint the person again instead');
  const input = await body(c, zFirstAider.omit({ siteId: true, userId: true, name: true }).partial());
  const today = todayFrom(c.req.query('today'));
  for (const [d, l] of [[input.attainedOn, 'The date attained'], [input.cprOn, 'The last CPR date']] as const) notFuture(d, today, l);
  const next = { areas: input.areas ?? f.areas, shifts: input.shifts ?? f.shifts, contact: input.contact ?? f.contact, qualification: input.qualification ?? f.qualification, attained_on: input.attainedOn !== undefined ? input.attainedOn : f.attained_on, cpr_on: input.cprOn !== undefined ? input.cprOn : f.cpr_on, appointed_on: input.appointedOn ?? f.appointed_on };
  const fields = Object.keys(next).filter((k) => (next as any)[k] !== f[k]);
  const intervals = await registerIntervals(db, a.companyId);
  if (!fields.length) return c.json(firstAiderDTO(f, true, intervals, today));
  const t = now();
  await runW2(
    db,
    [
      failIfStmt(db, a.companyId, "EXISTS (SELECT 1 FROM whs_first_aiders WHERE company_id = ? AND id = ? AND status <> 'active')", [a.companyId, f.id]),
      db.prepare('UPDATE whs_first_aiders SET areas = ?, shifts = ?, contact = ?, qualification = ?, attained_on = ?, cpr_on = ?, appointed_on = ?, updated_at = ? WHERE company_id = ? AND id = ?').bind(next.areas, next.shifts, next.contact, next.qualification, next.attained_on, next.cpr_on, next.appointed_on, t, a.companyId, f.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'first_aider.updated', entityType: 'first_aider', entityId: f.id, summary: `First aider ${f.name} changed: ${fields.join(', ')}`, after: { fields }, at: t }),
    ],
    { guard: 'This appointment has ended meanwhile' },
  );
  return c.json(firstAiderDTO(await loadFirstAider(db, a, f.id), true, intervals, today));
});

firstAidRoutes.post('/c/:company/first-aid/first-aiders/:id/end', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const f = await loadFirstAider(db, a, c.req.param('id'));
  const input = await optionalBody(c, z.object({ endedOn: zDate.optional() }));
  const today = todayFrom(c.req.query('today'));
  const endedOn = input.endedOn ?? today;
  notFuture(endedOn, today, 'The end date');
  const t = now();
  const res = await runW2(db, [db.prepare("UPDATE whs_first_aiders SET status = 'ended', ended_on = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status = 'active'").bind(endedOn, t, a.companyId, f.id)]);
  if (!res[0].meta.changes) throw new HttpError(409, 'This appointment has already ended');
  await db.batch([eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'first_aider.ended', entityType: 'first_aider', entityId: f.id, summary: `First aider ${f.name}: appointment ended on ${endedOn}`, at: t })]);
  return c.json(firstAiderDTO(await loadFirstAider(db, a, f.id), true, await registerIntervals(db, a.companyId), today));
});

// ------------------------------------------------------------------ kits and checks

const zKit = z.object({
  siteId: z.string().max(64),
  location: zText(200).min(1, 'Say where the kit is'),
  kind: zKind(KIT_KINDS, 'kind of kit').optional(),
  modules: zText(1000).optional(),
  responsibleId: zPerson,
  responsibleName: zText(200).optional(),
  checkMonths: z.number().int().min(1).max(24).nullable().optional(),
});

async function loadKit(db: D1Database, a: WhsAccess, id: string) {
  const k = await db.prepare(`${KIT_SELECT} WHERE k.company_id = ? AND k.id = ?`).bind(a.companyId, id).first<any>();
  if (!k) throw notFound('First aid kit');
  return k;
}

firstAidRoutes.post('/c/:company/first-aid/kits', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const input = await body(c, zKit);
  await assertSite(db, a.companyId, input.siteId);
  const resp = await personOrName(db, a, input.responsibleId, input.responsibleName, 'The person responsible', true);
  const id = newId();
  const number = await nextNumber(db, a.companyId, 'kit');
  const t = now();
  await runW2(db, [
    db
      .prepare('INSERT INTO whs_fa_kits (id, company_id, number, site_id, location, kind, modules, responsible_user_id, responsible_name, check_months, status, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, a.companyId, number, input.siteId, input.location, input.kind ?? 'workplace', input.modules ?? '', resp.userId, resp.name, input.checkMonths ?? null, 'active', a.userId, t, t),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'fa_kit.created', entityType: 'fa_kit', entityId: id, summary: `${number} added: ${input.location}`, at: t }),
  ]);
  const intervals = await registerIntervals(db, a.companyId);
  return c.json(kitDTO(await loadKit(db, a, id), intervals.kitCheckMonths, todayFrom(c.req.query('today'))), 201);
});

firstAidRoutes.get('/c/:company/first-aid/kits/:id', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const k = await loadKit(db, a, c.req.param('id'));
  const intervals = await registerIntervals(db, a.companyId);
  const checks = await db.prepare('SELECT * FROM whs_fa_kit_checks WHERE company_id = ? AND kit_id = ? ORDER BY checked_on DESC, created_at DESC LIMIT 200').bind(a.companyId, k.id).all<any>();
  const rights = (await kitRights(db, a, k))!;
  return c.json({
    kit: kitDTO(k, intervals.kitCheckMonths, todayFrom(c.req.query('today'))),
    checks: checks.results.map(checkDTO),
    files: await filesOf(db, a.companyId, 'fa_kit', k.id),
    history: a.can.view ? await historyOf(db, a.companyId, 'fa_kit', k.id) : [],
    can: rights,
  });
});

firstAidRoutes.patch('/c/:company/first-aid/kits/:id', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const k = await loadKit(db, a, c.req.param('id'));
  if (k.status !== 'active') throw new HttpError(409, 'This kit is retired');
  const input = await body(c, zKit.omit({ siteId: true }).partial());
  let resp: { userId: string | null; name: string } | null = null;
  if (input.responsibleId !== undefined || input.responsibleName !== undefined) resp = await personOrName(db, a, input.responsibleId ?? null, input.responsibleName ?? '', 'The person responsible', true);
  const next = { location: input.location ?? k.location, kind: input.kind ?? k.kind, modules: input.modules ?? k.modules, responsible_user_id: resp ? resp.userId : k.responsible_user_id, responsible_name: resp ? resp.name : k.responsible_name, check_months: input.checkMonths !== undefined ? input.checkMonths : k.check_months };
  const fields = Object.keys(next).filter((f) => (next as any)[f] !== k[f]);
  const intervals = await registerIntervals(db, a.companyId);
  const today = todayFrom(c.req.query('today'));
  if (!fields.length) return c.json(kitDTO(k, intervals.kitCheckMonths, today));
  const t = now();
  await runW2(
    db,
    [
      failIfStmt(db, a.companyId, "EXISTS (SELECT 1 FROM whs_fa_kits WHERE company_id = ? AND id = ? AND status <> 'active')", [a.companyId, k.id]),
      db.prepare('UPDATE whs_fa_kits SET location = ?, kind = ?, modules = ?, responsible_user_id = ?, responsible_name = ?, check_months = ?, updated_at = ? WHERE company_id = ? AND id = ?').bind(next.location, next.kind, next.modules, next.responsible_user_id, next.responsible_name, next.check_months, t, a.companyId, k.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'fa_kit.updated', entityType: 'fa_kit', entityId: k.id, summary: `${k.number} changed: ${fields.join(', ')}`, after: { fields }, at: t }),
    ],
    { guard: 'This kit was retired meanwhile' },
  );
  return c.json(kitDTO(await loadKit(db, a, k.id), intervals.kitCheckMonths, today));
});

firstAidRoutes.post('/c/:company/first-aid/kits/:id/retire', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const k = await loadKit(db, a, c.req.param('id'));
  const t = now();
  const res = await runW2(db, [db.prepare("UPDATE whs_fa_kits SET status = 'retired', retired_at = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status = 'active'").bind(t, t, a.companyId, k.id)]);
  if (!res[0].meta.changes) throw new HttpError(409, 'This kit is already retired');
  await db.batch([eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'fa_kit.retired', entityType: 'fa_kit', entityId: k.id, summary: `${k.number} retired`, at: t })]);
  const intervals = await registerIntervals(db, a.companyId);
  return c.json(kitDTO(await loadKit(db, a, k.id), intervals.kitCheckMonths, todayFrom(c.req.query('today'))));
});

const zKitCheck = z.object({
  checkedOn: zDate.optional(),
  reason: zKind(KIT_CHECK_REASONS, 'reason for the check').optional(),
  complete: z.boolean(),
  items: z.array(z.object({ item: zText(200).min(1), replaced: z.boolean().optional(), expires: zDate.optional() })).max(100).optional(),
  note: zLong(2000).optional(),
  /** The typed name of the person checking (frozen on the check). */
  signedName: zText(200).min(1, 'Type your name'),
  /** An optional drawn signature (a PNG data address, as Maintenance's sign-off). Never a verified electronic signature. */
  signature: z.string().max(400_000).optional(),
  clientKey: z.string().max(80).optional(),
});

firstAidRoutes.post('/c/:company/first-aid/kits/:id/checks', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const k = await loadKit(db, a, c.req.param('id'));
  const rights = (await kitRights(db, a, k))!;
  if (k.status !== 'active') throw new HttpError(409, 'This kit is retired');
  if (!rights.check) throw new HttpError(403, 'Only the person responsible for this kit and WHS staff can record its checks');
  const input = await body(c, zKitCheck);
  const today = todayFrom(c.req.query('today'));
  const checkedOn = input.checkedOn ?? today;
  notFuture(checkedOn, today, 'The date checked');
  if (!input.complete && !(input.items ?? []).length && !(input.note ?? '').trim()) throw new HttpError(400, 'Say what was missing, out of date or replaced');
  const key = clientKeyOf(input.clientKey);
  if (key) {
    const first = await db.prepare('SELECT * FROM whs_fa_kit_checks WHERE company_id = ? AND client_key = ?').bind(a.companyId, key).first<any>();
    if (first && first.kit_id !== k.id) throw new HttpError(409, 'That check was sent for another kit');
    if (first) return c.json({ check: checkDTO(first), repeated: true });
  }
  const bytes = input.signature ? decodeSignature(input.signature) : null;
  const id = newId();
  const t = now();
  const fileId = bytes ? newId() : null;
  const r2Key = bytes ? `whs/${a.companyId}/kit_check/${id}/${fileId}` : null;
  if (bytes) await c.env.FILES.put(r2Key!, bytes, { httpMetadata: { contentType: 'image/png' }, customMetadata: { uploader: a.userId } });
  const stmts: D1PreparedStatement[] = [
    failIfStmt(db, a.companyId, "EXISTS (SELECT 1 FROM whs_fa_kits WHERE company_id = ? AND id = ? AND status <> 'active')", [a.companyId, k.id]),
    db
      .prepare('INSERT INTO whs_fa_kit_checks (id, company_id, kit_id, checked_on, reason, complete, items_json, note, checked_by, checked_by_name, signature_file_id, client_key, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, a.companyId, k.id, checkedOn, input.reason ?? 'scheduled', input.complete ? 1 : 0, JSON.stringify(input.items ?? []), input.note ?? '', a.userId, input.signedName, fileId, key, t),
  ];
  if (bytes) stmts.push(db.prepare('INSERT INTO whs_files (id, company_id, entity_type, entity_id, name, mime, size, r2_key, uploaded_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(fileId, a.companyId, 'kit_check', id, `signature-${k.number}-${checkedOn}.png`, 'image/png', bytes.byteLength, r2Key, a.userId, t));
  stmts.push(eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'kit_check.recorded', entityType: 'fa_kit', entityId: k.id, summary: `${k.number} checked on ${checkedOn} by ${input.signedName}: ${input.complete ? 'everything there and in date' : 'items missing or replaced'}${bytes ? ', with a drawn signature' : ', with a typed name'}`, at: t }));
  try {
    await runW2(db, stmts, { guard: 'This kit was retired meanwhile' });
  } catch (e) {
    if (r2Key) c.executionCtx.waitUntil(c.env.FILES.delete(r2Key));
    if (key && /UNIQUE constraint failed/i.test(String((e as Error)?.message ?? e))) {
      const first = await db.prepare('SELECT * FROM whs_fa_kit_checks WHERE company_id = ? AND kit_id = ? AND client_key = ?').bind(a.companyId, k.id, key).first<any>();
      if (first) return c.json({ check: checkDTO(first), repeated: true });
    }
    throw e;
  }
  const row = await db.prepare('SELECT * FROM whs_fa_kit_checks WHERE company_id = ? AND id = ?').bind(a.companyId, id).first<any>();
  return c.json({ check: checkDTO(row), repeated: false }, 201);
});

// ------------------------------------------------------------------ treatment records (health information)

/** Who may record treatment: health officers and active first aiders. */
async function assertTreats(db: D1Database, a: WhsAccess) {
  if (a.can.health) return;
  if (!(await activeFirstAider(db, a))) throw new HttpError(403, 'Only health officers and appointed first aiders can record first aid treatment');
}

async function loadTreatment(db: D1Database, a: WhsAccess, id: string) {
  const s = treatmentScope(a, 't');
  const t = await db.prepare(`${TREATMENT_SELECT} WHERE t.company_id = ? AND t.id = ? AND ${s.sql}`).bind(a.companyId, id, ...s.args).first<any>();
  if (!t) throw notFound('Treatment record');
  return withIncident(db, a, t);
}

const zTreatment = z.object({
  siteId: z.string().max(64).nullable().optional(),
  treatedOn: zDate.optional(),
  treatedAt: zTime,
  personId: zPerson,
  personName: zText(200).optional(),
  firstAiderId: zPerson,
  firstAiderName: zText(200).optional(),
  whatHappened: zLong(3000).optional(),
  treatment: zLong(5000).min(1, 'Say what first aid was given'),
  referred: zKind(REFERRALS, 'where the person went').optional(),
  workRelated: zKind(WORK_RELATED, 'answer to caused by work').optional(),
  incidentId: z.string().max(64).nullable().optional(),
});

/** The incident a treatment is linked to: an incident of the company the person can see. */
async function assertIncident(db: D1Database, a: WhsAccess, id: string) {
  const s = incidentScope(a, 'i');
  const i = await db.prepare(`SELECT i.id FROM whs_incidents i WHERE i.company_id = ? AND i.id = ? AND ${s.sql}`).bind(a.companyId, id, ...s.args).first();
  if (!i) throw new HttpError(400, 'The incident must be one of this company’s that you can open');
}

firstAidRoutes.get('/c/:company/first-aid/treatments', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const s = treatmentScope(a, 't');
  const where = [s.sql];
  const args: unknown[] = [a.companyId, ...s.args];
  const site = c.req.query('siteId');
  if (site) {
    where.push('t.site_id = ?');
    args.push(site);
  }
  const rows = await db.prepare(`${TREATMENT_SELECT} WHERE t.company_id = ?${andAll(where)} ORDER BY t.treated_on DESC, t.created_at DESC LIMIT 500`).bind(...args).all<any>();
  return c.json({ treatments: (await Promise.all(rows.results.map((t) => withIncident(db, a, t)))).map(treatmentDTO), can: { add: a.can.health || (await activeFirstAider(db, a)) } });
});

firstAidRoutes.get('/c/:company/first-aid/treatments/:id', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const t = await loadTreatment(db, a, c.req.param('id'));
  const canEdit = a.can.health || ((t.recorded_by === a.userId || t.first_aider_user_id === a.userId) && (await activeFirstAider(db, a)));
  return c.json({
    treatment: treatmentDTO(t),
    files: await filesOf(db, a.companyId, 'fa_treatment', t.id),
    // the history names fields only (never values), and is for health officers
    history: a.can.health ? await historyOf(db, a.companyId, 'fa_treatment', t.id) : [],
    can: { edit: canEdit },
  });
});

firstAidRoutes.post('/c/:company/first-aid/treatments', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  await assertTreats(db, a);
  const input = await body(c, zTreatment);
  const today = todayFrom(c.req.query('today'));
  const treatedOn = input.treatedOn ?? today;
  notFuture(treatedOn, today, 'The date of the treatment');
  if (input.siteId) await assertSite(db, a.companyId, input.siteId);
  if (input.incidentId) await assertIncident(db, a, input.incidentId);
  const person = await personOrName(db, a, input.personId, input.personName, 'The person treated');
  const firstAider = input.firstAiderId || input.firstAiderName ? await personOrName(db, a, input.firstAiderId, input.firstAiderName, 'The first aider') : { userId: a.userId, name: a.userName };
  const id = newId();
  const number = await nextNumber(db, a.companyId, 'treatment');
  const t = now();
  await runW2(db, [
    db
      .prepare(
        `INSERT INTO whs_fa_treatments (id, company_id, number, site_id, treated_on, treated_at, person_user_id, person_name, first_aider_user_id, first_aider_name, what_happened, treatment, referred, work_related, incident_id, recorded_by, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(id, a.companyId, number, input.siteId ?? null, treatedOn, input.treatedAt ?? '', person.userId, person.name, firstAider.userId, firstAider.name, input.whatHappened ?? '', input.treatment, input.referred ?? 'none', input.workRelated ?? 'unknown', input.incidentId ?? null, a.userId, t, t),
    // health information: the history says that a record was made, never what it holds
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'fa_treatment.recorded', entityType: 'fa_treatment', entityId: id, summary: `${number}: a first aid treatment was recorded`, at: t }),
  ]);
  const row = await loadTreatment(db, a, id).catch(() => null);
  // A treatment for an injury caused by work is also reported as an incident (outcome first aid only) and linked, so
  // the treatment's details are not held twice; the screen offers "Report the incident now".
  const reportIncident = input.workRelated === 'yes' && !input.incidentId;
  return c.json({ treatment: row ? treatmentDTO(row) : { id, number }, reportIncident }, 201);
});

firstAidRoutes.patch('/c/:company/first-aid/treatments/:id', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const t = await loadTreatment(db, a, c.req.param('id'));
  const own = (t.recorded_by === a.userId || t.first_aider_user_id === a.userId) && (await activeFirstAider(db, a));
  if (!a.can.health && !own) throw new HttpError(403, 'Only health officers and the first aider who recorded it can change this record');
  const input = await body(c, zTreatment.partial());
  const today = todayFrom(c.req.query('today'));
  if (input.treatedOn) notFuture(input.treatedOn, today, 'The date of the treatment');
  if (input.siteId) await assertSite(db, a.companyId, input.siteId);
  if (input.incidentId) await assertIncident(db, a, input.incidentId);
  const next = {
    site_id: input.siteId !== undefined ? input.siteId : t.site_id,
    treated_on: input.treatedOn ?? t.treated_on,
    treated_at: input.treatedAt ?? t.treated_at,
    what_happened: input.whatHappened ?? t.what_happened,
    treatment: input.treatment ?? t.treatment,
    referred: input.referred ?? t.referred,
    work_related: input.workRelated ?? t.work_related,
    incident_id: input.incidentId !== undefined ? input.incidentId : t.incident_id,
  };
  const fields = Object.keys(next).filter((f) => (next as any)[f] !== t[f]);
  if (!fields.length) return c.json({ treatment: treatmentDTO(t) });
  const ts = now();
  await runW2(db, [
    db.prepare('UPDATE whs_fa_treatments SET site_id = ?, treated_on = ?, treated_at = ?, what_happened = ?, treatment = ?, referred = ?, work_related = ?, incident_id = ?, updated_at = ? WHERE company_id = ? AND id = ?').bind(next.site_id, next.treated_on, next.treated_at, next.what_happened, next.treatment, next.referred, next.work_related, next.incident_id, ts, a.companyId, t.id),
    // fields only, never values
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'fa_treatment.updated', entityType: 'fa_treatment', entityId: t.id, summary: `${t.number} changed: ${fields.join(', ')}`, after: { fields }, at: ts }),
  ]);
  return c.json({ treatment: treatmentDTO(await loadTreatment(db, a, t.id)), reportIncident: next.work_related === 'yes' && !next.incident_id });
});

// ------------------------------------------------------------------ files

/**
 * Files of first aid: a first aider's qualification document (first_aider: WHS readers and the first aider), a kit
 * (fa_kit: everyone) and a kit check's drawn signature (kit_check: everyone); a treatment's (fa_treatment: health
 * information, only within treatmentScope).
 */
export async function firstAidFileAccess(db: D1Database, a: WhsAccess, kind: W2FileKind, id: string, write: boolean): Promise<FileTarget> {
  if (kind === 'first_aider') {
    const f = await db.prepare('SELECT name, user_id, status FROM whs_first_aiders WHERE company_id = ? AND id = ?').bind(a.companyId, id).first<any>();
    if (!f || (!a.can.view && !a.can.registers && f.user_id !== a.userId)) throw notFound('First aider');
    if (write && !a.can.registers && f.user_id !== a.userId) throw new HttpError(403, 'Only WHS staff and the first aider can add their qualification document');
    return { label: `the qualification of first aider ${f.name}`, entity: 'first_aider', locked: false };
  }
  if (kind === 'fa_kit') {
    const k = await db.prepare('SELECT number, status FROM whs_fa_kits WHERE company_id = ? AND id = ?').bind(a.companyId, id).first<any>();
    if (!k) throw notFound('First aid kit');
    if (write) assertWhs(a, 'registers');
    return { label: `kit ${k.number}`, entity: 'fa_kit', locked: k.status === 'retired' };
  }
  if (kind === 'kit_check') {
    const x = await db.prepare('SELECT x.id, k.number FROM whs_fa_kit_checks x JOIN whs_fa_kits k ON k.company_id = x.company_id AND k.id = x.kit_id WHERE x.company_id = ? AND x.id = ?').bind(a.companyId, id).first<any>();
    if (!x) throw notFound('Kit check');
    // a check's signature is added with the check itself, never afterwards
    if (write) throw new HttpError(403, 'A kit check is kept as it was recorded');
    return { label: `a check of kit ${x.number}`, entity: 'kit_check', locked: true };
  }
  // fa_treatment: health information
  const t = await loadTreatment(db, a, id);
  if (write && !a.can.health && !((t.recorded_by === a.userId || t.first_aider_user_id === a.userId) && (await activeFirstAider(db, a)))) throw new HttpError(403, 'Only health officers and the first aider who recorded it can add documents');
  return { label: `treatment record ${t.number}`, entity: 'fa_treatment', locked: false };
}
