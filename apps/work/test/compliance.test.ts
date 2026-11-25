// Existing users and the company rule (Stage 1, R7; docs/platform/compliance.md): the classification report, the
// individual accounts policy (brief test 17), notices with an approved list and recorded delivery, deadlines,
// suspension and restoring, exports (test 18), the deletion gate (test 19), password reset (S6), Google linking (L1)
// and the founder bootstrap. Every flag ships off; each test switches on what it needs and takes it back.
import { createExecutionContext, env, waitOnExecutionContext } from 'cloudflare:test';
import { unzipSync, strFromU8 } from 'fflate';
import { afterEach, describe, expect, it } from 'vitest';
import worker from '../src/worker/index';
import { ORIGIN, PASSWORD, raw, randomIp, signup, uniqueEmail, type Client } from './helpers';
import { abnValid } from '../src/worker/company/verify';
import { base32Decode, hotp, stepAt } from '../src/worker/platform/totp';
import { classify, runCompliance, saveSettings, DEFAULT_SETTINGS } from '../src/worker/compliance/core';
import { WHS_EXPORT, WHS_EXPORT_NOTE, runExports } from '../src/worker/compliance/export';
import { blockers, dryRun, runDeletion } from '../src/worker/compliance/deletion';
import { bootstrapFounder } from '../src/worker/services/platform-admin';
import { setGoogleExchangeForTests } from '../src/worker/auth/providers';

const DAY = 86_400_000;
afterEach(async () => {
  setGoogleExchangeForTests(null);
  await env.DB.prepare("DELETE FROM feature_flags WHERE key IN ('company_registration_required', 'individual_accounts_policy', 'migration_notifications', 'compliance_countdown', 'auto_suspension', 'auto_deletion', 'legal_review_completed', 'self_service_password_reset')").run();
});

function newAbn(): string {
  for (;;) {
    const n = String(10 + Math.floor(Math.random() * 89)) + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');
    if (abnValid(n)) return n;
  }
}

async function registered(c: Client) {
  const res = await c.req('POST', '/api/company/companies', { kind: 'business', name: 'Rule Works', legalName: '', abn: newAbn(), acn: '', email: uniqueEmail('accounts'), phone: '(02) 9876 5432', addressLine1: '12 Example Street', addressLine2: '', suburb: 'Sydney', state: 'NSW', postcode: '2000', website: '' });
  const data = (await res.json()) as any;
  if (res.status !== 201) throw new Error(`create company ${res.status}: ${JSON.stringify(data)}`);
  return { id: data.company.id as string, tools: data.tools as { tasks: string; crm: string; finance: string } };
}

const setFlag = (key: string, value = 'on') => env.DB.prepare("INSERT OR REPLACE INTO feature_flags (key, scope, scope_id, value, reason, updated_by, updated_at) VALUES (?, 'global', '', ?, 'test', 'test', 1)").bind(key, value).run();

async function founder() {
  const a = await signup('Fern Founder');
  await env.DB.prepare("INSERT INTO platform_admins (user_id, role, granted_by, granted_at) VALUES (?, 'founder', 'test', ?)").bind(a.userId, Date.now()).run();
  const start = await a.json('POST', '/api/admin/platform/security/mfa/start', {});
  await a.json('POST', '/api/admin/platform/security/mfa/confirm', { code: await hotp(base32Decode(start.secret), stepAt(Date.now())) });
  const reauth = async () => {
    await env.DB.prepare('UPDATE user_mfa SET last_step = 0 WHERE user_id = ?').bind(a.userId).run();
    await a.json('POST', '/api/admin/platform/security/reauth', { password: PASSWORD, code: await hotp(base32Decode(start.secret), stepAt(Date.now())) });
  };
  return { a, reauth };
}

