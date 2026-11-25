// BIZOMAT WHS, Release W2, stream A: the notifiable incident record (docs/whs/design/design-w2.md, sections 3 I and 6.1):
// the notice's telephone details and what followed it, the site preservation record, and the people of an incident with
// their jurisdiction fields and, for health officers only, their health details.
//
//   GET  /c/:company/incidents/:id/record                                  as the notification (seesAll)
//   POST /c/:company/incidents/:id/notification/:notice/followups          notify or the notice's responsible person
//   PUT  /c/:company/incidents/:id/preservation                            assess or the notice's responsible person
//   POST /c/:company/incidents/:id/people, PATCH .../people/:pid, POST .../people/:pid/remove   assess
//   GET, PUT /c/:company/incidents/:id/people/:pid/health                  health officers
//   GET  /c/:company/incident-records, /incident-records/injury-register, /incident-records/coding
//
// BIZOMAT never decides whether an incident is notifiable and sends nothing to a regulator: these are records of what
// people did. How notice was given is worked out from the submission's method (never stored twice). Jurisdiction fields
// show only for sites whose pack has an active rule of kind record_fields (Not verified), and only to WHS staff.
import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, newId, notFound, now } from '../lib/util';
import { assertWhs, requireWhs, type WhsAccess } from './access';
import type { FileTarget, W2FileKind } from './file-kinds';
import { loadIncident, seesAll } from './incidents';
import { rulesInEffect } from './legal';
import { CODE_LISTS, EMPLOYER_KINDS, INVOLVEMENT, NOTICE_FOLLOWUPS, NOTICE_GIVEN, PERSON_FIELDS, RELEASED_HOW, noticeGiven, retentionOf } from './lists-w2';
import { OUTCOMES, WHS_KIND_LABEL, eventDTO, eventStmt, failIfStmt, isoDate, todayFrom, zDate, zKind, zLong, zText } from './util';
import { assertSupplier, nextSeq, notFuture, personOrName, runW2, sitePacks } from './w2';

export const incidentRecordRoutes = new Hono<AppEnv>();

const zId = z.string().max(64);
const OUTCOME_ORDER = Object.keys(OUTCOMES);

// ------------------------------------------------------------------ helpers

/** The jurisdiction fields the site's packs add (active record_fields rules), with the rule's reference. */
async function personFields(db: D1Database, companyId: string, siteId: string | null, today: string): Promise<{ fields: string[]; references: string[] }> {
  if (!siteId) return { fields: [], references: [] };
  const packs = await db.prepare('SELECT pack_id FROM whs_site_packs WHERE company_id = ? AND site_id = ?').bind(companyId, siteId).all<{ pack_id: string }>();
  const fields = new Set<string>();
  const references: string[] = [];
  for (const p of packs.results) {
    for (const r of await rulesInEffect(db, p.pack_id, today, 'record_fields')) {
      let crit: any = {};
      try {
        crit = JSON.parse(r.criteria_json || '{}');
      } catch {
        crit = {};
      }
      for (const f of Array.isArray(crit.fields) ? crit.fields : []) if (Object.hasOwn(PERSON_FIELDS, f)) fields.add(f);
      references.push(`${r.title ?? r.rule_key} (${r.verification === 'verified' ? 'Verified' : 'Not verified'})`);
    }
  }
  return { fields: [...fields], references };
}

/** Who may record follow-ups and the preservation record: WHS managers, or the notice's responsible person. */
async function isResponsible(db: D1Database, a: WhsAccess, incidentId: string) {
  return !!(await db.prepare('SELECT 1 FROM whs_reg_notices WHERE company_id = ? AND incident_id = ? AND responsible_id = ?').bind(a.companyId, incidentId, a.userId).first());
}

function personDTO(p: any, showFields: boolean) {
  return {
    id: p.id,
    seq: p.seq,
    userId: p.person_user_id,
    name: p.person_name,
    involvement: p.involvement,
    involvementLabel: WHS_KIND_LABEL(INVOLVEMENT, p.involvement),
    employer: p.employer,
    employerLabel: WHS_KIND_LABEL(EMPLOYER_KINDS, p.employer),
    employerSupplierId: p.employer_supplier_id,
    employerName: p.employer_name || p.employer_supplier_name || '',
    outcome: p.outcome,
    outcomeLabel: WHS_KIND_LABEL(OUTCOMES, p.outcome),
    bodyPart: p.body_part,
    injuryNature: p.injury_nature,
    codes: { nature: p.code_nature, location: p.code_location, mechanism: p.code_mechanism, agency: p.code_agency, breakdown: p.code_breakdown },
    ...(showFields ? { address: p.address, ageAtInjury: p.age_at_injury, occupation: p.occupation, industry: p.industry, insurerReportedOn: p.insurer_reported_on } : {}),
    removed: !!p.removed_at,
    removedReason: p.removed_reason,
  };
}

