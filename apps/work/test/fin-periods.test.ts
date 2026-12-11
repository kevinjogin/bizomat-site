// Financial periods and the year-end close (batch B2, first release): months close in order on the lock date, with
// their open items shown first; reopening needs a reason and opens every later month; a year closes all its months and
// records its profit without posting a journal; a closed year stays locked until it is reopened, latest first.
import { describe, expect, it } from 'vitest';
import { signup } from './helpers';
import { accounts, byCode, createWs, fin, joinWs } from './fin-helpers';
import { closeMonthRefusal, closeYearRefusal, lockAfterReopen, periodsOfYear, reopenMonthRefusal, reopenYearRefusal } from '../src/shared/fin/periods';

describe('financial periods', () => {
  it('works out each month and what may be closed or reopened', () => {
    const ps = periodsOfYear('2025-07-01', '2025-08-15', '2026-12-11');
    expect(ps.map((p) => p.status).slice(0, 3)).toEqual(['closed', 'partly', 'open']);
    expect(ps).toHaveLength(12);
    expect(closeMonthRefusal('2026-12', null, '2026-12-11')).toMatch(/once it has ended/);
    expect(closeMonthRefusal('2025-07', '2025-07-31', '2026-12-11')).toMatch(/already closed/);
    expect(reopenMonthRefusal('2025-09', '2025-08-31', [])).toMatch(/open/);
    expect(reopenMonthRefusal('2025-08', '2026-06-30', [{ start: '2025-07-01', end: '2026-06-30' }])).toMatch(/Reopen the year first/);
    expect(lockAfterReopen('2025-08')).toBe('2025-07-31');
    expect(closeYearRefusal('2026-07-01', 7, '2026-12-11', [])).toMatch(/once it has ended/);
    expect(closeYearRefusal('2025-08-01', 7, '2026-12-11', [])).toMatch(/first day/);
    expect(reopenYearRefusal('2024-07-01', [{ start: '2024-07-01' }, { start: '2025-07-01' }])).toMatch(/later financial year/);
  });

  it('closes months in order, shows open items, and reopens with a reason', async () => {
    const owner = await signup('Periods Owner');
    const ws = await createWs(owner, 'business');
    const acc = await accounts(owner, ws);
    const bank = byCode(acc, '090');
    await owner.json('POST', fin(ws, '/transactions'), { kind: 'receive', accountId: bank, date: '2025-08-10', taxMode: 'none', lines: [{ accountId: byCode(acc, '200'), amount: 100_000 }] });
    await owner.json('POST', fin(ws, '/transactions'), { kind: 'spend', accountId: bank, date: '2025-09-05', taxMode: 'none', action: 'draft', lines: [{ accountId: byCode(acc, '453'), amount: 5_000 }] });

    const view = await owner.json('GET', `${fin(ws, '/periods')}?fy=2025-07-01`);
    expect(view.year).toMatchObject({ start: '2025-07-01', end: '2026-06-30', ended: true, profitCents: 100_000 });
    expect(view.months.find((m: any) => m.month === '2025-09').openItems.draftTransactions).toBe(1);

    // a viewer sees the periods but cannot close them
    const viewer = await signup('Periods Viewer');
    await joinWs(owner, ws, viewer, 'viewer');
    expect((await viewer.req('POST', fin(ws, '/periods/2025-08/close'), {})).status).toBe(403);

    // closing September takes in the draft dated in it: confirm first
    const refused = await owner.req('POST', fin(ws, '/periods/2025-09/close'), {});
    expect(refused.status).toBe(409);
    expect(((await refused.json()) as any).details).toMatchObject({ code: 'OPEN_ITEMS', openItems: { draftTransactions: 1 } });
    await owner.json('POST', fin(ws, '/periods/2025-08/close'), {});
    expect((await owner.json('GET', `/api/fin/orgs/${ws}`)).lockDate).toBe('2025-08-31');
    await owner.json('POST', fin(ws, '/periods/2025-09/close'), { confirm: true, note: 'Draft to be redated' });
    expect((await owner.json('GET', `/api/fin/orgs/${ws}`)).lockDate).toBe('2025-09-30');
    // nothing posts into a closed month
    expect((await owner.req('POST', fin(ws, '/transactions'), { kind: 'receive', accountId: bank, date: '2025-09-15', taxMode: 'none', lines: [{ accountId: byCode(acc, '200'), amount: 1_000 }] })).status).toBe(409);

    // reopening needs a reason and opens the month and every later one
    expect((await owner.req('POST', fin(ws, '/periods/2025-09/reopen'), { reason: 'oops' })).status).toBe(400);
    await owner.json('POST', fin(ws, '/periods/2025-09/reopen'), { reason: 'A supplier bill for September arrived late' });
    expect((await owner.json('GET', `/api/fin/orgs/${ws}`)).lockDate).toBe('2025-08-31');
    const after = await owner.json('GET', `${fin(ws, '/periods')}?fy=2025-07-01`);
    expect(after.history.map((h: any) => h.action)).toEqual(['month_reopened', 'month_closed', 'month_closed']);
    expect(after.history[0].reason).toMatch(/arrived late/);
  });

  it('closes a year without a journal, keeps it locked, and reopens it with a reason', async () => {
    const owner = await signup('Year End Owner');
    const ws = await createWs(owner, 'business');
    const acc = await accounts(owner, ws);
    const bank = byCode(acc, '090');
    await owner.json('POST', fin(ws, '/transactions'), { kind: 'receive', accountId: bank, date: '2026-03-15', taxMode: 'none', lines: [{ accountId: byCode(acc, '200'), amount: 100_000 }] });
    await owner.json('POST', fin(ws, '/transactions'), { kind: 'spend', accountId: bank, date: '2026-04-15', taxMode: 'none', lines: [{ accountId: byCode(acc, '453'), amount: 30_000 }] });
    const journalsBefore = (await owner.json('GET', fin(ws, '/journals'))).length;

    expect((await owner.req('POST', fin(ws, '/years/2026-07-01/close'), {})).status).toBe(409); // not ended
    const closed = await owner.json('POST', fin(ws, '/years/2025-07-01/close'), { note: 'Accounts finalised' });
    expect(closed).toMatchObject({ lockDate: '2026-06-30', profitCents: 70_000 });
    const journalsAfter = (await owner.json('GET', fin(ws, '/journals'))).length;
    expect(journalsAfter).toBe(journalsBefore);
    expect((await owner.req('POST', fin(ws, '/years/2025-07-01/close'), {})).status).toBe(409); // already closed

    // the year stays locked: no month inside it reopens, and the lock date cannot move back into it
    expect((await owner.req('POST', fin(ws, '/periods/2026-06/reopen'), { reason: 'Correct a June entry please' })).status).toBe(409);
    expect((await owner.req('PUT', fin(ws, '/lock'), { lockDate: '2026-03-31' })).status).toBe(409);
    expect((await owner.req('PUT', fin(ws, '/lock'), { lockDate: null })).status).toBe(409);

    const view = await owner.json('GET', `${fin(ws, '/periods')}?fy=2025-07-01`);
    expect(view.year.closed).toMatchObject({ profitCents: 70_000, note: 'Accounts finalised' });
    expect(view.months.every((m: any) => m.status === 'closed')).toBe(true);

    await owner.json('POST', fin(ws, '/years/2025-07-01/reopen'), { reason: 'Auditor adjustment to June' });
    expect((await owner.json('GET', `/api/fin/orgs/${ws}`)).lockDate).toBe('2026-05-31');
    const reopened = await owner.json('GET', `${fin(ws, '/periods')}?fy=2025-07-01`);
    expect(reopened.year.closed).toBeNull();
    expect(reopened.months.find((m: any) => m.month === '2026-06').status).toBe('open');
    // and it can be closed again
    await owner.json('POST', fin(ws, '/years/2025-07-01/close'), {});
  });
});
