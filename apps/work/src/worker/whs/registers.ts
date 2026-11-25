// BIZOMAT WHS, Release W2, stream A: the registers' foundation (docs/whs/design/design-w2.md, sections 3 F and 6.1).
//
//   GET  /c/:company/registers                     the Registers overview: counts, due, missing, references (view)
//   GET  /c/:company/safety-info?siteId=           Safety information by site, for every person in the company
//   GET  /c/:company/reviews, POST /reviews        reviews of a register record (append-only)
//   POST /c/:company/copies                        copies given of an asbestos register or plan or an emergency plan
//   POST /c/:company/label-checks                  label and sign checks
//   GET  /c/:company/qr?for=<kind>:<id>            a QR code holding the ERP address (opening it needs sign-in)
//   PUT  /c/:company/settings/registers            the register intervals (WHS managers)
//   PUT  /c/:company/warehouse-sites/:warehouseId  which site an Inventory warehouse is at (WHS managers)
//   GET, POST /c/:company/code-lists, PATCH /code-lists/:id   the company's code lists (archived, never deleted)
//
// The overview never shows a score, a percentage or a compliance word: counts, what is due by the company's own
// intervals, what is missing, and the references read (each Not verified). Safety information is read only and never
// holds quantities on hand or health information.
import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, newId, notFound, now } from '../lib/util';
import { qrSvg } from '../erp/qr';
import { assertWhs, requireWhs, type WhsAccess } from './access';
import { CODE_LISTS, COPY_KINDS, COPY_METHODS, COPY_PURPOSES, LABEL_KINDS, LABEL_RESULTS, PLAN_PROCEDURES, PLAN_ROLES, REGISTER_INTERVALS, RETENTION, REVIEW_KINDS, REVIEW_TRIGGERS_BY_KIND, addMonths, intervalsOf, type RegisterInterval } from './lists-w2';
import { WHS_KIND_LABEL, copiesOf, eventStmt, registerIntervals, reviewsOf, todayFrom, zDate, zKind, zLong, zText } from './util';
import { assertSite, assertSupplier, notFuture, personOrName, runW2 } from './w2';
import { SITE_OF_PLACE } from './reminders';

export { REGISTER_INTERVALS } from './lists-w2';

export const registerRoutes = new Hono<AppEnv>();

const zId = z.string().max(64);

/** The registers of later releases, labelled Planned on the overview (never shown as working). */
const PLANNED = ['Inspections and audits', 'Procedures and SWMS acknowledgement', 'Permits to work', 'Contractors and visitors', 'Training and licences', 'Plant and equipment', 'PPE', 'Safety committees', 'Health surveillance', 'The obligations register'];

const n = (r: any, k = 'n') => Number(r?.[k] ?? 0);

// ------------------------------------------------------------------ the overview

