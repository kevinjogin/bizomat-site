// BIZOMAT WHS, Release W2, stream D: consultation records and safety talks (docs/whs/design/design-w2.md, sections 3 K
// and 6.4). Consultation is good practice the code of practice describes; BIZOMAT records it and decides nothing.
//
//   GET  /c/:company/consultations?siteId=&q=&format=csv, GET /consultations/:id      (consultationScope)
//   POST /c/:company/consultations, PATCH /consultations/:id                          (registers; confidential ones
//        only by confidential readers), POST /consultations/:id/people, POST .../people/:pid/remove
//   GET  /c/:company/talks?status=&siteId=, GET /talks/:id                             (every person in the company)
//   POST /c/:company/talks, PATCH /talks/:id                                           (registers; the presenter while open)
//   POST /c/:company/talks/:id/sign-on                                                 (every member, once; never after closing)
//   POST /c/:company/talks/:id/attendees, POST .../attendees/:aid/remove               (presenter or registers, open only)
//   POST /c/:company/talks/:id/close                                                   (presenter or registers)
//
// A closed talk is kept as it is (database trigger), and nobody signs on to a closed talk: that rule is a guard in the
// same transaction as the sign-on (W2_INSERT_GUARDS.attendeeOfClosedTalk), because migration 0044 has no INSERT trigger.
import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, andAll, body, newId, notFound, now } from '../lib/util';
import { assertWhs, consultationScope, requireWhs, talkRights, type WhsAccess } from './access';
import type { FileTarget, W2FileKind } from './file-kinds';
import { CONSULT_METHODS, CONSULT_PARTS, SIGN_ON_HOW, TALK_STATUS } from './lists-w2';
import { W2_INSERT_GUARDS, WHS_KIND_LABEL, commentsOf, eventStmt, failIfStmt, filesOf, historyOf, likeOf, linksOf, nextNumber, searchText, todayFrom, zDate, zKind, zLong, zText } from './util';
import { assertSite, memberName, notFuture, optionalBody, personOrName, runW2 } from './w2';

export const consultationRoutes = new Hono<AppEnv>();

const zPerson = z.string().max(64).nullable().optional();

// ------------------------------------------------------------------ consultations

const zConsultation = z.object({
  siteId: z.string().max(64).nullable().optional(),
  heldOn: zDate.refine((v) => !!v, 'Say when it was held'),
  location: zText(200).optional(),
  method: zKind(CONSULT_METHODS, 'way it was held').optional(),
  ledById: zPerson,
  ledByName: zText(200).optional(),
  matter: zText(2000).min(1, 'Say what safety matter it was about'),
  affected: zLong(2000).optional(),
  issues: zLong(5000).optional(),
  decision: zLong(5000).optional(),
  reasons: zLong(5000).optional(),
  displayed: z.boolean().optional(),
  displayedWhere: zText(200).optional(),
  confidential: z.boolean().optional(),
});

function consultationDTO(k: any) {
  return {
    id: k.id,
    number: k.number,
    siteId: k.site_id,
    siteName: k.site_name ?? null,
    heldOn: k.held_on,
    location: k.location,
    method: k.method,
    methodLabel: WHS_KIND_LABEL(CONSULT_METHODS, k.method),
    ledById: k.led_by,
    ledByName: k.led_by_name,
    matter: k.matter,
    affected: k.affected,
    issues: k.issues,
    decision: k.decision,
    reasons: k.reasons,
    displayed: !!k.displayed,
    displayedWhere: k.displayed_where,
    confidential: !!k.confidential,
    createdAt: k.created_at,
    updatedAt: k.updated_at,
  };
}

const CONSULT_SELECT = 'SELECT k.*, s.name AS site_name FROM whs_consultations k LEFT JOIN mt_sites s ON s.company_id = k.company_id AND s.id = k.site_id';

async function loadConsultation(db: D1Database, a: WhsAccess, id: string) {
  const s = consultationScope(a, 'k');
  const k = await db.prepare(`${CONSULT_SELECT} WHERE k.company_id = ? AND k.id = ? AND ${s.sql}`).bind(a.companyId, id, ...s.args).first<any>();
  if (!k) throw notFound('Consultation record');
  return k;
}