const PEOPLE_SELECT = 'SELECT p.*, s.legal_name AS employer_supplier_name FROM whs_incident_people p LEFT JOIN erp_suppliers s ON s.company_id = p.company_id AND s.id = p.employer_supplier_id';

function preservationDTO(r: any) {
  if (!r) return null;
  return {
    preserved: r.preserved,
    preservedFrom: r.preserved_from,
    inspectorAttendedAt: r.inspector_attended_at,
    inspectorName: r.inspector_name,
    releasedAt: r.released_at,
    releasedHow: r.released_how,
    releasedHowLabel: WHS_KIND_LABEL(RELEASED_HOW, r.released_how),
    releasedNote: r.released_note,
    assistActions: r.assist_actions,
    updatedAt: r.updated_at,
  };
}

function followupDTO(f: any) {
  return { id: f.id, noticeId: f.notice_id, kind: f.kind, kindLabel: WHS_KIND_LABEL(NOTICE_FOLLOWUPS, f.kind), onDate: f.on_date, party: f.party, reference: f.reference, details: f.details, recordedByName: f.recorded_by_name, createdAt: f.created_at };
}

// ------------------------------------------------------------------ the record

/** The history lines of the people of an incident (each line is keyed by its person). */
async function peopleHistory(db: D1Database, companyId: string, ids: string[]) {
  if (!ids.length) return [];
  const rows = await db.prepare(`SELECT e.*, u.name AS actor_name FROM whs_events e LEFT JOIN users u ON u.id = e.actor_id WHERE e.company_id = ? AND e.entity_type = 'incident_person' AND e.entity_id IN (${ids.map(() => '?').join(', ')}) ORDER BY e.created_at DESC LIMIT 50`).bind(companyId, ...ids).all<any>();
  return rows.results.map(eventDTO);
}

incidentRecordRoutes.get('/c/:company/incidents/:id/record', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const today = todayFrom(c.req.query('today'));
  const i = await loadIncident(db, a, c.req.param('id'));
  if (!(await seesAll(db, a, i))) throw new HttpError(403, 'Only WHS staff and the person responsible for the notification can read the incident record');
  const [notices, followups, pres, people] = await db.batch([
    db.prepare('SELECT * FROM whs_reg_notices WHERE company_id = ? AND incident_id = ? ORDER BY created_at').bind(a.companyId, i.id),
    db.prepare('SELECT * FROM whs_notice_followups WHERE company_id = ? AND incident_id = ? ORDER BY on_date, created_at').bind(a.companyId, i.id),
    db.prepare('SELECT * FROM whs_incident_preservation WHERE company_id = ? AND incident_id = ?').bind(a.companyId, i.id),
    db.prepare(`${PEOPLE_SELECT} WHERE p.company_id = ? AND p.incident_id = ? ORDER BY p.seq`).bind(a.companyId, i.id),
  ]);
  const packs = await sitePacks(db, a.companyId, i.site_id);
  const fields = a.can.assess ? await personFields(db, a.companyId, i.site_id, today) : { fields: [], references: [] };
  const fu = (followups.results as any[]).map(followupDTO);
  const noticeList = (notices.results as any[]).map((n) => {
    const given = noticeGiven(n.status === 'submitted' ? n.method : null);
    const start = n.status === 'submitted' && n.submitted_at ? isoDate(n.submitted_at) : null;
    const mine = fu.filter((f) => f.noticeId === n.id);
    const writtenAsked = mine.some((f) => f.kind === 'written_requested');
    const writtenSent = mine.some((f) => f.kind === 'written_sent');
    return {
      id: n.id,
      regulator: n.regulator,
      status: n.status,
      decision: n.decision,
      method: n.method,
      given,
      givenLabel: given ? WHS_KIND_LABEL(NOTICE_GIVEN, given) : null,
      submittedAt: n.submitted_at,
      reference: n.reference,
      phoneDetails: n.phone_details,
      writtenAwaited: writtenAsked && !writtenSent,
      followups: mine,
      retention: retentionOf('notifiable_incident', { start, packs }),
    };
  });
  return c.json({
    incident: { id: i.id, number: i.number, title: i.title, status: i.status, outcome: i.outcome, outcomeLabel: WHS_KIND_LABEL(OUTCOMES, i.outcome), siteId: i.site_id },
    notices: noticeList,
    preservation: preservationDTO(pres.results[0]),
    people: (people.results as any[]).map((p) => personDTO(p, a.can.assess)),
    personFields: fields.fields,
    personFieldReferences: fields.references,
    history: a.can.view ? await peopleHistory(db, a.companyId, (people.results as any[]).map((p) => p.id)) : [],
    can: { followups: a.can.notify || (await isResponsible(db, a, i.id)), preservation: (a.can.assess || (await isResponsible(db, a, i.id))) && i.status !== 'closed', people: a.can.assess && i.status !== 'closed', health: a.can.health },
  });
});

// ------------------------------------------------------------------ what followed a notice

