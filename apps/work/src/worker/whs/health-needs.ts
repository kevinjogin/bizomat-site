// BIZOMAT WHS, Release W2, stream D: health information for emergencies, shared only with consent
// (docs/whs/design/design-w2.md, sections 3 H 21 and 4.3).
//
//   GET  /c/:company/health-needs/mine, POST /health-needs/mine    the person themself (every member)
//   PATCH /c/:company/health-needs/:id                             the person (own, while shared) or a health officer
//   POST /c/:company/health-needs/:id/withdraw                     the person or a health officer: the text is cleared
//   GET  /c/:company/health-needs?siteId=&kind=                    health officers; the wardens (help to evacuate) and
//                                                                  active first aiders (first aid needs) of those sites
//   POST /c/:company/health-needs                                  a health officer, on a person's behalf, with consent
//                                                                  given in writing or by word
//
// Consent is required before anything is saved, and the form names who will read it. Withdrawing consent clears the
// shared text in the same statement (a database CHECK holds it) and is final (a trigger). Alerts, My Work, history
// lines, search text and the company export never carry this information: a history line says only that it was shared,
// changed or withdrawn.
import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, andAll, body, newId, notFound, now } from '../lib/util';

/** The server's own date: the client's date may be a day either side, never further (a future date would move reminders). */
const server = (today: string) => {
  const s = new Date(now()).toISOString().slice(0, 10);
  return Math.abs(Date.parse(today) - Date.parse(s)) <= 86_400_000 ? today : s;
};
import { firstAiderSites, healthNeedScope, peopleWith, requireWhs, wardenSites, type WhsAccess } from './access';
import type { FileTarget, W2FileKind } from './file-kinds';
import { CONSENT_HOW, HEALTH_NEED_KINDS, HEALTH_NEED_STATUS, WARDEN_ROLES, addMonths } from './lists-w2';
import { WHS_KIND_LABEL, eventStmt, failIfStmt, registerIntervals, todayFrom, zDate, zKind, zLong } from './util';
import { assertSite, memberName, notFuture, optionalBody, personOrName, runW2 } from './w2';

export const healthNeedRoutes = new Hono<AppEnv>();

const zSites = z.array(z.string().max(64)).min(1, 'Choose at least one site').max(50);

function needDTO(n: any, sites: { id: string; name: string }[]) {
  return {
    id: n.id,
    kind: n.kind,
    kindLabel: WHS_KIND_LABEL(HEALTH_NEED_KINDS, n.kind),
    personId: n.person_user_id,
    personName: n.person_name,
    details: n.details,
    consentOn: n.consent_on,
    consentHow: n.consent_how,
    consentHowLabel: WHS_KIND_LABEL(CONSENT_HOW, n.consent_how),
    consentRecordedByName: n.consent_recorded_by_name,
    status: n.status,
    statusLabel: WHS_KIND_LABEL(HEALTH_NEED_STATUS, n.status),
    withdrawnOn: n.withdrawn_on,
    reviewOn: n.review_on,
    sites,
    updatedAt: n.updated_at,
  };
}

async function sitesOf(db: D1Database, companyId: string, ids: string[]) {
  if (!ids.length) return new Map<string, { id: string; name: string }[]>();
  const rows = await db
    .prepare(`SELECT hs.need_id, s.id, s.name FROM whs_health_need_sites hs JOIN mt_sites s ON s.company_id = hs.company_id AND s.id = hs.site_id WHERE hs.company_id = ? AND hs.need_id IN (${ids.map(() => '?').join(', ')}) ORDER BY s.name`)
    .bind(companyId, ...ids)
    .all<{ need_id: string; id: string; name: string }>();
  const out = new Map<string, { id: string; name: string }[]>();
  for (const r of rows.results) out.set(r.need_id, [...(out.get(r.need_id) ?? []), { id: r.id, name: r.name }]);
  return out;
}

async function withSites(db: D1Database, companyId: string, rows: any[]) {
  const sites = await sitesOf(db, companyId, rows.map((r) => r.id));
  return rows.map((r) => needDTO(r, sites.get(r.id) ?? []));
}

/**
 * Who will read a shared need of `kind` for `siteIds`, by name, today: health officers, and the wardens (help to evacuate)
 * or active first aiders (first aid needs) of those sites. The form shows this before the person saves.
 */