describe('classification and the individual accounts policy (brief 7.1, 7.6, test 17)', () => {
  it('counts the people the company rule concerns, before anything is enforced', async () => {
    const solo = await signup('Cl Solo');
    const r = await classify(env.DB);
    expect(r.activeAccounts).toBeGreaterThan(0);
    expect(r.noCompany).toBeGreaterThanOrEqual(1);
    expect(r.policy).toBe('ALLOW_PERSONAL_WORKSPACE');
    const before = r.noCompany;
    await env.DB.prepare("INSERT INTO compliance_exemptions (user_id, reason, created_at) VALUES (?, 'Tester', ?)").bind(solo.userId, Date.now()).run();
    expect((await classify(env.DB)).noCompany).toBe(before - 1);
  });

  it('changes nothing while company registration is not required, whatever the policy says', async () => {
    const solo = await signup('Off Solo');
    await setFlag('individual_accounts_policy', 'INVITATION_ONLY');
    expect((await solo.req('GET', `/api/workspaces/${solo.workspaceId}`)).status).toBe(200);
    expect(await solo.json('GET', '/api/compliance/me')).toEqual({ required: false });
  });

  it('ALLOW_PERSONAL_WORKSPACE: the personal workspace works but cannot invite; INVITATION_ONLY: only registering or accepting; exempt people are not touched', async () => {
    const solo = await signup('Al Solo');
    await setFlag('company_registration_required');
    expect((await solo.req('GET', `/api/workspaces/${solo.workspaceId}`)).status).toBe(200);
    const inv = await solo.req('POST', `/api/workspaces/${solo.workspaceId}/invitations`, { email: uniqueEmail('x'), role: 'member' });
    expect(inv.status).toBe(403);
    expect(((await inv.json()) as any).details).toMatchObject({ code: 'PERSONAL_WORKSPACE_NO_INVITES' });

    await setFlag('individual_accounts_policy', 'INVITATION_ONLY');
    const blocked = await solo.req('GET', `/api/workspaces/${solo.workspaceId}`);
    expect(blocked.status).toBe(403);
    expect(((await blocked.json()) as any).details).toMatchObject({ code: 'COMPANY_REQUIRED' });
    // Still open: their account, their export, registering a company, the notice.
    expect((await solo.req('GET', '/api/compliance/me')).status).toBe(200);
    expect((await solo.req('GET', '/api/exports')).status).toBe(200);
    const co = await registered(solo);
    const after = await solo.req('GET', `/api/workspaces/${co.tools.tasks}`);
    expect(after.status, await after.clone().text()).toBe(200);
    expect((await solo.req('GET', `/api/workspaces/${solo.workspaceId}`)).status).toBe(200);

    const tester = await signup('Ty Tester');
    await env.DB.prepare("INSERT INTO compliance_exemptions (user_id, reason, created_at) VALUES (?, 'Internal tester', ?)").bind(tester.userId, Date.now()).run();
    expect((await tester.req('GET', `/api/workspaces/${tester.workspaceId}`)).status).toBe(200);
  });

  it('upgrading to a company keeps the personal workspace’s data', async () => {
    const solo = await signup('Up Solo');
    const board = await solo.json('POST', `/api/workspaces/${solo.workspaceId}/boards`, { name: 'My plans' });
    await registered(solo);
    expect((await solo.json('GET', `/api/boards/${board.id}`)).name ?? (await solo.json('GET', `/api/boards/${board.id}`)).board?.name).toBe('My plans');
  });
});

describe('notices, deadlines and suspension (brief 7.2 to 7.4)', () => {
  it('builds a dry-run list, sends only once approved and switched on, starts the deadline at delivery, suspends after it and restores on compliance', async () => {
    const { a, reauth } = await founder();
    const solo = await signup('Dee Deadline');
    await setFlag('company_registration_required');
    await setFlag('individual_accounts_policy', 'REQUIRE_COMPANY');
    const list = await a.json('POST', '/api/admin/platform/compliance/recipient-lists', {});
    expect(list.count).toBeGreaterThanOrEqual(1);
    const review = await a.json('GET', `/api/admin/platform/compliance/recipient-lists/${list.id}`);
    expect(review.people.map((p: any) => p.email)).toContain(solo.email);
    expect(review.people.map((p: any) => p.email)).not.toContain(a.email);
    expect(review.text.title).toMatch(/Register your company/);
    // Not approved: nothing goes. Approved but switched off: nothing goes.
    expect((await a.req('POST', `/api/admin/platform/compliance/recipient-lists/${list.id}/send`, {})).status).toBe(409);
    await reauth();
    await a.json('POST', `/api/admin/platform/compliance/recipient-lists/${list.id}/approve`, {});
    expect((await a.req('POST', `/api/admin/platform/compliance/recipient-lists/${list.id}/send`, {})).status).toBe(409);
    await setFlag('migration_notifications');
    const sent = await a.json('POST', `/api/admin/platform/compliance/recipient-lists/${list.id}/send`, {});
    expect(sent.sent).toBeGreaterThanOrEqual(1);
    // The countdown starts only once a notice was delivered or displayed, and only when switched on.
    await runCompliance(env as any);
    expect((await env.DB.prepare('SELECT deadline_at FROM compliance_accounts WHERE user_id = ?').bind(solo.userId).first<any>()).deadline_at).toBeNull();
    const notice = await solo.json('GET', '/api/compliance/me');
    expect(notice).toMatchObject({ required: true, policy: 'REQUIRE_COMPANY', suspended: false });
    await setFlag('compliance_countdown');
    await runCompliance(env as any);
    const acc = await env.DB.prepare('SELECT notified_at, deadline_at FROM compliance_accounts WHERE user_id = ?').bind(solo.userId).first<any>();
    expect(acc.deadline_at - acc.notified_at).toBe(7 * DAY);
    // An extension for everyone moves the deadline.
    await a.json('POST', '/api/admin/platform/compliance/extensions', { scope: 'user', scopeId: solo.userId, days: 3, reason: 'Waiting for the ABN' });
    await runCompliance(env as any);
    expect((await env.DB.prepare('SELECT deadline_at FROM compliance_accounts WHERE user_id = ?').bind(solo.userId).first<any>()).deadline_at - acc.notified_at).toBe(10 * DAY);
    // After the deadline, with suspension switched on: suspended, with the allowed addresses still open.
    await setFlag('auto_suspension');
    await runCompliance(env as any, acc.notified_at + 11 * DAY);
    const closed = await solo.req('GET', `/api/workspaces/${solo.workspaceId}`);
    expect(closed.status).toBe(403);
    expect(((await closed.json()) as any).details).toMatchObject({ code: 'ACCOUNT_SUSPENDED' });
    expect((await solo.req('POST', '/api/me/export', {})).status).toBe(201);
    // Registering a company restores access at once.
    await registered(solo);
    expect((await solo.req('GET', `/api/workspaces/${solo.workspaceId}`)).status).toBe(200);
    await runCompliance(env as any);
    expect((await env.DB.prepare('SELECT suspended_at, restored_at FROM compliance_accounts WHERE user_id = ?').bind(solo.userId).first<any>())).toMatchObject({ suspended_at: null });
  });
});

