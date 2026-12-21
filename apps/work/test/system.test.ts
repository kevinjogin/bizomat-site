// KEVOS® System (src/worker/system): every person's own company, their tools grouped by the company that holds them,
// isolation between companies, CAD Automation status scoped to a company, the CAD status report and the super
// admin's console.
import { SELF, env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { addMember, raw, signup, uniqueEmail, type Client } from './helpers';
import { reauthenticate } from './helpers';
import { seedCrmGuest, createOrg, joinOrg } from './crm-helpers';
import { createWs } from './fin-helpers';
import { abnValid } from '../src/worker/company/verify';
import { NOT_RECORDS, backfillOwnCompanies } from '../src/worker/system/system';
import { companyOwnedTables } from '../src/worker/platform/integrity';

const CAD_AUTH = `Basic ${btoa('cad:test-cad-status-secret')}`;

function newAbn(): string {
  for (;;) {
    const n = String(10 + Math.floor(Math.random() * 89)) + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');
    if (abnValid(n)) return n;
  }
}

async function registerCompany(c: Client, name: string) {
  const res = await c.req('POST', '/api/company/companies', {
    kind: 'business',
    name,
    legalName: '',
    abn: newAbn(),
    acn: '',
    email: uniqueEmail('accounts'),
    phone: '(02) 9876 5432',
    addressLine1: '12 Example Street',
    addressLine2: '',
    suburb: 'Sydney',
    state: 'NSW',
    postcode: '2000',
    website: '',
  });
  const data = (await res.json()) as any;
  if (res.status !== 201) throw new Error(`create company ${res.status}: ${JSON.stringify(data)}`);
  return data as { company: { id: string }; tools: { tasks?: string; crm?: string; finance?: string } };
}

async function joinCompany(owner: Client, companyId: string, invitee: Client, role: 'admin' | 'member') {
  const inv = await owner.json('POST', `/api/company/c/${companyId}/invitations`, { email: invitee.email, role, tasksRole: 'member', crmRole: null, finRole: null });
  const token = decodeURIComponent(inv.url.split('/join/')[1]);
  await invitee.json('POST', `/api/company/invitations/${token}/accept`, {});
}

const confirmEmail = (c: Client) => env.DB.prepare('UPDATE users SET email_verified_at = ? WHERE id = ?').bind(Date.now(), c.userId).run();

function cadReport(accounts: unknown[], auth = CAD_AUTH) {
  return SELF.fetch('http://example.com/api/id/cad-status', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: auth }, body: JSON.stringify({ accounts }) });
}

const grant = (c: Client, role: 'founder' | 'admin') =>
  env.DB.prepare('INSERT INTO platform_admins (user_id, role, granted_by, granted_at) VALUES (?, ?, ?, ?)').bind(c.userId, role, 'test', Date.now()).run();

