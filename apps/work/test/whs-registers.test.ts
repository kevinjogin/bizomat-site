// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md). The scaffold's part: who keeps the registers
// (the registers capability), the per-record rights worked out on the server (wardens, first aiders, treatment and
// health information readers, consultation readers, talk presenters, kit responsibles, drill recorders, safety data
// sheet editors), the retention words every record shows (Not verified, BIZOMAT keeps everything, Victoria and the
// jurisdictions not checked), the register intervals, seed version 2 (a draft on the Act, the New South Wales fields,
// the codes read), the flag for email copies (off), the members gate's safety steps, and the registers' addresses
// answering until each stream builds them. Stream A adds the overview, Safety information, reviews, copies and label
// checks, reminders, My Work and the summary.
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { signup, uniqueEmail, type Client } from './helpers';
import { abnValid } from '../src/worker/company/verify';
import { FLAGS, flagOn } from '../src/worker/platform/flags';
import { canEditSds, consultationScope, drillRights, firstAiderSites, healthNeedScope, kitRights, loadWhsAccess, talkRights, treatmentScope, wardenSites, type WhsAccess } from '../src/worker/whs/access';
import { ensureSeed } from '../src/worker/whs/legal';
import { REGISTER_INTERVALS, REGISTER_LISTS, RETENTION, addMonths, intervalsOf, retentionOf, type RetentionKind } from '../src/worker/whs/lists-w2';
import { ACTION_SOURCES, LINK_TYPES, LIVE_ACTION_SOURCES, RULE_KINDS, W2_INSERT_GUARDS, guardFailed } from '../src/worker/whs/util';

function newAbn(): string {
  for (;;) {
    const n = String(10 + Math.floor(Math.random() * 89)) + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');
    if (abnValid(n)) return n;
  }
}

async function registerCompany(c: Client, name: string) {
  const res = await c.req('POST', '/api/company/companies', { kind: 'business', name, legalName: '', abn: newAbn(), acn: '', email: uniqueEmail('accounts'), phone: '(02) 9876 5432', addressLine1: '12 Example Street', addressLine2: '', suburb: 'Sydney', state: 'NSW', postcode: '2000', website: '' });
  const data = (await res.json()) as any;
  if (res.status !== 201) throw new Error(`create company ${res.status}: ${JSON.stringify(data)}`);
  return data.company.id as string;
}

async function joinCompany(owner: Client, companyId: string, invitee: Client) {
  const inv = await owner.json('POST', `/api/company/c/${companyId}/invitations`, { email: invitee.email, role: 'member', tasksRole: 'member', crmRole: null, finRole: null });
  const token = decodeURIComponent(inv.url.split('/join/')[1]);
  await invitee.json('POST', `/api/company/invitations/${token}/accept`, {});
}

type Who = 'manager' | 'officer' | 'investigator' | 'hsr' | 'health' | 'worker' | 'exec' | 'engineer' | 'warden' | 'aider';

/** A registered company with the WHS roles, an engineer, two plain members (a warden and a first aider to be) and two sites. */
async function team(label: string) {
  const owner = await signup(`${label} Owner`);
  const co = await registerCompany(owner, `${label} Works`);
  const people = {} as Record<Who, Client>;
  for (const [key, role] of [
    ['manager', 'whs_manager'],
    ['officer', 'whs_officer'],
    ['investigator', 'whs_investigator'],
    ['hsr', 'whs_hsr'],
    ['health', 'health_officer'],
    ['worker', null],
    ['exec', 'executive'],
    ['engineer', 'engineer'],
    ['warden', null],
    ['aider', null],
  ] as const) {
    const p = await signup(`${label} ${key}`);
    await joinCompany(owner, co, p);
    if (role) await owner.json('PUT', `/api/erp/c/${co}/roles/${p.userId}`, { roles: [role] });
    people[key] = p;
  }
  const siteA = await owner.json('POST', `/api/maintenance/c/${co}/sites`, { code: 'A', name: `${label} site A` });
  const siteB = await owner.json('POST', `/api/maintenance/c/${co}/sites`, { code: 'B', name: `${label} site B` });
  return { owner, co, siteA: siteA.id as string, siteB: siteB.id as string, ...people };
}

const w = (co: string, path = '') => `/api/whs/c/${co}${path}`;
const access = (co: string, c: Client): Promise<WhsAccess> => loadWhsAccess(env.DB, co, { id: c.userId, name: c.name });
const run = (sql: string, ...args: unknown[]) => env.DB.prepare(sql).bind(...args).run();
const ids = async (sql: string, args: unknown[]) => ((await env.DB.prepare(sql).bind(...args).all<{ id: string }>()).results.map((r) => r.id)).sort();