registerRoutes.get('/c/:company/registers', async (c) => {
  const a = await requireWhs(c, 'view');
  const db = c.env.DB;
  const today = todayFrom(c.req.query('today'));
  const iv = await registerIntervals(db, a.companyId);
  const before = (months: number) => addMonths(today, -months);
  const [chem, chemNoSds, chemReview, chemRegReview, sdsOld, asb, asbReview, asbNoPlan, asbPlanReview, plans, sitesNoPlan, planReview, drillsDue, aiders, sitesNoAider, renewals, kits, kitsDue, talks, consults, people, sites] = await db.batch([
    db.prepare("SELECT COUNT(*) AS n FROM whs_chemicals WHERE company_id = ? AND status = 'active'").bind(a.companyId),
    db.prepare("SELECT COUNT(*) AS n FROM whs_chemicals x WHERE x.company_id = ? AND x.status = 'active' AND NOT EXISTS (SELECT 1 FROM erp_sds s WHERE s.company_id = x.company_id AND s.status = 'current' AND ((x.product_id IS NOT NULL AND s.product_id = x.product_id) OR (x.product_id IS NULL AND s.chemical_id = x.id)))").bind(a.companyId),
    db.prepare("SELECT COUNT(*) AS n FROM whs_chemicals x WHERE x.company_id = ? AND x.status = 'active' AND COALESCE((SELECT MAX(r.reviewed_on) FROM whs_reviews r WHERE r.company_id = x.company_id AND r.entity_type = 'chemical' AND r.entity_id = x.id), x.added_on) <= ?").bind(a.companyId, before(iv.chemicalReviewMonths)),
    db
      .prepare(
        `SELECT COUNT(*) AS n FROM (SELECT st.id, COALESCE((SELECT MAX(v.reviewed_on) FROM whs_reviews v WHERE v.company_id = st.company_id AND v.entity_type = 'chemical_register' AND v.entity_id = st.id), MIN(x.added_on)) AS base
           FROM whs_chemicals x JOIN whs_chemical_places pl ON pl.company_id = x.company_id AND pl.chemical_id = x.id AND pl.removed_at IS NULL
           JOIN mt_sites st ON st.company_id = x.company_id AND st.id = ${SITE_OF_PLACE}
          WHERE x.company_id = ? AND x.status = 'active' GROUP BY st.id) WHERE base <= ?`,
      )
      .bind(a.companyId, before(iv.chemicalRegisterReviewMonths)),
    db.prepare("SELECT COUNT(DISTINCT s.id) AS n FROM whs_chemicals x JOIN erp_sds s ON s.company_id = x.company_id AND s.status = 'current' AND ((x.product_id IS NOT NULL AND s.product_id = x.product_id) OR (x.product_id IS NULL AND s.chemical_id = x.id)) WHERE x.company_id = ? AND x.status = 'active' AND COALESCE(s.issue_date, s.obtained_on) <= ?").bind(a.companyId, before(iv.sdsAgeMonths)),
    db.prepare("SELECT COUNT(*) AS n, SUM((SELECT COUNT(*) FROM whs_asbestos_items i WHERE i.company_id = r.company_id AND i.register_id = r.id AND i.status <> 'removed')) AS present FROM whs_asbestos_registers r WHERE r.company_id = ? AND r.status = 'active'").bind(a.companyId),
    db.prepare("SELECT COUNT(*) AS n FROM whs_asbestos_registers r WHERE r.company_id = ? AND r.status = 'active' AND COALESCE((SELECT MAX(v.reviewed_on) FROM whs_reviews v WHERE v.company_id = r.company_id AND v.entity_type = 'asbestos_register' AND v.entity_id = r.id), date(r.created_at / 1000, 'unixepoch')) <= ?").bind(a.companyId, before(iv.asbestosRegisterReviewMonths)),
    db.prepare("SELECT COUNT(*) AS n FROM whs_asbestos_registers r WHERE r.company_id = ? AND r.status = 'active' AND r.amp_doc_id IS NULL AND EXISTS (SELECT 1 FROM whs_asbestos_items i WHERE i.company_id = r.company_id AND i.register_id = r.id AND i.status <> 'removed')").bind(a.companyId),
    db.prepare("SELECT COUNT(*) AS n FROM whs_asbestos_registers r WHERE r.company_id = ? AND r.status = 'active' AND r.amp_doc_id IS NOT NULL AND COALESCE((SELECT MAX(v.reviewed_on) FROM whs_reviews v WHERE v.company_id = r.company_id AND v.entity_type = 'asbestos_plan' AND v.entity_id = r.id), date(r.created_at / 1000, 'unixepoch')) <= ?").bind(a.companyId, before(iv.asbestosPlanReviewMonths)),
    db.prepare("SELECT COUNT(*) AS n FROM whs_emergency_plans WHERE company_id = ? AND status = 'active'").bind(a.companyId),
    db.prepare("SELECT COUNT(*) AS n FROM mt_sites s WHERE s.company_id = ? AND NOT EXISTS (SELECT 1 FROM whs_emergency_plans p WHERE p.company_id = s.company_id AND p.site_id = s.id AND p.status = 'active')").bind(a.companyId),
    db.prepare("SELECT COUNT(*) AS n FROM whs_emergency_plans p WHERE p.company_id = ? AND p.status = 'active' AND COALESCE((SELECT MAX(v.reviewed_on) FROM whs_reviews v WHERE v.company_id = p.company_id AND v.entity_type = 'emergency_plan' AND v.entity_id = p.id), date(p.activated_at / 1000, 'unixepoch')) <= ?").bind(a.companyId, before(iv.emergencyPlanReviewMonths)),
    db.prepare("SELECT COUNT(*) AS n FROM whs_emergency_plans p WHERE p.company_id = ? AND p.status = 'active' AND COALESCE((SELECT MAX(d.held_on) FROM whs_drills d WHERE d.company_id = p.company_id AND d.plan_id = p.id), '0000-00-00') <= date(?, '-' || COALESCE(p.drill_months, ?) || ' months')").bind(a.companyId, today, iv.drillMonths),
    db.prepare("SELECT COUNT(*) AS n FROM whs_first_aiders WHERE company_id = ? AND status = 'active'").bind(a.companyId),
    db.prepare("SELECT COUNT(*) AS n FROM mt_sites s WHERE s.company_id = ? AND NOT EXISTS (SELECT 1 FROM whs_first_aiders f WHERE f.company_id = s.company_id AND f.site_id = s.id AND f.status = 'active')").bind(a.companyId),
    db.prepare("SELECT COUNT(*) AS n FROM whs_first_aiders WHERE company_id = ? AND status = 'active' AND ((cpr_on IS NOT NULL AND cpr_on <= ?) OR (attained_on IS NOT NULL AND attained_on <= ?))").bind(a.companyId, before(iv.cprMonths), before(iv.firstAidRenewalMonths)),
    db.prepare("SELECT COUNT(*) AS n FROM whs_fa_kits WHERE company_id = ? AND status = 'active'").bind(a.companyId),
    db.prepare("SELECT COUNT(*) AS n FROM whs_fa_kits k WHERE k.company_id = ? AND k.status = 'active' AND COALESCE((SELECT MAX(x.checked_on) FROM whs_fa_kit_checks x WHERE x.company_id = k.company_id AND x.kit_id = k.id), '0000-00-00') <= date(?, '-' || COALESCE(k.check_months, ?) || ' months')").bind(a.companyId, today, iv.kitCheckMonths),
    db.prepare("SELECT COUNT(*) AS n FROM whs_talks WHERE company_id = ? AND status = 'open'").bind(a.companyId),
    db.prepare('SELECT COUNT(*) AS n FROM whs_consultations WHERE company_id = ?').bind(a.companyId),
    db.prepare("SELECT COUNT(*) AS n FROM whs_talks WHERE company_id = ? AND status = 'closed'").bind(a.companyId),
    db.prepare('SELECT COUNT(*) AS n FROM mt_sites WHERE company_id = ?').bind(a.companyId),
  ]);
  const r = (x: D1Result) => x.results[0] as any;
  const packs = await db.prepare('SELECT DISTINCT p.code, p.name FROM whs_site_packs sp JOIN whs_packs p ON p.id = sp.pack_id WHERE sp.company_id = ? ORDER BY p.sort').bind(a.companyId).all<{ code: string; name: string }>();
  const ref = (kind: keyof typeof RETENTION) => (RETENTION[kind].reference ? `${RETENTION[kind].reference} (Not verified)` : '');
  return c.json({
    registers: [
      { key: 'chemicals', label: 'Hazardous chemicals', link: 'chemicals', counts: { entries: n(r(chem)) }, due: [{ what: 'Control reviews due', count: n(r(chemReview)) }, { what: 'Site registers due for review', count: n(r(chemRegReview)) }, { what: 'Safety data sheets to look at again (older than the company’s age)', count: n(r(sdsOld)) }], missing: [{ what: 'Entries with no current safety data sheet', count: n(r(chemNoSds)) }], references: [ref('chemical')] },
      { key: 'asbestos', label: 'Asbestos', link: 'asbestos', counts: { registers: n(r(asb)), entriesPresent: n(r(asb), 'present') }, due: [{ what: 'Register reviews due', count: n(r(asbReview)) }, { what: 'Management plan reviews due', count: n(r(asbPlanReview)) }], missing: [{ what: 'Registers with entries and no management plan linked', count: n(r(asbNoPlan)) }], references: [ref('asbestos_register')] },
      { key: 'emergency', label: 'Emergency plans', link: 'emergency', counts: { plansInUse: n(r(plans)) }, due: [{ what: 'Drills due', count: n(r(drillsDue)) }, { what: 'Plan reviews due', count: n(r(planReview)) }], missing: [{ what: 'Sites with no plan in use', count: n(r(sitesNoPlan)) }], references: [ref('emergency_plan')] },
      { key: 'first-aid', label: 'First aid', link: 'first-aid', counts: { firstAiders: n(r(aiders)), kits: n(r(kits)) }, due: [{ what: 'Kit checks due', count: n(r(kitsDue)) }, { what: 'First aider qualifications or CPR due', count: n(r(renewals)) }], missing: [{ what: 'Sites with no appointed first aider', count: n(r(sitesNoAider)) }], references: [ref('first_aider'), ref('fa_kit')] },
      { key: 'consultation', label: 'Consultation and talks', link: 'consultation', counts: { consultations: n(r(consults)), talksOpen: n(r(talks)), talksClosed: n(r(people)) }, due: [], missing: [], references: [ref('consultation')] },
    ],
    sites: n(r(sites)),
    jurisdictions: packs.results,
    planned: PLANNED,
    note: 'Counts and due dates follow the company’s own intervals. BIZOMAT does not decide whether anything is adequate, and every reference is Not verified.',
  });
});