describe('own companies and tools by company', () => {
  it('gives each person a company of their own holding the tools they own, made once', async () => {
    const a = await signup('Ola Own');
    const me = await a.json('GET', '/api/system/me');
    const own = me.companies.find((c: any) => c.kind === 'own');
    expect(own).toMatchObject({ name: 'Ola Own', role: 'owner' });
    expect(own.apps).toEqual(['tasks']);
    const again = await a.json('GET', '/api/system/me');
    expect(again.companies.filter((c: any) => c.kind === 'own')).toHaveLength(1);
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM sys_companies WHERE owner_id = ?').bind(a.userId).first<{ n: number }>())?.n).toBe(1);

    const crm = await createOrg(a, 'Ola Leads');
    const fin = await createWs(a, 'business');
    const view = await a.json('GET', `/api/system/companies/${own.id}`);
    expect(view.tools.map((t: any) => `${t.app}:${t.id}`).sort()).toEqual([`crm:${crm}`, `finance:${fin}`, `tasks:${a.workspaceId}`].sort());
    const ws = view.tools.find((t: any) => t.app === 'tasks');
    expect(ws.url).toBe(`/erp/tasks/w/${a.workspaceId}/home`);
    expect(ws.numbers).toMatchObject({ open: 0, projects: expect.any(Number) });
    // Someone added to the workspace as a member sees it under Ola's company, without the workspace's figures.
    const m = await signup('Max Member');
    await addMember(a, m, 'member');
    const mme = await m.json('GET', '/api/system/me');
    expect(mme.companies.find((c: any) => c.id === own.id)).toMatchObject({ role: 'guest', apps: ['tasks'] });
    const mview = await m.json('GET', `/api/system/companies/${own.id}`);
    expect(mview.tools).toHaveLength(1);
    expect(mview.tools[0]).toMatchObject({ id: a.workspaceId, role: 'member', numbers: null });

    await a.json('PATCH', `/api/system/companies/${own.id}`, { name: 'Ola Studio' });
    expect((await a.json('GET', '/api/system/me')).companies.find((c: any) => c.id === own.id).name).toBe('Ola Studio');
  });

  it('migration 0017 gives every existing active account its own company, once', async () => {
    const migration = (env as unknown as { TEST_MIGRATIONS: { name: string; queries: string[] }[] }).TEST_MIGRATIONS.find((m) => m.name.startsWith('0017_'))!;
    const run = async () => {
      for (const q of migration.queries) await env.DB.prepare(q).run();
    };
    const a = await signup('Mo Migrated');
    const off = await signup('Dee Disabled');
    await env.DB.prepare("UPDATE users SET name = '  ' WHERE id = ?").bind(a.userId).run();
    await env.DB.prepare('UPDATE users SET disabled_at = ? WHERE id = ?').bind(Date.now(), off.userId).run();
    await env.DB.prepare('DELETE FROM sys_companies WHERE owner_id IN (?, ?)').bind(a.userId, off.userId).run();
    await run();
    const row = await env.DB.prepare('SELECT name, created_via FROM sys_companies WHERE owner_id = ?').bind(a.userId).first<any>();
    expect(row).toMatchObject({ name: a.email.split('@')[0], created_via: 'migration' });
    expect(await env.DB.prepare('SELECT 1 FROM sys_companies WHERE owner_id = ?').bind(off.userId).first()).toBeNull();
    await run();
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM sys_companies WHERE owner_id = ?').bind(a.userId).first<{ n: number }>())?.n).toBe(1);
  });

  it('the maintenance backfill makes the missing own companies and is idempotent', async () => {
    const a = await signup('Bea Backfill');
    expect(await env.DB.prepare('SELECT 1 FROM sys_companies WHERE owner_id = ?').bind(a.userId).first()).toBeNull();
    await backfillOwnCompanies(env.DB as any, 5000);
    const row = await env.DB.prepare("SELECT name, created_via FROM sys_companies WHERE owner_id = ?").bind(a.userId).first<any>();
    expect(row).toMatchObject({ name: 'Bea Backfill', created_via: 'backfill' });
    expect(await backfillOwnCompanies(env.DB as any, 5000)).toBe(0);
  });

  it('puts a registered company’s tools in that company, and a tool shared with someone under its owner’s company', async () => {
    const owner = await signup('Reg Owner');
    const { company, tools } = await registerCompany(owner, 'Harbour Works');
    const me = await owner.json('GET', '/api/system/me');
    const reg = me.companies.find((c: any) => c.id === company.id);
    expect(reg).toMatchObject({ kind: 'registered', role: 'owner', name: 'Harbour Works' });
    expect(reg.apps.sort()).toEqual(['crm', 'finance', 'tasks']);
    // The company's tools are not also listed in the owner's own company.
    const own = me.companies.find((c: any) => c.kind === 'own');
    const ownView = await owner.json('GET', `/api/system/companies/${own.id}`);
    expect(ownView.tools.map((t: any) => t.id)).not.toContain(tools.crm);

    // Someone added straight to a tool (not to the company) sees that tool under the company, as a guest, and nothing else.
    const guest = await signup('Gil Guest');
    await seedCrmGuest(tools.crm!, guest, 'sales');
    const gme = await guest.json('GET', '/api/system/me');
    const shared = gme.companies.find((c: any) => c.id === company.id);
    expect(shared).toMatchObject({ role: 'guest', toolCount: 1, apps: ['crm'] });
    const gview = await guest.json('GET', `/api/system/companies/${company.id}`);
    expect(gview.tools.map((t: any) => t.id)).toEqual([tools.crm]);
    expect(gview.people).toBeNull();
    expect((await guest.req('PATCH', `/api/system/companies/${company.id}`, { name: 'Taken' })).status).toBe(403);
    // A tool shared from someone's own company sits under that person's own company.
    const solo = await signup('Sol Solo');
    const soloCrm = await createOrg(solo, 'Solo Leads');
    await joinOrg(solo, soloCrm, guest, 'member');
    const after = await guest.json('GET', '/api/system/me');
    const soloOwn = await env.DB.prepare('SELECT id FROM sys_companies WHERE owner_id = ?').bind(solo.userId).first<{ id: string }>();
    expect(after.companies.find((c: any) => c.id === soloOwn!.id)).toMatchObject({ kind: 'own', role: 'guest', apps: ['crm'] });
  });

  it('never shows one company to people outside it', async () => {
    const a = await signup('Ann Alpha');
    const b = await signup('Ben Beta');
    const { company } = await registerCompany(a, 'Alpha Pty Ltd');
    const aOwn = (await a.json('GET', '/api/system/me')).companies.find((c: any) => c.kind === 'own');
    for (const id of [company.id, aOwn.id]) {
      expect((await b.req('GET', `/api/system/companies/${id}`)).status).toBe(404);
      expect((await b.req('GET', `/api/system/companies/${id}/cad`)).status).toBe(404);
      expect((await b.req('PATCH', `/api/system/companies/${id}`, { name: 'Mine now' })).status).toBe(404);
    }
    expect((await b.json('GET', '/api/system/me')).companies.map((c: any) => c.id)).not.toContain(company.id);
    expect((await raw('GET', '/api/system/me')).status).toBe(401);
    // The same API under the System's own address.
    expect((await raw('GET', '/erp/api/system/me')).status).toBe(401);
    expect((await SELF.fetch('http://example.com/erp/login')).status).toBe(200);
  });
});