export async function readersOf(db: D1Database, a: WhsAccess, kind: 'evacuation' | 'first_aid', siteIds: string[]) {
  const health = await peopleWith(db, a, ['health_officer'], false);
  const names = async (ids: string[]) => {
    const uniq = [...new Set(ids)];
    if (!uniq.length) return [] as string[];
    const rows = await db.prepare(`SELECT name, email FROM users WHERE id IN (${uniq.map(() => '?').join(', ')})`).bind(...uniq).all<{ name: string | null; email: string }>();
    return rows.results.map((u) => u.name || u.email).sort();
  };
  let site: string[] = [];
  if (siteIds.length) {
    const marks = siteIds.map(() => '?').join(', ');
    if (kind === 'evacuation') {
      const r = await db
        .prepare(
          `SELECT DISTINCT pp.user_id FROM whs_plan_people pp JOIN whs_emergency_plans p ON p.company_id = pp.company_id AND p.id = pp.plan_id
            WHERE pp.company_id = ? AND pp.user_id IS NOT NULL AND pp.removed_at IS NULL AND p.status = 'active' AND p.site_id IN (${marks}) AND pp.role IN (${WARDEN_ROLES.map(() => '?').join(', ')})`,
        )
        .bind(a.companyId, ...siteIds, ...WARDEN_ROLES)
        .all<{ user_id: string }>();
      site = r.results.map((x) => x.user_id);
    } else {
      const r = await db.prepare(`SELECT DISTINCT user_id FROM whs_first_aiders WHERE company_id = ? AND user_id IS NOT NULL AND status = 'active' AND site_id IN (${marks})`).bind(a.companyId, ...siteIds).all<{ user_id: string }>();
      site = r.results.map((x) => x.user_id);
    }
  }
  return {
    healthOfficers: await names(health),
    [kind === 'evacuation' ? 'wardens' : 'firstAiders']: await names(site),
    note: kind === 'evacuation' ? 'Health officers and the wardens of the sites you choose read it, and you.' : 'Health officers and the appointed first aiders of the sites you choose read it, and you.',
  };
}

async function assertSites(db: D1Database, companyId: string, ids: string[]) {
  for (const id of [...new Set(ids)]) await assertSite(db, companyId, id, 'Each site');
}

/** The statements that set a need's sites to `ids` (a mapping, replaced whole). */
function siteStmts(db: D1Database, companyId: string, needId: string, ids: string[]) {
  return [db.prepare('DELETE FROM whs_health_need_sites WHERE company_id = ? AND need_id = ?').bind(companyId, needId), ...[...new Set(ids)].map((s) => db.prepare('INSERT INTO whs_health_need_sites (company_id, need_id, site_id) VALUES (?, ?, ?)').bind(companyId, needId, s))];
}

async function loadNeed(db: D1Database, a: WhsAccess, id: string) {
  const scope = healthNeedScope(a, { warden: await wardenSites(db, a), firstAid: await firstAiderSites(db, a) }, 'n');
  const n = await db.prepare(`SELECT n.* FROM whs_health_needs n WHERE n.company_id = ? AND n.id = ? AND ${scope.sql}`).bind(a.companyId, id, ...scope.args).first<any>();
  if (!n) throw notFound('Health information');
  return n;
}

// ------------------------------------------------------------------ the person's own

healthNeedRoutes.get('/c/:company/health-needs/mine', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const rows = await db.prepare('SELECT * FROM whs_health_needs WHERE company_id = ? AND person_user_id = ? ORDER BY status, updated_at DESC').bind(a.companyId, a.userId).all<any>();
  const kind = c.req.query('kind') === 'first_aid' ? 'first_aid' : 'evacuation';
  const siteIds = (c.req.query('sites') ?? '').split(',').filter(Boolean).slice(0, 50);
  return c.json({ needs: await withSites(db, a.companyId, rows.results), readers: await readersOf(db, a, kind, siteIds) });
});