// ------------------------------------------------------------------ safety information (everyone)

registerRoutes.get('/c/:company/safety-info', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const sites = await db.prepare('SELECT id, code, name FROM mt_sites WHERE company_id = ? ORDER BY name COLLATE NOCASE').bind(a.companyId).all<{ id: string; code: string; name: string }>();
  const siteId = c.req.query('siteId');
  if (!siteId) return c.json({ sites: sites.results });
  const site = sites.results.find((s) => s.id === siteId);
  if (!site) throw notFound('Site');
  const [plans, aiders, kits, chems, asb] = await db.batch([
    db.prepare("SELECT id, number, title, area, coordinator_name, alarms, numbers, assembly, displayed_at, procedures_json, doc_id FROM whs_emergency_plans WHERE company_id = ? AND site_id = ? AND status = 'active' ORDER BY area").bind(a.companyId, site.id),
    db.prepare("SELECT name, areas, shifts, contact FROM whs_first_aiders WHERE company_id = ? AND site_id = ? AND status = 'active' ORDER BY name").bind(a.companyId, site.id),
    db.prepare("SELECT id, number, location, kind FROM whs_fa_kits WHERE company_id = ? AND site_id = ? AND status = 'active' ORDER BY number").bind(a.companyId, site.id),
    db
      .prepare(
        `SELECT DISTINCT x.id, x.number, COALESCE(p.name, x.name) AS name, s.id AS sds_id, s.signal_word, s.pictograms_json FROM whs_chemicals x
           LEFT JOIN erp_products p ON p.company_id = x.company_id AND p.id = x.product_id
           LEFT JOIN erp_sds s ON s.company_id = x.company_id AND s.status = 'current' AND ((x.product_id IS NOT NULL AND s.product_id = x.product_id) OR (x.product_id IS NULL AND s.chemical_id = x.id))
           JOIN whs_chemical_places pl ON pl.company_id = x.company_id AND pl.chemical_id = x.id AND pl.removed_at IS NULL
          WHERE x.company_id = ? AND x.status = 'active' AND COALESCE(pl.site_id, (SELECT ws.site_id FROM erp_locations l JOIN whs_warehouse_sites ws ON ws.company_id = l.company_id AND ws.warehouse_id = l.warehouse_id WHERE l.company_id = pl.company_id AND l.id = pl.location_id)) = ?
          ORDER BY name COLLATE NOCASE`,
      )
      .bind(a.companyId, site.id),
    db.prepare("SELECT r.id, r.number, r.building, r.none_identified, r.statement_on, r.amp_doc_id FROM whs_asbestos_registers r WHERE r.company_id = ? AND r.site_id = ? AND r.status = 'active' ORDER BY r.building").bind(a.companyId, site.id),
  ]);
  const planList = await Promise.all(
    (plans.results as any[]).map(async (p) => {
      const people = await db.prepare('SELECT role, name, area, contact FROM whs_plan_people WHERE company_id = ? AND plan_id = ? AND removed_at IS NULL ORDER BY role, name').bind(a.companyId, p.id).all<any>();
      let procedures: Record<string, string> = {};
      try {
        procedures = JSON.parse(p.procedures_json || '{}');
      } catch {
        procedures = {};
      }
      return { id: p.id, number: p.number, title: p.title, area: p.area, coordinatorName: p.coordinator_name, alarms: p.alarms, numbers: p.numbers, assembly: p.assembly, displayedAt: p.displayed_at, evacuation: procedures.evacuation ?? '', procedures: Object.fromEntries(Object.keys(PLAN_PROCEDURES).map((k) => [k, procedures[k] ?? ''])), people: people.results.map((x) => ({ role: x.role, roleLabel: WHS_KIND_LABEL(PLAN_ROLES, x.role), name: x.name, area: x.area, contact: x.contact })) };
    }),
  );
  const asbList = await Promise.all(
    (asb.results as any[]).map(async (r) => {
      const items = await db.prepare("SELECT seq, location, material, condition, status, inaccessible FROM whs_asbestos_items WHERE company_id = ? AND register_id = ? AND status <> 'removed' ORDER BY seq").bind(a.companyId, r.id).all<any>();
      return { id: r.id, number: r.number, building: r.building, noneIdentified: !!r.none_identified, statementOn: r.statement_on, hasPlan: !!r.amp_doc_id, items: items.results.map((i) => ({ seq: i.seq, location: i.location, material: i.material, condition: i.condition, status: i.status, inaccessible: !!i.inaccessible })) };
    }),
  );
  const arr = (j: string | null) => {
    try {
      const v = JSON.parse(j || '[]');
      return Array.isArray(v) ? v.map(String) : [];
    } catch {
      return [];
    }
  };
  // read only: no quantities on hand, no health information, no reviewers or copies given
  return c.json({
    sites: sites.results,
    site,
    plans: planList,
    firstAiders: aiders.results,
    kits: kits.results,
    chemicals: (chems.results as any[]).map((x) => ({ id: x.id, number: x.number, name: x.name, hasSds: !!x.sds_id, sdsId: x.sds_id ?? null, signalWord: x.signal_word ?? '', pictograms: arr(x.pictograms_json), sdsUrl: x.sds_id ? `/api/whs/c/${a.companyId}/chemicals/${x.id}/sds/${x.sds_id}/file` : null })),
    asbestos: asbList,
  });
});