describe('CAD Automation in the System', () => {
  it('takes status reports only from the CAD client with its secret', async () => {
    const one = { email: uniqueEmail('cad'), emailVerified: true, computers: [], jobs: [], assistants: [] };
    expect((await cadReport([one], `Basic ${btoa('cad:wrong-secret')}`)).status).toBe(401);
    expect((await cadReport([one], `Basic ${btoa('cad-test:test-client-secret')}`)).status).toBe(403);
    expect((await cadReport([one], '')).status).toBe(401);
    const bad = await cadReport([{ ...one, computers: Array.from({ length: 21 }, (_, i) => ({ name: `PC${i}`, online: true })) }]);
    expect(bad.status).toBe(400);
    const ok = await cadReport([one]);
    expect(ok.status).toBe(200);
    expect(((await ok.json()) as any).accounts).toBe(1);
    // A later report replaces the earlier one.
    await cadReport([{ ...one, computers: [{ name: 'WS-1', online: true }] }]);
    const row = await env.DB.prepare('SELECT computers_json FROM sys_cad_status WHERE email = ?').bind(one.email).first<{ computers_json: string }>();
    expect(JSON.parse(row!.computers_json)).toEqual([{ name: 'WS-1', online: true }]);
  });

  it('shows the company’s owner and administrators everyone’s computers, each member only their own, and no other company anything', async () => {
    const owner = await signup('Cora Owner');
    const admin = await signup('Abe Admin');
    const member = await signup('Mia Member');
    const outsider = await signup('Oz Outsider');
    for (const c of [owner, admin, member, outsider]) await confirmEmail(c);
    const { company } = await registerCompany(owner, 'Cora Engineering');
    await joinCompany(owner, company.id, admin, 'admin');
    await joinCompany(owner, company.id, member, 'member');
    const report = (c: Client, pc: string) => ({ email: c.email, emailVerified: true, computers: [{ name: pc, online: true, solidworks: '2024 SP2' }], jobs: [{ id: `job-${pc}`, tool: 'sw_add_features', status: 'done', at: Date.now() }], assistants: [{ app: 'Claude', lastUsed: Date.now() }] });
    // The member's report is matched by their KEVOS® account id, the others' by confirmed email.
    const res = await cadReport([report(owner, 'OWNER-PC'), report(admin, 'ADMIN-PC'), { ...report(member, 'MEMBER-PC'), email: uniqueEmail('elsewhere'), sub: member.userId }, report(outsider, 'OUTSIDER-PC')]);
    expect(res.status).toBe(200);

    const pcs = (r: any) => r.people.flatMap((p: any) => (p.status?.computers ?? []).map((m: any) => m.name)).sort();
    const asOwner = await owner.json('GET', `/api/system/companies/${company.id}/cad`);
    expect(asOwner.scope).toBe('company');
    expect(pcs(asOwner)).toEqual(['ADMIN-PC', 'MEMBER-PC', 'OWNER-PC']);
    const asAdmin = await admin.json('GET', `/api/system/companies/${company.id}/cad`);
    expect(pcs(asAdmin)).toEqual(['ADMIN-PC', 'MEMBER-PC', 'OWNER-PC']);
    const asMember = await member.json('GET', `/api/system/companies/${company.id}/cad`);
    expect(asMember.scope).toBe('self');
    expect(pcs(asMember)).toEqual(['MEMBER-PC']);
    expect((await outsider.req('GET', `/api/system/companies/${company.id}/cad`)).status).toBe(404);
    const outsiderOwn = (await outsider.json('GET', '/api/system/me')).companies.find((c: any) => c.kind === 'own');
    expect(pcs(await outsider.json('GET', `/api/system/companies/${outsiderOwn.id}/cad`))).toEqual(['OUTSIDER-PC']);
    expect(JSON.stringify(asOwner)).not.toContain('OUTSIDER-PC');

    // A guest (one tool shared, not a company member) sees no CAD computers in that company.
    const guest = await signup('Gwen Guest');
    const tools = (await owner.json('GET', `/api/system/companies/${company.id}`)).tools;
    await seedCrmGuest(tools.find((t: any) => t.app === 'crm').id, guest, 'sales');
    expect(await guest.json('GET', `/api/system/companies/${company.id}/cad`)).toEqual({ scope: 'none', people: [] });
  });

  it('matches by email only when both sides have confirmed it', async () => {
    const a = await signup('Una Unconfirmed');
    await env.DB.prepare('UPDATE users SET email_verified_at = NULL WHERE id = ?').bind(a.userId).run();
    await cadReport([{ email: a.email, emailVerified: true, computers: [{ name: 'X-PC', online: false }], jobs: [], assistants: [] }]);
    const own = (await a.json('GET', '/api/system/me')).companies.find((c: any) => c.kind === 'own');
    expect((await a.json('GET', `/api/system/companies/${own.id}/cad`)).people[0].status).toBeNull();
    await confirmEmail(a);
    await cadReport([{ email: a.email, emailVerified: false, computers: [{ name: 'X-PC', online: false }], jobs: [], assistants: [] }]);
    expect((await a.json('GET', `/api/system/companies/${own.id}/cad`)).people[0].status).toBeNull();
    await cadReport([{ email: a.email, emailVerified: true, computers: [{ name: 'X-PC', online: false }], jobs: [], assistants: [] }]);
    expect((await a.json('GET', `/api/system/companies/${own.id}/cad`)).people[0].status.computers[0].name).toBe('X-PC');
  });
});

