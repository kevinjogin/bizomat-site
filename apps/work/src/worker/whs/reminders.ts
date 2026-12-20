// KEVOS® WHS, Release W2, stream A: register reminders (docs/whs/design/design-w2.md, section 6.1). One pass per company
// over every register: due dates from the latest review or check and the company's interval (whs_settings.registers_json,
// lists-w2.ts REGISTER_INTERVALS), including each site's chemicals register, a linked asbestos management plan and
// safety data sheets older than the company's age to look at again; in-app alerts of kinds review_due, kit_check_due, drill_due, qualification_due and
// health_info_review, each once per due date and person (dedupe key reg:<entity>:<id>:<due date>); titles carry a
// number and a short title, never health information; email copies only while whs_reminder_emails is on for the company
// (platform/flags.ts, off), never for the example company. Called by the 15-minute run (src/worker/index.ts) and when
// the WHS dashboard opens (index.ts). A due date is the company's own setting, never a legal deadline.
import type { Env } from '../env';
import { flagOn } from '../platform/flags';
import { peopleWith } from './access';
import { addMonths, intervalsOf } from './lists-w2';
import { alert, companyKindOf } from './util';

/** The flag that sends email copies of register reminders (ships off). */
export const WHS_REMINDER_EMAIL_FLAG = 'whs_reminder_emails';

export interface ReminderResult {
  companies: number;
  made: number;
  emailed: number;
}

interface Due {
  kind: 'review_due' | 'kit_check_due' | 'drill_due' | 'qualification_due' | 'health_info_review';
  entity: string;
  id: string;
  due: string;
  title: string;
  link: string;
  to: string[];
}

/** The site of a chemical's place: its own site, else the site of its Inventory location's warehouse. */
export const SITE_OF_PLACE = "COALESCE(pl.site_id, (SELECT ws.site_id FROM erp_locations l JOIN whs_warehouse_sites ws ON ws.company_id = l.company_id AND ws.warehouse_id = l.warehouse_id WHERE l.company_id = pl.company_id AND l.id = pl.location_id))";