// ------------------------------------------------------------------ reviews, copies given, label checks

/** The record a review, copy or label check names must be the company's, of that kind. Returns its label and site. */
async function recordOf(db: D1Database, companyId: string, kind: string, id: string): Promise<{ label: string; siteId: string | null; historyType: string; historyId: string }> {
  const one = async (sql: string) => db.prepare(sql).bind(companyId, id).first<any>();
  switch (kind) {
    case 'chemical': {
      const x = await one('SELECT number FROM whs_chemicals WHERE company_id = ? AND id = ?');
      if (x) return { label: x.number, siteId: null, historyType: 'chemical', historyId: id };
      break;
    }
    case 'chemical_register':
    case 'fa_arrangement': {
      const s = await one('SELECT id, name FROM mt_sites WHERE company_id = ? AND id = ?');
      if (s) return { label: `${kind === 'chemical_register' ? 'the chemicals register of' : 'the first aid arrangements of'} ${s.name}`, siteId: s.id, historyType: kind, historyId: id };
      break;
    }
    case 'asbestos_register':
    case 'asbestos_plan': {
      const x = await one('SELECT number, site_id FROM whs_asbestos_registers WHERE company_id = ? AND id = ?');
      if (x) return { label: kind === 'asbestos_plan' ? `the management plan of ${x.number}` : x.number, siteId: x.site_id, historyType: 'asbestos_register', historyId: id };
      break;
    }
    case 'emergency_plan': {
      const x = await one('SELECT number, site_id FROM whs_emergency_plans WHERE company_id = ? AND id = ?');
      if (x) return { label: x.number, siteId: x.site_id, historyType: 'emergency_plan', historyId: id };
      break;
    }
    case 'asbestos_item': {
      const x = await one('SELECT i.seq, r.number, r.id AS register_id, r.site_id FROM whs_asbestos_items i JOIN whs_asbestos_registers r ON r.company_id = i.company_id AND r.id = i.register_id WHERE i.company_id = ? AND i.id = ?');
      if (x) return { label: `entry ${x.seq} of ${x.number}`, siteId: x.site_id, historyType: 'asbestos_register', historyId: x.register_id };
      break;
    }
  }
  throw new HttpError(400, 'Choose a record of this company');
}

