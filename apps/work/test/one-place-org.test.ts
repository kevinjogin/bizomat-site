// One place to edit an organisation (owner, 11 Dec 2026): the details of a company's tools are changed on the company's
// Company page and written into every tool; the tools refuse them (409 COMPANY_MANAGED) and keep their own settings.
// Tools outside a company keep editing their own names.
import { describe, expect, it } from 'vitest';
import { env } from 'cloudflare:test';
import { signup, uniqueEmail } from './helpers';
import { abnValid } from '../src/worker/company/verify';

function newAbn(): string {
  for (;;) {
    const n = String(10 + Math.floor(Math.random() * 89)) + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');
    if (abnValid(n)) return n;
  }
}
const details = (name: string, abn: string, email: string) => ({
  kind: 'business', name, abn, email, phone: '(07) 3123 4567',
  addressLine1: '5 Example Road', suburb: 'Brisbane', state: 'QLD', postcode: '4000',
});

describe('one place to edit the organisation', () => {
  it('changes the details on the company and refuses them in its tools', async () => {
    const owner = await signup('Ola Owner');
    const abn = newAbn();
    const email = uniqueEmail('office');
    const reg = await owner.req('POST', '/api/company/companies', details('Ridge Electrical', abn, email));
    expect(reg.status).toBe(201);
    const { company, tools } = (await reg.json()) as any;

    // the tools refuse their organisation details...
    const fin = await owner.req('PATCH', `/api/fin/orgs/${tools.finance}`, { name: 'Other name' });
    expect(fin.status).toBe(409);
    expect(((await fin.json()) as any).details).toMatchObject({ code: 'COMPANY_MANAGED', companyId: company.id });
    expect((await owner.req('PATCH', `/api/fin/orgs/${tools.finance}`, { phone: '0400 000 000' })).status).toBe(409);
    expect((await owner.req('PATCH', `/api/crm/orgs/${tools.crm}`, { name: 'Other name' })).status).toBe(409);
    expect((await owner.req('PATCH', `/api/workspaces/${tools.tasks}`, { name: 'Other name' })).status).toBe(409);
    // ...and keep their own settings
    expect((await owner.req('PATCH', `/api/fin/orgs/${tools.finance}`, { gstBasis: 'cash' })).status).toBe(200);
    expect((await owner.req('PATCH', `/api/crm/orgs/${tools.crm}`, { industry: 'Electrical' })).status).toBe(200);
    expect((await owner.req('PATCH', `/api/workspaces/${tools.tasks}`, { color: '#0f766e' })).status).toBe(200);

    // one change on the company reaches every tool
    const saved = await owner.req('PATCH', `/api/company/c/${company.id}`, { ...details('Ridge Electrical Group', abn, email), website: 'https://ridge.example.com' });
    expect(saved.status).toBe(200);
    const ws = await env.DB.prepare('SELECT name FROM workspaces WHERE id = ?').bind(tools.tasks).first<{ name: string }>();
    const crm = await env.DB.prepare('SELECT name, website, address FROM crm_orgs WHERE id = ?').bind(tools.crm).first<any>();
    const books = await env.DB.prepare('SELECT name, abn, address FROM fin_orgs WHERE id = ?').bind(tools.finance).first<any>();
    expect(ws?.name).toBe('Ridge Electrical Group');
    expect(crm).toMatchObject({ name: 'Ridge Electrical Group', website: 'https://ridge.example.com', address: '5 Example Road, Brisbane QLD 4000' });
    expect(books).toMatchObject({ name: 'Ridge Electrical Group', abn, address: '5 Example Road, Brisbane QLD 4000' });
  });

  it('leaves tools outside a company to edit their own names', async () => {
    const solo = await signup('Sol Solo');
    expect((await solo.req('PATCH', `/api/workspaces/${solo.workspaceId}`, { name: 'My own boards' })).status).toBe(200);
    const books = await solo.json('POST', '/api/fin/orgs', { name: 'Home money', kind: 'personal' });
    expect((await solo.req('PATCH', `/api/fin/orgs/${books.id}`, { name: 'Household money' })).status).toBe(200);
  });

  it('adds people to a company’s tools only through its Members page', async () => {
    const owner = await signup('Pip People');
    const reg = (await (await owner.req('POST', '/api/company/companies', details('Banksia Builders', newAbn(), uniqueEmail('office')))).json()) as any;
    const { company, tools } = reg;
    const email = uniqueEmail('new');
    for (const path of [`/api/workspaces/${tools.tasks}/invitations`, `/api/crm/orgs/${tools.crm}/invitations`, `/api/fin/orgs/${tools.finance}/invitations`]) {
      const r = await owner.req('POST', path, { email, role: path.includes('/fin/') ? 'contributor' : 'member' });
      expect(r.status, path).toBe(409);
      expect(((await r.json()) as any).details.code).toBe('COMPANY_MANAGED_PEOPLE');
    }
    // the company's own invitation still gives a role in each tool
    const inv = await owner.req('POST', `/api/company/c/${company.id}/invitations`, { email, role: 'employee', tasksRole: 'member', crmRole: 'member', finRole: 'viewer' });
    expect(inv.status).toBe(201);
    // and a tool cannot change or remove a member of the company
    const ws = await env.DB.prepare('SELECT user_id FROM workspace_members WHERE workspace_id = ? LIMIT 1').bind(tools.tasks).first<{ user_id: string }>();
    expect((await owner.req('DELETE', `/api/workspaces/${tools.tasks}/members/${ws!.user_id}`)).status).toBe(409);
  });

  it('uses one logo for the company and all its tools', async () => {
    const owner = await signup('Lia Logo');
    const reg = (await (await owner.req('POST', '/api/company/companies', details('Wattle Works', newAbn(), uniqueEmail('office')))).json()) as any;
    const { company, tools } = reg;
    // a one-pixel PNG
    const png = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='), (ch) => ch.charCodeAt(0));
    const form = () => {
      const f = new FormData();
      f.set('file', new File([png], 'logo.png', { type: 'image/png' }));
      return f;
    };
    // the tools refuse their own logo
    expect((await owner.req('POST', `/api/crm/orgs/${tools.crm}/logo`, form())).status).toBe(409);
    expect((await owner.req('POST', `/api/fin/orgs/${tools.finance}/logo`, form())).status).toBe(409);
    const up = await owner.req('POST', `/api/company/c/${company.id}/logo`, form());
    expect(up.status).toBe(201);
    const key = (await env.DB.prepare('SELECT logo_key FROM co_companies WHERE id = ?').bind(company.id).first<{ logo_key: string }>())!.logo_key;
    expect(key).toMatch(/^co\//);
    for (const [table, id] of [['workspaces', tools.tasks], ['crm_orgs', tools.crm], ['fin_orgs', tools.finance]]) {
      expect((await env.DB.prepare(`SELECT logo_key FROM ${table} WHERE id = ?`).bind(id).first<{ logo_key: string }>())?.logo_key, table).toBe(key);
    }
    // every tool shows it, and so does the switcher's list
    const fin = await owner.req('GET', `/api/fin/orgs/${tools.finance}/logo`);
    expect(fin.status).toBe(200);
    expect(fin.headers.get('Content-Type')).toBe('image/png');
    const me = await owner.json('GET', '/api/system/me');
    expect(me.companies.find((c: any) => c.id === company.id).logoUrl).toContain(`/api/company/c/${company.id}/logo`);
    // removing it removes it everywhere
    await owner.json('DELETE', `/api/company/c/${company.id}/logo`);
    expect((await env.DB.prepare('SELECT logo_key FROM crm_orgs WHERE id = ?').bind(tools.crm).first<{ logo_key: string | null }>())?.logo_key).toBeNull();
  });
});
