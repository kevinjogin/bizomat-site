// BIZOMAT WHS, Release W2: regression tests for the fixes of the two independent reviews (25 Nov 2026). Self-appointment
// that would open health information, a consultation's actions following its confidential flag, a closed talk's files,
// confirming health information for emergencies, an outcome more serious than the incident's classification, the
// register reminders added (a site's chemicals register, an asbestos management plan, old safety data sheets), and the
// due rule on the due day.
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { newId } from '../src/worker/lib/util';
import { registerReminders } from '../src/worker/whs/reminders';
import { signup } from './helpers';
import { day, errorOf, registerCompany, team, w } from './whs-w2-helpers';

describe('WHS W2 review fixes', () => {
  it('never lets WHS staff appoint themselves first aider or warden, unless they work alone', async () => {
    const t = await team('Self');
    const me = await t.officer.req('POST', w(t.co, '/first-aid/first-aiders'), { siteId: t.siteA, userId: t.officer.userId });
    expect(me.status).toBe(403);
    expect(await errorOf(me)).toMatch(/cannot appoint yourself/);
    // another officer or manager does it
    expect((await t.manager.req('POST', w(t.co, '/first-aid/first-aiders'), { siteId: t.siteA, userId: t.officer.userId })).status).toBe(201);

    const plan = await t.manager.json('POST', w(t.co, '/emergency'), { siteId: t.siteA, title: 'Main building plan' });
    const self = await t.manager.req('POST', w(t.co, `/emergency/${plan.id}/people`), { role: 'warden', userId: t.manager.userId });
    expect(self.status).toBe(403);
    expect(await errorOf(self)).toMatch(/cannot name yourself a warden/);
    // naming oneself as a contact opens no health information
    expect((await t.manager.req('POST', w(t.co, `/emergency/${plan.id}/people`), { role: 'contact', userId: t.manager.userId })).status).toBe(201);
    expect((await t.officer.req('POST', w(t.co, `/emergency/${plan.id}/people`), { role: 'warden', userId: t.manager.userId })).status).toBe(201);

    // a company of one person does everything itself
    const solo = await signup('Solo owner');
    const soloCo = await registerCompany(solo, 'Solo Works');
    const site = await solo.json('POST', `/api/maintenance/c/${soloCo}/sites`, { code: 'S', name: 'Solo site' });
    expect((await solo.req('POST', w(soloCo, '/first-aid/first-aiders'), { siteId: site.id, userId: solo.userId })).status).toBe(201);
  });

  it('carries a consultation’s confidential flag to its actions in the same change', async () => {
    const t = await team('ConsultAct');
    const k = await t.manager.json('POST', w(t.co, '/consultations'), { heldOn: day(), matter: 'Workload concerns' });
    const act = await t.manager.json('POST', w(t.co, '/actions'), { sourceType: 'consultation', sourceId: k.id, title: 'Review rosters' });
    const flag = () => env.DB.prepare('SELECT confidential FROM whs_actions WHERE company_id = ? AND id = ?').bind(t.co, act.id).first<{ confidential: number }>();
    expect((await flag())?.confidential).toBe(0);
    await t.manager.json('PATCH', w(t.co, `/consultations/${k.id}`), { confidential: true });
    expect((await flag())?.confidential).toBe(1);
    // an officer who does not read confidential records no longer sees the action
    expect((await t.officer.req('GET', w(t.co, `/actions/${act.id}`))).status).toBe(404);
    await t.manager.json('PATCH', w(t.co, `/consultations/${k.id}`), { confidential: false });
    expect((await flag())?.confidential).toBe(0);
  });

  it('keeps a closed talk and its files from people who were not at it', async () => {
    const t = await team('TalkFiles');
    const talk = await t.officer.json('POST', w(t.co, '/talks'), { heldOn: day(), topics: 'Hot work' });
    await t.worker.json('POST', w(t.co, `/talks/${talk.id}/sign-on`), {});
    await t.officer.json('POST', w(t.co, `/talks/${talk.id}/close`));
    expect((await t.worker.req('GET', w(t.co, `/talks/${talk.id}`))).status).toBe(200);
    expect((await t.worker2.req('GET', w(t.co, `/talks/${talk.id}`))).status).toBe(404);
  });

  it('lets a person confirm their health information unchanged, moving the next ask on, and writes nothing once withdrawn', async () => {
    const t = await team('Confirm');
    const made = await t.worker.json('POST', w(t.co, '/health-needs/mine'), { kind: 'evacuation', details: 'Slow on stairs', siteIds: [t.siteA], consent: true });
    const id = made.need.id;
    await env.DB.prepare('UPDATE whs_health_needs SET review_on = ? WHERE company_id = ? AND id = ?').bind(day(-1), t.co, id).run();
    // an empty body confirms it is still right
    const ok = await t.worker.req('PATCH', w(t.co, `/health-needs/${id}`));
    expect(ok.status).toBe(200);
    const row = await env.DB.prepare('SELECT details, review_on FROM whs_health_needs WHERE company_id = ? AND id = ?').bind(t.co, id).first<any>();
    expect(row.details).toBe('Slow on stairs');
    expect(row.review_on > day(300)).toBe(true);
    // a date sent by the browser far in the future never moves it further
    await t.worker.json('PATCH', w(t.co, `/health-needs/${id}?today=2099-01-01`), {});
    expect((await env.DB.prepare('SELECT review_on FROM whs_health_needs WHERE id = ?').bind(id).first<any>()).review_on < '2030-01-01').toBe(true);
    await t.worker.json('POST', w(t.co, `/health-needs/${id}/withdraw`));
    const before = await env.DB.prepare("SELECT COUNT(*) AS n FROM whs_events WHERE company_id = ? AND entity_type = 'health_need'").bind(t.co).first<any>();
    expect((await t.worker.req('PATCH', w(t.co, `/health-needs/${id}`), {})).status).toBe(409);
    const after = await env.DB.prepare("SELECT COUNT(*) AS n FROM whs_events WHERE company_id = ? AND entity_type = 'health_need'").bind(t.co).first<any>();
    expect(after.n).toBe(before.n);
  });

  it('keeps a person’s more serious outcome after classification, saying so in the history, and never raises the incident by itself', async () => {
    const t = await team('Outcome');
    const inc = await t.worker.json('POST', w(t.co, '/incidents'), { kind: 'injury', title: 'Strained back', occurredDate: day(0), siteId: t.siteA, outcome: 'first_aid' });
    await t.officer.json('POST', w(t.co, `/incidents/${inc.id}/classify`), { kind: 'injury', severity: 'minor', outcome: 'first_aid', investigationRequired: false });
    await t.manager.json('POST', w(t.co, `/incidents/${inc.id}/advance`), { to: 'corrective_action' });
    const p = await t.officer.json('POST', w(t.co, `/incidents/${inc.id}/people`), { name: 'Agency worker', employer: 'labour_hire', outcome: 'medical_treatment' });
    expect(p.outcome).toBe('medical_treatment');
    expect((await env.DB.prepare('SELECT outcome FROM whs_incidents WHERE id = ?').bind(inc.id).first<any>()).outcome).toBe('first_aid');
    const ev = await env.DB.prepare("SELECT summary FROM whs_events WHERE company_id = ? AND action = 'incident.person_added'").bind(t.co).first<any>();
    expect(ev.summary).toMatch(/more serious than the incident’s classification/);
  });

  it('reminds of a site’s chemicals register, a linked asbestos plan and an old safety data sheet, once each', async () => {
    const t = await team('Remind');
    const entry = await t.officer.json('POST', w(t.co, '/chemicals'), { name: 'Old degreaser', addedOn: day(-800) });
    await t.officer.json('POST', w(t.co, `/chemicals/${entry.id}/places`), { siteId: t.siteA, area: 'Store' });
    // a safety data sheet issued long ago (the company looks at it again after 60 months by default)
    const t0 = Date.now();
    await env.DB.prepare("INSERT INTO erp_sds (id, company_id, chemical_id, status, name_on_sds, issue_date, obtained_on, file_name, mime, size, r2_key, created_at, updated_at) VALUES (?, ?, ?, 'current', 'Old degreaser', ?, ?, 'sds.pdf', 'application/pdf', 10, 'test/sds.pdf', ?, ?)").bind(newId(), t.co, entry.id, '2015-01-01', '2015-02-01', t0, t0).run();
    // an asbestos register with its management plan linked, made long ago
    const reg = newId();
    const doc = newId();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO erp_objects (id, company_id, object, number, title, status, data_json, search, sod_exception, status_at, version, created_at, updated_at) VALUES (?, ?, 'doc_controlled', ?, 'Plan', 'approved', '{\"confidentiality\":\"internal\"}', '', 0, ?, 1, ?, ?)").bind(doc, t.co, `DOC-${doc.slice(0, 5)}`, t0, t0, t0),
      env.DB.prepare("INSERT INTO whs_asbestos_registers (id, company_id, number, site_id, building, status, amp_doc_id, created_at, updated_at) VALUES (?, ?, ?, ?, 'Shed', 'active', ?, ?, ?)").bind(reg, t.co, `AR-${reg.slice(0, 4)}`, t.siteA, doc, Date.parse('2018-01-01'), t0),
    ]);
    const r1 = await registerReminders(env, day(), t.co);
    expect(r1.made).toBeGreaterThan(0);
    const kinds = await env.DB.prepare("SELECT entity_type, COUNT(*) AS n FROM whs_alerts WHERE company_id = ? AND kind = 'review_due' GROUP BY entity_type").bind(t.co).all<any>();
    const by = Object.fromEntries(kinds.results.map((k: any) => [k.entity_type, k.n]));
    expect(by.chemical_register).toBeGreaterThan(0);
    expect(by.asbestos_plan).toBeGreaterThan(0);
    expect(by.sds).toBeGreaterThan(0);
    // once per due date and person
    const r2 = await registerReminders(env, day(), t.co);
    expect(r2.made).toBe(0);
    // the overview counts the same
    const ov = await t.officer.json('GET', w(t.co, `/registers?today=${day()}`));
    const chem = ov.registers.find((x: any) => x.key === 'chemicals');
    expect(chem.due.find((d: any) => /Site registers/.test(d.what)).count).toBe(1);
    expect(chem.due.find((d: any) => /Safety data sheets/.test(d.what)).count).toBe(1);
    expect(ov.registers.find((x: any) => x.key === 'asbestos').due.find((d: any) => /Management plan/.test(d.what)).count).toBe(1);
  });

  it('counts a kit due on its due day, as its reminder does', async () => {
    const t = await team('DueDay');
    const kit = await t.officer.json('POST', w(t.co, '/first-aid/kits'), { siteId: t.siteA, location: 'Office' });
    // checked exactly twelve months ago: due today
    const checked = new Date(Date.now());
    checked.setUTCFullYear(checked.getUTCFullYear() - 1);
    const on = checked.toISOString().slice(0, 10);
    await env.DB.prepare("INSERT INTO whs_fa_kit_checks (id, company_id, kit_id, checked_on, complete, checked_by_name, created_at) VALUES (?, ?, ?, ?, 1, 'Checker', ?)").bind(newId(), t.co, kit.id, on, Date.now()).run();
    const ov = await t.officer.json('GET', w(t.co, `/registers?today=${day()}`));
    expect(ov.registers.find((x: any) => x.key === 'first-aid').due.find((d: any) => /Kit checks/.test(d.what)).count).toBe(1);
  });
});