registerRoutes.get('/c/:company/reviews', async (c) => {
  const a = await requireWhs(c, 'view');
  const kind = c.req.query('entityType') ?? '';
  const id = c.req.query('entityId') ?? '';
  if (!Object.hasOwn(REVIEW_KINDS, kind)) throw new HttpError(400, 'Choose a kind of record');
  await recordOf(c.env.DB, a.companyId, kind, id);
  return c.json({ reviews: await reviewsOf(c.env.DB, a.companyId, kind, id) });
});

registerRoutes.post('/c/:company/reviews', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const input = await body(c, z.object({ entityType: zKind(REVIEW_KINDS, 'kind of record'), entityId: zId, reviewedOn: zDate.optional(), trigger: z.string().max(30).optional(), reason: zLong(2000).optional(), hsrConsulted: z.boolean().optional(), consulted: zLong(1000).optional(), outcome: zLong(5000).optional(), changesMade: z.boolean().optional(), contactUserId: zId.nullable().optional(), contactName: zText(200).optional() }));
  const today = todayFrom(c.req.query('today'));
  const reviewedOn = input.reviewedOn ?? today;
  notFuture(reviewedOn, today, 'The review date');
  const trigger = input.trigger ?? 'scheduled';
  const triggers = REVIEW_TRIGGERS_BY_KIND[input.entityType as keyof typeof REVIEW_KINDS];
  if (!Object.hasOwn(triggers, trigger)) throw new HttpError(400, 'Choose why it was reviewed from the list');
  const rec = await recordOf(db, a.companyId, input.entityType, input.entityId);
  const contact = await personOrName(db, a, input.contactUserId, input.contactName, 'The contact person', true);
  const t = now();
  await runW2(db, [
    db
      .prepare('INSERT INTO whs_reviews (id, company_id, entity_type, entity_id, site_id, reviewed_on, review_trigger, reason, hsr_consulted, consulted, outcome, changes_made, contact_user_id, contact_name, reviewed_by, reviewed_by_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(newId(), a.companyId, input.entityType, input.entityId, rec.siteId, reviewedOn, trigger, input.reason ?? '', input.hsrConsulted ? 1 : 0, input.consulted ?? '', input.outcome ?? '', input.changesMade ? 1 : 0, contact.userId, contact.userId ? '' : contact.name, a.userId, a.userName, t),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'register.reviewed', entityType: rec.historyType as any, entityId: rec.historyId, summary: `Review of ${rec.label} recorded (${WHS_KIND_LABEL(triggers, trigger).toLowerCase()})`, at: t }),
  ]);
  return c.json({ reviews: await reviewsOf(db, a.companyId, input.entityType, input.entityId) }, 201);
});