describe('super admin console', () => {
  const GETS = ['/api/admin/system/overview', '/api/admin/system/users', '/api/admin/system/companies', '/api/admin/system/activity'];

  it('answers 404 to everyone but platform admins', async () => {
    const c = await signup('Pat Plain');
    for (const p of GETS) expect((await c.req('GET', p)).status).toBe(404);
    expect((await c.req('POST', '/api/admin/system/backfill', {})).status).toBe(404);
    expect((await raw('GET', GETS[0])).status).toBe(401);
  });

  it('lists every account and company with activity across the tools; only the founder changes anything', async () => {
    const founder = await signup('Fay Founder');
    const support = await signup('Sam Support');
    await grant(founder, 'founder');
    await reauthenticate(founder);
    await grant(support, 'admin');
    const owner = await signup('Rob Registered');
    const { company } = await registerCompany(owner, 'Rob Fabrication');
    await createOrg(owner, 'Rob Leads');

    for (const p of GETS) expect((await support.req('GET', p)).status).toBe(200);
    const overview = await founder.json('GET', '/api/admin/system/overview');
    expect(overview.users.total).toBeGreaterThan(2);
    expect(overview.companies.registered).toBeGreaterThan(0);

    const users = await founder.json('GET', `/api/admin/system/users?q=${encodeURIComponent(owner.email)}`);
    expect(users.users).toHaveLength(1);
    expect(users.users[0]).toMatchObject({ id: owner.userId, tasks: 2, crm: 2 });
    expect(users.users[0].registered).toContain('Rob Fabrication (owner)');
    const companies = await founder.json('GET', '/api/admin/system/companies?q=Rob%20Fabrication');
    expect(companies.companies[0]).toMatchObject({ id: company.id, kind: 'registered', owner_email: owner.email, people: 1, tools: 3 });

    const activity = await founder.json('GET', `/api/admin/system/activity?user=${owner.userId}`);
    const apps = new Set(activity.events.map((e: any) => e.app));
    expect(apps.has('sign-in')).toBe(true);
    expect(apps.has('company')).toBe(true);
    expect(activity.events.every((e: any) => e.actor_id === owner.userId)).toBe(true);
    const crmOnly = await founder.json('GET', '/api/admin/system/activity?app=crm');
    expect(crmOnly.events.every((e: any) => e.app === 'crm')).toBe(true);
    // Usage only: the record's name is never in the feed.
    expect(JSON.stringify(crmOnly)).not.toContain('secret');

    // Only the founder acts.
    expect((await support.req('POST', `/api/admin/system/users/${owner.userId}/disable`, {})).status).toBe(403);
    expect((await support.req('POST', `/api/admin/system/companies/${company.id}/suspend`, {})).status).toBe(403);
    expect((await support.req('POST', '/api/admin/system/backfill', {})).status).toBe(403);
    expect((await founder.req('POST', `/api/admin/system/users/${founder.userId}/disable`, {})).status).toBe(400);

    await founder.json('POST', `/api/admin/system/users/${owner.userId}/disable`, {});
    expect((await owner.req('GET', '/api/system/me')).status).toBe(401);
    await founder.json('POST', `/api/admin/system/users/${owner.userId}/enable`, {});
    expect((await env.DB.prepare('SELECT disabled_at FROM users WHERE id = ?').bind(owner.userId).first<any>()).disabled_at).toBeNull();

    await founder.json('POST', `/api/admin/system/companies/${company.id}/suspend`, {});
    expect((await env.DB.prepare('SELECT suspended_at FROM co_companies WHERE id = ?').bind(company.id).first<any>()).suspended_at).toBeTruthy();
    await founder.json('POST', `/api/admin/system/companies/${company.id}/resume`, {});
    expect((await env.DB.prepare('SELECT suspended_at FROM co_companies WHERE id = ?').bind(company.id).first<any>()).suspended_at).toBeNull();

    const made = await founder.json('POST', '/api/admin/system/backfill', {});
    expect(made.made).toBeGreaterThanOrEqual(0);
    expect((await founder.json('POST', '/api/admin/system/backfill', {})).made).toBe(0);
    const audit = await env.DB.prepare("SELECT COUNT(*) AS n FROM audit_log WHERE actor_id = ? AND action LIKE 'system.%'").bind(founder.userId).first<{ n: number }>();
    expect(audit!.n).toBeGreaterThanOrEqual(4);
  });
});