healthNeedRoutes.post('/c/:company/health-needs/mine', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const input = await body(c, z.object({ kind: zKind(HEALTH_NEED_KINDS, 'kind of information'), details: zLong(3000).min(1, 'Say what is needed'), siteIds: zSites, consent: z.literal(true, { message: 'Tick the box to say you agree to share this' }) }));
  await assertSites(db, a.companyId, input.siteIds);
  const today = todayFrom(c.req.query('today'));
  const intervals = await registerIntervals(db, a.companyId);
  const name = await memberName(db, a, a.userId, 'You');
  const id = newId();
  const t = now();
  await runW2(db, [
    db
      .prepare("INSERT INTO whs_health_needs (id, company_id, kind, person_user_id, person_name, details, consent_on, consent_how, consent_recorded_by, consent_recorded_by_name, status, review_on, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'in_app', ?, ?, 'active', ?, ?, ?)")
      .bind(id, a.companyId, input.kind, a.userId, name, input.details, today, a.userId, name, addMonths(today, intervals.healthNeedReviewMonths), t, t),
    ...siteStmts(db, a.companyId, id, input.siteIds).slice(1),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'health_need.shared', entityType: 'health_need', entityId: id, summary: 'Health information for emergencies shared', at: t }),
  ]);
  const n = await db.prepare('SELECT * FROM whs_health_needs WHERE company_id = ? AND id = ?').bind(a.companyId, id).first<any>();
  return c.json({ need: (await withSites(db, a.companyId, [n]))[0], readers: await readersOf(db, a, input.kind as "evacuation" | "first_aid", input.siteIds) }, 201);
});

// ------------------------------------------------------------------ change and withdraw

healthNeedRoutes.patch('/c/:company/health-needs/:id', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const n = await loadNeed(db, a, c.req.param('id'));
  const own = n.person_user_id === a.userId;
  if (!own && !a.can.health) throw new HttpError(403, 'Only the person and health officers can change this information');
  if (n.status !== 'active') throw new HttpError(409, 'Consent was withdrawn: share it again with new consent');
  // sending nothing changed confirms it is still right (the next ask moves a full interval on)
  const input = await optionalBody(c, z.object({ details: zLong(3000).min(1, 'Say what is needed').optional(), siteIds: zSites.optional() }));
  if (input.siteIds) await assertSites(db, a.companyId, input.siteIds);
  const t = now();
  const today = todayFrom(c.req.query('today'));
  const intervals = await registerIntervals(db, a.companyId);
  const res = await runW2(db, [
    // consent withdrawn meanwhile: nothing at all is written (not the sites, not a history line)
    failIfStmt(db, a.companyId, "EXISTS (SELECT 1 FROM whs_health_needs WHERE company_id = ? AND id = ? AND status <> 'active')", [a.companyId, n.id]),
    // looked at again: the next ask is a full interval from today
    db.prepare("UPDATE whs_health_needs SET details = ?, review_on = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status = 'active'").bind(input.details ?? n.details, addMonths(server(today), intervals.healthNeedReviewMonths), t, a.companyId, n.id),
    ...(input.siteIds ? siteStmts(db, a.companyId, n.id, input.siteIds) : []),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'health_need.changed', entityType: 'health_need', entityId: n.id, summary: 'Health information for emergencies changed or confirmed', at: t }),
  ], { guard: 'Consent was withdrawn meanwhile: nothing was changed' });
  void res;
  const row = await db.prepare('SELECT * FROM whs_health_needs WHERE company_id = ? AND id = ?').bind(a.companyId, n.id).first<any>();
  return c.json({ need: (await withSites(db, a.companyId, [row]))[0] });
});

healthNeedRoutes.post('/c/:company/health-needs/:id/withdraw', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const n = await loadNeed(db, a, c.req.param('id'));
  if (n.person_user_id !== a.userId && !a.can.health) throw new HttpError(403, 'Only the person and health officers can withdraw consent');
  if (n.status !== 'active') throw new HttpError(409, 'Consent was already withdrawn');
  const today = todayFrom(c.req.query('today'));
  const t = now();
  // the text is cleared in the same statement that records the withdrawal (whs_health_needs CHECK), and it is final
  const res = await runW2(db, [
    db.prepare("UPDATE whs_health_needs SET status = 'withdrawn', details = '', withdrawn_on = ?, withdrawn_by = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status = 'active'").bind(today, a.userId, t, a.companyId, n.id),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'health_need.withdrawn', entityType: 'health_need', entityId: n.id, summary: 'Health information for emergencies withdrawn', at: t }),
  ]);
  if (!res[0].meta.changes) throw new HttpError(409, 'Consent was already withdrawn');
  const row = await db.prepare('SELECT * FROM whs_health_needs WHERE company_id = ? AND id = ?').bind(a.companyId, n.id).first<any>();
  return c.json({ need: (await withSites(db, a.companyId, [row]))[0] });
});

