// Foreign currency revaluation (batch B2): accounts held in another currency are restated at a date and rate, the
// difference posted as one balanced journal against an income or expense account, optionally undone the next day, and
// reversible later; only asset and liability accounts outside receivables, payables and GST may be marked.
import { describe, expect, it } from 'vitest';
import { signup } from './helpers';
import { accounts, byCode, createWs, fin, joinWs } from './fin-helpers';
import { foreignText, netGain, restate, revaluationRefusal, revalue, validRate } from '../src/shared/fin/revaluation';

describe('currency revaluation: the calculation', () => {
  it('restates in the workspace currency, with minor units and liabilities', () => {
    expect(restate(100_000, 1.6, 'USD', 'AUD')).toBe(160_000);
    expect(restate(1_000_000, 0.0105, 'JPY', 'AUD')).toBe(1_050_000); // ¥1,000,000 at 0.0105 = A$10,500.00
    expect(restate(-2_500, 1.5, 'USD', 'AUD')).toBe(-3_750); // an overdrawn account
    expect(restate(1, 1.005, 'USD', 'AUD')).toBe(1);
    const lines = revalue(
      [
        { accountId: 'bank', liability: false, currency: 'USD', foreignBalance: 100_000, rate: 1.6, bookBalance: 150_000 },
        { accountId: 'loan', liability: true, currency: 'EUR', foreignBalance: 50_000, rate: 1.7, bookBalance: -80_000 },
      ],
      'AUD',
    );
    expect(lines.map((l) => l.revalued)).toEqual([160_000, -85_000]);
    expect(lines.map((l) => l.difference)).toEqual([10_000, -5_000]);
    expect(netGain(lines)).toBe(5_000);
    expect(revaluationRefusal([])).toMatch(/Mark at least one account/);
    expect(revaluationRefusal(revalue([{ accountId: 'x', liability: false, currency: 'USD', foreignBalance: 100, rate: 2, bookBalance: 200 }], 'AUD'))).toMatch(/nothing to post/);
    expect(validRate(1.234567)).toBe(true);
    expect(validRate(1.2345678)).toBe(false);
    expect(validRate(0)).toBe(false);
    expect(foreignText(123_450, 'USD')).toBe('USD 1,234.50');
  });
});