/** Makes the register reminders due on `today` (YYYY-MM-DD), in every company or in one. Idempotent. */
export async function registerReminders(env: Env, today: string, companyId?: string): Promise<ReminderResult> {
  const db = env.DB;
  // Keep each compound SELECT under the D1 limit while deduplicating across all seven registers.
  const companies = companyId
    ? [companyId]
    : (
        await db
          .prepare(
            `SELECT company_id FROM (SELECT company_id FROM whs_chemicals UNION SELECT company_id FROM whs_asbestos_registers UNION SELECT company_id FROM whs_emergency_plans)
             UNION SELECT company_id FROM (SELECT company_id FROM whs_first_aiders UNION SELECT company_id FROM whs_fa_kits UNION SELECT company_id FROM whs_health_needs UNION SELECT company_id FROM whs_fa_arrangements) LIMIT 5000`,
          )
          .all<{ company_id: string }>()
      ).results.map((r) => r.company_id);
  const out: ReminderResult = { companies: 0, made: 0, emailed: 0 };
  for (const co of companies) {
    const kind = await companyKindOf(db, co);
    const demo = kind === 'demo';
    const settings = await db.prepare('SELECT registers_json FROM whs_settings WHERE company_id = ?').bind(co).first<{ registers_json: string }>();
    const iv = intervalsOf(settings?.registers_json);
    const managers = await peopleWith(db, { companyId: co, kind }, ['whs_manager']);
    const keepers = await peopleWith(db, { companyId: co, kind }, ['whs_manager', 'whs_officer']);
    const dues: Due[] = [];
    const link = (p: string) => `/c/${co}/whs/${p}`;

    // kits: to the person responsible, else the registers' keepers
    const kits = await db.prepare("SELECT k.id, k.number, k.location, k.check_months, k.responsible_user_id, (SELECT MAX(x.checked_on) FROM whs_fa_kit_checks x WHERE x.company_id = k.company_id AND x.kit_id = k.id) AS last, date(k.created_at / 1000, 'unixepoch') AS made FROM whs_fa_kits k WHERE k.company_id = ? AND k.status = 'active'").bind(co).all<any>();
    for (const k of kits.results) {
      // a kit never checked is due from the day it was added
      const due = k.last ? addMonths(k.last, k.check_months ?? iv.kitCheckMonths) : k.made;
      if (due <= today) dues.push({ kind: 'kit_check_due', entity: 'fa_kit', id: k.id, due, title: `${k.number} (${String(k.location).slice(0, 60)}): kit check due ${due}`, link: link(`first-aid/kits/${k.id}`), to: k.responsible_user_id ? [k.responsible_user_id] : keepers });
    }
    // drills: to the plan's coordinator, else the WHS managers
    const plans = await db.prepare("SELECT p.id, p.number, p.title, p.drill_months, p.coordinator_user_id, (SELECT MAX(d.held_on) FROM whs_drills d WHERE d.company_id = p.company_id AND d.plan_id = p.id) AS last, date(p.activated_at / 1000, 'unixepoch') AS since FROM whs_emergency_plans p WHERE p.company_id = ? AND p.status = 'active'").bind(co).all<any>();
    for (const p of plans.results) {
      // a plan never drilled is due from the day it was put in use
      const due = p.last ? addMonths(p.last, p.drill_months ?? iv.drillMonths) : p.since;
      if (due <= today) dues.push({ kind: 'drill_due', entity: 'emergency_plan', id: p.id, due, title: `${p.number} ${String(p.title).slice(0, 60)}: drill due ${due}`, link: link(`emergency/${p.id}`), to: p.coordinator_user_id ? [p.coordinator_user_id] : managers });
    }
    // first aiders' CPR and qualification: to the first aider and the WHS managers
    const aiders = await db.prepare("SELECT id, name, user_id, cpr_on, attained_on FROM whs_first_aiders WHERE company_id = ? AND status = 'active'").bind(co).all<any>();
    for (const f of aiders.results) {
      for (const [date, months, what] of [[f.cpr_on, iv.cprMonths, 'CPR refresher'], [f.attained_on, iv.firstAidRenewalMonths, 'first aid qualification renewal']] as const) {
        if (!date) continue;
        const due = addMonths(date, months);
        if (due <= today) dues.push({ kind: 'qualification_due', entity: 'first_aider', id: `${f.id}:${what.slice(0, 3)}`, due, title: `First aider ${String(f.name).slice(0, 60)}: ${what} due ${due}`, link: link('first-aid'), to: [...(f.user_id ? [f.user_id] : []), ...managers] });
      }
    }
    // reviews of the registers: to the WHS managers
    const reviewDue = async (entity: string, sql: string, months: number, label: (r: any) => string, path: (r: any) => string) => {
      const rows = await db.prepare(sql).bind(co).all<any>();
      for (const r of rows.results) {
        const due = addMonths(r.base, months);
        if (due <= today) dues.push({ kind: 'review_due', entity, id: r.id, due, title: `${label(r)}: review due ${due}`, link: link(path(r)), to: managers });
      }
    };
    await reviewDue('chemical', "SELECT x.id, x.number, COALESCE((SELECT MAX(v.reviewed_on) FROM whs_reviews v WHERE v.company_id = x.company_id AND v.entity_type = 'chemical' AND v.entity_id = x.id), x.added_on) AS base FROM whs_chemicals x WHERE x.company_id = ? AND x.status = 'active'", iv.chemicalReviewMonths, (r) => `${r.number} control review`, (r) => `chemicals/${r.id}`);
    await reviewDue('asbestos_register', "SELECT r.id, r.number, COALESCE((SELECT MAX(v.reviewed_on) FROM whs_reviews v WHERE v.company_id = r.company_id AND v.entity_type = 'asbestos_register' AND v.entity_id = r.id), date(r.created_at / 1000, 'unixepoch')) AS base FROM whs_asbestos_registers r WHERE r.company_id = ? AND r.status = 'active'", iv.asbestosRegisterReviewMonths, (r) => `${r.number} asbestos register`, (r) => `asbestos/${r.id}`);
    await reviewDue('emergency_plan', "SELECT p.id, p.number, COALESCE((SELECT MAX(v.reviewed_on) FROM whs_reviews v WHERE v.company_id = p.company_id AND v.entity_type = 'emergency_plan' AND v.entity_id = p.id), date(p.activated_at / 1000, 'unixepoch')) AS base FROM whs_emergency_plans p WHERE p.company_id = ? AND p.status = 'active'", iv.emergencyPlanReviewMonths, (r) => `${r.number} emergency plan`, (r) => `emergency/${r.id}`);
    await reviewDue('fa_arrangement', "SELECT a.site_id AS id, s.name AS number, COALESCE((SELECT MAX(v.reviewed_on) FROM whs_reviews v WHERE v.company_id = a.company_id AND v.entity_type = 'fa_arrangement' AND v.entity_id = a.site_id), a.assessed_on, date(a.created_at / 1000, 'unixepoch')) AS base FROM whs_fa_arrangements a JOIN mt_sites s ON s.company_id = a.company_id AND s.id = a.site_id WHERE a.company_id = ?", iv.arrangementReviewMonths, (r) => `First aid arrangements of ${r.number}`, () => 'first-aid');
    // a site's hazardous chemicals register: from its latest review, else the earliest entry kept at the site
    await reviewDue('chemical_register', `SELECT st.id, st.name AS number, COALESCE((SELECT MAX(v.reviewed_on) FROM whs_reviews v WHERE v.company_id = st.company_id AND v.entity_type = 'chemical_register' AND v.entity_id = st.id), MIN(x.added_on)) AS base
       FROM whs_chemicals x JOIN whs_chemical_places pl ON pl.company_id = x.company_id AND pl.chemical_id = x.id AND pl.removed_at IS NULL
       JOIN mt_sites st ON st.company_id = x.company_id AND st.id = ${SITE_OF_PLACE}
      WHERE x.company_id = ? AND x.status = 'active' GROUP BY st.id`, iv.chemicalRegisterReviewMonths, (r) => `Hazardous chemicals register of ${String(r.number).slice(0, 60)}`, () => 'chemicals');
    // an asbestos management plan, once linked: from its latest review, else the register's own date
    await reviewDue('asbestos_plan', "SELECT r.id, r.number, COALESCE((SELECT MAX(v.reviewed_on) FROM whs_reviews v WHERE v.company_id = r.company_id AND v.entity_type = 'asbestos_plan' AND v.entity_id = r.id), date(r.created_at / 1000, 'unixepoch')) AS base FROM whs_asbestos_registers r WHERE r.company_id = ? AND r.status = 'active' AND r.amp_doc_id IS NOT NULL", iv.asbestosPlanReviewMonths, (r) => `${r.number} asbestos management plan`, (r) => `asbestos/${r.id}`);
    // a current safety data sheet of an entry older than the company's age to look at it again (never a legal rule)
    const old = await db
      .prepare(
        `SELECT DISTINCT s.id, x.id AS chemical_id, x.number, COALESCE(s.issue_date, s.obtained_on) AS base FROM whs_chemicals x
           JOIN erp_sds s ON s.company_id = x.company_id AND s.status = 'current' AND ((x.product_id IS NOT NULL AND s.product_id = x.product_id) OR (x.product_id IS NULL AND s.chemical_id = x.id))
          WHERE x.company_id = ? AND x.status = 'active' AND COALESCE(s.issue_date, s.obtained_on) IS NOT NULL`,
      )
      .bind(co)
      .all<any>();
    for (const r of old.results) {
      const due = addMonths(r.base, iv.sdsAgeMonths);
      if (due <= today) dues.push({ kind: 'review_due', entity: 'sds', id: r.id, due, title: `${r.number}: safety data sheet dated ${r.base}, look for a newer one`, link: link(`chemicals/${r.chemical_id}`), to: keepers });
    }
    // health information for emergencies: only to the person, and the title never holds the information itself
    const needs = await db.prepare("SELECT id, person_user_id, review_on FROM whs_health_needs WHERE company_id = ? AND status = 'active' AND person_user_id IS NOT NULL AND review_on IS NOT NULL AND review_on <= ?").bind(co, today).all<any>();
    for (const h of needs.results) dues.push({ kind: 'health_info_review', entity: 'health_need', id: h.id, due: h.review_on, title: 'Please check the information you shared for emergencies is still right', link: link('first-aid/mine'), to: [h.person_user_id] });

    if (!dues.length) continue;
    out.companies++;
    const email = !demo && (await flagOn(db, WHS_REMINDER_EMAIL_FLAG, { companyId: co }).catch(() => false));
    for (const d of dues) {
      const made = await alert(env, {
        companyId: co,
        companyName: '',
        // email copies only with the flag on, never for the example company (alert() also refuses email for demo)
        demo: demo || !email,
        email,
        userIds: d.to,
        kind: d.kind,
        title: d.title,
        link: d.link,
        entityType: d.entity,
        entityId: d.id,
        dedupe: `reg:${d.entity}:${d.id}:${d.due}`,
      });
      out.made += made;
      if (email && made) out.emailed += made;
    }
  }
  return out;
}