// ------------------------------------------------------------------ readers: health officers, wardens, first aiders

healthNeedRoutes.get('/c/:company/health-needs', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const warden = await wardenSites(db, a);
  const firstAid = await firstAiderSites(db, a);
  if (!a.can.health && !warden.length && !firstAid.length) throw new HttpError(403, 'Only health officers, wardens and first aiders read health information shared for emergencies');
  const scope = healthNeedScope(a, { warden, firstAid }, 'n');
  // readers other than health officers see what is shared now, never their own withdrawn records here
  const where = [scope.sql, "n.status = 'active'"];
  const args: unknown[] = [a.companyId, ...scope.args];
  const kind = c.req.query('kind');
  if (kind && Object.hasOwn(HEALTH_NEED_KINDS, kind)) {
    where.push('n.kind = ?');
    args.push(kind);
  }
  const site = c.req.query('siteId');
  if (site) {
    where.push('EXISTS (SELECT 1 FROM whs_health_need_sites hs WHERE hs.company_id = n.company_id AND hs.need_id = n.id AND hs.site_id = ?)');
    args.push(site);
  }
  const rows = await db.prepare(`SELECT n.* FROM whs_health_needs n WHERE n.company_id = ?${andAll(where)} ORDER BY n.person_name LIMIT 1000`).bind(...args).all<any>();
  const needs = await withSites(db, a.companyId, rows.results);
  // consent details (how and who recorded it) are for health officers
  return c.json({ needs: a.can.health ? needs : needs.map(({ consentHow: _h, consentHowLabel: _l, consentRecordedByName: _r, ...rest }) => rest), can: { health: a.can.health } });
});

healthNeedRoutes.post('/c/:company/health-needs', async (c) => {
  const a = await requireWhs(c, 'health');
  const db = c.env.DB;
  const input = await body(
    c,
    z.object({
      kind: zKind(HEALTH_NEED_KINDS, 'kind of information'),
      personId: z.string().max(64).nullable().optional(),
      personName: z.string().trim().max(200).optional(),
      details: zLong(3000).min(1, 'Say what is needed'),
      siteIds: zSites,
      consentOn: zDate.refine((v) => !!v, 'Say when consent was given'),
      consentHow: z.enum(['in_writing', 'verbal'], { message: 'Say how consent was given: in writing or by word' }),
    }),
  );
  const today = todayFrom(c.req.query('today'));
  notFuture(input.consentOn, today, 'The date consent was given');
  await assertSites(db, a.companyId, input.siteIds);
  const person = await personOrName(db, a, input.personId, input.personName, 'The person');
  const intervals = await registerIntervals(db, a.companyId);
  const id = newId();
  const t = now();
  await runW2(db, [
    db
      .prepare("INSERT INTO whs_health_needs (id, company_id, kind, person_user_id, person_name, details, consent_on, consent_how, consent_recorded_by, consent_recorded_by_name, status, review_on, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)")
      .bind(id, a.companyId, input.kind, person.userId, person.name, input.details, input.consentOn, input.consentHow, a.userId, a.userName, addMonths(today, intervals.healthNeedReviewMonths), t, t),
    ...siteStmts(db, a.companyId, id, input.siteIds).slice(1),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'health_need.shared', entityType: 'health_need', entityId: id, summary: 'Health information for emergencies shared, recorded by a health officer with consent', at: t }),
  ]);
  const n = await db.prepare('SELECT * FROM whs_health_needs WHERE company_id = ? AND id = ?').bind(a.companyId, id).first<any>();
  return c.json({ need: (await withSites(db, a.companyId, [n]))[0] }, 201);
});

// ------------------------------------------------------------------ files

/** A written consent of a shared health need (kind health_need): health officers only. */
export async function healthNeedFileAccess(db: D1Database, a: WhsAccess, _kind: W2FileKind, id: string, _write: boolean): Promise<FileTarget> {
  if (!a.can.health) throw notFound('Health information');
  const n = await db.prepare('SELECT id FROM whs_health_needs WHERE company_id = ? AND id = ?').bind(a.companyId, id).first();
  if (!n) throw notFound('Health information');
  return { label: 'a consent document', entity: 'health_need', locked: false };
}