registerRoutes.post('/c/:company/copies', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const input = await body(c, z.object({ entityType: zKind(COPY_KINDS, 'kind of record'), entityId: zId, givenOn: zDate.optional(), purpose: zKind(COPY_PURPOSES, 'purpose'), toSupplierId: zId.nullable().optional(), toName: zText(200).optional(), method: z.union([zKind(COPY_METHODS, 'way it was given'), z.literal('')]).optional(), note: zLong(1000).optional() }));
  const today = todayFrom(c.req.query('today'));
  const givenOn = input.givenOn ?? today;
  notFuture(givenOn, today, 'The date given');
  const rec = await recordOf(db, a.companyId, input.entityType, input.entityId);
  if (input.toSupplierId) await assertSupplier(db, a.companyId, input.toSupplierId, 'Who it was given to');
  else if (!(input.toName ?? '').trim()) throw new HttpError(400, 'Choose a supplier or type who it was given to');
  const t = now();
  await runW2(db, [
    db.prepare('INSERT INTO whs_copies_given (id, company_id, entity_type, entity_id, given_on, purpose, to_supplier_id, to_name, method, note, given_by, given_by_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(newId(), a.companyId, input.entityType, input.entityId, givenOn, input.purpose, input.toSupplierId ?? null, input.toSupplierId ? '' : input.toName!.trim(), input.method ?? '', input.note ?? '', a.userId, a.userName, t),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'register.copy_given', entityType: rec.historyType as any, entityId: rec.historyId, summary: `A copy of ${rec.label} was given (${WHS_KIND_LABEL(COPY_PURPOSES, input.purpose).toLowerCase()}); BIZOMAT sent nothing`, at: t }),
  ]);
  return c.json({ copies: await copiesOf(db, a.companyId, input.entityType, input.entityId) }, 201);
});

registerRoutes.post('/c/:company/label-checks', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const input = await body(c, z.object({ entityType: zKind(LABEL_KINDS, 'kind of record'), entityId: zId, placeId: zId.nullable().optional(), checkedOn: zDate.optional(), result: zKind(LABEL_RESULTS, 'result'), note: zLong(1000).optional() }));
  const today = todayFrom(c.req.query('today'));
  const checkedOn = input.checkedOn ?? today;
  notFuture(checkedOn, today, 'The date checked');
  const rec = await recordOf(db, a.companyId, input.entityType, input.entityId);
  if (input.placeId) {
    if (input.entityType !== 'chemical') throw new HttpError(400, 'A place is named only for a chemical');
    if (!(await db.prepare('SELECT 1 FROM whs_chemical_places WHERE company_id = ? AND chemical_id = ? AND id = ?').bind(a.companyId, input.entityId, input.placeId).first())) throw new HttpError(400, 'Choose a place of this entry');
  }
  if (input.result === 'missing' && !(input.note ?? '').trim()) throw new HttpError(400, 'Say what is missing or unreadable');
  const t = now();
  await runW2(db, [
    db.prepare('INSERT INTO whs_label_checks (id, company_id, entity_type, entity_id, place_id, checked_on, result, note, checked_by, checked_by_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(newId(), a.companyId, input.entityType, input.entityId, input.placeId ?? null, checkedOn, input.result, input.note ?? '', a.userId, a.userName, t),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'register.label_check', entityType: rec.historyType as any, entityId: rec.historyId, summary: `Labels of ${rec.label} checked: ${WHS_KIND_LABEL(LABEL_RESULTS, input.result).toLowerCase()}`, at: t }),
  ]);
  return c.json({ ok: true }, 201);
});

// ------------------------------------------------------------------ QR labels (the ERP address; opening it needs sign-in)

