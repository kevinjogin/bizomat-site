// BIZOMAT WHS, Release W2, stream A: the registers' foundation (docs/whs/design/design-w2.md, section 10). The overview
// (counts, due, missing, Planned, never a score or a compliance word); Safety information for every member with no
// quantities or health information, 404 outside the company; reviews, copies given and label checks append-only and in
// the company; register intervals; code lists; the warehouse mapping; the QR label holding the ERP address; reminders
// made once per due date and person, never with health information, email only with the flag on. (The company export
// never holding the health tables is checked in compliance.test.ts.)
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { registerReminders } from '../src/worker/whs/reminders';
import { day, team, w } from './whs-w2-helpers';

const FORBIDDEN = /\b(statutory|the law requires|as required by|required by law|compliant|compliance score|certified)\b/i;

describe('BIZOMAT WHS W2: the registers overview and Safety information', () => {
  it('counts what is in, due and missing, lists later registers as Planned, and never scores', async () => {
    const t = await team('Overview');
    expect((await t.worker.req('GET', w(t.co, '/registers'))).status).toBe(403);
    await t.officer.json('POST', w(t.co, '/chemicals'), { name: 'Degreaser' });
    await t.officer.json('POST', w(t.co, '/first-aid/kits'), { siteId: t.siteA, location: 'Office' });
    const o = await t.hsr.json('GET', w(t.co, '/registers'));
    const chem = o.registers.find((r: any) => r.key === 'chemicals');
    expect(chem.counts.entries).toBe(1);
    expect(chem.missing[0].count).toBe(1);
    const fa = o.registers.find((r: any) => r.key === 'first-aid');
    expect(fa.due.find((d: any) => d.what === 'Kit checks due').count).toBe(1);
    expect(fa.missing[0].count).toBe(2);
    expect(o.planned).toContain('Permits to work');
    expect(JSON.stringify(o)).not.toMatch(FORBIDDEN);
    expect(JSON.stringify(o)).not.toMatch(/score|percent|%/i);
  });

  it('shows every member a site’s safety information, read only, without quantities or health information', async () => {
    const t = await team('Safety info');
    const kit = await t.officer.json('POST', w(t.co, '/first-aid/kits'), { siteId: t.siteA, location: 'Lunch room' });
    await t.officer.json('POST', w(t.co, '/first-aid/first-aiders'), { siteId: t.siteA, userId: t.worker2.userId, contact: 'ext 9' });
    await t.worker.json('POST', w(t.co, '/health-needs/mine'), { kind: 'first_aid', details: 'Severe allergy to bees', siteIds: [t.siteA], consent: true });
    const chem = await t.officer.json('POST', w(t.co, '/chemicals'), { name: 'Chlorine tablets' });
    await t.officer.json('POST', w(t.co, `/chemicals/${chem.id}/places`), { siteId: t.siteA, area: 'Pool shed', maxQuantity: 50 });
    const list = await t.worker.json('GET', w(t.co, '/safety-info'));
    expect(list.sites.map((s: any) => s.id).sort()).toEqual([t.siteA, t.siteB].sort());
    const info = await t.worker.json('GET', w(t.co, `/safety-info?siteId=${t.siteA}`));
    expect(info.kits.map((k: any) => k.id)).toEqual([kit.id]);
    expect(info.firstAiders[0]).toEqual({ name: 'Safety info worker2', areas: '', shifts: '', contact: 'ext 9' });
    expect(info.chemicals[0].name).toBe('Chlorine tablets');
    const text = JSON.stringify(info);
    expect(text).not.toMatch(/bees|allergy/i);
    expect(text).not.toMatch(/maxQuantity|onHand|quantity/i);
    const other = await team('Safety info other');
    expect((await other.worker.req('GET', w(t.co, `/safety-info?siteId=${t.siteA}`))).status).toBe(404);
    expect((await t.worker.req('GET', w(t.co, `/safety-info?siteId=${other.siteA}`))).status).toBe(404);
  });
});

