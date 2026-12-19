// Project budgets and milestone billing (src/worker/company/project-money.ts, migration 0066): budget versions by
// Finance expense account approved by someone else and compared with posted costs, and milestone billing lines that
// become one draft invoice each in Finance, with the project's tracking on the line.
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

async function company(c: Client) {
  const res = await c.req('POST', '/api/company/companies', {
    kind: 'business', name: 'Harbour Projects', abn: newAbn(), email: uniqueEmail('office'), phone: '(02) 9123 4567',
    addressLine1: '9 Example Street', suburb: 'Sydney', state: 'NSW', postcode: '2000',
  });
  const data = (await res.json()) as any;
  if (res.status !== 201) throw new Error(JSON.stringify(data));
  return data as { company: { id: string }; tools: { tasks: string; crm: string; finance: string } };
}

async function join(owner: Client, companyId: string, roles: Record<string, string | null>) {
  const person = await signup('Joined Person');
  const inv = await owner.json('POST', `/api/company/c/${companyId}/invitations`, { email: person.email, ...roles });
  await person.json('POST', `/api/company/invitations/${decodeURIComponent(inv.url.split('/join/')[1])}/accept`, {});
  return person;
}

/** A company with a project started from a deal and tracked in Finance. */
async function setup() {
  const owner = await signup('Pat Owner');
  const { company: co, tools } = await company(owner);
  const deal = await owner.json('POST', `/api/crm/orgs/${tools.crm}/deals`, { title: 'Plant room upgrade', value: 9_000_000 });
  const p = await owner.json('POST', `/api/company/links/crm/${tools.crm}/deals/${deal.id}/project`, {});
  const link = await owner.json('POST', `/api/company/links/projects/${p.boardId}/finance`, {});
  const accounts = await owner.json('GET', `/api/fin/orgs/${tools.finance}/accounts`);
  const expenses = accounts.filter((x: any) => x.type === 'expense' && !x.archivedAt);
  const materials = expenses.find((x: any) => x.code === '429') ?? expenses[0];
  const other = expenses.find((x: any) => x.id !== materials.id);
  const third = expenses.find((x: any) => x.id !== materials.id && x.id !== other.id);
  const bank = accounts.find((x: any) => x.subtype === 'bank');
  const revenue = accounts.find((x: any) => x.type === 'revenue');
  const base = `/api/company/links/projects/${p.boardId}`;
  return { owner, co, tools, boardId: p.boardId as string, trackingId: link.trackingId as string, materials, other, third, bank, revenue, base };
}