// An own company that holds nothing is left out of the person's list while they work in a registered company (flag
// hide_empty_own_company, off by default; owner, 22 Nov 2026). Nothing is deleted, and it is listed again once it holds
// a tool or a record.
describe('an own company that holds nothing', () => {
  const hideEmptyOwn = (value: 'on' | 'off', scope: 'global' | 'company' = 'global', id = '') =>
    env.DB.prepare("INSERT OR REPLACE INTO feature_flags (key, scope, scope_id, value, reason, updated_by, updated_at) VALUES ('hide_empty_own_company', ?, ?, ?, 'test', 'test', 1)").bind(scope, id, value).run();
  const kinds = async (c: Client) => ((await c.json('GET', '/api/system/me')).companies as { kind: string }[]).map((x) => x.kind);
  /** A person with a registered company whose own company holds nothing: its sign-up workspace deleted. */
  async function emptied(name: string) {
    const c = await signup(name);
    await registerCompany(c, `${name} Pty Ltd`);
    const own = (await c.json('GET', '/api/system/me')).companies.find((x: any) => x.kind === 'own').id as string;
    const ws = (await c.json('GET', `/api/system/companies/${own}`)).tools.find((t: any) => t.app === 'tasks');
    await c.json('DELETE', `/api/workspaces/${ws.id}`, { confirmName: ws.name });
    return { c, own };
  }

  it('is listed while the flag is off, then left out of the list but still opens, and comes back with a tool', async () => {
    const { c, own } = await emptied('Hana Hidden');
    expect(await kinds(c)).toEqual(['registered', 'own']);
    await hideEmptyOwn('on');
    expect(await kinds(c)).toEqual(['registered']);
    // Never deleted: the address opens, and the company is still there.
    const view = await c.json('GET', `/api/system/companies/${own}`);
    expect(view.company).toMatchObject({ id: own, kind: 'own', hidden: true });
    expect(await env.DB.prepare('SELECT id FROM sys_companies WHERE id = ?').bind(own).first()).not.toBeNull();
    // A CRM of the person's own, linked to no registered company, is held by the own company: listed again.
    await createOrg(c, 'Side Leads');
    expect(await kinds(c)).toEqual(['registered', 'own']);
  });

  it('counts records, not the defaults a page makes or the numbering left behind', async () => {
    const { c, own } = await emptied('Rita Records');
    await hideEmptyOwn('on');
    // Opening Health and Safety makes the company's risk matrix and settings: not records.
    await c.json('GET', `/api/whs/c/${own}/me`);
    expect(await env.DB.prepare('SELECT COUNT(*) AS n FROM whs_settings WHERE company_id = ?').bind(own).first<{ n: number }>()).toMatchObject({ n: 1 });
    expect(await kinds(c)).toEqual(['registered']);
    // A product is a record: listed again.
    await c.json('POST', `/api/erp/c/${own}/products`, { type: 'component', number: 'BR-100', name: 'Bracket' });
    expect(await kinds(c)).toEqual(['registered', 'own']);
  });

  it('is never left out for someone in no registered company, and the flag may be set for one own company', async () => {
    const solo = await signup('Sol Solo');
    const soloOwn = (await solo.json('GET', '/api/system/me')).companies.find((x: any) => x.kind === 'own');
    const ws = (await solo.json('GET', `/api/system/companies/${soloOwn.id}`)).tools.find((t: any) => t.app === 'tasks');
    await solo.json('DELETE', `/api/workspaces/${ws.id}`, { confirmName: ws.name });
    await hideEmptyOwn('on');
    expect(await kinds(solo)).toEqual(['own']);

    await hideEmptyOwn('off');
    const one = await emptied('Ona One');
    const other = await emptied('Otto Other');
    await hideEmptyOwn('on', 'company', one.own);
    expect(await kinds(one.c)).toEqual(['registered']);
    expect(await kinds(other.c)).toEqual(['registered', 'own']);
  });

  it('counts a record in a company table added after the flag was written, the Marketplace’s and the ERP’s included', async () => {
    // Migrations 0044 to 0065: nothing here is on the ignore list, so a row in any of them lists the company again.
    const tables = await companyOwnedTables(env.DB);
    for (const t of ['whs_chemicals', 'mkt_suppliers', 'erp_supplier_invoices', 'erp_customer_enquiries', 'erp_standard_costs', 'erp_putaway_rules', 'erp_transfer_holds']) {
      expect(tables, t).toContain(t);
      expect(NOT_RECORDS, t).not.toContain(t);
    }
    const { c, own } = await emptied('Nora Newer');
    await hideEmptyOwn('on');
    expect(await kinds(c)).toEqual(['registered']);
    await env.DB.prepare("INSERT INTO mkt_suppliers (company_id, slug, display_name, created_at, updated_at) VALUES (?, 'nora-newer', 'Nora Newer', 1, 1)").bind(own).run();
    expect(await kinds(c)).toEqual(['registered', 'own']);
    await env.DB.prepare('DELETE FROM mkt_suppliers WHERE company_id = ?').bind(own).run();
    expect(await kinds(c)).toEqual(['registered']);
  });

  it('ignores only tables that exist', async () => {
    const tables = await companyOwnedTables(env.DB);
    for (const t of NOT_RECORDS) expect(tables, t).toContain(t);
  });
});