describe('data export (brief 7.6, test 18)', () => {
  it('builds a personal export of the person’s own data only, behind a link only they can use, that expires, all audited', async () => {
    const me = await signup('Ex Person');
    const other = await signup('Ex Other');
    await me.json('POST', `/api/workspaces/${me.workspaceId}/boards`, { name: 'Mine' });
    await other.json('POST', `/api/workspaces/${other.workspaceId}/boards`, { name: 'Theirs' });
    const x = await me.json('POST', '/api/me/export', {});
    expect((await me.req('POST', '/api/me/export', {})).status).toBe(409);
    expect((await runExports(env as any)).built).toBeGreaterThanOrEqual(1);
    const list = await me.json('GET', '/api/exports');
    expect(list.find((e: any) => e.id === x.id).status).toBe('ready');
    expect((await other.req('GET', `/api/exports/${x.id}/download`)).status).toBe(404);
    const res = await me.req('GET', `/api/exports/${x.id}/download`);
    expect(res.status).toBe(200);
    const files = unzipSync(new Uint8Array(await res.arrayBuffer()));
    const profile = JSON.parse(strFromU8(files['profile.json']));
    expect(profile[0].email).toBe(me.email);
    expect(JSON.stringify(profile)).not.toContain('password_hash');
    expect(Object.keys(files)).toContain('profile.csv');
    expect(JSON.stringify(Object.values(files).map((f) => strFromU8(f)))).not.toContain(other.email);
    const audit = await env.DB.prepare("SELECT action FROM audit_log WHERE target_id = ? ORDER BY created_at").bind(x.id).all<any>();
    expect(audit.results.map((r) => r.action)).toEqual(['export.requested', 'export.built', 'export.downloaded']);
    // After 7 days the link is gone.
    await runExports(env as any, Date.now() + 8 * DAY);
    expect((await me.req('GET', `/api/exports/${x.id}/download`)).status).toBe(410);
  });

  it('builds a company export for its owner and administrators only, with that company’s data only', async () => {
    const owner = await signup('Co Exporter');
    const co = await registered(owner);
    const second = await registered(await signup('Co Elsewhere'));
    const emp = await signup('Co Employee');
    const inv = await owner.json('POST', `/api/company/c/${co.id}/invitations`, { email: emp.email, role: 'employee' });
    await emp.json('POST', `/api/company/invitations/${decodeURIComponent(inv.url.split('/join/')[1])}/accept`, {});
    expect((await emp.req('POST', `/api/company/c/${co.id}/export`, {})).status).toBe(403);
    await owner.json('POST', `/api/crm/orgs/${co.tools.crm}/companies`, { name: 'Customer One' });
    const x = await owner.json('POST', `/api/company/c/${co.id}/export`, {});
    await runExports(env as any);
    const files = unzipSync(new Uint8Array(await (await owner.req('GET', `/api/exports/${x.id}/download`)).arrayBuffer()));
    expect(JSON.parse(strFromU8(files['company.json']))[0].id).toBe(co.id);
    expect(strFromU8(files['crm/crm_companies.json'])).toContain('Customer One');
    expect(Object.values(files).map((f) => strFromU8(f)).join('')).not.toContain(second.id);
  });
});