const QR_KINDS: Record<string, { table: string; label: (r: any) => string; path: (id: string) => string; column: string }> = {
  kit: { table: 'whs_fa_kits', column: 'number', label: (r) => `First aid kit ${r.number}`, path: (id) => `whs/first-aid/kits/${id}/check` },
  plan: { table: 'whs_emergency_plans', column: 'number', label: (r) => `Emergency plan ${r.number}`, path: (id) => `whs/emergency/${id}` },
  'chemicals-site': { table: 'mt_sites', column: 'name', label: (r) => `Hazardous chemicals at ${r.name}`, path: (id) => `whs/chemicals?siteId=${id}` },
  asbestos: { table: 'whs_asbestos_registers', column: 'number', label: (r) => `Asbestos register ${r.number}`, path: (id) => `whs/asbestos/${id}` },
  talk: { table: 'whs_talks', column: 'number', label: (r) => `Sign on to ${r.number}`, path: (id) => `whs/talks/${id}` },
};

registerRoutes.get('/c/:company/qr', async (c) => {
  const a = await requireWhs(c);
  const [kind, id] = String(c.req.query('for') ?? '').split(':');
  const k = QR_KINDS[kind ?? ''];
  if (!k || !id) throw new HttpError(400, 'Say what the label is for');
  const r = await c.env.DB.prepare(`SELECT ${k.column} FROM ${k.table} WHERE company_id = ? AND id = ?`).bind(a.companyId, id.slice(0, 64)).first<any>();
  if (!r) throw notFound('Record');
  const url = `${new URL(c.req.url).origin}/erp/c/${a.companyId}/${k.path(id)}`;
  return new Response(qrSvg(url, k.label(r)), { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } });
});

// ------------------------------------------------------------------ settings

registerRoutes.get('/c/:company/settings/registers', async (c) => {
  const a = await requireWhs(c, 'view');
  const db = c.env.DB;
  const iv = await registerIntervals(db, a.companyId);
  const [wh, sites, maps] = await db.batch([
    db.prepare('SELECT id, code, name FROM erp_warehouses WHERE company_id = ? AND archived_at IS NULL ORDER BY code').bind(a.companyId),
    db.prepare('SELECT id, code, name FROM mt_sites WHERE company_id = ? ORDER BY name').bind(a.companyId),
    db.prepare('SELECT warehouse_id, site_id FROM whs_warehouse_sites WHERE company_id = ?').bind(a.companyId),
  ]);
  const map = new Map((maps.results as any[]).map((m) => [m.warehouse_id, m.site_id]));
  return c.json({
    intervals: Object.fromEntries((Object.keys(REGISTER_INTERVALS) as RegisterInterval[]).map((k) => [k, { months: iv[k], suggested: REGISTER_INTERVALS[k].months, label: REGISTER_INTERVALS[k].label, source: REGISTER_INTERVALS[k].source }])),
    warehouses: (wh.results as any[]).map((w) => ({ id: w.id, code: w.code, name: w.name, siteId: map.get(w.id) ?? null })),
    sites: sites.results,
    can: { manage: a.can.manage },
  });
});

registerRoutes.put('/c/:company/settings/registers', async (c) => {
  const a = await requireWhs(c, 'manage');
  const db = c.env.DB;
  const shape = Object.fromEntries((Object.keys(REGISTER_INTERVALS) as RegisterInterval[]).map((k) => [k, z.number().int('Use whole months').min(1, 'At least 1 month').max(120, 'At most 120 months').optional()]));
  const input = await body(c, z.object(shape));
  const row = await db.prepare('SELECT registers_json FROM whs_settings WHERE company_id = ?').bind(a.companyId).first<{ registers_json: string }>();
  const current = intervalsOf(row?.registers_json);
  const next = { ...current, ...Object.fromEntries(Object.entries(input).filter(([, v]) => v !== undefined)) } as typeof current;
  const changed = (Object.keys(next) as RegisterInterval[]).filter((k) => next[k] !== current[k]);
  // unchanged values write nothing
  if (!changed.length) return c.json({ intervals: current, changed: [] });
  const t = now();
  await runW2(db, [
    db.prepare('INSERT INTO whs_settings (company_id, registers_json, updated_by, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(company_id) DO UPDATE SET registers_json = excluded.registers_json, updated_by = excluded.updated_by, updated_at = excluded.updated_at').bind(a.companyId, JSON.stringify(next), a.userId, t),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'settings.registers', entityType: 'settings', entityId: null, summary: `Register intervals changed: ${changed.map((k) => `${REGISTER_INTERVALS[k].label} ${current[k]} to ${next[k]} months`).join('; ')}`, before: Object.fromEntries(changed.map((k) => [k, current[k]])), after: Object.fromEntries(changed.map((k) => [k, next[k]])), at: t }),
  ]);
  return c.json({ intervals: next, changed });
});

