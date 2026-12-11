// One company account and one Personal space (owner's decisions of 11 Dec 2026). With the switch on, a person registers
// one company of their own and can still be invited into others; everyone keeps their Personal space. The company list
// the shared switcher reads (/api/system/me) names each company's tools, so every tool opens in the company chosen.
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
const details = (name: string) => ({
  kind: 'business', name, abn: newAbn(), email: uniqueEmail('office'), phone: '(07) 3123 4567',
  addressLine1: '5 Example Road', suburb: 'Brisbane', state: 'QLD', postcode: '4000',
});

describe('one company per person', () => {
  it('registers one company of one’s own while the switch is on, and still joins others', async () => {
    const a = await signup('Una Owner');
    const first = await a.req('POST', '/api/company/companies', details('Una Works'));
    expect(first.status).toBe(201);
    // off (the registry default): a second is allowed
    expect((await a.req('POST', '/api/company/companies', details('Una Second'))).status).toBe(201);
    await env.DB.prepare("INSERT OR REPLACE INTO feature_flags (key, scope, scope_id, value, reason, updated_by, updated_at) VALUES ('one_company_per_person', 'global', '', 'on', 'test', 'test', ?)").bind(Date.now()).run();
    try {
      const third = await a.req('POST', '/api/company/companies', details('Una Third'));
      expect(third.status).toBe(409);
      expect(((await third.json()) as any).details.code).toBe('ONE_COMPANY');
      // someone without a company registers theirs
      const b = await signup('Bo Newcomer');
      expect((await b.req('POST', '/api/company/companies', details('Bo Trading'))).status).toBe(201);
    } finally {
      await env.DB.prepare("DELETE FROM feature_flags WHERE key = 'one_company_per_person' AND updated_by = 'test'").run();
    }
  });

  it('lists the Personal space and each company with its tools for the switcher', async () => {
    const a = await signup('Pia Person');
    const reg = await a.json('POST', '/api/company/companies', details('Pia Studio'));
    const me = await a.json('GET', '/api/system/me');
    const own = me.companies.find((c: any) => c.kind === 'own');
    const company = me.companies.find((c: any) => c.id === reg.company.id);
    expect(own).toBeTruthy();
    expect(own.tools.some((t: any) => t.app === 'tasks' && t.id === a.workspaceId)).toBe(true);
    expect(company.tools.map((t: any) => t.app).sort()).toEqual(['crm', 'finance', 'tasks']);
    expect(company.tools.find((t: any) => t.app === 'finance').kind).toBe('business');
  });
});