// BIZOMAT WHS in the company export (export.ts, WHS_EXPORT): never a health record, never a confidential report or
// anything that belongs to one; every other WHS row as before. The company's owner and administrators who ask for it
// read neither in the app once a WHS manager or health officer is appointed (whs/access.ts).
describe('the company export and BIZOMAT WHS’s health and confidential records', () => {
  const w = (co: string, path = '') => `/api/whs/c/${co}${path}`;
  const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4, 5, 6, 7, 8]);
  const upload = async (c: Client, co: string, kind: string, id: string, name: string) => {
    const fd = new FormData();
    fd.set('file', new File([PNG], name, { type: 'image/png' }));
    fd.set('kind', kind);
    fd.set('id', id);
    const res = await c.req('POST', w(co, '/files'), fd);
    if (res.status !== 201) throw new Error(`upload ${kind} ${res.status}: ${await res.text()}`);
  };
  /** Columns that tie a row to a WHS record whose visibility depends on it: such a table is never exported whole. */
  const TIES = ['confidential', 'incident_id', 'investigation_id', 'ra_id', 'entity_id', 'a_id', 'b_id', 'source_id', 'treatment'];

  it('lists every WHS table as exported, filtered or never exported, and never exports a table that points at a record whole', async () => {
    const tables = (await env.DB.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'whs\\_%' ESCAPE '\\' ORDER BY name").all<{ name: string }>()).results.map((r) => r.name);
    expect(tables.length).toBeGreaterThan(30);
    const unclassified = tables.filter((t) => !Object.hasOwn(WHS_EXPORT, t) || !['all', 'filtered', 'never'].includes(WHS_EXPORT[t].export));
    expect(unclassified, 'a WHS table the company export does not classify: add it to WHS_EXPORT in src/worker/compliance/export.ts').toEqual([]);
    expect(Object.keys(WHS_EXPORT).filter((t) => !tables.includes(t)), 'WHS_EXPORT names a table that does not exist').toEqual([]);
    expect(WHS_EXPORT.whs_health.export).toBe('never');
    for (const t of tables) {
      const cols = (await env.DB.prepare(`SELECT name FROM pragma_table_info('${t}')`).all<{ name: string }>()).results.map((r) => r.name);
      const rule = WHS_EXPORT[t];
      if (cols.some((c) => TIES.includes(c))) expect(rule.export, `${t} points at a WHS record: filter it or leave it out`).not.toBe('all');
      if (!cols.includes('company_id')) expect(rule.export, `${t} has no company: never in a company export`).toBe('never');
      // every filter runs on its table
      if (rule.export === 'filtered') await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t} x WHERE x.company_id = ? AND (${rule.keep})`).bind('none').first();
    }
  });

  it('never exports the health information of the registers (Release W2), nor a confidential consultation or its people', async () => {
    // the four health tables of the registers, never
    for (const t of ['whs_incident_people_health', 'whs_fa_treatments', 'whs_health_needs', 'whs_health_need_sites']) expect(WHS_EXPORT[t].export, t).toBe('never');
    // the registers every member reads, whole; what belongs to an incident or a record, only an open one's
    for (const t of ['whs_chemicals', 'whs_chemical_places', 'whs_asbestos_registers', 'whs_asbestos_items', 'whs_emergency_plans', 'whs_plan_people', 'whs_drills', 'whs_fa_arrangements', 'whs_first_aiders', 'whs_fa_kits', 'whs_fa_kit_checks', 'whs_talks', 'whs_talk_attendees', 'whs_done', 'whs_warehouse_sites', 'whs_code_lists']) expect(WHS_EXPORT[t].export, t).toBe('all');
    for (const t of ['whs_reviews', 'whs_label_checks', 'whs_copies_given', 'whs_notice_followups', 'whs_incident_preservation', 'whs_incident_people', 'whs_consultations', 'whs_consultation_people']) expect(WHS_EXPORT[t].export, t).toBe('filtered');
    // the filters, on rows of a company
    const co = `w2x-${crypto.randomUUID()}`;
    const t = Date.now();
    const run = (sql: string, ...args: unknown[]) => env.DB.prepare(sql).bind(...args).run();
    await run("INSERT INTO whs_consultations (id, company_id, number, held_on, led_by_name, matter, confidential, created_at, updated_at) VALUES ('w2-open', ?, 'CON-00001', '2026-11-20', 'Lead', 'A guard', 0, ?, ?)", co, t, t);
    await run("INSERT INTO whs_consultations (id, company_id, number, held_on, led_by_name, matter, confidential, created_at, updated_at) VALUES ('w2-conf', ?, 'CON-00002', '2026-11-20', 'Lead', 'A confidential matter', 1, ?, ?)", co, t, t);
    for (const [id, con] of [['w2-p-open', 'w2-open'], ['w2-p-conf', 'w2-conf']]) await run("INSERT INTO whs_consultation_people (id, company_id, consultation_id, name, created_at) VALUES (?, ?, ?, 'Someone', ?)", id, co, con, t);
    // a review of a register record is exported; one of a health record or an unknown kind is not
    for (const [id, type] of [['w2-r-plan', 'emergency_plan'], ['w2-r-chem', 'chemical_register'], ['w2-r-health', 'health_need'], ['w2-r-unknown', 'something_else']]) await run("INSERT INTO whs_reviews (id, company_id, entity_type, entity_id, reviewed_on, reviewed_by_name, created_at) VALUES (?, ?, ?, 'x', '2026-11-20', 'Pat', ?)", id, co, type, t);
    // an action raised from a confidential consultation is left out with it
    for (const [id, src] of [['w2-a-open', 'w2-open'], ['w2-a-conf', 'w2-conf']]) await run("INSERT INTO whs_actions (id, company_id, number, title, source_type, source_id, created_at, updated_at) VALUES (?, ?, ?, 'Do it', 'consultation', ?, ?, ?)", id, co, `ACT-${id}`, src, t, t);
    const kept = async (table: string) => {
      const rule = WHS_EXPORT[table];
      const where = rule.export === 'filtered' ? ` AND (${rule.keep})` : '';
      return (await env.DB.prepare(`SELECT x.id FROM ${table} x WHERE x.company_id = ?${where} ORDER BY x.id`).bind(co).all<{ id: string }>()).results.map((r) => r.id);
    };
    expect(await kept('whs_consultations')).toEqual(['w2-open']);
    expect(await kept('whs_consultation_people')).toEqual(['w2-p-open']);
    expect(await kept('whs_reviews')).toEqual(['w2-r-chem', 'w2-r-plan']);
    expect(await kept('whs_actions')).toEqual(['w2-a-open']);
    // (these rows cannot be deleted outside an example company’s removal, so they stay in the test’s own company)
  });

  it('leaves health records and confidential reports, and everything that belongs to them, out of the company export; keeps the rest', async () => {
    const owner = await signup('Wx Owner');
    const co = await registered(owner);
    const join = async (name: string, role: string) => {
      const p = await signup(name);
      const inv = await owner.json('POST', `/api/company/c/${co.id}/invitations`, { email: p.email, role: 'employee' });
      await p.json('POST', `/api/company/invitations/${decodeURIComponent(inv.url.split('/join/')[1])}/accept`, {});
      await owner.json('PUT', `/api/erp/c/${co.id}/roles/${p.userId}`, { roles: [role] });
      return p;
    };
    const manager = await join('Wx Manager', 'whs_manager');
    const health = await join('Wx Health', 'health_officer');
    const site = await owner.json('POST', `/api/maintenance/c/${co.id}/sites`, { code: 'WX', name: 'Wx site' });
    await manager.json('PUT', w(co.id, `/sites/${site.id}/jurisdictions`), { packIds: ['au-nsw'] });
    const today = new Date().toISOString().slice(0, 10);

    /** One of each WHS record, confidential or not, every text marked with `tag`; medical details marked HEALTHX. */
    const records = async (tag: 'CONFX' | 'OPENX', confidential: boolean) => {
      const low = tag.toLowerCase();
      const hz = await manager.json('POST', w(co.id, '/hazards'), { title: `${tag} hazard`, category: confidential ? 'psychosocial' : 'noise', confidential });
      const ra = (await manager.json('POST', w(co.id, '/risk-assessments'), {
        kind: confidential ? 'psychosocial' : 'task',
        title: `${tag} assessment`,
        confidential,
        content: { steps: [{ key: 'a', step: `${tag} step` }], lines: [{ stepKey: 'a', hazard: `${tag} line`, likelihood: 2, consequence: 2, controls: [{ stage: 'existing', hierarchy: 'administrative', description: `${tag} control` }] }] },
      })).assessment;
      const kind = confidential ? 'psychosocial' : 'injury';
      const inc = await manager.json('POST', w(co.id, '/incidents'), { kind, title: `${tag} incident`, description: `${tag} description`, occurredDate: today, siteId: site.id, confidential, health: { personName: `HEALTHX ${tag} person`, treatment: `HEALTHX ${tag} treatment` } });
      await manager.json('POST', w(co.id, `/incidents/${inc.id}/classify`), { kind, severity: 'serious', outcome: 'medical_treatment', investigationRequired: true });
      // a change after classification: tracked by the database (whs_incident_revisions)
      await manager.json('PATCH', w(co.id, `/incidents/${inc.id}`), { description: `${tag} description, corrected` });
      const inv = (await manager.json('POST', w(co.id, `/incidents/${inc.id}/investigation`), { team: [confidential ? health.userId : owner.userId] })).investigation;
      await manager.json('POST', w(co.id, `/investigations/${inv.id}/timeline`), { at: `${today} 09:00`, description: `${tag} timeline` });
      await manager.json('POST', w(co.id, `/investigations/${inv.id}/statements`), { witness: `${tag} witness`, statement: `${tag} statement` });
      await manager.json('POST', w(co.id, '/comments'), { entityType: 'incident', entityId: inc.id, body: `${tag} comment` });
      await manager.json('POST', w(co.id, '/comments'), { entityType: 'hazard', entityId: hz.id, body: `${tag} hazard comment` });
      await upload(manager, co.id, 'incident', inc.id, `${low}-photo.png`);
      await upload(manager, co.id, 'investigation', inv.id, `${low}-evidence.png`);
      await upload(health, co.id, 'health', inc.id, `healthx-${low}-certificate.png`);
      const notice = (await manager.json('POST', w(co.id, `/incidents/${inc.id}/notification/decision`), { packId: 'au-nsw', decision: 'assessing', reasons: `${tag} reasons` })).notices[0];
      await upload(manager, co.id, 'notice', notice.id, `${low}-notice.png`);
      const act = await manager.json('POST', w(co.id, '/actions'), { sourceType: 'incident', sourceId: inc.id, title: `${tag} action`, responsibleId: health.userId });
      const invAct = await manager.json('POST', w(co.id, '/actions'), { sourceType: 'investigation', sourceId: inv.id, title: `${tag} investigation action`, responsibleId: owner.userId });
      await manager.json('POST', w(co.id, '/links'), { fromType: 'hazard', fromId: hz.id, toType: 'incident', toId: inc.id });
      return { hz, ra, inc, inv, notice, act, invAct };
    };
    const conf = await records('CONFX', true);
    const open = await records('OPENX', false);
    const confIds = [conf.hz.id, conf.ra.id, conf.inc.id, conf.inv.id, conf.notice.id, conf.act.id, conf.invAct.id];

    // the rows to leave out are there
    const n = async (sql: string, ...args: unknown[]) => Number((await env.DB.prepare(sql).bind(...args).first<{ n: number }>())!.n);
    expect(await n('SELECT COUNT(*) AS n FROM whs_health WHERE company_id = ?', co.id)).toBe(2);
    expect(await n("SELECT COUNT(*) AS n FROM whs_files WHERE company_id = ? AND entity_type = 'health'", co.id)).toBe(2);
    for (const [t, col, id] of [['whs_incident_revisions', 'incident_id', conf.inc.id], ['whs_rule_checks', 'incident_id', conf.inc.id], ['whs_inv_statements', 'investigation_id', conf.inv.id], ['whs_inv_timeline', 'investigation_id', conf.inv.id], ['whs_inv_team', 'investigation_id', conf.inv.id], ['whs_alerts', 'entity_id', conf.inc.id], ['whs_alerts', 'entity_id', conf.inv.id], ['whs_alerts', 'entity_id', conf.act.id], ['whs_events', 'entity_id', conf.inc.id], ['whs_rule_checks', 'incident_id', open.inc.id]]) {
      expect(await n(`SELECT COUNT(*) AS n FROM ${t} WHERE company_id = ? AND ${col} = ?`, co.id, id), `${t} ${col}`).toBeGreaterThan(0);
    }
    // an action raised from the investigation of a confidential incident has no flag of its own: it goes by its source
    expect(await n('SELECT confidential AS n FROM whs_actions WHERE company_id = ? AND id = ?', co.id, conf.invAct.id)).toBe(0);
    // the owner, an ERP administrator, reads neither in the app once a WHS manager and a health officer are appointed
    expect((await owner.req('GET', w(co.id, `/incidents/${conf.inc.id}`))).status).toBe(404);
    expect((await owner.req('GET', w(co.id, `/incidents/${open.inc.id}/health`))).status).toBe(403);

    const x = await owner.json('POST', `/api/company/c/${co.id}/export`, {});
    for (let i = 0; i < 20; i++) {
      const s = await env.DB.prepare('SELECT status FROM data_exports WHERE id = ?').bind(x.id).first<{ status: string }>();
      if (s?.status !== 'queued') break;
      await runExports(env as any);
    }
    const res = await owner.req('GET', `/api/exports/${x.id}/download`);
    expect(res.status).toBe(200);
    const files = unzipSync(new Uint8Array(await res.arrayBuffer()));
    const all = Object.values(files).map((f) => strFromU8(f)).join('\n');
    const rows = (t: string): any[] => (files[`company/${t}.json`] ? JSON.parse(strFromU8(files[`company/${t}.json`])) : []);

    // none of it: no health record, no confidential record, nothing of theirs, by text or by id
    expect(Object.keys(files).filter((f) => f.includes('whs_health'))).toEqual([]);
    expect(all.toLowerCase()).not.toContain('healthx');
    expect(all.toLowerCase()).not.toContain('confx');
    for (const id of confIds) expect(all, id).not.toContain(id);
    expect(rows('whs_events').filter((e) => e.entity_type === 'health')).toEqual([]);
    expect(rows('whs_files').filter((f) => f.entity_type === 'health')).toEqual([]);

    // all of the rest
    expect(rows('whs_hazards').map((r) => r.id)).toEqual([open.hz.id]);
    expect(rows('whs_risk_assessments').map((r) => r.id)).toEqual([open.ra.id]);
    expect(rows('whs_ra_steps').map((r) => r.step)).toEqual(['OPENX step']);
    expect(rows('whs_ra_hazards').map((r) => r.hazard)).toEqual(['OPENX line']);
    expect(rows('whs_ra_controls').map((r) => r.description)).toEqual(['OPENX control']);
    expect(rows('whs_incidents').map((r) => r.id)).toEqual([open.inc.id]);
    expect(rows('whs_incident_revisions').length).toBeGreaterThan(0);
    expect(rows('whs_incident_revisions').every((r) => r.incident_id === open.inc.id)).toBe(true);
    expect(rows('whs_investigations').map((r) => r.id)).toEqual([open.inv.id]);
    expect(rows('whs_inv_team').map((r) => r.user_id).sort()).toEqual([manager.userId, owner.userId].sort());
    expect(rows('whs_inv_timeline').map((r) => r.description)).toEqual(['OPENX timeline']);
    expect(rows('whs_inv_statements').map((r) => r.statement)).toEqual(['OPENX statement']);
    expect(rows('whs_comments').map((r) => r.body).sort()).toEqual(['OPENX comment', 'OPENX hazard comment']);
    expect(rows('whs_files').map((r) => r.name).sort()).toEqual(['openx-evidence.png', 'openx-notice.png', 'openx-photo.png']);
    expect(rows('whs_reg_notices').map((r) => r.id)).toEqual([open.notice.id]);
    expect(rows('whs_rule_checks').length).toBe(await n('SELECT COUNT(*) AS n FROM whs_rule_checks WHERE company_id = ? AND incident_id = ?', co.id, open.inc.id));
    expect(rows('whs_actions').map((r) => r.id).sort()).toEqual([open.act.id, open.invAct.id].sort());
    expect(rows('whs_alerts').map((r) => r.entity_id)).toEqual(expect.arrayContaining([open.inv.id, open.act.id, open.invAct.id]));
    expect(rows('whs_links').map((r) => [r.a_id, r.b_id])).toEqual([[open.hz.id, open.inc.id]]);
    expect(rows('whs_events').map((r) => r.entity_id)).toEqual(expect.arrayContaining([open.hz.id, open.ra.id, open.inc.id, open.inv.id, open.act.id]));
    // table by table: every row not tied to a confidential or health record is there, and no other
    const tied = (r: Record<string, unknown>) => r.entity_type === 'health' || confIds.some((id) => JSON.stringify(r).includes(id)) || /confx|healthx/i.test(JSON.stringify(r));
    for (const [t, rule] of Object.entries(WHS_EXPORT)) {
      if (rule.export === 'never') continue;
      const inDb = (await env.DB.prepare(`SELECT * FROM ${t} WHERE company_id = ?`).bind(co.id).all<Record<string, unknown>>()).results;
      expect(rows(t).length, t).toBe(inDb.filter((r) => !tied(r)).length);
    }
    // the note says so, in plain words
    const readme = JSON.parse(strFromU8(files['README.json']));
    expect(readme.notes).toEqual([WHS_EXPORT_NOTE]);
    expect(WHS_EXPORT_NOTE).toMatch(/not in this export/);

    // personal exports hold no WHS records at all: neither the owner's nor the WHS manager's who made them
    for (const who of [owner, manager]) {
      const p = await who.json('POST', '/api/me/export', {});
      for (let i = 0; i < 20; i++) {
        const s = await env.DB.prepare('SELECT status FROM data_exports WHERE id = ?').bind(p.id).first<{ status: string }>();
        if (s?.status !== 'queued') break;
        await runExports(env as any);
      }
      const mine = unzipSync(new Uint8Array(await (await who.req('GET', `/api/exports/${p.id}/download`)).arrayBuffer()));
      const text = Object.values(mine).map((f) => strFromU8(f)).join('\n').toLowerCase();
      for (const marker of ['healthx', 'confx', 'openx']) expect(text, `${who.name}: ${marker}`).not.toContain(marker);
      expect(Object.keys(mine).filter((f) => f.includes('whs'))).toEqual([]);
    }
  }, 120_000);
});

describe('the deletion gate (brief 7.5, 7.6, test 19)', () => {
  it('refuses automatic deletion until a legal review is recorded, warns first, deletes in reviewed batches within the limit, and anonymises', async () => {
    const { a, reauth } = await founder();
    // Without a recorded legal review, auto_deletion cannot be switched on.
    await reauth();
    const refused = await a.req('PUT', '/api/admin/platform/flags/auto_deletion', { scope: 'global', value: 'on', reason: 'test', confirm: 'auto_deletion' });
    expect(refused.status).toBe(409);
    await reauth();
    await a.json('POST', '/api/admin/platform/compliance/legal-review', { reviewer: 'Example Legal', reviewedOn: '2026-11-19', jurisdictions: ['Australia', 'UK/EU'], retention: { accounts: '30 days after suspension' } });
    expect((await env.DB.prepare("SELECT value FROM feature_flags WHERE key = 'legal_review_completed'").first<any>()).value).toBe('on');
    await reauth();
    expect((await a.req('PUT', '/api/admin/platform/flags/auto_deletion', { scope: 'global', value: 'on', reason: 'Reviewed', confirm: 'auto_deletion' })).status).toBe(200);

    await saveSettings(env.DB, { ...DEFAULT_SETTINGS, batchMax: 1 });
    const t0 = Date.now();
    const people: Client[] = [];
    for (const n of ['Del One', 'Del Two']) {
      const p = await signup(n);
      people.push(p);
      await env.DB.prepare('INSERT INTO compliance_accounts (user_id, notified_at, deadline_at, suspended_at, updated_at) VALUES (?, ?, ?, ?, ?)').bind(p.userId, t0 - 50 * DAY, t0 - 43 * DAY, t0 - 40 * DAY, t0).run();
    }
    const held = await signup('Del Held');
    await env.DB.prepare('INSERT INTO compliance_accounts (user_id, notified_at, deadline_at, suspended_at, legal_hold, updated_at) VALUES (?, ?, ?, ?, 1, ?)').bind(held.userId, t0 - 50 * DAY, t0 - 43 * DAY, t0 - 40 * DAY, t0).run();
    expect(await blockers(env.DB, held.userId)).toContain('legal_hold');
    // The final warning first: nobody is due for deletion before it.
    const run1 = await runDeletion({ ...env, EMAIL_PROVIDER: 'log' } as any, t0);
    expect(run1).toMatchObject({ warned: 2, deleted: 0 });
    const warn = await env.DB.prepare('SELECT final_warning_at, deletion_due_at FROM compliance_accounts WHERE user_id = ?').bind(people[0].userId).first<any>();
    expect(warn.deletion_due_at - warn.final_warning_at).toBe(7 * DAY);
    // A dry run after the warning period: at most the batch limit, nothing deleted.
    const later = t0 + 8 * DAY;
    const d = await dryRun(env.DB, a.userId, undefined, later);
    expect(d.toDelete).toBe(1);
    expect((await env.DB.prepare('SELECT disabled_at FROM users WHERE id = ?').bind(d.accounts[0]).first<any>()).disabled_at).toBeNull();
    // Not approved: not deleted. Approved (founder, re-authenticated): deleted by the maintenance run.
    expect((await runDeletion(env as any, later)).deleted).toBe(0);
    await reauth();
    await a.json('POST', `/api/admin/platform/compliance/deletion/${d.id}/approve`, {});
    expect((await runDeletion(env as any, later)).deleted).toBe(1);
    const gone = await env.DB.prepare('SELECT email, name, password_hash, disabled_at FROM users WHERE id = ?').bind(d.accounts[0]).first<any>();
    expect(gone).toMatchObject({ name: 'Deleted user', password_hash: null });
    expect(gone.email).toMatch(/^deleted\+.*@deleted\.invalid$/);
    expect(gone.disabled_at).not.toBeNull();
    const batch = await env.DB.prepare('SELECT status, backups_expire_at FROM deletion_batches WHERE id = ?').bind(d.id).first<any>();
    expect(batch.status).toBe('done');
    expect(batch.backups_expire_at).toBeGreaterThan(later);
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM users WHERE id = ? AND disabled_at IS NULL').bind(held.userId).first<any>()).n).toBe(1);
    // No public way to start a deletion.
    expect((await raw('POST', '/api/compliance/deletion/run', { body: {} })).status).toBeGreaterThanOrEqual(400);
  });
});

describe('account safety', () => {
  it('resets a forgotten password only while switched on, only to a proven address, once, ending every session (audit S6)', async () => {
    const p = await signup('Pw Person');
    await env.DB.prepare("UPDATE users SET email_verified_at = ?, email_verified_via = 'link' WHERE id = ?").bind(Date.now(), p.userId).run();
    expect((await raw('POST', '/api/auth/password-reset', { body: { email: p.email } })).status).toBe(404);
    await setFlag('self_service_password_reset');
    const ask = async (email: string) => {
      const ctx = createExecutionContext();
      const res = await worker.fetch(new Request(`${ORIGIN}/api/auth/password-reset`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: ORIGIN, 'CF-Connecting-IP': randomIp() }, body: JSON.stringify({ email }) }), { ...env, EMAIL_PROVIDER: 'log' } as any, ctx);
      await waitOnExecutionContext(ctx);
      return res;
    };
    const unknown = await (await ask(uniqueEmail('nobody'))).json();
    const known = await (await ask(p.email)).json();
    expect(known).toEqual(unknown);
    const row = await env.DB.prepare("SELECT body FROM email_outbox WHERE to_email = ? ORDER BY created_at DESC LIMIT 1").bind(p.email).first<any>().catch(() => null);
    const url = (await env.DB.prepare("SELECT html FROM email_outbox WHERE to_email = ? AND template = 'notification' ORDER BY created_at DESC LIMIT 1").bind(p.email).first<any>())?.html ?? row?.body ?? '';
    const token = decodeURIComponent(/reset-password#([^"&<\s]+)/.exec(url)?.[1] ?? '');
    expect(token.length).toBeGreaterThan(20);
    expect((await raw('POST', '/api/auth/password-reset/confirm', { body: { token, password: 'short' } })).status).toBe(400);
    expect((await raw('POST', '/api/auth/password-reset/confirm', { body: { token, password: 'a-brand-new-horse-42!' } })).status).toBe(200);
    expect((await raw('POST', '/api/auth/password-reset/confirm', { body: { token, password: 'another-new-horse-43!' } })).status).toBe(400);
    expect((await p.req('GET', '/api/auth/me')).status).toBe(401);
  });

  it('removes an unproven password before Google links the account (audit L1 and S3)', async () => {
    const victim = uniqueEmail('victim');
    const squatter = await signup('Squatter', victim);
    await env.DB.prepare('UPDATE users SET email_verified_at = NULL WHERE id = ?').bind(squatter.userId).run();
    setGoogleExchangeForTests(async () => ({ subject: `g-${victim}`, email: victim, emailVerified: true, name: 'Real Owner' }));
    await env.DB.prepare("INSERT INTO oauth_states (state, provider, code_verifier, redirect_to, link_user_id, created_at, expires_at) VALUES ('st-l1', 'google', 'v', NULL, NULL, ?, ?)").bind(Date.now(), Date.now() + 600_000).run();
    const ctx = createExecutionContext();
    const res = await worker.fetch(new Request(`${ORIGIN}/api/auth/oauth/google/callback?code=c&state=st-l1`, { headers: { 'CF-Connecting-IP': randomIp(), Cookie: 'workos_oauth_state=st-l1' } }), { ...env, GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'secret' } as any, ctx);
    await waitOnExecutionContext(ctx);
    expect(res.status).toBe(302);
    expect(res.headers.get('Location')).not.toContain('error=');
    const u = await env.DB.prepare('SELECT password_hash, email_verified_via FROM users WHERE id = ?').bind(squatter.userId).first<any>();
    expect(u).toEqual({ password_hash: null, email_verified_via: 'google' });
    expect((await squatter.req('GET', '/api/auth/me')).status).toBe(401);
  });

  it('makes the first founder from the server setting only while there is none', async () => {
    const p = await signup('Boot Strap');
    const r = await bootstrapFounder({ DB: env.DB, PLATFORM_ADMIN_BOOTSTRAP: p.email });
    const founders = await env.DB.prepare("SELECT COUNT(*) AS n FROM platform_admins WHERE role = 'founder'").first<any>();
    if (r === 'granted') expect(founders.n).toBe(1);
    else expect(r).toBe('exists');
    expect(await bootstrapFounder({ DB: env.DB, PLATFORM_ADMIN_BOOTSTRAP: (await signup('Second Boot')).email })).toBe('exists');
  });

  it('keeps the audit log append only (audit S10)', async () => {
    await signup('Au Log');
    await expect(env.DB.prepare('DELETE FROM audit_log').run()).rejects.toThrow(/append only/);
    await expect(env.DB.prepare("UPDATE audit_log SET action = 'x'").run()).rejects.toThrow(/append only/);
  });
});