describe('BIZOMAT WHS W2: reviews, copies given, label checks and settings', () => {
  it('records reviews, copies and label checks append-only, for the company’s own records only', async () => {
    const t = await team('Logs');
    const chem = await t.officer.json('POST', w(t.co, '/chemicals'), { name: 'Acetone' });
    expect((await t.worker.req('POST', w(t.co, '/reviews'), { entityType: 'chemical', entityId: chem.id })).status).toBe(403);
    expect((await t.officer.req('POST', w(t.co, '/reviews'), { entityType: 'chemical', entityId: chem.id, trigger: 'made_up' })).status).toBe(400);
    expect((await t.officer.req('POST', w(t.co, '/reviews'), { entityType: 'chemical', entityId: chem.id, reviewedOn: day(1) })).status).toBe(400);
    const r = await t.officer.json('POST', w(t.co, '/reviews'), { entityType: 'chemical', entityId: chem.id, trigger: 'new_sds', hsrConsulted: true, outcome: 'Gloves changed to nitrile', contactUserId: t.hsr.userId });
    expect(r.reviews[0]).toMatchObject({ trigger: 'new_sds', hsrConsulted: true, contactName: 'Logs hsr', reviewedByName: 'Logs officer' });
    // a worker does not read the reviews log
    expect((await t.worker.req('GET', w(t.co, `/reviews?entityType=chemical&entityId=${chem.id}`))).status).toBe(403);
    await expect(env.DB.prepare("UPDATE whs_reviews SET outcome = 'x' WHERE company_id = ?").bind(t.co).run()).rejects.toThrow(/append-only/);
    await expect(env.DB.prepare('DELETE FROM whs_reviews WHERE company_id = ?').bind(t.co).run()).rejects.toThrow(/append-only/);

    const reg = await t.officer.json('POST', w(t.co, '/asbestos'), { siteId: t.siteA, building: 'Workshop' });
    expect((await t.officer.req('POST', w(t.co, '/copies'), { entityType: 'asbestos_register', entityId: reg.id, purpose: 'before_work' })).status).toBe(400);
    await t.officer.json('POST', w(t.co, '/copies'), { entityType: 'asbestos_register', entityId: reg.id, purpose: 'before_work', toName: 'Example Electrical', method: 'email' });
    expect((await t.manager.json('GET', w(t.co, `/asbestos/${reg.id}`))).copies[0].toName).toBe('Example Electrical');
    await expect(env.DB.prepare("UPDATE whs_copies_given SET to_name = 'x' WHERE company_id = ?").bind(t.co).run()).rejects.toThrow(/append-only/);

    expect((await t.officer.req('POST', w(t.co, '/label-checks'), { entityType: 'chemical', entityId: chem.id, result: 'missing' })).status).toBe(400);
    await t.officer.json('POST', w(t.co, '/label-checks'), { entityType: 'chemical', entityId: chem.id, result: 'in_place' });
    expect((await t.worker.json('GET', w(t.co, `/chemicals/${chem.id}`))).labelChecks).toHaveLength(1);
    // another company's record is refused
    const other = await team('Logs other');
    const theirs = await other.officer.json('POST', w(other.co, '/chemicals'), { name: 'Theirs' });
    expect((await t.officer.req('POST', w(t.co, '/reviews'), { entityType: 'chemical', entityId: theirs.id })).status).toBe(400);
    expect((await t.officer.req('POST', w(t.co, '/label-checks'), { entityType: 'chemical', entityId: theirs.id, result: 'in_place' })).status).toBe(400);
  });

  it('keeps intervals in whole months for WHS managers, code lists unique and archived, and warehouses mapped to sites', async () => {
    const t = await team('Settings');
    expect((await t.officer.req('PUT', w(t.co, '/settings/registers'), { kitCheckMonths: 6 })).status).toBe(403);
    expect((await t.manager.req('PUT', w(t.co, '/settings/registers'), { kitCheckMonths: 0 })).status).toBe(400);
    expect((await t.manager.req('PUT', w(t.co, '/settings/registers'), { kitCheckMonths: 1.5 })).status).toBe(400);
    const set = await t.manager.json('PUT', w(t.co, '/settings/registers'), { kitCheckMonths: 6 });
    expect(set.changed).toEqual(['kitCheckMonths']);
    expect((await t.manager.json('PUT', w(t.co, '/settings/registers'), { kitCheckMonths: 6 })).changed).toEqual([]);
    expect((await t.hsr.json('GET', w(t.co, '/settings/registers'))).intervals.kitCheckMonths.months).toBe(6);

    await t.manager.json('POST', w(t.co, '/code-lists'), { list: 'nature', code: '101', label: 'Fracture' });
    const dup = await t.manager.req('POST', w(t.co, '/code-lists'), { list: 'nature', code: '101', label: 'Again' });
    expect(dup.status).toBe(409);
    const codes = await t.hsr.json('GET', w(t.co, '/code-lists'));
    const archived = await t.manager.json('PATCH', w(t.co, `/code-lists/${codes.codes[0].id}`), { archived: true });
    expect(archived.archived).toBe(true);
    await expect(env.DB.prepare('DELETE FROM whs_code_lists WHERE company_id = ?').bind(t.co).run()).rejects.toThrow(/archived, not deleted/);

    const wh = await t.owner.json('POST', `/api/erp/c/${t.co}/warehouses`, { code: 'MAIN', name: 'Main store' });
    const whId = wh.id ?? wh.warehouse?.id;
    expect((await t.manager.json('PUT', w(t.co, `/warehouse-sites/${whId}`), { siteId: t.siteA })).siteId).toBe(t.siteA);
    const other = await team('Settings other');
    expect((await t.manager.req('PUT', w(t.co, `/warehouse-sites/${whId}`), { siteId: other.siteA })).status).toBe(400);
    expect((await t.manager.json('PUT', w(t.co, `/warehouse-sites/${whId}`), { siteId: null })).siteId).toBeNull();
  });

  it('makes a QR label holding the ERP address, for records of the company only', async () => {
    const t = await team('QR');
    const kit = await t.officer.json('POST', w(t.co, '/first-aid/kits'), { siteId: t.siteA, location: 'Van 3', kind: 'vehicle' });
    const res = await t.worker.req('GET', w(t.co, `/qr?for=kit:${kit.id}`));
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toMatch(/svg/);
    expect(await res.text()).toMatch(/First aid kit KIT-/);
    expect((await t.worker.req('GET', w(t.co, '/qr?for=kit:not-ours'))).status).toBe(404);
    expect((await t.worker.req('GET', w(t.co, '/qr?for=passwords:1'))).status).toBe(400);
  });
});