incidentRecordRoutes.post('/c/:company/incidents/:id/notification/:notice/followups', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const i = await loadIncident(db, a, c.req.param('id'));
  const n = await db.prepare('SELECT * FROM whs_reg_notices WHERE company_id = ? AND incident_id = ? AND id = ?').bind(a.companyId, i.id, c.req.param('notice')).first<any>();
  if (!n) throw notFound('Notification record');
  if (!a.can.notify && n.responsible_id !== a.userId) throw new HttpError(403, 'Only WHS managers and the person responsible for the notification can record what followed it');
  if (n.decision !== 'notifiable') throw new HttpError(409, 'Record what followed once the decision that it is notifiable is recorded');
  const input = await body(c, z.object({ kind: zKind(NOTICE_FOLLOWUPS, 'kind of follow-up'), onDate: zDate.refine((v) => !!v, 'Say when'), party: zText(200).optional(), reference: zText(200).optional(), details: zLong(3000).optional() }));
  const today = todayFrom(c.req.query('today'));
  notFuture(input.onDate, today, 'The date');
  if (input.onDate! < i.occurred_date) throw new HttpError(400, 'The date cannot be before the incident');
  if (input.kind === 'acknowledged' && n.method !== 'phone') throw new HttpError(400, 'Details or acknowledgement are recorded only for notice given by telephone');
  if (['other_business', 'principal_contractor'].includes(input.kind) && !(input.party ?? '').trim()) throw new HttpError(400, 'Name the business told');
  const t = now();
  await runW2(db, [
    db.prepare('INSERT INTO whs_notice_followups (id, company_id, incident_id, notice_id, kind, on_date, party, reference, details, recorded_by, recorded_by_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(newId(), a.companyId, i.id, n.id, input.kind, input.onDate, input.party ?? '', input.reference ?? '', input.details ?? '', a.userId, a.userName, t),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'notice.followup', entityType: 'incident', entityId: i.id, summary: `${i.number}: ${WHS_KIND_LABEL(NOTICE_FOLLOWUPS, input.kind)} (${input.onDate})`, at: t }),
  ]);
  const rows = await db.prepare('SELECT * FROM whs_notice_followups WHERE company_id = ? AND notice_id = ? ORDER BY on_date, created_at').bind(a.companyId, n.id).all<any>();
  return c.json({ followups: rows.results.map(followupDTO) }, 201);
});

// ------------------------------------------------------------------ site preservation

incidentRecordRoutes.put('/c/:company/incidents/:id/preservation', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const i = await loadIncident(db, a, c.req.param('id'));
  if (!a.can.assess && !(await isResponsible(db, a, i.id))) throw new HttpError(403, 'Only WHS staff and the person responsible for the notification can keep the preservation record');
  if (i.status === 'closed') throw new HttpError(409, `${i.number} is closed: its preservation record is kept as it was`);
  const input = await body(
    c,
    z.object({
      preserved: zLong(3000).optional(),
      preservedFrom: z.number().int().positive().nullable().optional(),
      inspectorAttendedAt: z.number().int().positive().nullable().optional(),
      inspectorName: zText(200).optional(),
      releasedAt: z.number().int().positive().nullable().optional(),
      releasedHow: z.union([zKind(RELEASED_HOW, 'way it was released'), z.literal('')]).optional(),
      releasedNote: zLong(2000).optional(),
      assistActions: zLong(3000).optional(),
    }),
  );
  const t = now();
  for (const [v, l] of [[input.preservedFrom, 'Preserved from'], [input.inspectorAttendedAt, 'The inspector’s attendance'], [input.releasedAt, 'The release']] as const) if (v && v > t + 5 * 60_000) throw new HttpError(400, `${l} cannot be in the future`);
  if (input.releasedAt && !input.releasedHow) throw new HttpError(400, 'Say how the site was released');
  const before = await db.prepare('SELECT * FROM whs_incident_preservation WHERE company_id = ? AND incident_id = ?').bind(a.companyId, i.id).first<any>();
  const v = {
    preserved: input.preserved ?? before?.preserved ?? '',
    preserved_from: input.preservedFrom !== undefined ? input.preservedFrom : (before?.preserved_from ?? null),
    inspector_attended_at: input.inspectorAttendedAt !== undefined ? input.inspectorAttendedAt : (before?.inspector_attended_at ?? null),
    inspector_name: input.inspectorName ?? before?.inspector_name ?? '',
    released_at: input.releasedAt !== undefined ? input.releasedAt : (before?.released_at ?? null),
    released_how: input.releasedHow ?? before?.released_how ?? '',
    released_note: input.releasedNote ?? before?.released_note ?? '',
    assist_actions: input.assistActions ?? before?.assist_actions ?? '',
  };
  const fields = Object.keys(v).filter((k) => (v as any)[k] !== (before ? before[k] : k.endsWith('_at') || k.endsWith('_from') ? null : ''));
  await runW2(
    db,
    [
      failIfStmt(db, a.companyId, "EXISTS (SELECT 1 FROM whs_incidents WHERE company_id = ? AND id = ? AND status = 'closed')", [a.companyId, i.id]),
      db
        .prepare(
          `INSERT INTO whs_incident_preservation (company_id, incident_id, preserved, preserved_from, inspector_attended_at, inspector_name, released_at, released_how, released_note, assist_actions, updated_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(company_id, incident_id) DO UPDATE SET preserved = excluded.preserved, preserved_from = excluded.preserved_from, inspector_attended_at = excluded.inspector_attended_at, inspector_name = excluded.inspector_name, released_at = excluded.released_at, released_how = excluded.released_how, released_note = excluded.released_note, assist_actions = excluded.assist_actions, updated_by = excluded.updated_by, updated_at = excluded.updated_at`,
        )
        .bind(a.companyId, i.id, v.preserved, v.preserved_from, v.inspector_attended_at, v.inspector_name, v.released_at, v.released_how, v.released_note, v.assist_actions, a.userId, t, t),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'incident.preservation', entityType: 'incident', entityId: i.id, summary: `${i.number}: site preservation record ${before ? 'changed' : 'started'}${fields.length ? ` (${fields.join(', ')})` : ''}`, before: before ? Object.fromEntries(fields.map((f) => [f, before[f]])) : undefined, after: Object.fromEntries(fields.map((f) => [f, (v as any)[f]])), at: t }),
    ],
    { guard: `${i.number} was closed meanwhile: its preservation record is kept as it was` },
  );
  const r = await db.prepare('SELECT * FROM whs_incident_preservation WHERE company_id = ? AND incident_id = ?').bind(a.companyId, i.id).first<any>();
  return c.json({ preservation: preservationDTO(r) });
});

