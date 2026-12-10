// Tax management (catalogue module 19, completed 10 Dec 2026): a business workspace's country picks its tax regime.
// New Zealand starts with 15% GST codes and gets a GST return (GST101A) worksheet; the United Kingdom starts with 20% and
// 5% VAT codes and gets a VAT Return worksheet; Australia keeps the BAS. None of them is filed by BIZOMAT. The withholding
// register records amounts kept back from payments and voids them with a reason.
import { describe, expect, it } from 'vitest';
import { signup } from './helpers';
import { accounts, byCode, createWs, fin, taxCodes } from './fin-helpers';
import { gbReturn, nzReturn, regimeOf, sumLabels, withheld } from '../src/shared/fin/tax';

describe('tax regimes', () => {
  it('works out the return boxes', () => {
    expect([regimeOf('New Zealand'), regimeOf('UK'), regimeOf('United Kingdom'), regimeOf('Australia'), regimeOf('')]).toEqual(['NZ', 'GB', 'GB', 'AU', 'AU']);
    const nz = nzReturn(sumLabels([{ labels: ['NZ5'], net: 100_000, tax: 15_000 }, { labels: ['NZ5', 'NZ6'], net: 50_000, tax: 0 }, { labels: ['NZ11'], net: 20_000, tax: 3_000 }]));
    expect(Object.fromEntries(nz.boxes.map((b) => [b.box, b.cents]))).toMatchObject({ '5': 165_000, '6': 50_000, '7': 115_000, '8': 15_000, '10': 15_000, '11': 23_000, '12': 3_000, '14': 3_000, '15': 12_000 });
    const gb = gbReturn(sumLabels([{ labels: ['VAT1', 'VAT6'], net: 100_000, tax: 20_000 }, { labels: ['VAT6'], net: 33_333, tax: 0 }, { labels: ['VAT4', 'VAT7'], net: 40_000, tax: 8_000 }]));
    expect(Object.fromEntries(gb.boxes.map((b) => [b.box, b.cents]))).toMatchObject({ '1': 20_000, '3': 20_000, '4': 8_000, '5': 12_000, '6': 133_300, '7': 40_000, '8': 0, '9': 0 });
    expect(withheld(100_000, 4_700)).toBe(47_000);
  });

  it('gives a New Zealand workspace 15% GST codes and the GST return worksheet', async () => {
    const a = await signup('Nz Owner');
    const ws = await createWs(a, 'business', { country: 'New Zealand', currency: 'NZD', gstRegistered: true });
    const tax = await taxCodes(a, ws);
    const list = await a.json('GET', fin(ws, '/tax-codes'));
    expect(list.find((t: any) => t.code === 'GST')).toMatchObject({ rateBp: 1500, bas: ['NZ5'] });
    expect(list.find((t: any) => t.code === 'ZER')).toMatchObject({ rateBp: 0, bas: ['NZ5', 'NZ6'] });
    const acc = await accounts(a, ws);
    const bank = byCode(acc, '090');
    await a.json('POST', fin(ws, '/transactions'), { kind: 'receive', accountId: bank, date: '2026-08-01', taxMode: 'inclusive', lines: [{ accountId: byCode(acc, '200'), amount: 115_000, taxCodeId: tax.GST }] });
    await a.json('POST', fin(ws, '/transactions'), { kind: 'spend', accountId: bank, date: '2026-08-02', taxMode: 'inclusive', lines: [{ accountId: byCode(acc, '453'), amount: 23_000, taxCodeId: tax.GSTP }] });
    const g = await a.json('GET', `${fin(ws, '/reports/gst')}?from=2026-08-01&to=2026-08-31`);
    expect(g.title).toBe('GST return worksheet');
    expect(g.summary).toMatchObject({ regime: 'NZ', net: 15_000 - 3_000 });
    expect(g.notes.join(' ')).toMatch(/does not file GST returns/);
    // a code may count toward New Zealand's boxes; an unknown label is refused
    expect((await a.req('POST', fin(ws, '/tax-codes'), { code: 'X1', name: 'Test', rateBp: 1500, direction: 'sales', bas: ['NZ5'] })).status).toBe(201);
    expect((await a.req('POST', fin(ws, '/tax-codes'), { code: 'X2', name: 'Test', rateBp: 1500, direction: 'sales', bas: ['Z9'] })).status).toBe(400);
  });

  it('gives a UK workspace VAT codes and the VAT Return worksheet', async () => {
    const a = await signup('Uk Owner');
    const ws = await createWs(a, 'business', { country: 'United Kingdom', currency: 'GBP', gstRegistered: true });
    const tax = await taxCodes(a, ws);
    expect(Object.keys(tax)).toEqual(expect.arrayContaining(['SR', 'RR', 'ZR', 'EX', 'SRP', 'RRP', 'ZRP', 'OOS']));
    const acc = await accounts(a, ws);
    const bank = byCode(acc, '090');
    await a.json('POST', fin(ws, '/transactions'), { kind: 'receive', accountId: bank, date: '2026-08-01', taxMode: 'exclusive', lines: [{ accountId: byCode(acc, '200'), amount: 100_000, taxCodeId: tax.SR }] });
    await a.json('POST', fin(ws, '/transactions'), { kind: 'spend', accountId: bank, date: '2026-08-02', taxMode: 'exclusive', lines: [{ accountId: byCode(acc, '453'), amount: 40_000, taxCodeId: tax.SRP }] });
    const g = await a.json('GET', `${fin(ws, '/reports/gst')}?from=2026-08-01&to=2026-08-31`);
    expect(g.title).toBe('VAT Return worksheet');
    expect(g.summary).toMatchObject({ regime: 'GB', net: 20_000 - 8_000 });
    expect(g.notes.join(' ')).toMatch(/not Making Tax Digital software/);
  });

  it('keeps Australia on the BAS', async () => {
    const a = await signup('Au Owner');
    const ws = await createWs(a, 'business', { gstRegistered: true });
    const list = await a.json('GET', fin(ws, '/tax-codes'));
    expect(list.find((t: any) => t.code === 'GST')).toMatchObject({ rateBp: 1000, bas: ['G1', '1A'] });
  });

  it('records withholding, voids it with a reason and totals it by kind', async () => {
    const a = await signup('Wh Owner');
    const ws = await createWs(a, 'business', { gstRegistered: true });
    const r = await a.json('POST', fin(ws, '/withholding'), { date: '2026-08-01', payee: 'No ABN Supplies', kind: 'no_abn', grossCents: 100_000, rateBp: 4_700, reference: 'BILL-1' });
    expect(r.withheldCents).toBe(47_000);
    const r2 = await a.json('POST', fin(ws, '/withholding'), { date: '2026-08-02', payee: 'Overseas Design', kind: 'foreign_resident', grossCents: 50_000, rateBp: 1_000 });
    let list = await a.json('GET', fin(ws, '/withholding'));
    expect(list.totals.no_abn).toMatchObject({ withheldCents: 47_000, count: 1 });
    expect((await a.req('POST', fin(ws, `/withholding/${r2.id}/void`), { reason: '' })).status).toBe(400);
    await a.json('POST', fin(ws, `/withholding/${r2.id}/void`), { reason: 'Entered twice' });
    expect((await a.req('POST', fin(ws, `/withholding/${r2.id}/void`), { reason: 'Again please' })).status).toBe(404);
    list = await a.json('GET', fin(ws, '/withholding'));
    expect(list.totals.foreign_resident).toBeUndefined();
    expect(list.entries.find((e: any) => e.id === r2.id)).toMatchObject({ voided: true, voidReason: 'Entered twice' });
    const csv = await a.req('GET', `${fin(ws, '/withholding')}?format=csv`);
    expect(await csv.text()).toContain('No ABN Supplies');
    // a personal workspace has no register
    const p = await createWs(a, 'personal');
    expect((await a.req('GET', fin(p, '/withholding'))).status).toBeGreaterThanOrEqual(400);
  });
});