/** Changing a consultation: WHS staff (registers); a confidential one only by those who read confidential records. */
function assertKeep(a: WhsAccess, confidential: boolean) {
  assertWhs(a, 'registers');
  if (confidential) assertWhs(a, 'confidential');
}

async function peopleOf(db: D1Database, companyId: string, id: string) {
  const rows = await db.prepare('SELECT * FROM whs_consultation_people WHERE company_id = ? AND consultation_id = ? AND removed_at IS NULL ORDER BY created_at').bind(companyId, id).all<any>();
  return rows.results.map((p) => ({ id: p.id, userId: p.user_id, name: p.name, part: p.part, partLabel: WHS_KIND_LABEL(CONSULT_PARTS, p.part) }));
}

consultationRoutes.get('/c/:company/consultations', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const s = consultationScope(a, 'k');
  const where = [s.sql];
  const args: unknown[] = [a.companyId, ...s.args];
  const site = c.req.query('siteId');
  if (site) {
    where.push('k.site_id = ?');
    args.push(site);
  }
  const q = c.req.query('q');
  if (q?.trim()) {
    where.push('k.search LIKE ?');
    args.push(likeOf(q));
  }
  const rows = await db.prepare(`${CONSULT_SELECT} WHERE k.company_id = ?${andAll(where)} ORDER BY k.held_on DESC, k.created_at DESC LIMIT 500`).bind(...args).all<any>();
  const list = rows.results.map(consultationDTO);
  if (c.req.query('format') === 'csv') {
    const { csvResponse } = await import('../erp/util');
    return csvResponse(`whs-consultations-${todayFrom(c.req.query('today'))}`, [
      ['Number', 'Held on', 'Site', 'How', 'Led by', 'Safety matter', 'Who was affected', 'Key issues', 'Decision', 'Why', 'Displayed', 'Confidential'],
      ...list.map((k) => [k.number, k.heldOn, k.siteName ?? '', k.methodLabel, k.ledByName, k.matter, k.affected, k.issues, k.decision, k.reasons, k.displayed ? 'yes' : 'no', k.confidential ? 'yes' : 'no']),
    ]);
  }
  return c.json({ consultations: list, can: { add: a.can.registers } });
});