// ------------------------------------------------------------------ people of an incident

const zPersonInput = z.object({
  userId: zId.nullable().optional(),
  name: zText(200).optional(),
  involvement: zKind(INVOLVEMENT, 'involvement').optional(),
  employer: zKind(EMPLOYER_KINDS, 'employer').optional(),
  employerSupplierId: zId.nullable().optional(),
  employerName: zText(200).optional(),
  outcome: zKind(OUTCOMES, 'outcome').optional(),
  bodyPart: zText(200).optional(),
  injuryNature: zText(300).optional(),
  codes: z.object({ nature: zText(20).optional(), location: zText(20).optional(), mechanism: zText(20).optional(), agency: zText(20).optional(), breakdown: zText(20).optional() }).optional(),
  address: zText(300).optional(),
  ageAtInjury: z.number().int().min(0).max(120).nullable().optional(),
  occupation: zText(200).optional(),
  industry: zText(200).optional(),
  insurerReportedOn: zDate.optional(),
});

/** Codes must be the company's own, from its code lists (none is seeded). */
async function checkCodes(db: D1Database, companyId: string, codes: Record<string, string | undefined> | undefined) {
  for (const [list, code] of Object.entries(codes ?? {})) {
    if (!code) continue;
    if (!Object.hasOwn(CODE_LISTS, list)) throw new HttpError(400, 'Use the company’s code lists');
    if (!(await db.prepare('SELECT 1 FROM whs_code_lists WHERE company_id = ? AND list = ? AND code = ? AND archived_at IS NULL').bind(companyId, list, code).first())) throw new HttpError(400, `${code} is not in the company’s list "${WHS_KIND_LABEL(CODE_LISTS, list)}"`);
  }
}

/**
 * A person's outcome more serious than the incident's classification. While the incident can still be classified, it is
 * refused: the classification is raised with Classify on the incident (which works out whether it is serious, alerts and
 * checks the notification rules again, and records the revision), then the person is added. It is never changed from
 * here. Once the incident is past classification (corrective action or verification), the person's own outcome is kept
 * as it was, and the history says it is more serious than the incident's classification (the words returned).
 */
const CLASSIFIABLE = ['reported', 'immediate_response', 'classified'];
function outcomeWarning(incident: any, outcome: string | undefined): string {
  if (!outcome) return '';
  if (OUTCOME_ORDER.indexOf(outcome) <= OUTCOME_ORDER.indexOf(incident.outcome)) return '';
  const words = `outcome (${WHS_KIND_LABEL(OUTCOMES, outcome)}) is more serious than the incident’s classification (${WHS_KIND_LABEL(OUTCOMES, incident.outcome)})`;
  if (CLASSIFIABLE.includes(incident.status)) throw new HttpError(409, `This person’s ${words}. Raise the incident’s classification with Classify first, then add this person.`, { code: 'CLASSIFY_FIRST' });
  return `; their ${words}, which can no longer be changed at this stage`;
}