describe('project budget versions', () => {
  it('approves a version only by someone else, supersedes the one before and compares it with posted costs', async () => {
    const s = await setup();
    const fm = await join(s.owner, s.co.id, { tasksRole: 'member', crmRole: null, finRole: 'finance_manager' });

    // Each account appears once in a version.
    expect((await s.owner.req('POST', `${s.base}/budgets`, { lines: [{ accountId: s.materials.id, amount: 100 }, { accountId: s.materials.id, amount: 200 }] })).status).toBe(400);
    // Only expense accounts.
    expect((await s.owner.req('POST', `${s.base}/budgets`, { lines: [{ accountId: s.revenue.id, amount: 100 }] })).status).toBe(400);

    const v1 = await s.owner.json('POST', `${s.base}/budgets`, { note: 'Agreed with the client', lines: [{ accountId: s.materials.id, description: 'Steel and fittings', amount: 4_000_000 }, { accountId: s.other.id, amount: 1_000_000 }] });
    expect(v1).toMatchObject({ version: 1, total: 5_000_000 });
    // One open version at a time.
    expect((await s.owner.req('POST', `${s.base}/budgets`, { lines: [] })).status).toBe(409);
    // A draft changes; its maker submits it, and neither the maker nor the submitter decides it.
    await s.owner.json('PUT', `${s.base}/budgets/${v1.id}`, { note: 'Agreed', lines: [{ accountId: s.materials.id, amount: 4_500_000 }, { accountId: s.other.id, amount: 1_000_000 }] });
    await s.owner.json('POST', `${s.base}/budgets/${v1.id}/submit`, {});
    expect((await s.owner.req('PUT', `${s.base}/budgets/${v1.id}`, { lines: [] })).status).toBe(409);
    expect((await s.owner.req('POST', `${s.base}/budgets/${v1.id}/approve`, {})).status).toBe(403);
    expect((await fm.req('POST', `${s.base}/budgets/${v1.id}/reject`, {})).status).toBe(400); // a rejection says why
    await fm.json('POST', `${s.base}/budgets/${v1.id}/approve`, { note: 'Fine' });
    expect((await fm.req('POST', `${s.base}/budgets/${v1.id}/approve`, {})).status).toBe(409);
    const link = await env.DB.prepare('SELECT budget FROM co_project_links WHERE company_id = ? AND pm_board_id = ?').bind(s.co.id, s.boardId).first<any>();
    expect(link.budget).toBe(5_500_000);
    // Once a version is approved, the plain budget figure no longer changes on its own.
    expect((await s.owner.req('POST', `${s.base}/finance`, { budget: 1 })).status).toBe(409);

    // Costs posted to the project's tracking show against the lines; costs elsewhere show as not budgeted.
    const today = new Date().toISOString().slice(0, 10);
    await s.owner.json('POST', `/api/fin/orgs/${s.tools.finance}/transactions`, { kind: 'spend', accountId: s.bank.id, date: today, description: 'Steel', action: 'post', lines: [{ accountId: s.materials.id, amount: 300_000, projectId: s.trackingId }] });
    await s.owner.json('POST', `/api/fin/orgs/${s.tools.finance}/transactions`, { kind: 'spend', accountId: s.bank.id, date: today, description: 'Hire', action: 'post', lines: [{ accountId: s.third.id, amount: 50_000, projectId: s.trackingId }] });
    const view = await s.owner.json('GET', `${s.base}/money`);
    const cmp = view.budget.comparison;
    expect(cmp.version).toBe(1);
    expect(cmp.total).toBe(5_500_000);
    const steel = cmp.lines.find((l: any) => l.accountId === s.materials.id);
    expect(steel.budget).toBe(4_500_000);
    expect(steel.actual).toBeGreaterThan(0);
    expect(steel.remaining).toBe(4_500_000 - steel.actual);
    expect(cmp.unbudgeted.map((u: any) => u.accountId)).toEqual([s.third.id]);
    expect(cmp.remaining).toBe(cmp.total - cmp.actual);

    // Version 2, copied from version 1, approved by the other person, supersedes it.
    const v2 = await fm.json('POST', `${s.base}/budgets`, { copyFrom: v1.id, lines: [] });
    expect(v2).toMatchObject({ version: 2, total: 5_500_000 });
    await fm.json('PUT', `${s.base}/budgets/${v2.id}`, { lines: [{ accountId: s.materials.id, amount: 4_500_000 }, { accountId: s.other.id, amount: 1_000_000 }, { accountId: s.third.id, amount: 100_000 }] });
    await fm.json('POST', `${s.base}/budgets/${v2.id}/submit`, {});
    expect((await fm.req('POST', `${s.base}/budgets/${v2.id}/approve`, {})).status).toBe(403);
    await s.owner.json('POST', `${s.base}/budgets/${v2.id}/approve`, {});
    const after = await s.owner.json('GET', `${s.base}/money`);
    expect(after.budget.versions.map((v: any) => [v.version, v.status])).toEqual([[2, 'approved'], [1, 'superseded']]);
    expect(after.budget.comparison.unbudgeted).toEqual([]);
    expect((await env.DB.prepare('SELECT budget FROM co_project_links WHERE company_id = ? AND pm_board_id = ?').bind(s.co.id, s.boardId).first<any>()).budget).toBe(5_600_000);
  });

  it('shows a project’s money only to people Finance lets see it, and never across companies', async () => {
    const s = await setup();
    const pm = await join(s.owner, s.co.id, { tasksRole: 'member', crmRole: null, finRole: null });
    const theirs = await pm.json('GET', `${s.base}/money`);
    expect(theirs).toMatchObject({ access: false, budget: null, billing: null });
    expect((await pm.req('POST', `${s.base}/budgets`, { lines: [] })).status).toBe(403);
    const viewer = await join(s.owner, s.co.id, { tasksRole: 'member', crmRole: null, finRole: 'viewer' });
    const seen = await viewer.json('GET', `${s.base}/money`);
    if (seen.budget) expect(seen.budget.canDraft).toBe(false);
    expect((await viewer.req('POST', `${s.base}/budgets`, { lines: [] })).status).toBe(403);
    const stranger = await signup('Outside Person');
    expect((await stranger.req('GET', `${s.base}/money`)).status).toBe(404);
  });
});

