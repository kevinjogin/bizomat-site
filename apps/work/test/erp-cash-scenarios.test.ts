// Cash scenarios (src/worker/erp/objects/cash.ts, Finance's cashForecast with a scenario): a saved what-if is worked out
// beside the forecast as it stands, from the workspace's own open invoices and bills; customers paying later and only
// part of what they owe, and one-off amounts, move the closing cash exactly; nothing is posted; reading one needs the ERP
// role and the workspace's books in Finance; another company never sees it.
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { signup, uniqueEmail, type Client } from './helpers';
import { abnValid } from '../src/worker/company/verify';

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
  return data as { company: { id: string }; tools: { finance: string } };
}

const erp = (co: string, path = '') => `/api/erp/c/${co}${path}`;
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
const account = async (org: string, code: string) => (await env.DB.prepare('SELECT id FROM fin_accounts WHERE org_id = ? AND code = ?').bind(org, code).first<{ id: string }>())!.id;

describe('cash scenarios', () => {
  it('works out a scenario beside the forecast as it stands, to the cent, and posts nothing', async () => {
    const owner = await signup('Cs Owner');
    const { company, tools } = await registerCompany(owner, 'Cs Works');
    const co = company.id;
    const fin = tools.finance;
    const customer = await owner.json('POST', `/api/fin/orgs/${fin}/contacts`, { name: 'Cs Customer', kind: 'customer' });
    const supplier = await owner.json('POST', `/api/fin/orgs/${fin}/contacts`, { name: 'Cs Supplier', kind: 'supplier' });
    // an invoice due in 10 days and a bill due in 20, both approved
    await owner.json('POST', `/api/fin/orgs/${fin}/docs`, { kind: 'invoice', contactId: customer.id, issueDate: day(0), dueDate: day(10), lines: [{ description: 'Work', quantity: 1, unitPrice: 100_000, accountId: await account(fin, '200') }], action: 'approve' });
    await owner.json('POST', `/api/fin/orgs/${fin}/docs`, { kind: 'bill', contactId: supplier.id, issueDate: day(0), dueDate: day(20), lines: [{ description: 'Parts', quantity: 1, unitPrice: 40_000, accountId: await account(fin, '310') }], action: 'approve' });
    const total = async (kind: string) => (await env.DB.prepare('SELECT total - amount_paid AS due FROM fin_docs WHERE org_id = ? AND kind = ?').bind(fin, kind).first<{ due: number }>())!.due;
    const inv = { total: await total('invoice') };
    const bill = { total: await total('bill') };
    expect(inv.total).toBeGreaterThan(0);
    const journalsBefore = (await env.DB.prepare('SELECT COUNT(*) AS n FROM fin_journals WHERE org_id = ?').bind(fin).first<{ n: number }>())!.n;

    // customers pay 30 days late and only half comes in; 100.00 goes out in 5 days
    const made = await owner.json('POST', erp(co, '/x/o/cash_scenario'), {
      data: { name: 'Slow customers', finWorkspace: fin, weeks: 13, receiptDelayDays: 30, collectPct: 50, includeRecurring: true },
      lines: [{ date: day(5), description: 'Insurance', direction: 'out', amount: 10_000 }],
    });
    const id = made.record.id;
    const r = await owner.json('GET', erp(co, `/x/cash/${id}`));
    expect(r.weeks).toHaveLength(13);
    const last = r.weeks[12];
    // as it stands: the invoice in, the bill out; the scenario: half the invoice, the bill, the one-off amount
    expect(last.base).toBe(inv.total - bill.total);
    expect(last.scenario).toBe(Math.round(inv.total / 2) - bill.total - 10_000);
    expect(last.difference).toBe(last.scenario - last.base);
    // the invoice comes in 30 days later: no money in during week 2 in the scenario
    expect(r.weeks[1].base - r.weeks[1].scenario).toBe(inv.total + 10_000);
    expect(r.scenario).toMatchObject({ receiptDelayDays: 30, collectPct: 50, currency: 'AUD' });
    expect(r.lowest.scenario).toBeLessThanOrEqual(r.lowest.base);
    // nothing posted
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM fin_journals WHERE org_id = ?').bind(fin).first<{ n: number }>())!.n).toBe(journalsBefore);
    // CSV
    const csv = await owner.req('GET', erp(co, `/x/cash/${id}?format=csv`));
    expect(csv.headers.get('content-type')).toContain('text/csv');
    expect(await csv.text()).toContain('Difference');

    // a delay past the forecast's end leaves the document out, and says so
    const far = await owner.json('POST', erp(co, '/x/o/cash_scenario'), { data: { name: 'Very slow', finWorkspace: fin, weeks: 4, receiptDelayDays: 200 } });
    const fr = await owner.json('GET', erp(co, `/x/cash/${far.record.id}`));
    expect(fr.weeks[3].scenario).toBe(-bill.total);
    expect(fr.scenarioReport.notes.join(' ')).toContain('move past the forecast’s end');
    // a weeks value outside 4 to 26 is refused when saved
    expect((await owner.req('POST', erp(co, '/x/o/cash_scenario'), { data: { name: 'Too long', finWorkspace: fin, weeks: 52 } })).status).toBe(400);
  });

  it('compares best, expected and worst cases of one workspace, and every week adds up', async () => {
    const owner = await signup('Cc Owner');
    const { company, tools } = await registerCompany(owner, 'Cc Works');
    const co = company.id;
    const fin = tools.finance;
    const customer = await owner.json('POST', `/api/fin/orgs/${fin}/contacts`, { name: 'Cc Customer', kind: 'customer' });
    await owner.json('POST', `/api/fin/orgs/${fin}/docs`, { kind: 'invoice', contactId: customer.id, issueDate: day(0), dueDate: day(7), lines: [{ description: 'Work', quantity: 1, unitPrice: 200_000, accountId: await account(fin, '200') }], action: 'approve' });
    const owed = (await env.DB.prepare("SELECT total FROM fin_docs WHERE org_id = ? AND kind = 'invoice'").bind(fin).first<{ total: number }>())!.total;
    const make = async (name: string, data: Record<string, unknown>, lines: unknown[] = []) => (await owner.json('POST', erp(co, '/x/o/cash_scenario'), { data: { name, finWorkspace: fin, ...data }, lines })).record.id as string;
    const best = await make('Best', { case: 'best', weeks: 8 });
    const expected = await make('Expected', { case: 'expected', weeks: 8, receiptDelayDays: 14 });
    const worst = await make('Worst', { case: 'worst', weeks: 4, receiptDelayDays: 14, collectPct: 60 }, [{ date: day(3), description: 'Repairs', direction: 'out', amount: 5_000 }]);

    const c = await owner.json('GET', erp(co, `/x/cash-compare?ids=${best},${expected},${worst}`));
    // the longest horizon among them
    expect(c.weeks).toHaveLength(8);
    const [b, e, w] = c.scenarios;
    expect([b.caseLabel, e.caseLabel, w.caseLabel]).toEqual(['Best case', 'Expected case', 'Worst case']);
    expect(b.closing).toEqual(c.base);
    expect(b.closing[7]).toBe(owed);
    expect(e.closing[7]).toBe(owed);
    // later: nothing in during the first two weeks of the expected case
    expect(e.closing[1]).toBe(0);
    expect(w.closing[7]).toBe(Math.round(owed * 0.6) - 5_000);
    expect(w.totalIn).toBe(Math.round(owed * 0.6));
    expect(w.totalOut).toBe(5_000);
    expect(w.lowest).toBe(-5_000);
    // one scenario, week by week: opening, money in and money out add up to the closing cash
    const one = await owner.json('GET', erp(co, `/x/cash/${worst}`));
    expect(one.scenario.caseLabel).toBe('Worst case');
    for (const x of one.weeks) expect(x.opening + x.moneyIn - x.moneyOut).toBe(x.scenario);
    // CSV
    expect(await (await owner.req('GET', erp(co, `/x/cash-compare?ids=${best},${worst}&format=csv`))).text()).toContain('Worst case');
    // refusals: none, more than four, or another workspace
    expect((await owner.req('GET', erp(co, '/x/cash-compare?ids='))).status).toBe(400);
    const extra = await Promise.all([1, 2].map((i) => make(`Extra ${i}`, {})));
    expect((await owner.req('GET', erp(co, `/x/cash-compare?ids=${[best, expected, worst, ...extra].join(',')}`))).status).toBe(400);
    const other = (await owner.json('POST', '/api/fin/orgs', { name: 'Cc second books', kind: 'business', currency: 'AUD', country: 'Australia', timezone: 'Australia/Sydney' })).id as string;
    const elsewhere = (await owner.json('POST', erp(co, '/x/o/cash_scenario'), { data: { name: 'Elsewhere', finWorkspace: other } })).record.id as string;
    const mixed = await owner.req('GET', erp(co, `/x/cash-compare?ids=${best},${elsewhere}`));
    expect(mixed.status).toBe(400);
    expect(((await mixed.json()) as any).error).toContain('same Finance workspace');
    // the case report counts them
    const byCase = await owner.json('GET', erp(co, '/x/o/cash_scenario/report/by-case'));
    expect(JSON.stringify(byCase)).toContain('Worst case');
  });

  it('needs the ERP role and the workspace’s books, and stays inside the company', async () => {
    const owner = await signup('Ct Owner');
    const { company, tools } = await registerCompany(owner, 'Ct Works');
    const co = company.id;
    const made = await owner.json('POST', erp(co, '/x/o/cash_scenario'), { data: { name: 'Base', finWorkspace: tools.finance } });
    // a member with no ERP role: refused
    const member = await signup('Ct Member');
    const inv = await owner.json('POST', `/api/company/c/${co}/invitations`, { email: member.email, role: 'member', tasksRole: 'member', crmRole: null, finRole: null });
    await member.json('POST', `/api/company/invitations/${decodeURIComponent(inv.url.split('/join/')[1])}/accept`, {});
    expect([403, 404]).toContain((await member.req('GET', erp(co, `/x/cash/${made.record.id}`))).status);
    // a finance controller with no role in the workspace's Finance: the scenario is readable, its forecast is not
    await owner.json('PUT', erp(co, `/roles/${member.userId}`), { roles: ['finance_controller'] });
    const refused = await member.req('GET', erp(co, `/x/cash/${made.record.id}`));
    expect(refused.status).toBe(403);
    expect(((await refused.json()) as any).error).toContain('Finance');
    // nor can they save a scenario on a workspace they may not read
    expect([400, 403]).toContain((await member.req('POST', erp(co, '/x/o/cash_scenario'), { data: { name: 'Mine', finWorkspace: tools.finance } })).status);
    // another company
    const stranger = await signup('Ct Stranger');
    expect((await stranger.req('GET', erp(co, `/x/cash/${made.record.id}`))).status).toBe(404);
  });
});