/** The words no WHS screen may use about the law (tests/whs-claims.test.ts adds them for the website and the app). */
const FORBIDDEN = [/statutory/i, /the law requires/i, /as required by/i, /required by law/i, /\bcompliant\b/i, /\bcertif(y|ied|ies|ication|icate)\b/i, /legally (verified|approved|checked|binding)/i];

describe('BIZOMAT WHS registers: who keeps them', () => {
  it('gives the registers to WHS managers, WHS officers and ERP administrators; every member reads them', async () => {
    const t = await team('Reg caps');
    const can = async (c: Client) => ((await c.json('GET', w(t.co, '/me'))) as any).can;
    for (const who of ['manager', 'officer'] as const) expect((await can(t[who])).registers, who).toBe(true);
    expect((await can(t.owner)).registers).toBe(true);
    for (const who of ['investigator', 'hsr', 'health', 'worker', 'exec', 'engineer'] as const) {
      const c = await can(t[who]);
      expect(c.registers, who).toBe(false);
      expect(c.report, who).toBe(true);
    }
    // the fixed lists reach the screens with the rest
    const me = (await t.worker.json('GET', w(t.co, '/me'))) as any;
    expect(me.lists.registers.planRoles.chief_warden).toBe('Chief warden');
    expect(Object.keys(me.lists.registers.reviewTriggers)).toEqual(Object.keys(REGISTER_LISTS.reviewKinds));
    expect(me.lists.registers.intervals.kitCheckMonths.months).toBe(12);
    // a person alone in their own company holds every capability
    const solo = await signup('Reg solo');
    const own = ((await solo.json('GET', '/api/system/me')) as any).companies.find((c: any) => c.kind === 'own');
    expect(((await solo.json('GET', w(own.id, '/me'))) as any).can).toMatchObject({ registers: true, health: true, confidential: true });
  });

  it('answers the registers’ addresses while each stream builds them: 501 inside the company, 404 outside it', async () => {
    const t = await team('Reg stubs');
    const outsider = await signup('Reg outsider');
    for (const path of ['/registers', '/safety-info', '/chemicals', '/chemicals/import', '/asbestos', '/emergency', '/drills/x', '/first-aid', '/health-needs/mine', '/consultations', '/talks', '/incidents/x/record', '/incident-records', '/code-lists']) {
      expect((await t.worker.req('GET', w(t.co, path))).status, path).toBe(501);
      expect((await outsider.req('GET', w(t.co, path))).status, path).toBe(404);
    }
    // the earlier WHS addresses are unchanged
    expect((await t.worker.req('GET', w(t.co, '/hazards'))).status).toBe(200);
    expect((await t.manager.req('GET', w(t.co, '/settings'))).status).toBe(200);
  });

  it('lets read-only members take the safety steps of the registers when the members work is on, and nothing else', async () => {
    const t = await team('Reg gate');
    await env.DB.prepare("INSERT OR REPLACE INTO feature_flags (key, scope, scope_id, value, reason, updated_by, updated_at) VALUES ('company_members_v2', 'company', ?, 'on', 'test', 'test', 1)").bind(t.co).run();
    try {
      await run("UPDATE co_members SET role = 'read_only' WHERE company_id = ? AND user_id = ?", t.co, t.worker.userId);
      const code = async (res: Response) => (res.status === 403 ? ((await res.json()) as any).details?.code : res.status);
      // signing oneself on to a talk, sharing and withdrawing one's own health information pass the gate (the routes answer)
      expect(await code(await t.worker.req('POST', w(t.co, '/talks/x/sign-on'), {}))).toBe(501);
      expect(await code(await t.worker.req('POST', w(t.co, '/health-needs/mine'), {}))).toBe(501);
      expect(await code(await t.worker.req('POST', w(t.co, '/health-needs/x/withdraw'), {}))).toBe(501);
      // keeping a register does not
      expect(await code(await t.worker.req('POST', w(t.co, '/chemicals'), {}))).toBe('READ_ONLY');
      expect(await code(await t.worker.req('POST', w(t.co, '/talks'), {}))).toBe('READ_ONLY');
    } finally {
      await env.DB.prepare("DELETE FROM feature_flags WHERE key = 'company_members_v2' AND scope = 'company' AND scope_id = ?").bind(t.co).run();
    }
  });
});

