// Supplier payment runs with an ABA bank file (batch B2): bank details proposed by one person and approved by another,
// a run of approved bills prepared by one person and approved by another, the bank file made to the Direct Entry
// layout, and the payments recorded on each bill through Finance's own payment code. Nothing connects to a bank.
import { describe, expect, it } from 'vitest';
import { signup } from './helpers';
import { accounts, byCode, createWs, fin, joinWs } from './fin-helpers';
import { abaFile, bankDetailsProblem, maskAccount, normaliseBsb } from '../src/shared/fin/aba';

describe('the ABA file', () => {
  it('writes 120-character records with the totals', () => {
    const text = abaFile(
      { fiCode: 'cba', userName: 'Acme Pty Ltd', apcaId: '301500', description: 'Creditors', processDate: '2026-12-14' },
      { bsb: '062000', accountNumber: '12345678', name: 'Acme', balancing: true, accountTitle: 'Acme operating' },
      [
        { bsb: '083-170', accountNumber: '739827524', accountTitle: 'Harbour Supplies', amountCents: 123_456, reference: 'BILL-0007' },
        { bsb: '732 012', accountNumber: '12', accountTitle: 'Zoë Café', amountCents: 5_000, reference: 'INV 99' },
      ],
    );
    const lines = text.split('\r\n').filter(Boolean);
    expect(lines.every((l) => l.length === 120)).toBe(true);
    expect(lines[0].slice(0, 1)).toBe('0');
    expect(lines[0].slice(20, 23)).toBe('CBA');
    expect(lines[0].slice(56, 62)).toBe('301500');
    expect(lines[0].slice(74, 80)).toBe('141226');
    expect(lines[1].slice(1, 8)).toBe('083-170');
    expect(lines[1].slice(8, 17)).toBe('739827524');
    expect(lines[1].slice(18, 20)).toBe('50');
    expect(lines[1].slice(20, 30)).toBe('0000123456');
    expect(lines[2].slice(30, 62).trim()).toBe('ZOE CAFE');
    expect(lines[3].slice(18, 20)).toBe('13'); // the balancing debit
    expect(lines[4].slice(0, 8)).toBe('7999-999');
    expect(lines[4].slice(20, 30)).toBe('0000000000'); // net is zero once balanced
    expect(lines[4].slice(30, 40)).toBe('0000128456');
    expect(lines[4].slice(74, 80)).toBe('000003');
    expect(bankDetailsProblem({ bsb: '12345', accountNumber: '1', accountName: 'x' })).toMatch(/six digits/);
    expect(normaliseBsb('123 456')).toBe('123-456');
    expect(maskAccount('123456789')).toBe('••••••789');
  });
});