consultationRoutes.post('/c/:company/consultations', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const input = await body(c, zConsultation);
  const today = todayFrom(c.req.query('today'));
  notFuture(input.heldOn, today, 'The date it was held');
  if (input.confidential) assertWhs(a, 'confidential');
  if (input.confidential && input.displayed) throw new HttpError(400, 'A confidential record is never displayed');
  if (input.siteId) await assertSite(db, a.companyId, input.siteId);
  const lead = input.ledById || input.ledByName ? await personOrName(db, a, input.ledById, input.ledByName, 'Who led it') : { userId: a.userId, name: a.userName };
  const id = newId();
  const number = await nextNumber(db, a.companyId, 'consultation');
  const t = now();
  await runW2(db, [
    db
      .prepare(
        `INSERT INTO whs_consultations (id, company_id, number, site_id, held_on, location, method, led_by, led_by_name, matter, affected, issues, decision, reasons, displayed, displayed_where, confidential, search, created_by, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(id, a.companyId, number, input.siteId ?? null, input.heldOn, input.location ?? '', input.method ?? 'meeting', lead.userId, lead.name, input.matter, input.affected ?? '', input.issues ?? '', input.decision ?? '', input.reasons ?? '', input.displayed ? 1 : 0, input.displayedWhere ?? '', input.confidential ? 1 : 0, searchText(number, input.matter, input.issues, input.decision), a.userId, t, t),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'consultation.created', entityType: 'consultation', entityId: id, summary: input.confidential ? `${number} recorded (confidential)` : `${number} recorded: ${input.matter.slice(0, 120)}`, at: t }),
  ]);
  return c.json(consultationDTO(await loadConsultation(db, a, id)), 201);
});

consultationRoutes.get('/c/:company/consultations/:id', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const k = await loadConsultation(db, a, c.req.param('id'));
  const { actionsOf } = await import('./actions');
  return c.json({
    consultation: consultationDTO(k),
    people: await peopleOf(db, a.companyId, k.id),
    links: await linksOf(db, a, 'consultation', k.id),
    actions: await actionsOf(db, a, 'consultation', k.id, todayFrom(c.req.query('today'))),
    files: await filesOf(db, a.companyId, 'consultation', k.id),
    comments: await commentsOf(db, a.companyId, 'consultation', k.id),
    history: a.can.view ? await historyOf(db, a.companyId, 'consultation', k.id) : [],
    can: { edit: a.can.registers && (!k.confidential || a.can.confidential) },
  });
});

consultationRoutes.patch('/c/:company/consultations/:id', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const k = await loadConsultation(db, a, c.req.param('id'));
  assertKeep(a, !!k.confidential);
  const input = await body(c, zConsultation.partial());
  const today = todayFrom(c.req.query('today'));
  if (input.heldOn !== undefined) {
    if (!input.heldOn) throw new HttpError(400, 'Say when it was held');
    notFuture(input.heldOn, today, 'The date it was held');
  }
  if (input.confidential) assertWhs(a, 'confidential');
  const confidential = input.confidential ?? !!k.confidential;
  const displayed = input.displayed ?? !!k.displayed;
  if (confidential && displayed) throw new HttpError(400, 'A confidential record is never displayed');
  if (input.siteId) await assertSite(db, a.companyId, input.siteId);
  let lead: { userId: string | null; name: string } | null = null;
  if (input.ledById !== undefined || input.ledByName !== undefined) lead = await personOrName(db, a, input.ledById ?? null, input.ledByName ?? '', 'Who led it');
  const next = {
    site_id: input.siteId !== undefined ? input.siteId : k.site_id,
    held_on: input.heldOn ?? k.held_on,
    location: input.location ?? k.location,
    method: input.method ?? k.method,
    led_by: lead ? lead.userId : k.led_by,
    led_by_name: lead ? lead.name : k.led_by_name,
    matter: input.matter ?? k.matter,
    affected: input.affected ?? k.affected,
    issues: input.issues ?? k.issues,
    decision: input.decision ?? k.decision,
    reasons: input.reasons ?? k.reasons,
    displayed: displayed ? 1 : 0,
    displayed_where: input.displayedWhere ?? k.displayed_where,
    confidential: confidential ? 1 : 0,
  };
  const fields = Object.keys(next).filter((f) => (next as any)[f] !== k[f]);
  if (!fields.length) return c.json(consultationDTO(k));
  const t = now();
  await runW2(db, [
    db
      .prepare('UPDATE whs_consultations SET site_id = ?, held_on = ?, location = ?, method = ?, led_by = ?, led_by_name = ?, matter = ?, affected = ?, issues = ?, decision = ?, reasons = ?, displayed = ?, displayed_where = ?, confidential = ?, search = ?, updated_at = ? WHERE company_id = ? AND id = ?')
      .bind(next.site_id, next.held_on, next.location, next.method, next.led_by, next.led_by_name, next.matter, next.affected, next.issues, next.decision, next.reasons, next.displayed, next.displayed_where, next.confidential, searchText(k.number, next.matter, next.issues, next.decision), t, a.companyId, k.id),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'consultation.updated', entityType: 'consultation', entityId: k.id, summary: `${k.number} changed: ${fields.join(', ')}`, after: { fields }, at: t }),
    // the actions raised from it follow its confidential flag, in the same transaction
    ...(next.confidential !== k.confidential ? [db.prepare("UPDATE whs_actions SET confidential = ?, updated_at = ? WHERE company_id = ? AND source_type = 'consultation' AND source_id = ?").bind(next.confidential, t, a.companyId, k.id)] : []),
  ]);
  return c.json(consultationDTO(await loadConsultation(db, a, k.id)));
});

consultationRoutes.post('/c/:company/consultations/:id/people', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const k = await loadConsultation(db, a, c.req.param('id'));
  assertKeep(a, !!k.confidential);
  const input = await body(c, z.object({ userId: zPerson, name: zText(200).optional(), part: zKind(CONSULT_PARTS, 'part they took').optional() }));
  const p = await personOrName(db, a, input.userId, input.name, 'Who took part');
  if (p.userId && (await db.prepare('SELECT 1 FROM whs_consultation_people WHERE company_id = ? AND consultation_id = ? AND user_id = ? AND removed_at IS NULL').bind(a.companyId, k.id, p.userId).first())) throw new HttpError(409, `${p.name} is already listed`);
  const id = newId();
  const t = now();
  await runW2(db, [
    db.prepare('INSERT INTO whs_consultation_people (id, company_id, consultation_id, user_id, name, part, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(id, a.companyId, k.id, p.userId, p.name, input.part ?? 'worker', a.userId, t),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'consultation.person_added', entityType: 'consultation', entityId: k.id, summary: `${k.number}: ${p.name} took part`, at: t }),
  ]);
  return c.json({ people: await peopleOf(db, a.companyId, k.id) }, 201);
});

consultationRoutes.post('/c/:company/consultations/:id/people/:pid/remove', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const k = await loadConsultation(db, a, c.req.param('id'));
  assertKeep(a, !!k.confidential);
  const t = now();
  const res = await runW2(db, [
    db.prepare('UPDATE whs_consultation_people SET removed_at = ? WHERE company_id = ? AND consultation_id = ? AND id = ? AND removed_at IS NULL').bind(t, a.companyId, k.id, c.req.param('pid')),
  ]);
  if (!res[0].meta.changes) throw notFound('Person of the consultation');
  await db.batch([eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'consultation.person_removed', entityType: 'consultation', entityId: k.id, summary: `${k.number}: a person taking part was removed from the list`, at: t })]);
  return c.json({ people: await peopleOf(db, a.companyId, k.id) });
});

// ------------------------------------------------------------------ safety talks

const zTalk = z.object({
  siteId: z.string().max(64).nullable().optional(),
  heldOn: zDate.refine((v) => !!v, 'Say when it is held'),
  heldAt: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a time like 07:30').or(z.literal('')).optional(),
  presenterId: zPerson,
  presenterName: zText(200).optional(),
  topics: zText(2000).min(1, 'Say what the talk covers'),
  notes: zLong(5000).optional(),
  feedback: zLong(5000).optional(),
});

function talkDTO(t: any) {
  return {
    id: t.id,
    number: t.number,
    siteId: t.site_id,
    siteName: t.site_name ?? null,
    heldOn: t.held_on,
    heldAt: t.held_at,
    presenterId: t.presenter_user_id,
    presenterName: t.presenter_name,
    topics: t.topics,
    notes: t.notes,
    feedback: t.feedback,
    status: t.status,
    statusLabel: WHS_KIND_LABEL(TALK_STATUS, t.status),
    closedAt: t.closed_at,
    attendeeCount: Number(t.attendee_count ?? 0),
    createdAt: t.created_at,
  };
}

const TALK_SELECT = `SELECT t.*, s.name AS site_name,
    (SELECT COUNT(*) FROM whs_talk_attendees x WHERE x.company_id = t.company_id AND x.talk_id = t.id AND x.removed_at IS NULL) AS attendee_count
  FROM whs_talks t LEFT JOIN mt_sites s ON s.company_id = t.company_id AND s.id = t.site_id`;

async function loadTalk(db: D1Database, a: WhsAccess, id: string) {
  const t = await db.prepare(`${TALK_SELECT} WHERE t.company_id = ? AND t.id = ?`).bind(a.companyId, id).first<any>();
  if (!t) throw notFound('Safety talk');
  return t;
}

function attendeeDTO(x: any) {
  return { id: x.id, userId: x.user_id, name: x.name, signedAt: x.signed_at, how: x.how, howLabel: WHS_KIND_LABEL(SIGN_ON_HOW, x.how), feedback: x.feedback };
}

/**
 * The attendee list: WHS readers, the presenter and the registers' keepers read every name; anyone else only their own
 * sign-on (the design: "the attendee list to view, the presenter and the person's own row").
 */
async function attendeesFor(db: D1Database, a: WhsAccess, talk: any) {
  const all = a.can.view || a.can.registers || talk.presenter_user_id === a.userId;
  const rows = await db
    .prepare(`SELECT * FROM whs_talk_attendees WHERE company_id = ? AND talk_id = ? AND removed_at IS NULL${all ? '' : ' AND user_id = ?'} ORDER BY signed_at`)
    .bind(a.companyId, talk.id, ...(all ? [] : [a.userId]))
    .all<any>();
  return { all, attendees: rows.results.map(attendeeDTO) };
}

consultationRoutes.get('/c/:company/talks', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const where: string[] = [];
  const args: unknown[] = [a.companyId];
  // everyone sees open talks (to sign on) and the ones they presented or signed on to; WHS readers every talk
  if (!a.can.view && !a.can.registers) {
    where.push("(t.status = 'open' OR t.presenter_user_id = ? OR EXISTS (SELECT 1 FROM whs_talk_attendees x WHERE x.company_id = t.company_id AND x.talk_id = t.id AND x.user_id = ? AND x.removed_at IS NULL))");
    args.push(a.userId, a.userId);
  }
  const status = c.req.query('status');
  if (status && Object.hasOwn(TALK_STATUS, status)) {
    where.push('t.status = ?');
    args.push(status);
  }
  const site = c.req.query('siteId');
  if (site) {
    where.push('t.site_id = ?');
    args.push(site);
  }
  const rows = await db.prepare(`${TALK_SELECT} WHERE t.company_id = ?${andAll(where)} ORDER BY CASE t.status WHEN 'open' THEN 0 ELSE 1 END, t.held_on DESC, t.created_at DESC LIMIT 500`).bind(...args).all<any>();
  const mine = await db.prepare('SELECT talk_id FROM whs_talk_attendees WHERE company_id = ? AND user_id = ? AND removed_at IS NULL').bind(a.companyId, a.userId).all<{ talk_id: string }>();
  const signed = new Set(mine.results.map((r) => r.talk_id));
  return c.json({ talks: rows.results.map((t) => ({ ...talkDTO(t), signedOn: signed.has(t.id) })), can: { add: a.can.registers } });
});

consultationRoutes.post('/c/:company/talks', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const input = await body(c, zTalk);
  if (input.siteId) await assertSite(db, a.companyId, input.siteId);
  const presenter = input.presenterId || input.presenterName ? await personOrName(db, a, input.presenterId, input.presenterName, 'The presenter') : { userId: a.userId, name: a.userName };
  const id = newId();
  const number = await nextNumber(db, a.companyId, 'talk');
  const t = now();
  await runW2(db, [
    db
      .prepare('INSERT INTO whs_talks (id, company_id, number, site_id, held_on, held_at, presenter_user_id, presenter_name, topics, notes, feedback, status, search, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, a.companyId, number, input.siteId ?? null, input.heldOn, input.heldAt ?? '', presenter.userId, presenter.name, input.topics, input.notes ?? '', input.feedback ?? '', 'open', searchText(number, input.topics, presenter.name), a.userId, t, t),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'talk.created', entityType: 'talk', entityId: id, summary: `${number} set up: ${input.topics.slice(0, 120)}`, at: t }),
  ]);
  return c.json(talkDTO(await loadTalk(db, a, id)), 201);
});

consultationRoutes.get('/c/:company/talks/:id', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const t = await loadTalk(db, a, c.req.param('id'));
  const rights = (await talkRights(db, a, t))!;
  const list = await attendeesFor(db, a, t);
  const me = await db.prepare('SELECT id FROM whs_talk_attendees WHERE company_id = ? AND talk_id = ? AND user_id = ? AND removed_at IS NULL').bind(a.companyId, t.id, a.userId).first<{ id: string }>();
  // a closed talk that is not one's own is for WHS readers only (it is a record of who attended)
  if (t.status === 'closed' && !list.all && !me) throw notFound('Safety talk');
  return c.json({
    talk: talkDTO(t),
    attendees: list.attendees,
    attendeesAll: list.all,
    signedOn: !!me,
    files: await filesOf(db, a.companyId, 'talk', t.id),
    comments: await commentsOf(db, a.companyId, 'talk', t.id),
    history: a.can.view ? await historyOf(db, a.companyId, 'talk', t.id) : [],
    can: rights,
    signOnLink: `/c/${a.companyId}/whs/talks/${t.id}`,
  });
});

consultationRoutes.patch('/c/:company/talks/:id', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const t = await loadTalk(db, a, c.req.param('id'));
  const rights = (await talkRights(db, a, t))!;
  if (t.status === 'closed') throw new HttpError(409, 'The talk is closed: it is kept as it is');
  if (!rights.edit) throw new HttpError(403, 'Only the presenter and WHS staff can change this talk');
  const input = await body(c, zTalk.partial());
  if (input.heldOn !== undefined && !input.heldOn) throw new HttpError(400, 'Say when it is held');
  if (input.siteId) await assertSite(db, a.companyId, input.siteId);
  let presenter: { userId: string | null; name: string } | null = null;
  if (input.presenterId !== undefined || input.presenterName !== undefined) {
    if (!a.can.registers) throw new HttpError(403, 'Only WHS staff can change the presenter');
    presenter = await personOrName(db, a, input.presenterId ?? null, input.presenterName ?? '', 'The presenter');
  }
  const next = {
    site_id: input.siteId !== undefined ? input.siteId : t.site_id,
    held_on: input.heldOn ?? t.held_on,
    held_at: input.heldAt ?? t.held_at,
    presenter_user_id: presenter ? presenter.userId : t.presenter_user_id,
    presenter_name: presenter ? presenter.name : t.presenter_name,
    topics: input.topics ?? t.topics,
    notes: input.notes ?? t.notes,
    feedback: input.feedback ?? t.feedback,
  };
  const fields = Object.keys(next).filter((f) => (next as any)[f] !== t[f]);
  if (!fields.length) return c.json(talkDTO(t));
  const ts = now();
  await runW2(
    db,
    [
      failIfStmt(db, a.companyId, "EXISTS (SELECT 1 FROM whs_talks WHERE company_id = ? AND id = ? AND status <> 'open')", [a.companyId, t.id]),
      db
        .prepare('UPDATE whs_talks SET site_id = ?, held_on = ?, held_at = ?, presenter_user_id = ?, presenter_name = ?, topics = ?, notes = ?, feedback = ?, search = ?, updated_at = ? WHERE company_id = ? AND id = ?')
        .bind(next.site_id, next.held_on, next.held_at, next.presenter_user_id, next.presenter_name, next.topics, next.notes, next.feedback, searchText(t.number, next.topics, next.presenter_name), ts, a.companyId, t.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'talk.updated', entityType: 'talk', entityId: t.id, summary: `${t.number} changed: ${fields.join(', ')}`, after: { fields }, at: ts }),
    ],
    { guard: 'The talk was closed meanwhile: it is kept as it is' },
  );
  return c.json(talkDTO(await loadTalk(db, a, t.id)));
});

/** Adds a sign-on in one transaction with the closed-talk guard; a second sign-on of the same member answers the first. */
async function addAttendee(db: D1Database, a: WhsAccess, talk: any, who: { userId: string | null; name: string }, how: 'self' | 'added', feedback: string) {
  const id = newId();
  const t = now();
  try {
    await runW2(
      db,
      [
        // migration 0044 has no INSERT trigger: the rule "no sign-on to a closed talk" is this guard, in the same batch
        W2_INSERT_GUARDS.attendeeOfClosedTalk(db, a.companyId, talk.id),
        db.prepare('INSERT INTO whs_talk_attendees (id, company_id, talk_id, user_id, name, signed_at, how, added_by, feedback) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(id, a.companyId, talk.id, who.userId, who.name, t, how, how === 'added' ? a.userId : null, feedback),
        eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: how === 'self' ? 'talk.signed_on' : 'talk.attendee_added', entityType: 'talk', entityId: talk.id, summary: `${talk.number}: ${who.name} ${how === 'self' ? 'signed on' : 'was added'}`, at: t }),
      ],
      { guard: 'The talk is closed: nobody can sign on to it now' },
    );
    return { id, repeated: false };
  } catch (e) {
    if (who.userId && /UNIQUE constraint failed/i.test(String((e as Error)?.message ?? e))) {
      const first = await db.prepare('SELECT id FROM whs_talk_attendees WHERE company_id = ? AND talk_id = ? AND user_id = ? AND removed_at IS NULL').bind(a.companyId, talk.id, who.userId).first<{ id: string }>();
      if (first) return { id: first.id, repeated: true };
    }
    throw e;
  }
}

consultationRoutes.post('/c/:company/talks/:id/sign-on', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const t = await loadTalk(db, a, c.req.param('id'));
  const input = await optionalBody(c, z.object({ feedback: zLong(2000).optional() }));
  if (t.status !== 'open') throw new HttpError(409, 'The talk is closed: nobody can sign on to it now');
  const r = await addAttendee(db, a, t, { userId: a.userId, name: await memberName(db, a, a.userId, 'You') }, 'self', input.feedback ?? '');
  return c.json({ ok: true, attendeeId: r.id, repeated: r.repeated, message: r.repeated ? 'You are already signed on' : 'You are signed on' }, r.repeated ? 200 : 201);
});

consultationRoutes.post('/c/:company/talks/:id/attendees', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const t = await loadTalk(db, a, c.req.param('id'));
  const rights = (await talkRights(db, a, t))!;
  if (t.status !== 'open') throw new HttpError(409, 'The talk is closed: nobody can sign on to it now');
  if (!rights.attendees) throw new HttpError(403, 'Only the presenter and WHS staff can add names');
  const input = await body(c, z.object({ userId: zPerson, name: zText(200).optional() }));
  const who = await personOrName(db, a, input.userId, input.name, 'Who attended');
  const r = await addAttendee(db, a, t, who, 'added', '');
  const list = await attendeesFor(db, a, t);
  return c.json({ attendeeId: r.id, repeated: r.repeated, attendees: list.attendees }, r.repeated ? 200 : 201);
});

consultationRoutes.post('/c/:company/talks/:id/attendees/:aid/remove', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const t = await loadTalk(db, a, c.req.param('id'));
  const rights = (await talkRights(db, a, t))!;
  if (t.status !== 'open') throw new HttpError(409, 'The talk is closed: it is kept as it is');
  if (!rights.attendees) throw new HttpError(403, 'Only the presenter and WHS staff can remove names');
  const ts = now();
  const res = await runW2(db, [db.prepare('UPDATE whs_talk_attendees SET removed_at = ?, removed_by = ? WHERE company_id = ? AND talk_id = ? AND id = ? AND removed_at IS NULL').bind(ts, a.userId, a.companyId, t.id, c.req.param('aid'))]);
  if (!res[0].meta.changes) throw notFound('Sign-on');
  await db.batch([eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'talk.attendee_removed', entityType: 'talk', entityId: t.id, summary: `${t.number}: a name was taken off the sign-on list`, at: ts })]);
  return c.json({ attendees: (await attendeesFor(db, a, t)).attendees });
});

consultationRoutes.post('/c/:company/talks/:id/close', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const t = await loadTalk(db, a, c.req.param('id'));
  const rights = (await talkRights(db, a, t))!;
  if (t.status !== 'open') throw new HttpError(409, 'The talk is already closed');
  if (!rights.close) throw new HttpError(403, 'Only the presenter and WHS staff can close this talk');
  const ts = now();
  const res = await runW2(db, [db.prepare("UPDATE whs_talks SET status = 'closed', closed_at = ?, closed_by = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status = 'open'").bind(ts, a.userId, ts, a.companyId, t.id)]);
  if (!res[0].meta.changes) throw new HttpError(409, 'The talk is already closed');
  await db.batch([eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'talk.closed', entityType: 'talk', entityId: t.id, summary: `${t.number} closed with ${Number(t.attendee_count ?? 0)} signed on`, at: ts })]);
  return c.json(talkDTO(await loadTalk(db, a, t.id)));
});

// ------------------------------------------------------------------ files

/** Files of a consultation (within consultationScope) or a talk (everyone in the company). */
export async function consultationFileAccess(db: D1Database, a: WhsAccess, kind: W2FileKind, id: string, write: boolean): Promise<FileTarget> {
  if (kind === 'consultation') {
    const k = await loadConsultation(db, a, id);
    if (write) assertKeep(a, !!k.confidential);
    return { label: `consultation ${k.number}`, entity: 'consultation', locked: false };
  }
  const t = await db.prepare('SELECT number, status, presenter_user_id, EXISTS (SELECT 1 FROM whs_talk_attendees x WHERE x.company_id = whs_talks.company_id AND x.talk_id = whs_talks.id AND x.user_id = ? AND x.removed_at IS NULL) AS mine FROM whs_talks WHERE company_id = ? AND id = ?').bind(a.userId, a.companyId, id).first<any>();
  if (!t) throw notFound('Safety talk');
  // a closed talk is for WHS readers, its presenter and the people who signed on (as GET /talks/:id)
  if (t.status === 'closed' && !a.can.view && !a.can.registers && t.presenter_user_id !== a.userId && !t.mine) throw notFound('Safety talk');
  if (write && !a.can.registers && t.presenter_user_id !== a.userId) throw new HttpError(403, 'Only the presenter and WHS staff can add files to this talk');
  return { label: `safety talk ${t.number}`, entity: 'talk', locked: t.status === 'closed' };
}

