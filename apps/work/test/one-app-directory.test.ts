// One app, stage 2 (owner, 11 Dec 2026): every organisation a company deals with, once. A CRM company and the Finance
// contact it is billed as are one entry; a same-name pair kept twice is suggested and joined; suppliers come from Finance.
import { describe, expect, it } from 'vitest';
import { signup, uniqueEmail } from './helpers';
import { abnValid } from '../src/worker/company/verify';
import { matchName } from '../src/worker/company/links';

function newAbn(): string {
  for (;;) {
    const n = String(10 + Math.floor(Math.random() * 89)) + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');
    if (abnValid(n)) return n;
  }
}

describe('customers and suppliers, once', () => {
  it('matches names the way people write them', () => {
    expect(matchName('Harbour Fabrication Pty. Ltd.')).toBe(matchName('harbour fabrication'));
    expect(matchName('Smith & Sons')).toBe(matchName('Smith and Sons Limited'));
    expect(matchName('Alpha')).not.toBe(matchName('Alpha Beta'));
  });

  it('shows each organisation once and joins the ones kept twice', async () => {
    const owner = await signup('Dee Directory');
    const reg = (await (await owner.req('POST', '/api/company/companies', { kind: 'business', name: 'Gum Tree Joinery', abn: newAbn(), email: uniqueEmail('office'), phone: '(07) 3123 4567', addressLine1: '5 Example Road', suburb: 'Brisbane', state: 'QLD', postcode: '4000' })).json()) as any;
    const { company, tools } = reg;
    const crmCo = await owner.json('POST', `/api/crm/orgs/${tools.crm}/companies`, { name: 'Harbour Fabrication', email: 'accounts@harbour.example.com' });
    await owner.json('POST', `/api/fin/orgs/${tools.finance}/contacts`, { name: 'Harbour Fabrication Pty Ltd', kind: 'customer' });
    await owner.json('POST', `/api/fin/orgs/${tools.finance}/contacts`, { name: 'Steel Supplies', kind: 'supplier' });
    await owner.json('POST', `/api/crm/orgs/${tools.crm}/companies`, { name: 'Prospect Pty Ltd' });

    const before = await owner.json('GET', `/api/company/links/directory/${company.id}`);
    expect(before.can).toMatchObject({ createCustomer: true, createSupplier: true, link: true });
    const harbour = before.entries.filter((e: any) => matchName(e.name) === matchName('Harbour Fabrication'));
    expect(harbour).toHaveLength(1);
    expect(harbour[0]).toMatchObject({ crm: { id: crmCo.id }, finance: null, suggestion: { side: 'finance' } });
    expect(before.entries.find((e: any) => e.name === 'Steel Supplies')).toMatchObject({ roles: ['supplier'], crm: null });

    const joined = await owner.json('POST', `/api/company/links/directory/${company.id}/match`, {});
    expect(joined.linked).toBe(1);
    const after = await owner.json('GET', `/api/company/links/directory/${company.id}`);
    const one = after.entries.filter((e: any) => matchName(e.name) === matchName('Harbour Fabrication'));
    expect(one).toHaveLength(1);
    expect(one[0].crm.id).toBe(crmCo.id);
    expect(one[0].finance).not.toBeNull();
    expect(one[0].suggestion).toBeNull();

    // a new customer is made once and joined: Sales and CRM, then Finance from its details
    const made = await owner.json('POST', `/api/crm/orgs/${tools.crm}/companies`, { name: 'Blue Wren Cafe' });
    await owner.json('POST', `/api/company/links/crm/${tools.crm}/companies/${made.id}/customer`, {});
    const last = await owner.json('GET', `/api/company/links/directory/${company.id}`);
    expect(last.entries.find((e: any) => e.name === 'Blue Wren Cafe')).toMatchObject({ crm: { id: made.id }, finance: { kind: 'customer' } });

    // someone outside the company sees nothing
    const stranger = await signup('Stan Stranger');
    expect((await stranger.req('GET', `/api/company/links/directory/${company.id}`)).status).toBe(404);
  });
});