describe('BIZOMAT WHS registers: per-record rights, worked out on the server', () => {
  it('finds wardens and first aiders by the records that name them, in their company only', async () => {
    const t = await team('Reg rights');
    const other = await team('Reg rights other');
    const now = Date.now();
    await run("INSERT INTO whs_emergency_plans (id, company_id, number, site_id, title, status, coordinator_user_id, coordinator_name, activated_at, created_at, updated_at) VALUES ('rp-a', ?, 'EP-0001', ?, 'Site A plan', 'active', ?, 'Coordinator', ?, ?, ?)", t.co, t.siteA, t.officer.userId, now, now, now);
    await run("INSERT INTO whs_emergency_plans (id, company_id, number, site_id, title, status, created_at, updated_at) VALUES ('rp-b', ?, 'EP-0002', ?, 'Site B plan (draft)', 'draft', ?, ?)", t.co, t.siteB, now, now);
    await run("INSERT INTO whs_plan_people (id, company_id, plan_id, role, user_id, name, created_at) VALUES ('rpp-1', ?, 'rp-a', 'warden', ?, 'Warden', ?)", t.co, t.warden.userId, now);
    await run("INSERT INTO whs_plan_people (id, company_id, plan_id, role, user_id, name, created_at) VALUES ('rpp-2', ?, 'rp-b', 'chief_warden', ?, 'Chief', ?)", t.co, t.worker.userId, now);
    await run("INSERT INTO whs_plan_people (id, company_id, plan_id, role, user_id, name, created_at) VALUES ('rpp-3', ?, 'rp-a', 'contact', ?, 'Contact', ?)", t.co, t.exec.userId, now);
    await run("INSERT INTO whs_first_aiders (id, company_id, site_id, user_id, name, appointed_on, created_at, updated_at) VALUES ('rfa-1', ?, ?, ?, 'Aider', '2026-01-01', ?, ?)", t.co, t.siteB, t.aider.userId, now, now);
    const wa = await access(t.co, t.warden);
    expect(await wardenSites(env.DB, wa)).toEqual([t.siteA]);
    expect(await wardenSites(env.DB, await access(t.co, t.worker))).toEqual([]); // a draft plan names nobody yet
    expect(await wardenSites(env.DB, await access(t.co, t.exec))).toEqual([]); // a contact is not a warden
    expect(await firstAiderSites(env.DB, await access(t.co, t.aider))).toEqual([t.siteB]);
    expect(await firstAiderSites(env.DB, { companyId: other.co, userId: t.aider.userId })).toEqual([]);
    await run("UPDATE whs_first_aiders SET status = 'ended', ended_on = '2026-11-01' WHERE company_id = ? AND id = 'rfa-1'", t.co);
    expect(await firstAiderSites(env.DB, await access(t.co, t.aider))).toEqual([]);

    // drills: the coordinator, a warden of that plan and WHS staff record them, while the plan is in use
    const plan = 'rp-a';
    expect((await drillRights(env.DB, await access(t.co, t.officer), plan))!.coordinator).toBe(true);
    expect((await drillRights(env.DB, wa, plan))!).toEqual({ coordinator: false, warden: true, record: true });
    expect((await drillRights(env.DB, await access(t.co, t.worker), plan))!.record).toBe(false); // the warden of another plan
    expect((await drillRights(env.DB, await access(t.co, t.exec), plan))!.record).toBe(false);
    expect((await drillRights(env.DB, await access(t.co, t.manager), plan))!.record).toBe(true);
    expect((await drillRights(env.DB, await access(t.co, t.manager), 'rp-b'))!.record).toBe(false);
    expect(await drillRights(env.DB, await access(other.co, other.manager), plan)).toBeNull();

    // kits: the responsible person and WHS staff check them, while the kit is in use
    await run("INSERT INTO whs_fa_kits (id, company_id, number, site_id, location, responsible_user_id, created_at, updated_at) VALUES ('rk-1', ?, 'KIT-0001', ?, 'Workshop wall', ?, ?, ?)", t.co, t.siteA, t.worker.userId, now, now);
    expect(await kitRights(env.DB, await access(t.co, t.worker), 'rk-1')).toEqual({ responsible: true, check: true, edit: false });
    expect((await kitRights(env.DB, await access(t.co, t.hsr), 'rk-1'))!.check).toBe(false);
    expect((await kitRights(env.DB, await access(t.co, t.officer), 'rk-1'))!).toEqual({ responsible: false, check: true, edit: true });
    await run("UPDATE whs_fa_kits SET status = 'retired', retired_at = ? WHERE company_id = ? AND id = 'rk-1'", now, t.co);
    expect((await kitRights(env.DB, await access(t.co, t.worker), 'rk-1'))!.check).toBe(false);
    expect(await kitRights(env.DB, await access(other.co, other.manager), 'rk-1')).toBeNull();

    // talks: the presenter keeps the talk while it is open; everyone signs on while it is open
    await run("INSERT INTO whs_talks (id, company_id, number, held_on, presenter_user_id, presenter_name, topics, created_at, updated_at) VALUES ('rt-1', ?, 'TLK-00001', '2026-11-22', ?, 'Presenter', 'Ladders', ?, ?)", t.co, t.hsr.userId, now, now);
    expect(await talkRights(env.DB, await access(t.co, t.hsr), 'rt-1')).toEqual({ presenter: true, edit: true, attendees: true, close: true, signOn: true });
    expect(await talkRights(env.DB, await access(t.co, t.worker), 'rt-1')).toEqual({ presenter: false, edit: false, attendees: false, close: false, signOn: true });
    expect((await talkRights(env.DB, await access(t.co, t.officer), 'rt-1'))!.close).toBe(true);
    await run("UPDATE whs_talks SET status = 'closed', closed_at = ? WHERE company_id = ? AND id = 'rt-1'", now, t.co);
    expect(await talkRights(env.DB, await access(t.co, t.hsr), 'rt-1')).toEqual({ presenter: true, edit: false, attendees: false, close: false, signOn: false });
    expect(await talkRights(env.DB, await access(other.co, other.manager), 'rt-1')).toBeNull();

    // safety data sheets: product editors and the registers' keepers
    expect(canEditSds(await access(t.co, t.engineer), null)).toBe(true);
    const officer = await access(t.co, t.officer);
    expect(canEditSds(officer, officer)).toBe(true);
    const worker = await access(t.co, t.worker);
    expect(canEditSds(worker, worker)).toBe(false);
    const hsr = await access(t.co, t.hsr);
    expect(canEditSds(hsr, hsr)).toBe(false);
  });

  it('lets health information reach only its readers: health officers, the person, and the wardens or first aiders of the sites chosen', async () => {
    const t = await team('Reg health');
    const now = Date.now();
    await run("INSERT INTO whs_emergency_plans (id, company_id, number, site_id, title, status, activated_at, created_at, updated_at) VALUES ('hp-a', ?, 'EP-0001', ?, 'Site A plan', 'active', ?, ?, ?)", t.co, t.siteA, now, now, now);
    await run("INSERT INTO whs_plan_people (id, company_id, plan_id, role, user_id, name, created_at) VALUES ('hpp-1', ?, 'hp-a', 'warden', ?, 'Warden', ?)", t.co, t.warden.userId, now);
    await run("INSERT INTO whs_first_aiders (id, company_id, site_id, user_id, name, appointed_on, created_at, updated_at) VALUES ('hfa-1', ?, ?, ?, 'Aider', '2026-01-01', ?, ?)", t.co, t.siteB, t.aider.userId, now, now);
    const need = async (id: string, kind: string, site: string, details: string) => {
      await run("INSERT INTO whs_health_needs (id, company_id, kind, person_user_id, person_name, details, consent_on, consent_how, consent_recorded_by, consent_recorded_by_name, created_at, updated_at) VALUES (?, ?, ?, ?, 'Worker', ?, '2026-11-22', 'in_app', ?, 'Worker', ?, ?)", id, t.co, kind, t.worker.userId, details, t.worker.userId, now, now);
      await run('INSERT INTO whs_health_need_sites (company_id, need_id, site_id) VALUES (?, ?, ?)', t.co, id, site);
    };
    await need('hn-evac-a', 'evacuation', t.siteA, 'Help on the stairs');
    await need('hn-fa-b', 'first_aid', t.siteB, 'An allergy');
    await need('hn-fa-a', 'first_aid', t.siteA, 'Another need');
    await need('hn-gone', 'evacuation', t.siteA, 'Withdrawn later');
    await run("UPDATE whs_health_needs SET status = 'withdrawn', withdrawn_on = '2026-11-23', details = '' WHERE company_id = ? AND id = 'hn-gone'", t.co);
    const seen = async (c: Client) => {
      const a = await access(t.co, c);
      const s = healthNeedScope(a, { warden: await wardenSites(env.DB, a), firstAid: await firstAiderSites(env.DB, a) }, 'n');
      return ids(`SELECT n.id FROM whs_health_needs n WHERE n.company_id = ? AND ${s.sql}`, [t.co, ...s.args]);
    };
    expect(await seen(t.health)).toEqual(['hn-evac-a', 'hn-fa-a', 'hn-fa-b', 'hn-gone']);
    expect(await seen(t.worker)).toEqual(['hn-evac-a', 'hn-fa-a', 'hn-fa-b', 'hn-gone']); // their own, withdrawn included
    expect(await seen(t.warden)).toEqual(['hn-evac-a']); // help to evacuate at their site, while consent stands
    expect(await seen(t.aider)).toEqual(['hn-fa-b']); // first aid needs at their site
    for (const who of ['manager', 'officer', 'hsr', 'exec', 'investigator', 'engineer'] as const) expect(await seen(t[who]), who).toEqual([]);
    expect(await seen(t.owner)).toEqual([]); // ERP administrators read no health information

    // first aid treatment: health officers, the person treated, the first aider who gave it while they are active
    const treat = (id: string, number: string, person: string, aider: string) =>
      run("INSERT INTO whs_fa_treatments (id, company_id, number, treated_on, person_user_id, person_name, first_aider_user_id, first_aider_name, treatment, recorded_by, created_at, updated_at) VALUES (?, ?, ?, '2026-11-20', ?, 'Person', ?, 'Aider', 'Cleaned and dressed a cut', ?, ?, ?)", id, t.co, number, person, aider, aider, now, now);
    await treat('tr-1', 'FA-00001', t.worker.userId, t.aider.userId);
    await treat('tr-2', 'FA-00002', t.exec.userId, t.warden.userId);
    const treated = async (c: Client) => {
      const s = treatmentScope(await access(t.co, c), 't');
      return ids(`SELECT t.id FROM whs_fa_treatments t WHERE t.company_id = ? AND ${s.sql}`, [t.co, ...s.args]);
    };
    expect(await treated(t.health)).toEqual(['tr-1', 'tr-2']);
    expect(await treated(t.worker)).toEqual(['tr-1']);
    expect(await treated(t.exec)).toEqual(['tr-2']);
    expect(await treated(t.aider)).toEqual(['tr-1']);
    expect(await treated(t.warden)).toEqual([]); // not an active first aider
    for (const who of ['manager', 'officer', 'hsr', 'owner'] as const) expect(await treated(t[who]), who).toEqual([]);
    await run("UPDATE whs_first_aiders SET status = 'ended', ended_on = '2026-11-21' WHERE company_id = ? AND id = 'hfa-1'", t.co);
    expect(await treated(t.aider)).toEqual([]); // an ended first aider no longer reads
  });

  it('lets consultations reach their participants, WHS readers, everyone when displayed, and confidential ones only their readers', async () => {
    const t = await team('Reg consult');
    const now = Date.now();
    const con = (id: string, number: string, displayed: number, confidential: number) =>
      run("INSERT INTO whs_consultations (id, company_id, number, held_on, led_by_name, matter, displayed, confidential, created_at, updated_at) VALUES (?, ?, ?, '2026-11-20', 'Leader', 'A matter', ?, ?, ?, ?)", id, t.co, number, displayed, confidential, now, now);
    await con('kc-shown', 'CON-00001', 1, 0);
    await con('kc-plain', 'CON-00002', 0, 0);
    await con('kc-conf', 'CON-00003', 0, 1);
    await run("INSERT INTO whs_consultation_people (id, company_id, consultation_id, user_id, name, created_at) VALUES ('kcp-1', ?, 'kc-conf', ?, 'Warden', ?)", t.co, t.warden.userId, now);
    await run("INSERT INTO whs_consultation_people (id, company_id, consultation_id, user_id, name, removed_at, created_at) VALUES ('kcp-2', ?, 'kc-plain', ?, 'Aider', ?, ?)", t.co, t.aider.userId, now, now);
    const read = async (c: Client) => {
      const s = consultationScope(await access(t.co, c), 'k');
      return ids(`SELECT k.id FROM whs_consultations k WHERE k.company_id = ? AND ${s.sql}`, [t.co, ...s.args]);
    };
    expect(await read(t.worker)).toEqual(['kc-shown']);
    expect(await read(t.warden)).toEqual(['kc-conf', 'kc-shown']); // took part in the confidential one
    expect(await read(t.aider)).toEqual(['kc-shown']); // removed from the list: no longer a participant
    expect(await read(t.officer)).toEqual(['kc-plain', 'kc-shown']); // WHS readers: everything not confidential
    expect(await read(t.hsr)).toEqual(['kc-plain', 'kc-shown']);
    expect(await read(t.manager)).toEqual(['kc-conf', 'kc-plain', 'kc-shown']);
    expect(await read(t.health)).toEqual(['kc-conf', 'kc-plain', 'kc-shown']);
  });
});