registerRoutes.put('/c/:company/warehouse-sites/:warehouseId', async (c) => {
  const a = await requireWhs(c, 'manage');
  const db = c.env.DB;
  const wh = await db.prepare('SELECT id, code, name FROM erp_warehouses WHERE company_id = ? AND id = ?').bind(a.companyId, c.req.param('warehouseId')).first<{ id: string; code: string; name: string }>();
  if (!wh) throw notFound('Warehouse');
  const input = await body(c, z.object({ siteId: zId.nullable() }));
  const t = now();
  if (input.siteId) {
    const site = await assertSite(db, a.companyId, input.siteId);
    await runW2(db, [
      db.prepare('INSERT INTO whs_warehouse_sites (company_id, warehouse_id, site_id, set_by, set_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(company_id, warehouse_id) DO UPDATE SET site_id = excluded.site_id, set_by = excluded.set_by, set_at = excluded.set_at').bind(a.companyId, wh.id, input.siteId, a.userId, t),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'warehouse.site', entityType: 'warehouse', entityId: wh.id, summary: `Warehouse ${wh.code} is at ${site}`, at: t }),
    ]);
  } else {
    await db.batch([
      db.prepare('DELETE FROM whs_warehouse_sites WHERE company_id = ? AND warehouse_id = ?').bind(a.companyId, wh.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'warehouse.site', entityType: 'warehouse', entityId: wh.id, summary: `Warehouse ${wh.code} is at no site`, at: t }),
    ]);
  }
  return c.json({ warehouseId: wh.id, siteId: input.siteId });
});

registerRoutes.get('/c/:company/code-lists', async (c) => {
  const a = await requireWhs(c, 'view');
  const rows = await c.env.DB.prepare('SELECT * FROM whs_code_lists WHERE company_id = ? ORDER BY list, code').bind(a.companyId).all<any>();
  return c.json({ lists: CODE_LISTS, codes: rows.results.map((r) => ({ id: r.id, list: r.list, code: r.code, label: r.label, archived: !!r.archived_at })), can: { manage: a.can.manage } });
});

registerRoutes.post('/c/:company/code-lists', async (c) => {
  const a = await requireWhs(c, 'manage');
  const db = c.env.DB;
  const input = await body(c, z.object({ list: zKind(CODE_LISTS, 'list'), code: zText(20).min(1, 'Give the code'), label: zText(200).min(1, 'Give the label') }));
  const id = newId();
  const t = now();
  await runW2(
    db,
    [
      db.prepare('INSERT INTO whs_code_lists (id, company_id, list, code, label, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(id, a.companyId, input.list, input.code, input.label, a.userId, t, t),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'code_list.added', entityType: 'code_list', entityId: id, summary: `Code ${input.code} added to ${WHS_KIND_LABEL(CODE_LISTS, input.list)}`, at: t }),
    ],
    { unique: { whs_code_lists: `That list already has the code ${input.code}` } },
  );
  return c.json({ id, list: input.list, code: input.code, label: input.label, archived: false }, 201);
});

registerRoutes.patch('/c/:company/code-lists/:id', async (c) => {
  const a = await requireWhs(c, 'manage');
  const db = c.env.DB;
  const r = await db.prepare('SELECT * FROM whs_code_lists WHERE company_id = ? AND id = ?').bind(a.companyId, c.req.param('id')).first<any>();
  if (!r) throw notFound('Code');
  const input = await body(c, z.object({ label: zText(200).min(1).optional(), archived: z.boolean().optional() }));
  const label = input.label ?? r.label;
  const archived = input.archived === undefined ? r.archived_at : input.archived ? (r.archived_at ?? now()) : null;
  const t = now();
  await db.batch([
    db.prepare('UPDATE whs_code_lists SET label = ?, archived_at = ?, updated_at = ? WHERE company_id = ? AND id = ?').bind(label, archived, t, a.companyId, r.id),
    eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'code_list.changed', entityType: 'code_list', entityId: r.id, summary: `Code ${r.code} of ${WHS_KIND_LABEL(CODE_LISTS, r.list)} ${input.archived === true ? 'archived' : input.archived === false ? 'restored' : 'changed'}`, at: t }),
  ]);
  return c.json({ id: r.id, list: r.list, code: r.code, label, archived: !!archived });
});

export function assertRegisters(a: WhsAccess) {
  assertWhs(a, 'registers');
}