describe('customer statements', () => {
  it('shows the balance brought forward, each invoice and payment, what is owed and how old it is', async () => {
    const a = await signup('St Owner');
    const ws = await createWs(a, 'business', { gstRegistered: true });
    const acc = await accounts(a, ws);
    const tax = await taxCodes(a, ws);
    const cust = await a.json('POST', fin(ws, '/contacts'), { name: 'Statement Customer', kind: 'customer' });
    const mk = async (date: string, due: string, amount: number) => {
      return a.json('POST', fin(ws, '/docs'), { kind: 'invoice', contactId: cust.id, issueDate: date, dueDate: due, taxMode: 'exclusive', lines: [{ description: 'Work', quantity: 1, unitPrice: amount, accountId: byCode(acc, '200'), taxCodeId: tax.GST }], action: 'approve' });
    };
    const old = await mk('2026-06-10', '2026-07-10', 10_000);
    await mk('2026-08-05', '2026-09-04', 20_000);
    await a.json('POST', fin(ws, `/docs/${old.id}/payments`), { accountId: byCode(acc, '090'), date: '2026-08-10', amount: 11_000 });
    const s = await a.json('GET', `${fin(ws, `/contacts/${cust.id}/statement`)}?from=2026-08-01&to=2026-10-31`);
    expect(s.opening).toBe(11_000);
    expect(s.lines.map((l: any) => l.kind)).toEqual(['invoice', 'payment']);
    expect(s.closing).toBe(22_000);
    expect(s.ageing.d31to60).toBe(22_000);
    const csv = await a.req('GET', `${fin(ws, `/contacts/${cust.id}/statement`)}?from=2026-08-01&to=2026-10-31&format=csv`);
    expect(await csv.text()).toContain('Brought forward');
  });

  it('lists overdue customers for collections and records follow-ups', async () => {
    const a = await signup('Cl Owner');
    const ws = await createWs(a, 'business', { gstRegistered: true });
    const acc = await accounts(a, ws);
    const tax = await taxCodes(a, ws);
    const cust = await a.json('POST', fin(ws, '/contacts'), { name: 'Slow Payer', kind: 'customer' });
    await a.json('POST', fin(ws, '/docs'), { kind: 'invoice', contactId: cust.id, issueDate: '2026-01-10', dueDate: '2026-02-10', taxMode: 'exclusive', lines: [{ description: 'Work', quantity: 1, unitPrice: 50_000, accountId: byCode(acc, '200'), taxCodeId: tax.GST }], action: 'approve' });
    let list = await a.json('GET', fin(ws, '/collections'));
    expect(list.rows[0]).toMatchObject({ name: 'Slow Payer', overdue: 55_000, due: true, lastNote: null });
    expect((await a.req('POST', fin(ws, '/collections/notes'), { contactId: cust.id, action: 'promise', note: 'Will pay Friday' })).status).toBe(400);
    await a.json('POST', fin(ws, '/collections/notes'), { contactId: cust.id, action: 'promise', note: 'Will pay Friday', promisedDate: '2099-01-09', nextDate: '2099-01-10' });
    list = await a.json('GET', fin(ws, '/collections'));
    expect(list.rows[0]).toMatchObject({ due: false, promisedDate: '2099-01-09', nextDate: '2099-01-10' });
    expect(list.rows[0].lastNote).toMatchObject({ action: 'promise', note: 'Will pay Friday' });
    expect((await a.json('GET', fin(ws, `/collections/${cust.id}`))).notes).toHaveLength(1);
  });
});