describe('BIZOMAT WHS registers: the rules held in the same transaction as an insert', () => {
  it('refuses a sheet of an entry that names a product, an asbestos entry while none is identified, a sign-on to a closed talk', async () => {
    const t = await team('Reg guards');
    const db = env.DB;
    const now = Date.now();
    await run("INSERT INTO erp_products (id, company_id, number, name, type, created_at, updated_at) VALUES ('gp-1', ?, 'PRD-G1', 'Solvent', 'consumable', ?, ?)", t.co, now, now);
    await run("INSERT INTO whs_chemicals (id, company_id, number, product_id, added_on, created_at, updated_at) VALUES ('gc-1', ?, 'CHM-00001', 'gp-1', '2026-11-22', ?, ?)", t.co, now, now);
    await run("INSERT INTO whs_chemicals (id, company_id, number, name, added_on, created_at, updated_at) VALUES ('gc-2', ?, 'CHM-00002', 'Home cleaner', '2026-11-22', ?, ?)", t.co, now, now);
    const sds = (id: string, chem: string) => db.prepare("INSERT INTO erp_sds (id, company_id, chemical_id, name_on_sds, obtained_on, file_name, mime, size, r2_key, created_at, updated_at) VALUES (?, ?, ?, 'Sheet', '2026-11-01', 'a.pdf', 'application/pdf', 1, ?, ?, ?)").bind(id, t.co, chem, `k-${id}`, now, now);
    const refused = async (stmts: D1PreparedStatement[]) => {
      const e = await db.batch(stmts).then(() => null, (err) => err);
      expect(e, 'refused').not.toBeNull();
      expect(guardFailed(e)).toBe(true);
    };
    await refused([W2_INSERT_GUARDS.sdsOfProductEntry(db, t.co, 'gc-1'), sds('gs-1', 'gc-1')]);
    await db.batch([W2_INSERT_GUARDS.sdsOfProductEntry(db, t.co, 'gc-2'), sds('gs-2', 'gc-2')]);
    expect(await ids("SELECT id FROM erp_sds WHERE company_id = ? AND id LIKE 'gs-%'", [t.co])).toEqual(['gs-2']);

    await run("INSERT INTO whs_asbestos_registers (id, company_id, number, site_id, building, none_identified, statement_on, statement_basis, statement_by_name, created_at, updated_at) VALUES ('ga-1', ?, 'ASB-00001', ?, 'Office', 1, '2026-11-22', 'Built in 2015', 'Pat', ?, ?)", t.co, t.siteA, now, now);
    const item = db.prepare("INSERT INTO whs_asbestos_items (id, company_id, register_id, seq, location, identified_on, created_at, updated_at) VALUES ('gi-1', ?, 'ga-1', 1, 'Eaves', '2026-11-22', ?, ?)").bind(t.co, now, now);
    await refused([W2_INSERT_GUARDS.asbestosItemWhileNone(db, t.co, 'ga-1'), item]);
    await run("UPDATE whs_asbestos_registers SET none_identified = 0, statement_on = NULL WHERE company_id = ? AND id = 'ga-1'", t.co);
    await db.batch([W2_INSERT_GUARDS.asbestosItemWhileNone(db, t.co, 'ga-1'), item]);

    await run("INSERT INTO whs_talks (id, company_id, number, held_on, presenter_name, topics, status, closed_at, created_at, updated_at) VALUES ('gt-1', ?, 'TLK-00001', '2026-11-22', 'Pat', 'Ladders', 'closed', ?, ?, ?)", t.co, now, now, now);
    await refused([W2_INSERT_GUARDS.attendeeOfClosedTalk(db, t.co, 'gt-1'), db.prepare("INSERT INTO whs_talk_attendees (id, company_id, talk_id, name, signed_at, how) VALUES ('gta-1', ?, 'gt-1', 'Late', ?, 'added')").bind(t.co, now)]);
    expect(await ids('SELECT id FROM whs_talk_attendees WHERE company_id = ?', [t.co])).toEqual([]);
  });
});