describe('BIZOMAT WHS W2: reminders', () => {
  it('makes each reminder once per due date and person, with no health information and no email while the flag is off', async () => {
    const t = await team('Reminders');
    const kit = await t.officer.json('POST', w(t.co, '/first-aid/kits'), { siteId: t.siteA, location: 'Store', responsibleId: t.worker.userId });
    await t.officer.json('POST', w(t.co, '/first-aid/first-aiders'), { siteId: t.siteA, userId: t.worker2.userId, cprOn: day(-400) });
    const need = await t.worker.json('POST', w(t.co, '/health-needs/mine'), { kind: 'evacuation', details: 'I am deaf: I do not hear the alarm', siteIds: [t.siteA], consent: true });
    await env.DB.prepare('UPDATE whs_health_needs SET review_on = ? WHERE company_id = ? AND id = ?').bind(day(-1), t.co, need.need.id).run();
    const first = await registerReminders(env, day(), t.co);
    expect(first.made).toBeGreaterThan(0);
    expect(first.emailed).toBe(0);
    const again = await registerReminders(env, day(), t.co);
    expect(again.made).toBe(0);
    const mine = await t.worker.json('GET', w(t.co, '/alerts'));
    expect(mine.alerts.map((x: any) => x.kind)).toEqual(expect.arrayContaining(['kit_check_due', 'health_info_review']));
    const all = await env.DB.prepare('SELECT title, body, emailed FROM whs_alerts WHERE company_id = ?').bind(t.co).all<any>();
    for (const x of all.results) {
      expect(JSON.stringify(x)).not.toMatch(/deaf|alarm/i);
      expect(x.emailed).toBe(0);
    }
    expect((await t.worker2.json('GET', w(t.co, '/alerts'))).alerts.some((x: any) => x.kind === 'qualification_due')).toBe(true);
    // My Work holds the kit check for the person responsible
    const work = await t.worker.json('GET', '/api/whs/my-work');
    const items = work.companies.find((c: any) => c.company.id === t.co).items;
    expect(items.some((x: any) => x.type === 'kit_check' && x.id === kit.id)).toBe(true);
    expect(JSON.stringify(items)).not.toMatch(/deaf/i);
  });
});

describe('BIZOMAT WHS W2: the example company', () => {
  it('makes the registers’ example records through the app’s own API, with no shared health information and no email', async () => {
    const { signup } = await import('./helpers');
    const a = await signup('W2 example owner');
    const made = (await (await a.req('POST', '/api/system/demo', {})).json()) as any;
    const co = made.companyId ?? made.company?.id ?? made.demo?.companyId ?? made.id;
    const chem = (await a.json('GET', w(co, '/chemicals'))).chemicals;
    expect(chem.map((x: any) => x.name).sort()).toEqual(['Bathroom cleaner, supermarket (example)', 'Solvent degreaser (example)']);
    const degreaser = chem.find((x: any) => x.productId);
    expect(degreaser.sds.signalWord).toBe('Warning');
    const asb = (await a.json('GET', w(co, '/asbestos'))).registers;
    expect(asb.map((r: any) => r.noneIdentified).sort()).toEqual([false, true]);
    const plans = (await a.json('GET', w(co, '/emergency'))).plans;
    expect(plans[0]).toMatchObject({ status: 'active' });
    expect(plans[0].lastDrill).not.toBeNull();
    expect((await a.json('GET', w(co, '/first-aid'))).kits).toHaveLength(1);
    expect((await a.json('GET', w(co, '/talks'))).talks[0]).toMatchObject({ status: 'closed', attendeeCount: 2 });
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM whs_health_needs WHERE company_id = ?').bind(co).first<{ n: number }>())!.n).toBe(0);
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM whs_alerts WHERE company_id = ? AND emailed = 1').bind(co).first<{ n: number }>())!.n).toBe(0);
    // removing the example company removes every register record, children first
    expect((await a.req('POST', '/api/system/demo/remove', {})).status).toBe(200);
    for (const t2 of ['whs_chemicals', 'erp_sds', 'whs_asbestos_registers', 'whs_emergency_plans', 'whs_drills', 'whs_fa_kits', 'whs_talks', 'whs_talk_attendees', 'whs_fa_treatments']) expect((await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t2} WHERE company_id = ?`).bind(co).first<{ n: number }>())!.n, t2).toBe(0);
  });
});