async function jurisdictionInput(db: D1Database, a: WhsAccess, i: any, input: z.infer<typeof zPersonInput>, today: string) {
  const allowed = (await personFields(db, a.companyId, i.site_id, today)).fields;
  const given = { address: input.address, age_at_injury: input.ageAtInjury, occupation: input.occupation, industry: input.industry, insurer_reported_on: input.insurerReportedOn };
  const keyOf: Record<string, string> = { address: 'address', age_at_injury: 'age_at_injury', occupation: 'occupation', industry: 'industry', insurer_reported_on: 'insurer_reported_on' };
  for (const [k, v] of Object.entries(given)) {
    if (v === undefined || v === null || v === '') continue;
    if (!allowed.includes(keyOf[k])) throw new HttpError(400, `${WHS_KIND_LABEL(PERSON_FIELDS, keyOf[k])} is asked for only where the site’s jurisdiction adds it`);
  }
  if (input.insurerReportedOn) notFuture(input.insurerReportedOn, today, 'The date reported to the insurer');
  return given;
}

incidentRecordRoutes.post('/c/:company/incidents/:id/people', async (c) => {
  const a = await requireWhs(c, 'assess');
  const db = c.env.DB;
  const today = todayFrom(c.req.query('today'));
  const i = await loadIncident(db, a, c.req.param('id'));
  if (i.status === 'closed') throw new HttpError(409, `${i.number} is closed`);
  const input = await body(c, zPersonInput);
  const who = await personOrName(db, a, input.userId, input.name, 'The person');
  if (input.employerSupplierId) await assertSupplier(db, a.companyId, input.employerSupplierId, 'The employer');
  await checkCodes(db, a.companyId, input.codes);
  const j = await jurisdictionInput(db, a, i, input, today);
  const mismatch = outcomeWarning(i, input.outcome);
  const id = newId();
  const insert = async () => {
    const seq = await nextSeq(db, 'whs_incident_people', 'incident_id', a.companyId, i.id);
    const t = now();
    await runW2(
      db,
      [
        failIfStmt(db, a.companyId, "EXISTS (SELECT 1 FROM whs_incidents WHERE company_id = ? AND id = ? AND status = 'closed')", [a.companyId, i.id]),
        db
          .prepare(
            `INSERT INTO whs_incident_people (id, company_id, incident_id, seq, person_user_id, person_name, involvement, employer, employer_supplier_id, employer_name, outcome, body_part, injury_nature, code_nature, code_location, code_mechanism, code_agency, code_breakdown, address, age_at_injury, occupation, industry, insurer_reported_on, created_by, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .bind(id, a.companyId, i.id, seq, who.userId, who.name, input.involvement ?? 'injured', input.employer ?? 'company', input.employerSupplierId ?? null, input.employerName ?? '', input.outcome ?? 'none', input.bodyPart ?? '', input.injuryNature ?? '', input.codes?.nature ?? '', input.codes?.location ?? '', input.codes?.mechanism ?? '', input.codes?.agency ?? '', input.codes?.breakdown ?? '', j.address ?? '', j.age_at_injury ?? null, j.occupation ?? '', j.industry ?? '', j.insurer_reported_on ?? null, a.userId, t, t),
        eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'incident.person_added', entityType: 'incident_person', entityId: id, summary: `${i.number}: person ${seq} added (${WHS_KIND_LABEL(INVOLVEMENT, input.involvement ?? 'injured').toLowerCase()})${mismatch}`, at: t }),
      ],
      { guard: `${i.number} was closed meanwhile` },
    );
  };
  try {
    await insert();
  } catch (e) {
    if (/UNIQUE constraint failed: whs_incident_people/i.test(String((e as Error)?.message ?? e))) await insert();
    else throw e;
  }
  const p = await db.prepare(`${PEOPLE_SELECT} WHERE p.company_id = ? AND p.id = ?`).bind(a.companyId, id).first<any>();
  return c.json(personDTO(p, true), 201);
});

async function loadPerson(db: D1Database, a: WhsAccess, incidentId: string, pid: string) {
  const p = await db.prepare(`${PEOPLE_SELECT} WHERE p.company_id = ? AND p.incident_id = ? AND p.id = ?`).bind(a.companyId, incidentId, pid).first<any>();
  if (!p) throw notFound('Person of the incident');
  return p;
}

incidentRecordRoutes.patch('/c/:company/incidents/:id/people/:pid', async (c) => {
  const a = await requireWhs(c, 'assess');
  const db = c.env.DB;
  const today = todayFrom(c.req.query('today'));
  const i = await loadIncident(db, a, c.req.param('id'));
  if (i.status === 'closed') throw new HttpError(409, `${i.number} is closed`);
  const p = await loadPerson(db, a, i.id, c.req.param('pid'));
  if (p.removed_at) throw new HttpError(409, 'This person was removed from the incident');
  const input = await body(c, zPersonInput.omit({ userId: true, name: true }).partial());
  if (input.employerSupplierId) await assertSupplier(db, a.companyId, input.employerSupplierId, 'The employer');
  await checkCodes(db, a.companyId, input.codes);
  const j = await jurisdictionInput(db, a, i, input as any, today);
  const mismatch = outcomeWarning(i, input.outcome);
  const cols: Record<string, unknown> = {
    involvement: input.involvement,
    employer: input.employer,
    employer_supplier_id: input.employerSupplierId,
    employer_name: input.employerName,
    outcome: input.outcome,
    body_part: input.bodyPart,
    injury_nature: input.injuryNature,
    code_nature: input.codes?.nature,
    code_location: input.codes?.location,
    code_mechanism: input.codes?.mechanism,
    code_agency: input.codes?.agency,
    code_breakdown: input.codes?.breakdown,
    address: j.address,
    age_at_injury: j.age_at_injury,
    occupation: j.occupation,
    industry: j.industry,
    insurer_reported_on: j.insurer_reported_on,
  };
  const fields = Object.keys(cols).filter((k) => cols[k] !== undefined && cols[k] !== p[k]);
  if (!fields.length) return c.json(personDTO(p, true));
  const t = now();
  await runW2(
    db,
    [
      failIfStmt(db, a.companyId, "EXISTS (SELECT 1 FROM whs_incidents WHERE company_id = ? AND id = ? AND status = 'closed')", [a.companyId, i.id]),
      db.prepare(`UPDATE whs_incident_people SET ${fields.map((f) => `${f} = ?`).join(', ')}, updated_at = ? WHERE company_id = ? AND id = ?`).bind(...fields.map((f) => cols[f]), t, a.companyId, p.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'incident.person_changed', entityType: 'incident_person', entityId: p.id, summary: `${i.number}: person ${p.seq} changed (${fields.join(', ')})${mismatch}`, at: t }),
    ],
    { guard: `${i.number} was closed meanwhile` },
  );
  return c.json(personDTO(await loadPerson(db, a, i.id, p.id), true));
});

incidentRecordRoutes.post('/c/:company/incidents/:id/people/:pid/remove', async (c) => {
  const a = await requireWhs(c, 'assess');
  const db = c.env.DB;
  const i = await loadIncident(db, a, c.req.param('id'));
  if (i.status === 'closed') throw new HttpError(409, `${i.number} is closed`);
  const p = await loadPerson(db, a, i.id, c.req.param('pid'));
  const input = await body(c, z.object({ reason: zLong(1000).min(3, 'Say why the person is removed') }));
  const t = now();
  const res = await runW2(db, [db.prepare('UPDATE whs_incident_people SET removed_at = ?, removed_by = ?, removed_reason = ?, updated_at = ? WHERE company_id = ? AND id = ? AND removed_at IS NULL').bind(t, a.userId, input.reason, t, a.companyId, p.id)]);
  if (!res[0].meta.changes) throw new HttpError(409, 'This person was already removed');
  await db.batch([eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'incident.person_removed', entityType: 'incident_person', entityId: p.id, summary: `${i.number}: person ${p.seq} removed: ${input.reason}`, at: t })]);
  return c.json(personDTO(await loadPerson(db, a, i.id, p.id), true));
});

// ------------------------------------------------------------------ per-person health (health officers only)

const HEALTH_FIELDS = ['treatment', 'provider', 'referred_to', 'medical_document', 'medical_document_on', 'injury_management', 'rtw_coordinator', 'days_lost', 'restrictions', 'notes'] as const;

function healthDTO(h: any) {
  if (!h) return null;
  return { treatment: h.treatment, provider: h.provider, referredTo: h.referred_to, medicalDocument: !!h.medical_document, medicalDocumentOn: h.medical_document_on, injuryManagement: !!h.injury_management, rtwCoordinator: h.rtw_coordinator, daysLost: h.days_lost, restrictions: h.restrictions, notes: h.notes, updatedAt: h.updated_at };
}

incidentRecordRoutes.get('/c/:company/incidents/:id/people/:pid/health', async (c) => {
  const a = await requireWhs(c, 'health');
  const db = c.env.DB;
  const i = await loadIncident(db, a, c.req.param('id'));
  const p = await loadPerson(db, a, i.id, c.req.param('pid'));
  const h = await db.prepare('SELECT * FROM whs_incident_people_health WHERE company_id = ? AND person_id = ?').bind(a.companyId, p.id).first<any>();
  return c.json({ health: healthDTO(h), retention: retentionOf('person_health') });
});

incidentRecordRoutes.put('/c/:company/incidents/:id/people/:pid/health', async (c) => {
  const a = await requireWhs(c, 'health');
  const db = c.env.DB;
  const i = await loadIncident(db, a, c.req.param('id'));
  const p = await loadPerson(db, a, i.id, c.req.param('pid'));
  const input = await body(
    c,
    z.object({
      treatment: zLong(5000).optional(),
      provider: zText(300).optional(),
      referredTo: zText(300).optional(),
      medicalDocument: z.boolean().optional(),
      medicalDocumentOn: zDate.optional(),
      injuryManagement: z.boolean().optional(),
      rtwCoordinator: zText(200).optional(),
      daysLost: z.number().int().min(0).max(3650).nullable().optional(),
      restrictions: zLong(3000).optional(),
      notes: zLong(5000).optional(),
    }),
  );
  notFuture(input.medicalDocumentOn, todayFrom(c.req.query('today')), 'The date of the medical document');
  const before = await db.prepare('SELECT * FROM whs_incident_people_health WHERE company_id = ? AND person_id = ?').bind(a.companyId, p.id).first<any>();
  const v: Record<string, unknown> = {
    treatment: input.treatment ?? before?.treatment ?? '',
    provider: input.provider ?? before?.provider ?? '',
    referred_to: input.referredTo ?? before?.referred_to ?? '',
    medical_document: input.medicalDocument === undefined ? (before?.medical_document ?? 0) : input.medicalDocument ? 1 : 0,
    medical_document_on: input.medicalDocumentOn !== undefined ? input.medicalDocumentOn : (before?.medical_document_on ?? null),
    injury_management: input.injuryManagement === undefined ? (before?.injury_management ?? 0) : input.injuryManagement ? 1 : 0,
    rtw_coordinator: input.rtwCoordinator ?? before?.rtw_coordinator ?? '',
    days_lost: input.daysLost !== undefined ? input.daysLost : (before?.days_lost ?? null),
    restrictions: input.restrictions ?? before?.restrictions ?? '',
    notes: input.notes ?? before?.notes ?? '',
  };
  const fields = HEALTH_FIELDS.filter((f) => (before ? v[f] !== before[f] : v[f] !== '' && v[f] !== null && v[f] !== 0));
  const t = now();
  await runW2(db, [
    db
      .prepare(
        `INSERT INTO whs_incident_people_health (company_id, person_id, incident_id, treatment, provider, referred_to, medical_document, medical_document_on, injury_management, rtw_coordinator, days_lost, restrictions, notes, created_by, updated_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(company_id, person_id) DO UPDATE SET treatment = excluded.treatment, provider = excluded.provider, referred_to = excluded.referred_to, medical_document = excluded.medical_document, medical_document_on = excluded.medical_document_on, injury_management = excluded.injury_management, rtw_coordinator = excluded.rtw_coordinator, days_lost = excluded.days_lost, restrictions = excluded.restrictions, notes = excluded.notes, updated_by = excluded.updated_by, updated_at = excluded.updated_at`,
      )
      .bind(a.companyId, p.id, i.id, v.treatment, v.provider, v.referred_to, v.medical_document, v.medical_document_on, v.injury_management, v.rtw_coordinator, v.days_lost, v.restrictions, v.notes, a.userId, a.userId, t, t),
    // health information: the history names the fields changed, never their values
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'person_health.saved', entityType: 'person_health', entityId: i.id, summary: `${i.number}: confidential health details of person ${p.seq} saved${fields.length ? ` (${fields.join(', ')})` : ''}`, after: { fields }, at: t }),
  ]);
  const h = await db.prepare('SELECT * FROM whs_incident_people_health WHERE company_id = ? AND person_id = ?').bind(a.companyId, p.id).first<any>();
  return c.json({ health: healthDTO(h) });
});

// ------------------------------------------------------------------ reports

incidentRecordRoutes.get('/c/:company/incident-records', async (c) => {
  const a = await requireWhs(c, 'view');
  const db = c.env.DB;
  const today = todayFrom(c.req.query('today'));
  const from = c.req.query('from') ?? '0000-01-01';
  const to = c.req.query('to') ?? '9999-12-31';
  const rows = await db
    .prepare(
      `SELECT n.*, i.number, i.title, i.confidential, i.site_id,
         EXISTS (SELECT 1 FROM whs_notice_followups f WHERE f.company_id = n.company_id AND f.notice_id = n.id AND f.kind = 'written_requested') AS asked,
         EXISTS (SELECT 1 FROM whs_notice_followups f WHERE f.company_id = n.company_id AND f.notice_id = n.id AND f.kind = 'written_sent') AS sent
       FROM whs_reg_notices n JOIN whs_incidents i ON i.company_id = n.company_id AND i.id = n.incident_id
       WHERE n.company_id = ? AND n.status = 'submitted' ${a.can.confidential ? '' : 'AND i.confidential = 0'} ORDER BY n.submitted_at DESC LIMIT 1000`,
    )
    .bind(a.companyId)
    .all<any>();
  const list = [];
  for (const n of rows.results) {
    const date = isoDate(n.submitted_at);
    if (date < from || date > to) continue;
    const given = noticeGiven(n.method);
    const ret = retentionOf('notifiable_incident', { start: date, packs: await sitePacks(db, a.companyId, n.site_id) });
    list.push({ incidentId: n.incident_id, number: n.number, title: n.title, regulator: n.regulator, noticeDate: date, given, givenLabel: given ? WHS_KIND_LABEL(NOTICE_GIVEN, given) : '', keptUntil: ret.until, retention: ret.text, writtenAwaited: !!n.asked && !n.sent });
  }
  if (c.req.query('format') === 'csv') {
    const { csvResponse } = await import('../erp/util');
    return csvResponse(`whs-notifiable-incidents-${today}`, [['Incident', 'Title', 'Regulator', 'Notice date', 'How notice was given', 'Kept at least until', 'Written notice awaited'], ...list.map((x) => [x.number, x.title, x.regulator, x.noticeDate, x.givenLabel, x.retention, x.writtenAwaited ? 'yes' : 'no'])]);
  }
  return c.json({ records: list });
});

incidentRecordRoutes.get('/c/:company/incident-records/injury-register', async (c) => {
  const a = await requireWhs(c, 'assess');
  const db = c.env.DB;
  const today = todayFrom(c.req.query('today'));
  const siteId = c.req.query('siteId') ?? '';
  const site = await db.prepare('SELECT id, name FROM mt_sites WHERE company_id = ? AND id = ?').bind(a.companyId, siteId).first<{ id: string; name: string }>();
  if (!site) throw new HttpError(400, 'Choose one of this company’s sites');
  const fields = await personFields(db, a.companyId, site.id, today);
  if (!fields.fields.length) throw new HttpError(409, 'The site’s jurisdiction adds no register of injuries fields');
  const rows = await db
    .prepare(`SELECT p.*, i.number, i.occurred_date, i.title, s.legal_name AS employer_supplier_name FROM whs_incident_people p JOIN whs_incidents i ON i.company_id = p.company_id AND i.id = p.incident_id LEFT JOIN erp_suppliers s ON s.company_id = p.company_id AND s.id = p.employer_supplier_id WHERE p.company_id = ? AND i.site_id = ? AND p.removed_at IS NULL ${a.can.confidential ? '' : 'AND i.confidential = 0'} ORDER BY i.occurred_date, p.seq`)
    .bind(a.companyId, site.id)
    .all<any>();
  const list = rows.results.map((p) => ({ incident: p.number, date: p.occurred_date, ...personDTO(p, true) }));
  if (c.req.query('format') === 'csv') {
    const { csvResponse } = await import('../erp/util');
    return csvResponse(`whs-register-of-injuries-${today}`, [['Incident', 'Date', 'Name', 'Involvement', 'Employer', 'Outcome', 'Body part', 'Nature', ...fields.fields.map((f) => WHS_KIND_LABEL(PERSON_FIELDS, f))], ...list.map((x: any) => [x.incident, x.date, x.name, x.involvementLabel, x.employerName || x.employerLabel, x.outcomeLabel, x.bodyPart, x.injuryNature, ...fields.fields.map((f) => String((x as any)[{ address: 'address', age_at_injury: 'ageAtInjury', occupation: 'occupation', industry: 'industry', insurer_reported_on: 'insurerReportedOn' }[f]!] ?? ''))])]);
  }
  return c.json({ site, fields: fields.fields, references: fields.references, people: list });
});

incidentRecordRoutes.get('/c/:company/incident-records/coding', async (c) => {
  const a = await requireWhs(c, 'view');
  const db = c.env.DB;
  const from = c.req.query('from') ?? '0000-01-01';
  const to = c.req.query('to') ?? '9999-12-31';
  const out: Record<string, { code: string; label: string; count: number }[]> = {};
  for (const list of Object.keys(CODE_LISTS)) {
    const rows = await db
      .prepare(`SELECT p.code_${list} AS code, COUNT(*) AS n, cl.label FROM whs_incident_people p JOIN whs_incidents i ON i.company_id = p.company_id AND i.id = p.incident_id LEFT JOIN whs_code_lists cl ON cl.company_id = p.company_id AND cl.list = ? AND cl.code = p.code_${list} WHERE p.company_id = ? AND p.removed_at IS NULL AND p.code_${list} <> '' AND i.occurred_date BETWEEN ? AND ? GROUP BY p.code_${list} ORDER BY n DESC`)
      .bind(list, a.companyId, from, to)
      .all<any>();
    // counts only: no names
    out[list] = rows.results.map((r) => ({ code: r.code, label: r.label ?? '', count: Number(r.n) }));
  }
  return c.json({ coding: out });
});

// ------------------------------------------------------------------ files

/** Files of a person of an incident's health details (kind person_health): health officers only. */
export async function incidentPersonFileAccess(db: D1Database, a: WhsAccess, _kind: W2FileKind, id: string, _write: boolean): Promise<FileTarget> {
  assertWhs(a, 'health');
  const p = await db.prepare('SELECT p.seq, i.number FROM whs_incident_people p JOIN whs_incidents i ON i.company_id = p.company_id AND i.id = p.incident_id WHERE p.company_id = ? AND p.id = ?').bind(a.companyId, id).first<any>();
  if (!p) throw notFound('Person of the incident');
  return { label: `the confidential health record of person ${p.seq} of ${p.number}`, entity: 'person_health', locked: false };
}