describe('BIZOMAT WHS registers: retention words and intervals', () => {
  it('says how long the law read would have a record kept, Not verified, and that BIZOMAT keeps everything', () => {
    const cth = retentionOf('notifiable_incident', { start: '2026-11-22', packs: ['au-cth'] });
    expect(cth).toEqual({ text: 'Kept at least until 22 Nov 2031 (Not verified: WHS Act s 38(7))', until: '2031-11-22', held: false, reference: 'WHS Act s 38(7)', keeps: 'BIZOMAT keeps every record: nothing is deleted automatically.' });
    expect(retentionOf('notifiable_incident', { start: '2028-02-29', packs: ['au-act'] }).until).toBe('2033-02-28');
    // before the notice is recorded, the record is held
    const held = retentionOf('notifiable_incident', { start: null, packs: ['au-act'] });
    expect(held.held).toBe(true);
    expect(held.until).toBeNull();
    expect(held.text).toBe('Held: the period runs from the day notice is given, once the submission is recorded (Not verified: WHS Act s 38(7))');
    // a jurisdiction whose own provision was not read: the model numbering, said so
    expect(retentionOf('notifiable_incident', { start: '2026-11-22', packs: ['au-nsw'] }).text).toBe('Kept at least until 22 Nov 2031 (Not verified: model WHS Act s 38(7); this jurisdiction’s provision not checked)');
    expect(retentionOf('emergency_plan', { packs: ['au-qld'] }).text).toBe('No period found in the law read (Not verified: model WHS Regulations r 43(2); this jurisdiction’s provision not checked)');
    // a site with no jurisdiction set
    expect(retentionOf('chemical').text).toBe('No period found in the law read (Not verified: WHS Regulations r 346(1)(b) (model numbering; no jurisdiction is set))');
    // Victoria: no model-law reference at all; other countries likewise
    const vic = retentionOf('notifiable_incident', { start: '2026-11-22', packs: ['au-vic'] });
    expect(vic).toMatchObject({ until: null, held: false, reference: null });
    expect(vic.text).toMatch(/Victoria/);
    expect(vic.text).not.toMatch(/WHS Act|s 38|model/);
    expect(retentionOf('asbestos_register', { packs: ['nz'] }).reference).toBeNull();
    // a site in Victoria and New South Wales shows the harmonised reference
    expect(retentionOf('asbestos_register', { packs: ['au-vic', 'au-nsw'] }).reference).toBe('model WHS Regulations r 425(2); this jurisdiction’s provision not checked');
    expect(retentionOf('asbestos_item', { packs: ['au-cth'] }).text).toBe('No period found in the law read (Not verified: WHS Regulations r 425(2))');
    // codes: read only in the ACT's approved copies
    expect(retentionOf('kit_check', { packs: ['au-act'] }).reference).toBe('First aid code s 3.1');
    expect(retentionOf('kit_check', { packs: ['au-cth'] }).reference).toBe('model First aid code s 3.1; this jurisdiction’s provision not checked');
    // health information: no period in the WHS laws read, and no pinpoint
    for (const kind of ['fa_treatment', 'health_need', 'person_health'] as const) {
      expect(retentionOf(kind, { packs: ['au-cth'] }), kind).toEqual({ text: 'No period found in the WHS laws read; health records laws may set one (not researched)', until: null, held: false, reference: null, keeps: 'BIZOMAT keeps every record: nothing is deleted automatically.' });
    }
    // every kind, every jurisdiction: Not verified wherever a reference shows, never a claim about the law
    for (const kind of Object.keys(RETENTION) as RetentionKind[]) {
      for (const packs of [[], ['au-cth'], ['au-act'], ['au-nsw'], ['au-wa'], ['au-vic'], ['uk-gb']]) {
        const r = retentionOf(kind, { start: '2026-11-22', packs });
        if (r.reference) expect(r.text, `${kind} ${packs}`).toContain(`(Not verified: ${r.reference})`);
        for (const re of FORBIDDEN) expect(`${r.text} ${r.keeps}`, `${kind} ${packs}`).not.toMatch(re);
        expect(r.text).not.toMatch(/delete|dispos/i);
      }
    }
  });

  it('keeps the register intervals as whole months the company sets, with BIZOMAT’s suggestions and their sources', () => {
    expect(intervalsOf('{}')).toEqual(Object.fromEntries(Object.entries(REGISTER_INTERVALS).map(([k, v]) => [k, v.months])));
    expect(intervalsOf('{"kitCheckMonths": 6, "drillMonths": 0, "cprMonths": 121, "sdsAgeMonths": 2.5, "x": 3}')).toMatchObject({ kitCheckMonths: 6, drillMonths: 12, cprMonths: 12, sdsAgeMonths: 60 });
    expect(intervalsOf('not json').kitCheckMonths).toBe(12);
    expect(REGISTER_INTERVALS.sdsAgeMonths.source).toMatch(/not a legal rule/);
    for (const [k, v] of Object.entries(REGISTER_INTERVALS)) {
      expect(v.months, k).toBeGreaterThanOrEqual(1);
      expect(v.months, k).toBeLessThanOrEqual(120);
      expect(v.source.length, k).toBeGreaterThan(10);
      for (const re of FORBIDDEN) expect(`${v.label} ${v.source}`, k).not.toMatch(re);
      if (!/BIZOMAT’s suggestion$|not a legal rule/.test(v.source)) expect(v.source, k).toMatch(/Not verified/);
    }
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-11-22', 60)).toBe('2031-11-22');
    expect(addMonths('2026-12-15', 12)).toBe('2027-12-15');
    // every label of the registers' lists says nothing about the law it cannot back
    const labels = JSON.stringify(REGISTER_LISTS);
    for (const re of FORBIDDEN) expect(labels).not.toMatch(re);
  });

  it('adds the release’s kinds to the shared lists', () => {
    expect(RULE_KINDS.record_fields).toBe('Fields shown for this jurisdiction');
    for (const k of ['drill', 'consultation', 'chemical', 'asbestos_register', 'emergency_plan', 'fa_kit']) expect(Object.hasOwn(ACTION_SOURCES, k), k).toBe(true);
    expect([...LIVE_ACTION_SOURCES]).toEqual(expect.arrayContaining(['drill', 'consultation']));
    for (const k of ['chemical', 'asbestos_register', 'emergency_plan', 'consultation', 'asset', 'doc']) expect(Object.hasOwn(LINK_TYPES, k), k).toBe(true);
  });
});