describe('payment runs', () => {
  it('pays approved bills through a two-person run and records each payment', async () => {
    const owner = await signup('Runs Owner');
    const ws = await createWs(owner, 'business');
    const second = await signup('Runs Approver');
    await joinWs(owner, ws, second, 'admin');
    const viewer = await signup('Runs Viewer');
    await joinWs(owner, ws, viewer, 'viewer');
    const acc = await accounts(owner, ws);
    const bank = byCode(acc, '090');
    const supplier = await owner.json('POST', fin(ws, '/contacts'), { name: 'Bluegum Supplies', kind: 'supplier' });
    const other = await owner.json('POST', fin(ws, '/contacts'), { name: 'Ironbark Freight', kind: 'supplier' });
    const bill = async (contactId: string, amount: number, ref: string) => owner.json('POST', fin(ws, '/docs'), { kind: 'bill', contactId, reference: ref, issueDate: '2026-11-01', dueDate: '2026-11-30', action: 'approve', taxMode: 'none', lines: [{ description: 'Stock', unitPrice: amount, accountId: byCode(acc, '453') }] });
    const b1 = await bill(supplier.id, 120_000, 'BG-5531');
    const b2 = await bill(other.id, 45_000, 'IF-88');
    expect(b1.status).toBe('approved');

    // bank details: proposed by one person, approved by another; never a customer's
    expect((await owner.req('POST', fin(ws, `/contacts/${supplier.id}/bank-details`), { bsb: '12-34', accountNumber: '1', accountName: 'Bluegum' })).status).toBe(400);
    await owner.json('POST', fin(ws, `/contacts/${supplier.id}/bank-details`), { bsb: '083170', accountNumber: '739827524', accountName: 'Bluegum Supplies Pty Ltd' });
    expect((await owner.req('POST', fin(ws, `/contacts/${supplier.id}/bank-details`), { bsb: '083170', accountNumber: '1', accountName: 'Again' })).status).toBe(409);
    const shown = await owner.json('GET', fin(ws, `/contacts/${supplier.id}/bank-details`));
    expect(shown.pending).toMatchObject({ bsb: '083-170', accountNumber: '739827524', mine: true });
    expect((await owner.req('POST', fin(ws, `/bank-details/${shown.pending.id}/approve`), {})).status).toBe(403);
    // people who do not approve bills see the account number masked, and cannot propose or approve
    expect((await viewer.json('GET', fin(ws, `/contacts/${supplier.id}/bank-details`))).pending.accountNumber).toBe('••••••524');
    expect((await viewer.req('POST', fin(ws, `/bank-details/${shown.pending.id}/approve`), {})).status).toBe(403);
    await second.json('POST', fin(ws, `/bank-details/${shown.pending.id}/approve`), {});
    expect((await owner.json('GET', fin(ws, `/contacts/${supplier.id}/bank-details`))).active.status).toBe('active');

    // the run: two bills due by the end of November
    const suggest = await owner.json('GET', `${fin(ws, '/payment-runs/suggest')}?dueBy=2026-11-30`);
    expect(suggest.bills.map((b: any) => b.number).sort()).toEqual([b1.number, b2.number].sort());
    const run = await owner.json('POST', fin(ws, '/payment-runs'), { accountId: bank, payDate: '2026-12-01', lines: [{ docId: b1.id, amount: 120_000 }, { docId: b2.id, amount: 45_000 }] });
    expect(run).toMatchObject({ number: 'PAY-0001', status: 'draft', total: 165_000 });
    // a bill is in one open run at a time; never more than is due
    expect((await owner.req('POST', fin(ws, '/payment-runs'), { accountId: bank, payDate: '2026-12-01', lines: [{ docId: b1.id, amount: 1_000 }] })).status).toBe(409);
    expect((await owner.req('PUT', fin(ws, `/payment-runs/${run.id}`), { accountId: bank, payDate: '2026-12-01', lines: [{ docId: b1.id, amount: 999_999 }] })).status).toBe(400);

    // approval: not by its preparer, and only with approved bank details for every supplier
    expect((await owner.req('POST', fin(ws, `/payment-runs/${run.id}/approve`), {})).status).toBe(403);
    const blocked = await second.req('POST', fin(ws, `/payment-runs/${run.id}/approve`), {});
    expect(blocked.status).toBe(409);
    expect(await blocked.text()).toMatch(/Ironbark Freight/);
    const p2 = await owner.json('POST', fin(ws, `/contacts/${other.id}/bank-details`), { bsb: '732-012', accountNumber: '12', accountName: 'Ironbark Freight' });
    await second.json('POST', fin(ws, `/bank-details/${p2.id}/approve`), {});
    expect((await second.json('POST', fin(ws, `/payment-runs/${run.id}/approve`), {})).status).toBe('approved');

    // the bank file needs the paying account's settings, then is made to the layout
    expect((await owner.req('GET', fin(ws, `/payment-runs/${run.id}/aba`))).status).toBe(409);
    await owner.json('PUT', fin(ws, `/aba-settings/${bank}`), { bsb: '062-000', accountNumber: '12345678', accountTitle: 'Runs operating', fiCode: 'CBA', apcaId: '301500', userName: 'Runs Owner Pty Ltd', remitterName: 'Runs Owner', description: 'CREDITORS', balancing: false });
    const file = await owner.req('GET', fin(ws, `/payment-runs/${run.id}/aba`));
    expect(file.status).toBe(200);
    expect(file.headers.get('Content-Disposition')).toContain('PAY-0001.aba');
    const records = (await file.text()).split('\r\n').filter(Boolean);
    expect(records).toHaveLength(4);
    expect(records.every((l) => l.length === 120)).toBe(true);
    expect(records[3].slice(30, 40)).toBe('0000165000');
    expect((await owner.json('GET', fin(ws, `/payment-runs/${run.id}`))).status).toBe('file_made');

    // recording: one payment per bill, through Finance's own code
    const rec = await owner.json('POST', fin(ws, `/payment-runs/${run.id}/record`), {});
    expect(rec).toMatchObject({ recorded: 2, failed: [] });
    expect(rec.run.status).toBe('recorded');
    const paid = await owner.json('GET', fin(ws, `/docs/${b1.id}`));
    expect(paid).toMatchObject({ status: 'paid', amountDue: 0 });
    expect(paid.payments[0]).toMatchObject({ amount: 120_000, reference: 'PAY-0001' });
    expect((await owner.req('POST', fin(ws, `/payment-runs/${run.id}/cancel`), { reason: 'Too late now' })).status).toBe(409);
  });

  it('cancels a run with a reason and frees its bills', async () => {
    const owner = await signup('Cancel Owner');
    const ws = await createWs(owner, 'business');
    const acc = await accounts(owner, ws);
    const bank = byCode(acc, '090');
    const supplier = await owner.json('POST', fin(ws, '/contacts'), { name: 'Wattle Parts', kind: 'supplier' });
    const b = await owner.json('POST', fin(ws, '/docs'), { kind: 'bill', contactId: supplier.id, issueDate: '2026-11-01', dueDate: '2026-11-15', action: 'approve', taxMode: 'none', lines: [{ description: 'Parts', unitPrice: 9_000, accountId: byCode(acc, '453') }] });
    const run = await owner.json('POST', fin(ws, '/payment-runs'), { accountId: bank, payDate: '2026-12-01', lines: [{ docId: b.id, amount: 9_000 }] });
    expect((await owner.req('POST', fin(ws, `/payment-runs/${run.id}/cancel`), { reason: 'no' })).status).toBe(400);
    expect((await owner.json('POST', fin(ws, `/payment-runs/${run.id}/cancel`), { reason: 'Paid by card instead' })).status).toBe('cancelled');
    const again = await owner.json('POST', fin(ws, '/payment-runs'), { accountId: bank, payDate: '2026-12-02', lines: [{ docId: b.id, amount: 9_000 }] });
    expect(again.number).toBe('PAY-0002');
  });
});