describe('currency revaluation: the workspace', () => {
  it('marks accounts, posts the difference, reverses it the next day or later, and keeps the period lock', async () => {
    const owner = await signup('Reval Owner');
    const ws = await createWs(owner, 'business');
    const acc = await accounts(owner, ws);
    const usd = byCode(acc, '091');
    const gains = byCode(acc, '260');
    // A$1,500.00 put into the account that holds US$1,000.00
    await owner.json('POST', fin(ws, '/transactions'), { kind: 'receive', accountId: usd, date: '2026-11-10', taxMode: 'none', lines: [{ accountId: byCode(acc, '970'), amount: 150_000 }] });

    // who may mark, and which accounts
    const viewer = await signup('Reval Viewer');
    await joinWs(owner, ws, viewer, 'viewer');
    expect((await viewer.req('PUT', fin(ws, `/fx-accounts/${usd}`), { currency: 'USD' })).status).toBe(403);
    expect((await owner.req('PUT', fin(ws, `/fx-accounts/${byCode(acc, '610')}`), { currency: 'USD' })).status).toBe(400); // receivables
    expect((await owner.req('PUT', fin(ws, `/fx-accounts/${usd}`), { currency: 'AUD' })).status).toBe(400); // the books' own
    await owner.json('PUT', fin(ws, `/fx-accounts/${usd}`), { currency: 'USD' });

    const view = await owner.json('GET', `${fin(ws, '/revaluation')}?date=2026-11-30`);
    expect(view.accounts).toHaveLength(1);
    expect(view.accounts[0]).toMatchObject({ accountId: usd, currency: 'USD', bookCents: 150_000, last: null });
    expect(view.eligible.some((e: any) => e.id === byCode(acc, '610'))).toBe(false);

    // a viewer cannot post; an expense or income account is needed; nothing to post refuses
    const post = { date: '2026-11-30', gainLossAccountId: gains, lines: [{ accountId: usd, foreignCents: 100_000, rate: 1.6 }] };
    expect((await viewer.req('POST', fin(ws, '/revaluations'), post)).status).toBe(403);
    expect((await owner.req('POST', fin(ws, '/revaluations'), { ...post, gainLossAccountId: usd })).status).toBe(400);
    expect((await owner.req('POST', fin(ws, '/revaluations'), { ...post, lines: [{ accountId: usd, foreignCents: 100_000, rate: 1.5 }] })).status).toBe(409);
    expect((await owner.req('POST', fin(ws, '/revaluations'), { ...post, lines: [{ accountId: byCode(acc, '090'), foreignCents: 1, rate: 1 }] })).status).toBe(400);

    // posted, and undone the next day
    const r1 = await owner.json('POST', fin(ws, '/revaluations'), { ...post, reverseNextDay: true, note: 'Month end' });
    expect(r1.netCents).toBe(10_000);
    expect(r1.reversalJournalId).toBeTruthy();
    expect((await owner.json('GET', `${fin(ws, '/revaluation')}?date=2026-11-30`)).accounts[0].bookCents).toBe(160_000);
    const dec1 = await owner.json('GET', `${fin(ws, '/revaluation')}?date=2026-12-01`);
    expect(dec1.accounts[0].bookCents).toBe(150_000);
    expect(dec1.accounts[0].last).toMatchObject({ foreignCents: 100_000, rate: 1.6, date: '2026-11-30' });
    expect(dec1.suggestedGainLossAccountId).toBe(gains);
    expect(dec1.revaluations[0]).toMatchObject({ number: 'REV-0001', status: 'reversed_next_day', netCents: 10_000 });

    const detail = await owner.json('GET', fin(ws, `/revaluations/${r1.id}`));
    expect(detail.lines[0]).toMatchObject({ bookCents: 150_000, revaluedCents: 160_000, differenceCents: 10_000, rateSource: 'Entered by Reval Owner' });
    expect(detail.canReverse).toBe(false);
    const journal = (await owner.json('GET', fin(ws, '/journals'))).find((j: any) => j.id === r1.journalId);
    expect(journal).toBeTruthy();

    // a loss at a later date, kept, then reversed by hand
    const r2 = await owner.json('POST', fin(ws, '/revaluations'), { ...post, date: '2026-12-05', lines: [{ accountId: usd, foreignCents: 100_000, rate: 1.45 }] });
    expect(r2.netCents).toBe(-5_000);
    expect((await owner.json('GET', `${fin(ws, '/revaluation')}?date=2026-12-05`)).accounts[0].bookCents).toBe(145_000);
    expect((await owner.req('POST', fin(ws, `/revaluations/${r2.id}/reverse`), { date: '2026-12-01' })).status).toBe(400);
    await owner.json('POST', fin(ws, `/revaluations/${r2.id}/reverse`), {});
    expect((await owner.req('POST', fin(ws, `/revaluations/${r2.id}/reverse`), {})).status).toBe(409);
    expect((await owner.json('GET', `${fin(ws, '/revaluation')}?date=2026-12-05`)).accounts[0].bookCents).toBe(150_000);

    // the currency of a revalued account is fixed; a closed period refuses a revaluation dated in it
    expect((await owner.req('PUT', fin(ws, `/fx-accounts/${usd}`), { currency: 'EUR' })).status).toBe(409);
    await owner.json('PUT', fin(ws, '/lock'), { lockDate: '2026-11-30' });
    expect((await owner.req('POST', fin(ws, '/revaluations'), { ...post, lines: [{ accountId: usd, foreignCents: 100_000, rate: 1.7 }] })).status).toBe(409);
  });
});