describe('BIZOMAT WHS registers: seed version 2 and the flag', () => {
  it('adds a draft retention version on the Act, the New South Wales fields and the codes read, without touching an administrator’s edits', async () => {
    await ensureSeed(env.DB);
    // an administrator's edit of a seeded rule stays when the seed runs again
    await run("UPDATE whs_rules SET body = 'Edited by a platform administrator' WHERE id = 'au-qld.retention@v1'");
    await run("UPDATE whs_meta SET value = '1' WHERE key = 'seed_version'");
    await ensureSeed(env.DB);
    expect((await env.DB.prepare("SELECT body FROM whs_rules WHERE id = 'au-qld.retention@v1'").first<{ body: string }>())!.body).toBe('Edited by a platform administrator');
    expect((await env.DB.prepare("SELECT value FROM whs_meta WHERE key = 'seed_version'").first<{ value: string }>())!.value).toBe('2');
    const v2 = (await env.DB.prepare("SELECT * FROM whs_rules WHERE kind = 'retention' AND version = 2 ORDER BY pack_id").all<any>()).results;
    expect(v2.map((r) => r.pack_id)).toEqual(['au-act', 'au-cth', 'au-nsw', 'au-nt', 'au-qld', 'au-sa', 'au-tas', 'au-wa']);
    for (const r of v2) {
      expect(r.status, r.id).toBe('draft');
      expect(r.verification, r.id).toBe('not_verified');
      expect(r.instrument_id, r.id).toBe(`${r.pack_id}.act`);
      expect(r.provision, r.id).toMatch(/s 38\(7\)/);
      expect(r.retention, r.id).toMatch(/^Draft, not verified/);
    }
    expect(v2.find((r) => r.pack_id === 'au-cth').source_check).toMatch(/compilation 16/);
    expect(v2.find((r) => r.pack_id === 'au-act').source_check).toMatch(/republication 30/);
    expect(v2.find((r) => r.pack_id === 'au-qld').provision).toMatch(/not checked/);
    // version 1 is still the active retention rule
    expect((await env.DB.prepare("SELECT status FROM whs_rules WHERE id = 'au-cth.retention@v1'").first<{ status: string }>())!.status).toBe('active');
    // New South Wales: the register of injuries' fields, active and Not verified
    const nsw = await env.DB.prepare("SELECT * FROM whs_rules WHERE id = 'au-nsw.injury_register@v1'").first<any>();
    expect(nsw).toMatchObject({ kind: 'record_fields', status: 'active', verification: 'not_verified', instrument_id: 'au-nsw.wim' });
    expect(JSON.parse(nsw.criteria_json).fields).toEqual(['address', 'age_at_injury', 'occupation', 'industry', 'insurer_reported_on']);
    // the codes read, Not verified, with what was read and what could not be reached
    const codes = (await env.DB.prepare("SELECT * FROM whs_instruments WHERE id LIKE 'au-act.code.%' OR id LIKE 'au-model.code.%' ORDER BY id").all<any>()).results;
    expect(codes.length).toBe(10);
    for (const i of codes) {
      expect(i.status, i.id).toBe('not_verified');
      expect(i.source_check, i.id).toMatch(/safeworkaustralia\.gov\.au/);
    }
    expect(codes.filter((i) => i.pack_id === 'au-act').map((i) => i.citation).sort()).toEqual(['NI2020-543', 'NI2022-687', 'NI2022-691', 'NI2023-632', 'NI2025-444']);
    // nothing seeded claims what it cannot
    const text = JSON.stringify([...v2, nsw, ...codes]);
    for (const re of FORBIDDEN) expect(text).not.toMatch(re);
    // nothing of it is verified, and no new rule applies to an incident
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM whs_rules WHERE kind IN ('retention', 'record_fields') AND verification <> 'not_verified'").first<{ n: number }>())!.n).toBe(0);
  });

  it('ships the email copies of register reminders off', async () => {
    expect(FLAGS.whs_reminder_emails).toMatchObject({ values: ['off', 'on'], enforcement: false, release: 'WHS registers' });
    expect(FLAGS.whs_reminder_emails.scopes).toContain('company');
    const owner = await signup('Reg flag');
    const co = await registerCompany(owner, 'Reg flag Works');
    expect(await flagOn(env.DB, 'whs_reminder_emails', { companyId: co })).toBe(false);
    expect(await flagOn(env.DB, 'whs_reminder_emails')).toBe(false);
  });
});
