// Budget versions and their approval (batch B2): a version is a copy of the working amounts that never changes; it is
// submitted, then approved or rejected by someone who neither made nor submitted it; approving supersedes the earlier
// approved version; a version can be restored and compared, and Budget against actual can use the approved one.
import { describe, expect, it } from 'vitest';
import { signup } from './helpers';
import { accounts, byCode, createWs, fin, joinWs } from './fin-helpers';
import { compareAmounts, versionRefusal } from '../src/shared/fin/budget-versions';

describe('budget versions: the rules', () => {
  it('keeps the maker and the approver apart', () => {
    expect(versionRefusal('approve', { status: 'submitted', createdBy: 'a', submittedBy: 'b' }, 'c')).toBeNull();
    expect(versionRefusal('approve', { status: 'submitted', createdBy: 'a', submittedBy: 'b' }, 'a')).toMatch(/someone else/);
    expect(versionRefusal('reject', { status: 'submitted', createdBy: 'a', submittedBy: 'b' }, 'b')).toMatch(/someone else/);
    expect(versionRefusal('approve', { status: 'draft', createdBy: 'a', submittedBy: null }, 'c')).toMatch(/awaiting approval/);
    expect(versionRefusal('withdraw', { status: 'submitted', createdBy: 'a', submittedBy: 'b' }, 'a')).toMatch(/Only the person/);
    expect(versionRefusal('delete', { status: 'approved', createdBy: 'a', submittedBy: 'b' }, 'a')).toMatch(/kept/);
    const rows = compareAmounts(
      [{ accountId: 'x', month: '2026-01', amount: 100 }, { accountId: 'x', month: '2026-02', amount: 100 }],
      [{ accountId: 'x', month: '2026-01', amount: 150 }, { accountId: 'y', month: '2026-01', amount: 20 }],
    );
    expect(rows).toEqual([
      { accountId: 'x', a: 200, b: 150, change: -50 },
      { accountId: 'y', a: 0, b: 20, change: 20 },
    ]);
  });
});

describe('budget versions: the workspace', () => {
  it('saves, submits, approves by someone else, supersedes, restores, compares and reports', async () => {
    const owner = await signup('Budget Owner');
    const ws = await createWs(owner, 'business');
    const acc = await accounts(owner, ws);
    const office = byCode(acc, '453');
    const sales = byCode(acc, '200');
    const fm = await signup('Budget Approver');
    await joinWs(owner, ws, fm, 'finance_manager');
    const viewer = await signup('Budget Reader');
    await joinWs(owner, ws, viewer, 'viewer');

    const b = await owner.json('POST', fin(ws, '/budgets'), { name: 'FY27', startMonth: '2026-07', months: 12 });
    // nothing saved yet: nothing to copy
    expect((await owner.req('POST', fin(ws, `/budgets/${b.id}/versions`), { name: 'Original' })).status).toBe(409);
    await owner.json('PUT', fin(ws, `/budgets/${b.id}/lines`), { lines: [{ accountId: office, month: '2026-07', amount: 10_000 }, { accountId: sales, month: '2026-07', amount: 50_000 }] });
    expect((await viewer.req('POST', fin(ws, `/budgets/${b.id}/versions`), { name: 'Original' })).status).toBe(403);
    const v1 = await owner.json('POST', fin(ws, `/budgets/${b.id}/versions`), { name: 'Original', note: 'Board pack' });

    // the maker cannot approve; submitted, then approved by the finance manager
    await owner.json('POST', fin(ws, `/budgets/${b.id}/versions/${v1.id}/submit`), {});
    expect((await owner.req('POST', fin(ws, `/budgets/${b.id}/versions/${v1.id}/approve`), {})).status).toBe(403);
    expect((await fm.req('POST', fin(ws, `/budgets/${b.id}/versions/${v1.id}/withdraw`), {})).status).toBe(403);
    expect((await fm.req('POST', fin(ws, `/budgets/${b.id}/versions/${v1.id}/reject`), { note: 'no' })).status).toBe(400);
    await fm.json('POST', fin(ws, `/budgets/${b.id}/versions/${v1.id}/approve`), {});
    expect((await fm.req('POST', fin(ws, `/budgets/${b.id}/versions/${v1.id}/approve`), {})).status).toBe(409);
    expect((await owner.req('DELETE', fin(ws, `/budgets/${b.id}/versions/${v1.id}`))).status).toBe(409);

    // working amounts change; the approved version does not
    await owner.json('PUT', fin(ws, `/budgets/${b.id}/lines`), { lines: [{ accountId: office, month: '2026-07', amount: 15_000 }, { accountId: sales, month: '2026-07', amount: 50_000 }] });
    const working = await owner.json('GET', `${fin(ws, '/reports/budget_actual')}?budget=${b.id}`);
    expect(working.summary.expenseBudget).toBe(15_000);
    const approved = await owner.json('GET', `${fin(ws, '/reports/budget_actual')}?budget=${b.id}&version=approved`);
    expect(approved.summary.expenseBudget).toBe(10_000);
    expect(approved.title).toMatch(/version 1, approved: Original/);

    const cmp = await viewer.json('GET', `${fin(ws, `/budgets/${b.id}/compare`)}?a=${v1.id}&b=working`);
    expect(cmp.rows.find((r: any) => r.accountId === office)).toMatchObject({ a: 10_000, b: 15_000, change: 5_000 });
    expect(cmp.b).toMatchObject({ income: 50_000, expenses: 15_000, net: 35_000 });

    // a second version, submitted by the finance manager and approved by the owner (who neither made nor submitted it)
    const v2 = await fm.json('POST', fin(ws, `/budgets/${b.id}/versions`), { name: 'Revision 1' });
    await fm.json('POST', fin(ws, `/budgets/${b.id}/versions/${v2.id}/submit`), {});
    await owner.json('POST', fin(ws, `/budgets/${b.id}/versions/${v2.id}/approve`), { note: 'Agreed' });
    const list = await viewer.json('GET', fin(ws, `/budgets/${b.id}/versions`));
    expect(list.versions.map((x: any) => [x.number, x.status])).toEqual([
      [2, 'approved'],
      [1, 'superseded'],
    ]);
    expect(list.versions[0]).toMatchObject({ expenses: 15_000, income: 50_000, decisionNote: 'Agreed' });
    expect(list.versions[0].can.approve).toBe(false);
    expect((await owner.json('GET', `${fin(ws, '/reports/budget_actual')}?budget=${b.id}&version=approved`)).summary.expenseBudget).toBe(15_000);

    // restoring the original puts its amounts back in the working budget
    await owner.json('POST', fin(ws, `/budgets/${b.id}/versions/${v1.id}/restore`), {});
    const detail = await owner.json('GET', fin(ws, `/budgets/${b.id}`));
    expect(detail.lines.find((l: any) => l.accountId === office).amount).toBe(10_000);

    // a rejected version can be deleted
    const v3 = await owner.json('POST', fin(ws, `/budgets/${b.id}/versions`), { name: 'Stretch' });
    await owner.json('POST', fin(ws, `/budgets/${b.id}/versions/${v3.id}/submit`), {});
    await fm.json('POST', fin(ws, `/budgets/${b.id}/versions/${v3.id}/reject`), { note: 'Too optimistic' });
    await owner.json('DELETE', fin(ws, `/budgets/${b.id}/versions/${v3.id}`));
    expect((await viewer.json('GET', fin(ws, `/budgets/${b.id}/versions`))).versions).toHaveLength(2);
  });
});