describe('milestone billing', () => {
  it('makes one draft invoice per line, with the project’s tracking, and a reason when the milestone is not done', async () => {
    const s = await setup();
    const ms = await s.owner.json('POST', `/api/boards/${s.boardId}/milestones`, { name: 'Design approved' });
    const msId = (ms.itemId ?? ms.id ?? ms.item?.id) as string;
    const plain = await s.owner.json('POST', `/api/boards/${s.boardId}/items`, { name: 'Not a milestone', groupId: (await s.owner.json('GET', `/api/boards/${s.boardId}`)).groups[0].id });
    const customer = await s.owner.json('POST', `/api/crm/orgs/${s.tools.crm}/companies`, { name: 'Bayside Council' });
    const contact = await s.owner.json('POST', `/api/company/links/crm/${s.tools.crm}/companies/${customer.id}/customer`, {});

    expect((await s.owner.req('POST', `${s.base}/billing`, { itemId: plain.id, description: 'Deposit', amount: 100 })).status).toBe(400);
    const line = await s.owner.json('POST', `${s.base}/billing`, { itemId: msId, description: 'Design stage, 30%', amount: 2_700_000 });
    // No customer yet.
    expect((await s.owner.req('POST', `${s.base}/billing/${line.id}/invoice`, { earlyReason: 'Agreed deposit' })).status).toBe(400);
    await s.owner.json('PUT', `${s.base}/billing/settings`, { contactId: contact.contactId, accountId: s.revenue.id, contractValue: 9_000_000 });
    // The milestone is not done: a reason is needed.
    expect((await s.owner.req('POST', `${s.base}/billing/${line.id}/invoice`, {})).status).toBe(400);
    const inv = await s.owner.json('POST', `${s.base}/billing/${line.id}/invoice`, { earlyReason: 'Deposit agreed in the contract' });
    const doc = await env.DB.prepare('SELECT status, subtotal, org_id, contact_id FROM fin_docs WHERE id = ?').bind(inv.invoiceId).first<any>();
    expect(doc).toMatchObject({ status: 'draft', subtotal: 2_700_000, org_id: s.tools.finance, contact_id: contact.contactId });
    const dl = await env.DB.prepare('SELECT project_id, account_id FROM fin_doc_lines WHERE doc_id = ?').bind(inv.invoiceId).first<any>();
    expect(dl).toMatchObject({ project_id: s.trackingId, account_id: s.revenue.id });
    // A draft posts nothing.
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM fin_journals WHERE org_id = ? AND source_id = ?').bind(s.tools.finance, inv.invoiceId).first<any>()).n).toBe(0);
    // Once only; an invoiced line no longer changes.
    expect((await s.owner.req('POST', `${s.base}/billing/${line.id}/invoice`, { earlyReason: 'Again please' })).status).toBe(409);
    expect((await s.owner.req('PATCH', `${s.base}/billing/${line.id}`, { amount: 1 })).status).toBe(409);
    expect((await s.owner.req('DELETE', `${s.base}/billing/${line.id}`)).status).toBe(409);

    let view = await s.owner.json('GET', `${s.base}/money`);
    expect(view.billing.lines[0]).toMatchObject({ state: 'invoiced', earlyReason: 'Deposit agreed in the contract', invoice: { id: inv.invoiceId, status: 'draft' } });
    expect(view.billing.totals).toMatchObject({ scheduled: 2_700_000, invoiced: 2_700_000, toInvoice: 0, unscheduled: 6_300_000 });

    // A voided invoice frees the line; with the milestone done, no reason is needed.
    await env.DB.prepare("UPDATE fin_docs SET status = 'void' WHERE id = ?").bind(inv.invoiceId).run();
    await env.DB.prepare('UPDATE items SET completed_at = ? WHERE id = ?').bind(Date.now(), msId).run();
    view = await s.owner.json('GET', `${s.base}/money`);
    expect(view.billing.lines[0]).toMatchObject({ state: 'ready', invoice: null, previousInvoiceVoided: true });
    expect(view.billing.totals.ready).toBe(2_700_000);
    const again = await s.owner.json('POST', `${s.base}/billing/${line.id}/invoice`, {});
    expect(again.invoiceId).not.toBe(inv.invoiceId);
    view = await s.owner.json('GET', `${s.base}/money`);
    expect(view.billing.lines[0]).toMatchObject({ state: 'invoiced', earlyReason: '' });
  });

  it('lets only people who may invoice in Finance change the schedule', async () => {
    const s = await setup();
    const ms = await s.owner.json('POST', `/api/boards/${s.boardId}/milestones`, { name: 'Handover' });
    const msId = (ms.itemId ?? ms.id ?? ms.item?.id) as string;
    const viewer = await join(s.owner, s.co.id, { tasksRole: 'member', crmRole: null, finRole: 'viewer' });
    expect((await viewer.req('POST', `${s.base}/billing`, { itemId: msId, description: 'Final', amount: 100 })).status).toBe(403);
    expect((await viewer.req('PUT', `${s.base}/billing/settings`, { contactId: null, accountId: null, contractValue: 1 })).status).toBe(403);
  });
});
