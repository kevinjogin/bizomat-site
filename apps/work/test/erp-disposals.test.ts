// Disposals of fixed assets posted to Finance's ledger (src/worker/erp/objects/disposals.ts): a sale with a gain and its
// buyer's draft invoice carrying the GST, a scrapping with a loss, an asset on diminishing value sold for proceeds already
// recorded, part of an asset disposed of with the rest depreciated on what is left, an asset disposed of with the old
// step, a locked period, depreciation not posted yet, duplicates (posting twice, two requests at once, two disposals of
// the same asset at once), reversal with a reason and posting again, a reversal in Finance itself, segregation of duties
// (what is posted is what was approved), a tax code checked before anything is posted, the posting run putting back a part
// reversed in Finance, a disposal reversed in Finance itself waiting (with nothing more of the asset posted) while a
// later disposal or depreciation of what was left is posted, an approver who changed the draft refused, another company
// refused, an asset in another currency, and the Finance trial balance balancing throughout. Every figure is worked out by hand in the comments.
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { signup, uniqueEmail, type Client } from './helpers';
import { abnValid } from '../src/worker/company/verify';
import { addDays, monthEnd, monthName } from '../src/worker/erp/objects/schedule';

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
  return data as { company: { id: string }; tools: { tasks: string; crm: string; finance: string } };
}

async function joinCompany(owner: Client, companyId: string, invitee: Client, finRole: string | null = null) {
  const inv = await owner.json('POST', `/api/company/c/${companyId}/invitations`, { email: invitee.email, role: 'member', tasksRole: 'member', crmRole: null, finRole });
  const token = decodeURIComponent(inv.url.split('/join/')[1]);
  await invitee.json('POST', `/api/company/invitations/${token}/accept`, {});
}

const erp = (co: string, path = '') => `/api/erp/c/${co}${path}`;
const obj = (co: string, object: string, path = '') => erp(co, `/x/o/${object}${path}`);
const fin = (org: string, path = '') => `/api/fin/orgs/${org}${path}`;
const create = (c: Client, co: string, object: string, data: Record<string, unknown>) => c.json('POST', obj(co, object), { data });
const createRes = (c: Client, co: string, object: string, data: Record<string, unknown>) => c.req('POST', obj(co, object), { data });
const step = (c: Client, co: string, object: string, id: string, s: string, note?: string) => c.json('POST', obj(co, object, `/${id}/step/${s}`), { note });
const stepRes = (c: Client, co: string, object: string, id: string, s: string, note?: string) => c.req('POST', obj(co, object, `/${id}/step/${s}`), { note });
const action = (c: Client, co: string, object: string, id: string, a: string, input?: Record<string, unknown>) => c.json('POST', obj(co, object, `/${id}/action/${a}`), { input });
const actionRes = (c: Client, co: string, object: string, id: string, a: string, input?: Record<string, unknown>) => c.req('POST', obj(co, object, `/${id}/action/${a}`), { input });
const errorOf = async (r: Response) => ((await r.json()) as any).error as string;

/** The month k months before this one (YYYY-MM, UTC). */
function ym(k: number) {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - k, 1)).toISOString().slice(0, 7);
}

async function team(label: string) {
  const owner = await signup(`${label} Owner`);
  const { company, tools } = await registerCompany(owner, `${label} Holdings`);
  const co = company.id;
  // two finance controllers: one an accountant in Finance (posts journals), one a finance manager there (cannot); an HR
  // manager (no fixed assets) and someone with no ERP role (a viewer)
  const people: Record<string, Client> = {};
  for (const [key, role, finRole] of [
    ['accountant', 'finance_controller', 'accountant'],
    ['controller', 'finance_controller', 'finance_manager'],
    ['hr', 'hr_manager', null],
    ['staff', null, null],
  ] as const) {
    const p = await signup(`${label} ${key}`);
    await joinCompany(owner, co, p, finRole);
    if (role) await owner.json('PUT', erp(co, `/roles/${p.userId}`), { roles: [role] });
    people[key] = p;
  }
  return { owner, co, fin: tools.finance, ...people } as { owner: Client; co: string; fin: string; accountant: Client; controller: Client; hr: Client; staff: Client };
}

async function accountId(org: string, code: string) {
  return (await env.DB.prepare('SELECT id FROM fin_accounts WHERE org_id = ? AND code = ?').bind(org, code).first<{ id: string }>())!.id;
}

/** The balance (debit less credit) of an account over the posted journals. */
async function balance(org: string, code: string) {
  const r = await env.DB.prepare("SELECT COALESCE(SUM(l.debit - l.credit), 0) AS b FROM fin_journal_lines l JOIN fin_journals j ON j.id = l.journal_id JOIN fin_accounts a ON a.id = l.account_id WHERE j.org_id = ? AND j.status = 'posted' AND a.code = ?").bind(org, code).first<{ b: number }>();
  return r!.b;
}

async function unbalanced(org: string) {
  const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM (SELECT j.id FROM fin_journals j JOIN fin_journal_lines l ON l.journal_id = j.id WHERE j.org_id = ? AND j.status = 'posted' GROUP BY j.id HAVING SUM(l.debit) <> SUM(l.credit))").bind(org).first<{ n: number }>();
  return r!.n;
}

/** The journals a record posted (not their reversals), oldest first. */
const journalsOf = async (org: string, sourceId: string) => (await env.DB.prepare("SELECT id, number, date, memo, source_type, reversed_by_id FROM fin_journals WHERE org_id = ? AND source_id = ? AND status = 'posted' AND reverses_id IS NULL ORDER BY number").bind(org, sourceId).all<any>()).results;
const reversalsOf = async (org: string, sourceId: string) => (await env.DB.prepare("SELECT id, date FROM fin_journals WHERE org_id = ? AND source_id = ? AND status = 'posted' AND reverses_id IS NOT NULL ORDER BY number").bind(org, sourceId).all<any>()).results;

/** A journal's lines as account code, debit, credit. */
async function linesOf(journalId: string) {
  const rows = await env.DB.prepare('SELECT a.code, l.debit, l.credit FROM fin_journal_lines l JOIN fin_accounts a ON a.id = l.account_id WHERE l.journal_id = ? ORDER BY l.line_no').bind(journalId).all<{ code: string; debit: number; credit: number }>();
  return rows.results.map((r) => [r.code, r.debit, r.credit]);
}

async function trialBalanced(c: Client, org: string) {
  const tb = await c.json('GET', `${fin(org, '/reports/trial_balance')}?date=${addDays(new Date().toISOString().slice(0, 10), 1)}`);
  return tb.summary.balanced as boolean;
}

/** A disposal proceeds clearing account, a gain and a loss account, and every posting account saved. */
async function accounts(t: Awaited<ReturnType<typeof team>>) {
  const { owner, accountant, co, fin: org } = t;
  await owner.json('POST', fin(org, '/accounts'), { code: '735', name: 'Disposal proceeds clearing', subtype: 'current_asset' });
  await owner.json('POST', fin(org, '/accounts'), { code: '280', name: 'Gain on disposal of assets', subtype: 'other_income' });
  await owner.json('POST', fin(org, '/accounts'), { code: '480', name: 'Loss on disposal of assets', subtype: 'other_expense' });
  const s = await accountant.json('GET', erp(co, '/x/postings'));
  const sug = Object.fromEntries(s.roles.filter((r: any) => r.kind === 'disposal').map((r: any) => [r.role, r.suggested?.code ?? null]));
  expect(sug).toEqual({ disp_cost: '710', disp_proceeds: '735', disp_costs: '735', disp_gain: '280', disp_loss: '480' });
  expect(s.kinds.map((k: any) => k.kind)).toContain('disposal');
  await accountant.json('PUT', erp(co, '/x/postings'), {
    accounts: { dep_expense: await accountId(org, '416'), dep_accumulated: await accountId(org, '790'), disp_cost: await accountId(org, '710'), disp_proceeds: await accountId(org, '735'), disp_costs: await accountId(org, '735'), disp_gain: await accountId(org, '280'), disp_loss: await accountId(org, '480') },
  });
}

/** An asset in service, with its purchase in Finance (the cost into its cost account, out of the bank). */
async function asset(t: Awaited<ReturnType<typeof team>>, data: Record<string, unknown>) {
  const a = await create(t.controller, t.co, 'fa_asset', { category: 'plant', method: 'straight_line', currency: 'AUD', ...data });
  await step(t.owner, t.co, 'fa_asset', a.record.id, 'place');
  if (data.currency === undefined || data.currency === 'AUD') {
    await t.owner.json('POST', fin(t.fin, '/journals'), { date: data.acquisitionDate, memo: `Purchase of ${data.name}`, lines: [{ accountId: await accountId(t.fin, String(data.costAccount ?? '710')), debit: data.cost }, { accountId: await accountId(t.fin, '090'), credit: data.cost }] });
  }
  return a.record.id as string;
}

const postDepreciation = (t: Awaited<ReturnType<typeof team>>, id: string, upTo: string) => action(t.accountant, t.co, 'fa_asset', id, 'post', { upTo });

describe('disposals of fixed assets', () => {
  it('sells an asset at a gain: approved by someone else, one balanced journal, the buyer’s draft invoice with GST, the asset disposed of', async () => {
    const t = await team('Da');
    const { owner, accountant, controller, hr, staff, co, fin: org } = t;
    await owner.json('PATCH', fin(org), { gstRegistered: true });
    await accounts(t);
    // 24,000.00 over 24 months from ten months ago: 1,000.00 a month
    const id = await asset(t, { name: 'CNC router', acquisitionDate: `${ym(10)}-05`, cost: 2_400_000, usefulLifeMonths: 24 });
    const buyer = await owner.json('POST', fin(org, '/contacts'), { name: 'Harbour Machinery', kind: 'customer' });
    const base = { asset: id, disposalType: 'sale', disposalDate: `${ym(1)}-12`, reason: 'Replaced by a larger router', buyer: `fin:${buyer.id}`, proceedsVia: 'invoice', proceeds: 1_650_000, taxCode: 'gst', disposalCosts: 30_000 };

    // the record's own checks
    expect((await createRes(controller, co, 'fa_disposal', { ...base, buyer: null })).status).toBe(400);
    expect((await createRes(controller, co, 'fa_disposal', { ...base, disposalDate: '2999-01-01' })).status).toBe(400);
    expect((await createRes(controller, co, 'fa_disposal', { ...base, disposalDate: `${ym(11)}-28` })).status).toBe(400);
    expect((await createRes(controller, co, 'fa_disposal', { ...base, portionPct: 0 })).status).toBe(400);
    expect((await createRes(controller, co, 'fa_disposal', { ...base, proceedsVia: 'recorded', proceeds: null })).status).toBe(400);
    // the HR manager has no fixed assets; a viewer reads but does not add
    expect((await createRes(hr, co, 'fa_disposal', base)).status).toBe(403);
    expect((await createRes(staff, co, 'fa_disposal', base)).status).toBe(403);

    // Sold in the eleventh month: nine months of depreciation before it (9,000.00), so the book value is
    // 24,000.00 - 9,000.00 = 15,000.00, and the gain 16,500.00 - 300.00 - 15,000.00 = 1,200.00.
    const draft = await create(controller, co, 'fa_disposal', base);
    const did = draft.record.id as string;
    expect(draft.record.number).toBe('FAD-00001');
    expect(draft.record.data).toMatchObject({ cost: 2_400_000, accumulated: 900_000, bookValue: 1_500_000, gainLoss: 120_000, taxCode: 'GST', currency: 'AUD', summary: 'Sale of FA-00001 CNC router' });
    expect((await hr.req('GET', obj(co, 'fa_disposal', `/${did}`))).status).toBe(404);

    // the person who drafted it does not approve it; nothing is approved before the depreciation is posted
    expect((await stepRes(controller, co, 'fa_disposal', did, 'approve')).status).toBe(403);
    const early = await stepRes(accountant, co, 'fa_disposal', did, 'approve');
    expect(early.status).toBe(409);
    expect(await errorOf(early)).toContain('not posted yet');
    expect((await actionRes(accountant, co, 'fa_disposal', did, 'post')).status).toBe(409);
    expect((await postDepreciation(t, id, monthEnd(ym(2)))).result).toHaveLength(9);
    expect(await balance(org, '790')).toBe(-900_000);

    // the preview: the journal line by line, nothing posted
    const preview = await action(controller, co, 'fa_disposal', did, 'preview');
    expect(preview.message).toContain('a gain of 1200.00 AUD');
    // the journal's amounts are in the Finance workspace's currency, which the screen names
    expect(preview.currency).toBe('AUD');
    expect(preview.result.map((r: any) => [r.account.slice(0, 3), r.debit, r.credit])).toEqual([
      ['790', 900_000, ''],
      ['735', 1_650_000, ''],
      ['710', '', 2_400_000],
      ['735', '', 30_000],
      ['280', '', 120_000],
    ]);
    expect(await journalsOf(org, did)).toHaveLength(0);

    const approved = await step(accountant, co, 'fa_disposal', did, 'approve');
    expect(approved.record.status).toBe('approved');
    expect(approved.record.sodException).toBe(false);
    // the finance manager may not post journals in Finance
    expect((await actionRes(controller, co, 'fa_disposal', did, 'post')).status).toBe(403);
    // the buyer's draft invoice may be made before posting; once made, the figures stay as they are
    expect((await action(accountant, co, 'fa_disposal', did, 'invoice')).message).toContain('for 16500.00 before tax');
    const reopen = await stepRes(accountant, co, 'fa_disposal', did, 'reopen');
    expect(reopen.status).toBe(409);
    expect(await errorOf(reopen)).toContain('post the disposal as it is, or void or delete the invoice there, then cancel this disposal and record it again');
    const cancel = await stepRes(controller, co, 'fa_disposal', did, 'cancel', 'Changed our mind');
    expect(cancel.status).toBe(409);
    expect(await errorOf(cancel)).toContain('void or delete it there first');

    // posted by two people at the same moment: one journal
    const both = await Promise.all([actionRes(accountant, co, 'fa_disposal', did, 'post'), actionRes(owner, co, 'fa_disposal', did, 'post')]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 409]);
    const done = (await both.find((r) => r.status === 200)!.json()) as any;
    expect(done.currency).toBe('AUD');
    expect(done.result).toHaveLength(5);
    expect(done.link).toBe(`/erp/finance/o/${org}/accounting/journals?source=${did}`);
    const js = await journalsOf(org, did);
    expect(js).toHaveLength(1);
    expect(js[0]).toMatchObject({ date: `${ym(1)}-12`, source_type: 'manual' });
    expect(js[0].memo).toContain('BIZOMAT ERP: disposal FAD-00001 of Fixed asset FA-00001 CNC router, sold to Harbour Machinery');
    expect(js[0].memo).toContain('cost 24000.00, accumulated depreciation 9000.00, book value 15000.00, proceeds 16500.00, costs 300.00, gain 1200.00 AUD');
    expect(await linesOf(js[0].id)).toEqual([
      ['790', 900_000, 0],
      ['735', 1_650_000, 0],
      ['710', 0, 2_400_000],
      ['735', 0, 30_000],
      ['280', 0, 120_000],
    ]);
    expect((await actionRes(accountant, co, 'fa_disposal', did, 'post')).status).toBe(409);
    // the cost and the depreciation are cleared; the clearing account holds the proceeds less the costs
    expect(await balance(org, '710')).toBe(0);
    expect(await balance(org, '790')).toBe(0);
    expect(await balance(org, '280')).toBe(-120_000);
    expect(await balance(org, '735')).toBe(1_620_000);
    expect(await unbalanced(org)).toBe(0);

    // the buyer's draft invoice: the proceeds on the clearing account, GST on top, once
    const inv = await env.DB.prepare("SELECT d.id, d.status, d.subtotal, d.tax_total, d.total, l.account_id, t.code FROM fin_docs d JOIN fin_doc_lines l ON l.doc_id = d.id LEFT JOIN fin_tax_codes t ON t.id = l.tax_code_id WHERE d.org_id = ? AND d.kind = 'invoice'").bind(org).all<any>();
    expect(inv.results).toHaveLength(1);
    expect(inv.results[0]).toMatchObject({ status: 'draft', subtotal: 1_650_000, tax_total: 165_000, total: 1_815_000, account_id: await accountId(org, '735'), code: 'GST' });
    expect((await action(accountant, co, 'fa_disposal', did, 'invoice')).message).toContain('already made');
    // approved in Finance, it clears the proceeds; the contractor's payment clears the costs
    await owner.json('POST', fin(org, `/docs/${inv.results[0].id}/approve`), {});
    expect(await balance(org, '735')).toBe(-30_000);
    await owner.json('POST', fin(org, '/journals'), { date: `${ym(1)}-14`, memo: 'Removal contractor', lines: [{ accountId: await accountId(org, '735'), debit: 30_000 }, { accountId: await accountId(org, '090'), credit: 30_000 }] });
    expect(await balance(org, '735')).toBe(0);
    // the GST is Finance's own: the invoice is on the worksheet like any sale
    expect((await owner.json('GET', `${fin(org, '/reports/gst')}?from=${ym(1)}-01&to=${monthEnd(ym(1))}`)).summary).toMatchObject({ G1: 1_815_000, '1A': 165_000 });

    // links both ways: the disposal's journal and invoice, the asset's disposal
    const d = await accountant.json('GET', obj(co, 'fa_disposal', `/${did}`));
    expect(d.record.status).toBe('posted');
    expect(d.record.data.posted).toContain(`Journal ${js[0].number} on ${ym(1)}-12`);
    expect(d.record.data.invoice).toContain('INV');
    expect(d.postings.journals).toHaveLength(1);
    expect(d.postings.journals[0].covers).toBe('Disposal');
    expect(d.postings).toMatchObject({ url: `/erp/finance/o/${org}/accounting/journals?source=${did}`, amountCurrency: 'AUD' });
    // Finance's journal list names the ERP record behind each journal and filters by it; a journal entered in Finance
    // itself names none
    const listed = await owner.json('GET', `${fin(org, '/journals')}?source=${did}`);
    expect(listed).toHaveLength(1);
    expect(listed[0].erp).toEqual({ label: 'Disposal FAD-00001', path: `/c/${co}/m/fixed_assets/fa_disposal/${did}` });
    const deps = await owner.json('GET', `${fin(org, '/journals')}?source=${id}`);
    expect(deps).toHaveLength(9);
    expect(deps.every((j: any) => j.erp?.label === 'Fixed asset FA-00001')).toBe(true);
    const everything = await owner.json('GET', fin(org, '/journals'));
    expect(everything.find((j: any) => j.memo === 'Removal contractor').erp).toBeNull();
    expect(everything.find((j: any) => j.memo === 'Purchase of CNC router').erp).toBeNull();
    const a = await accountant.json('GET', obj(co, 'fa_asset', `/${id}`));
    expect(a.record.status).toBe('disposed');
    expect(a.record.data).toMatchObject({ disposalDate: `${ym(1)}-12`, disposalProceeds: 1_650_000, gainLoss: 120_000, bookValue: 0, disposal: did });
    expect(a.related.map((r: any) => r.id)).toContain(did);
    // depreciation stops at the disposal; it is not reversed while the asset is disposed of
    expect((await postDepreciation(t, id, monthEnd(ym(1)))).message).toContain('Nothing to post');
    const refused = await actionRes(accountant, co, 'fa_asset', id, 'unpost', { reason: 'Check' });
    expect(refused.status).toBe(409);
    expect(await errorOf(refused)).toContain('reverse the disposal first');
    expect(await trialBalanced(owner, org)).toBe(true);

    // another company's people reach neither the disposal nor the asset, and cannot name the asset
    const other = await team('Db');
    expect((await other.accountant.req('GET', obj(co, 'fa_disposal', `/${did}`))).status).toBe(404);
    expect((await other.accountant.req('POST', obj(co, 'fa_disposal', `/${did}/action/unpost`), { input: { reason: 'x' } })).status).toBe(404);
    expect((await createRes(other.controller, other.co, 'fa_disposal', { ...base, buyer: null, proceedsVia: 'none', proceeds: null })).status).toBe(400);
  });

  it('scraps an asset at a loss into its own cost account, sells one on diminishing value for proceeds recorded in Finance, and posts an asset disposed of the old way', async () => {
    const t = await team('Dc');
    const { owner, accountant, controller, co, fin: org } = t;
    await accounts(t);

    // A vehicle: 10,000.00 over 50 months (200.00 a month) from twenty months ago, its cost in 730 Motor vehicles.
    // Scrapped on the first of this month: twenty months of depreciation (4,000.00), so the loss is 10,000.00 - 4,000.00.
    const van = await asset(t, { name: 'Delivery van', category: 'vehicles', acquisitionDate: `${ym(20)}-01`, cost: 1_000_000, usefulLifeMonths: 50, costAccount: '730' });
    await postDepreciation(t, van, monthEnd(ym(1)));
    expect(await balance(org, '790')).toBe(-400_000);
    const w = await action(controller, co, 'fa_asset', van, 'write_off', { disposalDate: `${ym(0)}-01`, reason: 'Damaged beyond repair' });
    const vid = w.link.split('/').pop();
    expect(w.message).toContain('Draft disposal FAD-00001 made');
    // asked again: the same draft is opened, never a second
    expect((await action(controller, co, 'fa_asset', van, 'write_off', { disposalDate: `${ym(0)}-01`, reason: 'Again' })).link).toBe(w.link);
    const vd = await controller.json('GET', obj(co, 'fa_disposal', `/${vid}`));
    expect(vd.record.data).toMatchObject({ disposalType: 'scrapped', proceedsVia: 'none', cost: 1_000_000, accumulated: 400_000, bookValue: 600_000, gainLoss: -600_000 });
    await step(owner, co, 'fa_disposal', vid, 'approve');
    const vp = await action(accountant, co, 'fa_disposal', vid, 'post');
    expect(vp.message).toContain('a loss of 6000.00 AUD');
    expect(await linesOf((await journalsOf(org, vid))[0].id)).toEqual([
      ['790', 400_000, 0],
      ['730', 0, 1_000_000],
      ['480', 600_000, 0],
    ]);
    expect((await accountant.json('GET', obj(co, 'fa_asset', `/${van}`))).record.status).toBe('written_off');
    expect(await balance(org, '730')).toBe(0);

    // A press on diminishing value at 40% a year: 12,000.00 x 40% / 12 = 400.00; then 11,600.00 x 40% / 12 = 386.666...
    // = 386.67; then 11,213.33 x 40% / 12 = 373.7776... = 373.78: 1,160.45 in three months. Sold in the fourth for
    // 10,000.00 already received and recorded in Finance: book value 12,000.00 - 1,160.45 = 10,839.55, a loss of 839.55.
    const press = await asset(t, { name: 'Hydraulic press', acquisitionDate: `${ym(4)}-20`, cost: 1_200_000, usefulLifeMonths: 60, method: 'diminishing_value', dvRatePct: 40 });
    const dep = await postDepreciation(t, press, monthEnd(ym(2)));
    expect(dep.result.map((r: any) => r.amount)).toEqual([40_000, 38_667, 37_378]);
    const pd = await create(controller, co, 'fa_disposal', { asset: press, disposalType: 'sale', disposalDate: `${ym(1)}-03`, reason: 'Sold to a local workshop', proceedsVia: 'recorded', proceeds: 1_000_000 });
    expect(pd.record.data).toMatchObject({ cost: 1_200_000, accumulated: 116_045, bookValue: 1_083_955, gainLoss: -83_955 });
    await step(accountant, co, 'fa_disposal', pd.record.id, 'approve');
    await action(accountant, co, 'fa_disposal', pd.record.id, 'post');
    expect(await linesOf((await journalsOf(org, pd.record.id))[0].id)).toEqual([
      ['790', 116_045, 0],
      ['735', 1_000_000, 0],
      ['710', 0, 1_200_000],
      ['480', 83_955, 0],
    ]);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM fin_docs WHERE org_id = ? AND kind = 'invoice'").bind(org).first<any>()).toMatchObject({ n: 0 });
    expect(await balance(org, '790')).toBe(0);
    expect(await balance(org, '480')).toBe(683_955);

    // An asset disposed of with the old step (no journal): its disposal is posted in the same month and it stays disposed
    // of. 6,000.00 over 12 months (500.00 a month) from five months ago; four months posted (2,000.00); sold for
    // 3,500.00: book value 4,000.00, a loss of 500.00.
    const old = await asset(t, { name: 'Old forklift', acquisitionDate: `${ym(5)}-01`, cost: 600_000, usefulLifeMonths: 12 });
    await postDepreciation(t, old, monthEnd(ym(2)));
    await env.DB.prepare("UPDATE erp_objects SET status = 'disposed', data_json = json_set(data_json, '$.disposalDate', ?, '$.disposalProceeds', 350000) WHERE company_id = ? AND id = ?").bind(`${ym(1)}-10`, co, old).run();
    const lw = await action(controller, co, 'fa_asset', old, 'dispose', { disposalDate: `${ym(0)}-01`, reason: 'Sold last month' }).catch((e) => e);
    expect(String(lw)).toContain('409');
    const ld = await action(controller, co, 'fa_asset', old, 'dispose', { disposalDate: `${ym(1)}-20`, reason: 'Sold last month' });
    const lid = ld.link.split('/').pop();
    expect((await controller.req('PATCH', obj(co, 'fa_disposal', `/${lid}`), { data: { portionPct: 50 }, version: 1 })).status).toBe(409);
    const lrec = await controller.json('PATCH', obj(co, 'fa_disposal', `/${lid}`), { data: { proceedsVia: 'recorded', proceeds: 350_000 }, version: 1 });
    expect(lrec.record.data).toMatchObject({ cost: 600_000, accumulated: 200_000, bookValue: 400_000, gainLoss: -50_000 });
    await step(owner, co, 'fa_disposal', lid, 'approve');
    await action(accountant, co, 'fa_disposal', lid, 'post');
    const la = await accountant.json('GET', obj(co, 'fa_asset', `/${old}`));
    expect(la.record.status).toBe('disposed');
    expect(la.record.data).toMatchObject({ disposalDate: `${ym(1)}-10`, disposal: lid, gainLoss: -50_000 });
    // reversed, it is still disposed of, as it was recorded before
    await action(accountant, co, 'fa_disposal', lid, 'unpost', { reason: 'Wrong proceeds' });
    const lb = await accountant.json('GET', obj(co, 'fa_asset', `/${old}`));
    expect(lb.record.status).toBe('disposed');
    expect(lb.record.data.disposal).toBeNull();

    // the depreciation in Finance must agree with the schedule: a drill of 1,200.00 over 12 months posted three months of
    // 100.00, then its cost was doubled behind the rules (the schedule now says 600.00): refused
    const odd = await asset(t, { name: 'Odd drill', acquisitionDate: `${ym(3)}-01`, cost: 120_000, usefulLifeMonths: 12 });
    await postDepreciation(t, odd, monthEnd(ym(1)));
    await env.DB.prepare("UPDATE erp_objects SET data_json = json_set(data_json, '$.cost', 240000) WHERE company_id = ? AND id = ?").bind(co, odd).run();
    const od = await create(controller, co, 'fa_disposal', { asset: odd, disposalType: 'retired', disposalDate: `${ym(0)}-01`, reason: 'No longer used', proceedsVia: 'none' });
    await step(owner, co, 'fa_disposal', od.record.id, 'approve');
    const disagree = await actionRes(accountant, co, 'fa_disposal', od.record.id, 'post');
    expect(disagree.status).toBe(409);
    expect(await errorOf(disagree)).toContain('(300.00 AUD) does not agree with its schedule (600.00 AUD)');
    expect(await journalsOf(org, od.record.id)).toHaveLength(0);
    expect(await unbalanced(org)).toBe(0);
    expect(await trialBalanced(owner, org)).toBe(true);
  });

  it('disposes of part of an asset: the rest is depreciated on what is left, reversals go in order, then the rest is disposed of', async () => {
    const t = await team('Dd');
    const { owner, accountant, controller, co, fin: org } = t;
    await accounts(t);
    // Two identical machines as one asset: 12,000.00 over 12 months (1,000.00 a month) from eight months ago.
    const id = await asset(t, { name: 'Two lathes', acquisitionDate: `${ym(8)}-01`, cost: 1_200_000, usefulLifeMonths: 12 });
    await postDepreciation(t, id, monthEnd(ym(5)));
    // A quarter sold in the fifth month for 2,500.00: cost 3,000.00, depreciation 4,000.00 x 25% = 1,000.00, book value
    // 2,000.00, a gain of 500.00.
    const p1 = await create(controller, co, 'fa_disposal', { asset: id, disposalType: 'sale', disposalDate: `${ym(4)}-10`, portionPct: 25, reason: 'One of the lathes sold', proceedsVia: 'recorded', proceeds: 250_000 });
    expect(p1.record.data).toMatchObject({ cost: 300_000, accumulated: 100_000, bookValue: 200_000, gainLoss: 50_000, summary: 'Sale of FA-00001 Two lathes (25%)' });
    await step(owner, co, 'fa_disposal', p1.record.id, 'approve');
    await action(accountant, co, 'fa_disposal', p1.record.id, 'post');
    expect(await linesOf((await journalsOf(org, p1.record.id))[0].id)).toEqual([
      ['790', 100_000, 0],
      ['735', 250_000, 0],
      ['710', 0, 300_000],
      ['280', 0, 50_000],
    ]);
    // The rest: cost 9,000.00 with 3,000.00 depreciated, 9,000.00 / 12 = 750.00 a month from the fifth month on.
    const a = await accountant.json('GET', obj(co, 'fa_asset', `/${id}`));
    expect(a.record.status).toBe('in_service');
    expect(a.record.data.heldPct).toBe(75);
    const sch = await action(accountant, co, 'fa_asset', id, 'schedule');
    expect(sch.result.map((r: any) => r.depreciation)).toEqual([100_000, 100_000, 100_000, 100_000, 75_000, 75_000, 75_000, 75_000, 75_000, 75_000, 75_000, 75_000]);
    expect((await postDepreciation(t, id, monthEnd(ym(1)))).result.map((r: any) => r.amount)).toEqual([75_000, 75_000, 75_000, 75_000]);
    expect(await balance(org, '416')).toBe(700_000);

    // the part's reversal waits for the depreciation worked out on what is left; the asset's reversal takes only those months
    const wait = await actionRes(accountant, co, 'fa_disposal', p1.record.id, 'unpost', { reason: 'Sale fell through' });
    expect(wait.status).toBe(409);
    expect(await errorOf(wait)).toContain('reverse it first');
    expect((await action(accountant, co, 'fa_asset', id, 'unpost', { reason: 'Sale fell through' })).message).toContain('4 journals reversed');
    expect(await balance(org, '416')).toBe(400_000);
    await action(accountant, co, 'fa_disposal', p1.record.id, 'unpost', { reason: 'Sale fell through' });
    const back = await accountant.json('GET', obj(co, 'fa_asset', `/${id}`));
    expect(back.record.data.heldPct).toBeNull();
    expect(await balance(org, '710')).toBe(1_200_000);
    expect(await balance(org, '790')).toBe(-400_000);
    expect((await accountant.json('GET', obj(co, 'fa_disposal', `/${p1.record.id}`))).record.status).toBe('approved');

    // posted again (its key is free), the depreciation of what is left again, then the rest scrapped on the first of
    // this month: cost 9,000.00, depreciation 3,000.00 + 4 x 750.00 = 6,000.00, a loss of 3,000.00
    await action(accountant, co, 'fa_disposal', p1.record.id, 'post');
    await postDepreciation(t, id, monthEnd(ym(1)));
    const p2 = await create(controller, co, 'fa_disposal', { asset: id, disposalType: 'scrapped', disposalDate: `${ym(0)}-01`, reason: 'The other lathe is worn out', proceedsVia: 'none' });
    expect(p2.record.data).toMatchObject({ cost: 900_000, accumulated: 600_000, bookValue: 300_000, gainLoss: -300_000 });
    await step(owner, co, 'fa_disposal', p2.record.id, 'approve');
    await action(accountant, co, 'fa_disposal', p2.record.id, 'post');
    expect(await linesOf((await journalsOf(org, p2.record.id))[0].id)).toEqual([
      ['790', 600_000, 0],
      ['710', 0, 900_000],
      ['480', 300_000, 0],
    ]);
    expect((await accountant.json('GET', obj(co, 'fa_asset', `/${id}`))).record.status).toBe('written_off');
    // the cost and every cent of depreciation are cleared
    expect(await balance(org, '710')).toBe(0);
    expect(await balance(org, '790')).toBe(0);
    expect(await balance(org, '416')).toBe(700_000);
    // the earlier part is reversed only after the later disposal
    expect(await errorOf(await actionRes(accountant, co, 'fa_disposal', p1.record.id, 'unpost', { reason: 'x' }))).toContain('A later disposal');
    expect(await unbalanced(org)).toBe(0);
    expect(await trialBalanced(owner, org)).toBe(true);
  });

  it('posts a locked month on the first open day, once, refuses a second disposal of all of the asset, reverses with a reason and notices a reversal in Finance', async () => {
    const t = await team('De');
    const { owner, accountant, controller, co, fin: org } = t;
    await accounts(t);
    // 12,000.00 over 12 months from six months ago; sold in the fifth month for 9,000.00 recorded in Finance: four months
    // of depreciation (4,000.00), book value 8,000.00, a gain of 1,000.00.
    const id = await asset(t, { name: 'Laser cutter', acquisitionDate: `${ym(6)}-01`, cost: 1_200_000, usefulLifeMonths: 12 });
    const sale = { asset: id, disposalType: 'sale', disposalDate: `${ym(2)}-20`, reason: 'Sold to a dealer', proceedsVia: 'recorded', proceeds: 900_000 };
    const d1 = await create(controller, co, 'fa_disposal', sale);
    const d2 = await create(controller, co, 'fa_disposal', sale);
    const first = await stepRes(owner, co, 'fa_disposal', d1.record.id, 'approve');
    expect(first.status).toBe(409);
    expect(await errorOf(first)).toContain('Post the depreciation of FA-00001 up to the end of');
    await postDepreciation(t, id, monthEnd(ym(3)));
    await step(owner, co, 'fa_disposal', d1.record.id, 'approve');
    await step(owner, co, 'fa_disposal', d2.record.id, 'approve');
    // the books are locked to the end of the disposal's month
    const lock = monthEnd(ym(2));
    await owner.json('PUT', fin(org, '/lock'), { lockDate: lock });

    // two disposals of all of the same asset posted at the same moment: one journal
    const both = await Promise.all([actionRes(accountant, co, 'fa_disposal', d1.record.id, 'post'), actionRes(owner, co, 'fa_disposal', d2.record.id, 'post')]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 409]);
    const won = both[0].status === 200 ? d1.record.id : d2.record.id;
    const lost = won === d1.record.id ? d2.record.id : d1.record.id;
    expect([...(await journalsOf(org, d1.record.id)), ...(await journalsOf(org, d2.record.id))]).toHaveLength(1);
    const again = await actionRes(accountant, co, 'fa_disposal', lost, 'post');
    expect(again.status).toBe(409);
    expect(await errorOf(again)).toContain('is disposed of already');
    await step(controller, co, 'fa_disposal', lost, 'cancel', 'Recorded twice');
    const [j] = await journalsOf(org, won);
    expect(j.date).toBe(addDays(lock, 1));
    expect(j.memo).toContain(`the books are locked up to ${lock}, so it is posted on the first open day`);
    expect(await linesOf(j.id)).toEqual([
      ['790', 400_000, 0],
      ['735', 900_000, 0],
      ['710', 0, 1_200_000],
      ['280', 0, 100_000],
    ]);

    // reversed: a reason is needed; two reversals at the same moment reverse once, on the first open day
    expect((await actionRes(accountant, co, 'fa_disposal', won, 'unpost', {})).status).toBe(400);
    await Promise.all([actionRes(accountant, co, 'fa_disposal', won, 'unpost', { reason: 'Dealer cancelled' }), actionRes(owner, co, 'fa_disposal', won, 'unpost', { reason: 'Dealer cancelled' })]);
    const revs = await reversalsOf(org, won);
    expect(revs).toHaveLength(1);
    expect(revs[0].date).toBe(addDays(lock, 1));
    expect(await balance(org, '735')).toBe(0);
    expect(await balance(org, '710')).toBe(1_200_000);
    expect((await accountant.json('GET', obj(co, 'fa_asset', `/${id}`))).record).toMatchObject({ status: 'in_service' });
    const wd = await accountant.json('GET', obj(co, 'fa_disposal', `/${won}`));
    expect(wd.record.status).toBe('approved');
    expect(wd.record.data.posted).toBeNull();
    expect(wd.history.some((h: any) => String(h.summary).includes('Dealer cancelled'))).toBe(true);
    // the reversal names the disposal in Finance too
    const pair = await owner.json('GET', `${fin(org, '/journals')}?source=${won}`);
    expect(pair).toHaveLength(2);
    expect(pair.every((j: any) => j.erp?.path === `/c/${co}/m/fixed_assets/fa_disposal/${won}`)).toBe(true);

    // posted again, once
    await action(accountant, co, 'fa_disposal', won, 'post');
    expect((await journalsOf(org, won)).filter((x: any) => !x.reversed_by_id)).toHaveLength(1);
    expect((await accountant.json('GET', obj(co, 'fa_asset', `/${id}`))).record.status).toBe('disposed');

    // reversed in Finance itself: noticed at the next action, with no second reversal, and posted again
    const live = (await journalsOf(org, won)).find((x: any) => !x.reversed_by_id);
    await owner.json('POST', fin(org, `/journals/${live.id}/reverse`), { memo: 'Reversed by hand' });
    expect((await accountant.json('GET', obj(co, 'fa_disposal', `/${won}`))).record.status).toBe('posted');
    const noticed = await action(accountant, co, 'fa_disposal', won, 'unpost', { reason: 'Check' });
    expect(noticed.message).toContain('already reversed in Finance');
    expect(await reversalsOf(org, won)).toHaveLength(2);
    expect((await accountant.json('GET', obj(co, 'fa_disposal', `/${won}`))).record.status).toBe('approved');
    expect((await accountant.json('GET', obj(co, 'fa_asset', `/${id}`))).record.status).toBe('in_service');
    await action(accountant, co, 'fa_disposal', won, 'post');
    expect(await balance(org, '710')).toBe(0);
    expect(await balance(org, '790')).toBe(0);
    expect(await balance(org, '280')).toBe(-100_000);
    expect(await unbalanced(org)).toBe(0);
    expect(await trialBalanced(owner, org)).toBe(true);
  });

  it('posts only what was approved, checks the tax code before posting, and the posting run notices a part reversed in Finance', async () => {
    const t = await team('Dg');
    const { owner, accountant, controller, co, fin: org } = t;
    await accounts(t);
    // 12,000.00 over 12 months (1,000.00 a month) from six months ago; five months posted (5,000.00).
    const id = await asset(t, { name: 'Welding bay', acquisitionDate: `${ym(6)}-01`, cost: 1_200_000, usefulLifeMonths: 12 });
    await postDepreciation(t, id, monthEnd(ym(2)));
    // A quarter of it scrapped twice in the same month, both approved on all of the asset: cost 3,000.00 and depreciation
    // 1,250.00 each.
    const scrap = { asset: id, disposalType: 'scrapped', portionPct: 25, reason: 'Worn out', proceedsVia: 'none' };
    const q1 = await create(controller, co, 'fa_disposal', { ...scrap, disposalDate: `${ym(1)}-05` });
    const q2 = await create(controller, co, 'fa_disposal', { ...scrap, disposalDate: `${ym(1)}-10` });
    expect(q2.record.data).toMatchObject({ cost: 300_000, accumulated: 125_000 });
    await step(owner, co, 'fa_disposal', q1.record.id, 'approve');
    await step(owner, co, 'fa_disposal', q2.record.id, 'approve');
    await action(accountant, co, 'fa_disposal', q1.record.id, 'post');
    // The first takes a quarter out, so the second would now take a quarter of what is left (cost 2,250.00, depreciation
    // 937.50): not what was approved, so it is refused until it is approved again.
    expect((await action(controller, co, 'fa_disposal', q2.record.id, 'preview')).message).toContain('changed after this disposal was approved');
    const stale = await actionRes(accountant, co, 'fa_disposal', q2.record.id, 'post');
    expect(stale.status).toBe(409);
    expect(await errorOf(stale)).toContain('changed after this disposal was approved: it would now take a cost of 2250.00 and depreciation of 937.50, where 3000.00 and 1250.00 were approved');
    expect(await journalsOf(org, q2.record.id)).toHaveLength(0);
    await step(owner, co, 'fa_disposal', q2.record.id, 'reopen');
    const again = await step(owner, co, 'fa_disposal', q2.record.id, 'approve');
    expect(again.record.data).toMatchObject({ cost: 225_000, accumulated: 93_750, bookValue: 131_250, gainLoss: -131_250 });
    await action(accountant, co, 'fa_disposal', q2.record.id, 'post');
    expect(await linesOf((await journalsOf(org, q2.record.id))[0].id)).toEqual([
      ['790', 93_750, 0],
      ['710', 0, 225_000],
      ['480', 131_250, 0],
    ]);

    // A tax code the Finance workspace does not have is refused before anything is posted (else the journal would be
    // posted without the buyer's invoice).
    const buyer = await owner.json('POST', fin(org, '/contacts'), { name: 'Scrap Metals', kind: 'customer' });
    const rest = await create(controller, co, 'fa_disposal', { asset: id, disposalType: 'sale', disposalDate: `${ym(1)}-20`, reason: 'What is left of the bay sold', buyer: `fin:${buyer.id}`, proceedsVia: 'invoice', proceeds: 400_000, taxCode: 'XYZ' });
    await step(owner, co, 'fa_disposal', rest.record.id, 'approve');
    const badTax = await actionRes(accountant, co, 'fa_disposal', rest.record.id, 'post');
    expect(badTax.status).toBe(409);
    expect(await errorOf(badTax)).toContain('There is no tax code XYZ');
    expect(await journalsOf(org, rest.record.id)).toHaveLength(0);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM fin_docs WHERE org_id = ? AND kind = 'invoice'").bind(org).first<any>()).toMatchObject({ n: 0 });

    // Half of a second asset disposed of, its journal then reversed in Finance itself: the run that posts every asset's
    // depreciation puts the asset back first, so the months after are posted on all of it (1,000.00 each, not 500.00).
    const two = await asset(t, { name: 'Two compressors', acquisitionDate: `${ym(4)}-01`, cost: 1_200_000, usefulLifeMonths: 12 });
    await postDepreciation(t, two, monthEnd(ym(4)));
    const half = await create(controller, co, 'fa_disposal', { asset: two, disposalType: 'scrapped', disposalDate: `${ym(3)}-15`, portionPct: 50, reason: 'One compressor failed', proceedsVia: 'none' });
    await step(owner, co, 'fa_disposal', half.record.id, 'approve');
    await action(accountant, co, 'fa_disposal', half.record.id, 'post');
    expect((await accountant.json('GET', obj(co, 'fa_asset', `/${two}`))).record.data.heldPct).toBe(50);
    await owner.json('POST', fin(org, `/journals/${(await journalsOf(org, half.record.id))[0].id}/reverse`), { memo: 'Reversed by hand' });
    const run = await accountant.json('POST', erp(co, '/x/postings/run'), { kind: 'depreciation', upTo: monthEnd(ym(1)) });
    expect(run.problems.filter((p: any) => p.title === 'Two compressors')).toEqual([]);
    const deps = (await journalsOf(org, two)).filter((j: any) => !j.reversed_by_id);
    expect(deps).toHaveLength(4);
    for (const j of deps) expect((await linesOf(j.id)).map((l) => l[1]).filter(Boolean)).toEqual([100_000]);
    expect((await accountant.json('GET', obj(co, 'fa_disposal', `/${half.record.id}`))).record.status).toBe('approved');
    expect((await accountant.json('GET', obj(co, 'fa_asset', `/${two}`))).record.data.heldPct).toBeNull();
    expect(await unbalanced(org)).toBe(0);
    expect(await trialBalanced(owner, org)).toBe(true);
  });

  // The review's example: 12,000.00 by straight line over 12 months (1,000.00 a month) from eleven months ago, the first
  // three months posted (3,000.00), half of it scrapped in the fourth month (cost 6,000.00, depreciation 1,500.00, a loss
  // of 4,500.00), and the next three months posted on what was left (500.00 each).
  async function halfScrapped(t: Awaited<ReturnType<typeof team>>) {
    const { owner, accountant, controller, co } = t;
    const id = await asset(t, { name: 'Twin presses', acquisitionDate: `${ym(11)}-01`, cost: 1_200_000, usefulLifeMonths: 12 });
    expect((await postDepreciation(t, id, monthEnd(ym(9)))).result).toHaveLength(3);
    const half = await create(controller, co, 'fa_disposal', { asset: id, disposalType: 'scrapped', disposalDate: `${ym(8)}-10`, portionPct: 50, reason: 'One press failed', proceedsVia: 'none' });
    expect(half.record.data).toMatchObject({ cost: 600_000, accumulated: 150_000, gainLoss: -450_000 });
    // someone who changed the draft does not approve it (segregation of duties), as the person who started it does not
    await accountant.json('PATCH', obj(co, 'fa_disposal', `/${half.record.id}`), { data: { reason: 'One press failed beyond repair' }, version: half.record.version });
    const edited = await stepRes(accountant, co, 'fa_disposal', half.record.id, 'approve');
    expect(edited.status).toBe(403);
    expect(await errorOf(edited)).toContain('You changed this disposal, so someone else must approve');
    expect((await step(owner, co, 'fa_disposal', half.record.id, 'approve')).record.sodException).toBe(false);
    await action(accountant, co, 'fa_disposal', half.record.id, 'post');
    expect((await postDepreciation(t, id, monthEnd(ym(6)))).result.map((r: any) => r.amount)).toEqual([50_000, 50_000, 50_000]);
    return { id, half: half.record.id as string };
  }

  /** At the end the ledger holds what the schedule says: eleven months of 1,000.00, the cost whole, no loss left. */
  async function ledgerAgrees(t: Awaited<ReturnType<typeof team>>, id: string) {
    const { accountant, co, fin: org } = t;
    expect((await postDepreciation(t, id, monthEnd(ym(1)))).result.map((r: any) => r.amount)).toEqual(Array(8).fill(100_000));
    const sch = await action(accountant, co, 'fa_asset', id, 'schedule');
    const scheduled = sch.result.filter((r: any) => r.month < ym(0)).reduce((s: number, r: any) => s + r.depreciation, 0);
    expect(scheduled).toBe(1_100_000);
    expect(await balance(org, '790')).toBe(-scheduled);
    expect(await balance(org, '416')).toBe(scheduled);
    expect(await balance(org, '710')).toBe(1_200_000);
    expect(await balance(org, '480')).toBe(0);
    const a = await accountant.json('GET', obj(co, 'fa_asset', `/${id}`));
    expect(a.record.status).toBe('in_service');
    expect(a.record.data).toMatchObject({ accumulated: scheduled, heldPct: null });
    expect(await unbalanced(org)).toBe(0);
    expect(await trialBalanced(t.owner, org)).toBe(true);
  }

  it('a part reversed in Finance itself waits while depreciation of what was left is posted, then is put back once it is reversed', async () => {
    const t = await team('Dh');
    const { owner, accountant, co, fin: org } = t;
    await accounts(t);
    const { id, half } = await halfScrapped(t);
    await owner.json('POST', fin(org, `/journals/${(await journalsOf(org, half))[0].id}/reverse`), { memo: 'Reversed by hand' });

    // not put back: the three months at 500.00 would stay posted while the schedule went back to 1,000.00 a month, and
    // the ledger would end 1,500.00 short. Nothing more of the asset is posted until they are reversed.
    const waits = `the depreciation of what was left of FA-00001 is posted from ${monthName(ym(8))}: reverse it first (the asset’s Reverse Finance postings), then FAD-00001 is put back`;
    const refused = await actionRes(accountant, co, 'fa_asset', id, 'post', { upTo: monthEnd(ym(1)) });
    expect(refused.status).toBe(409);
    expect(await errorOf(refused)).toContain(waits);
    const run = await accountant.json('POST', erp(co, '/x/postings/run'), { kind: 'depreciation', upTo: monthEnd(ym(1)) });
    expect(run.problems.find((p: any) => p.title === 'Twin presses').message).toContain(waits);
    expect((await action(accountant, co, 'fa_asset', id, 'schedule')).message).toContain(waits);
    const self = await actionRes(accountant, co, 'fa_disposal', half, 'unpost', { reason: 'Check' });
    expect(self.status).toBe(409);
    expect(await errorOf(self)).toContain(waits);
    expect((await accountant.json('GET', obj(co, 'fa_disposal', `/${half}`))).record.status).toBe('posted');
    expect((await accountant.json('GET', obj(co, 'fa_asset', `/${id}`))).record.data.heldPct).toBe(50);
    expect(await balance(org, '416')).toBe(450_000);

    // the way out: the asset's Reverse Finance postings takes the three months back, and the disposal is put back with it
    const back = await action(accountant, co, 'fa_asset', id, 'unpost', { reason: 'Half scrapping reversed in Finance' });
    expect(back.message).toContain('3 journals reversed');
    expect(back.message).toContain('Disposal FAD-00001, whose journal was reversed in Finance itself, is approved again');
    expect((await accountant.json('GET', obj(co, 'fa_disposal', `/${half}`))).record.status).toBe('approved');
    await ledgerAgrees(t, id);
  });

  it('a disposal reversed in Finance itself waits while a later disposal of the asset is posted, and the asset stays written off', async () => {
    const t = await team('Di');
    const { owner, accountant, controller, co, fin: org } = t;
    await accounts(t);
    const { id, half } = await halfScrapped(t);
    // The rest scrapped in the seventh month: cost 6,000.00, depreciation 1,500.00 + 3 x 500.00 = 3,000.00, a loss of
    // 3,000.00. The asset is written off.
    const rest = await create(controller, co, 'fa_disposal', { asset: id, disposalType: 'scrapped', disposalDate: `${ym(5)}-05`, reason: 'The other press is worn out', proceedsVia: 'none' });
    expect(rest.record.data).toMatchObject({ cost: 600_000, accumulated: 300_000, gainLoss: -300_000 });
    await step(owner, co, 'fa_disposal', rest.record.id, 'approve');
    await action(accountant, co, 'fa_disposal', rest.record.id, 'post');
    expect((await accountant.json('GET', obj(co, 'fa_asset', `/${id}`))).record.status).toBe('written_off');
    await owner.json('POST', fin(org, `/journals/${(await journalsOf(org, half))[0].id}/reverse`), { memo: 'Reversed by hand' });

    // not put back while the later disposal is posted: the asset stays written off, and nothing more of it is posted
    const refused = await actionRes(accountant, co, 'fa_asset', id, 'post', { upTo: monthEnd(ym(1)) });
    expect(refused.status).toBe(409);
    expect(await errorOf(refused)).toContain('a later disposal of FA-00001 is still posted (FAD-00002): reverse that disposal first (Reverse the disposal), then FAD-00001 is put back');
    const a = await accountant.json('GET', obj(co, 'fa_asset', `/${id}`));
    expect(a.record.status).toBe('written_off');
    expect((await accountant.json('GET', obj(co, 'fa_disposal', `/${half}`))).record.status).toBe('posted');

    // the way out, in order: the later disposal (the first then waits for the months after it), then those months
    const later = await action(accountant, co, 'fa_disposal', rest.record.id, 'unpost', { reason: 'Press repaired after all' });
    expect(later.message).toContain(`the depreciation of what was left of FA-00001 is posted from ${monthName(ym(8))}`);
    const mid = await accountant.json('GET', obj(co, 'fa_asset', `/${id}`));
    expect(mid.record.status).toBe('in_service');
    expect(mid.record.data.heldPct).toBe(50);
    const back = await action(accountant, co, 'fa_asset', id, 'unpost', { reason: 'Half scrapping reversed in Finance' });
    expect(back.message).toContain('Disposal FAD-00001, whose journal was reversed in Finance itself, is approved again');
    await ledgerAgrees(t, id);
  });

  it('posts an asset in another currency: the cost at the rate the depreciation used, the proceeds at the disposal’s date', async () => {
    const t = await team('Df');
    const { owner, accountant, controller, co, fin: org } = t;
    await accounts(t);
    await create(controller, co, 'fx_rate', { fromCurrency: 'USD', toCurrency: 'AUD', rate: 1.5, date: `${ym(8)}-01` });
    // 1,000.00 USD over 10 months (100.00 USD a month) from six months ago: each month posts 150.00 AUD at 1.5
    const id = await asset(t, { name: 'Imported scanner', acquisitionDate: `${ym(6)}-01`, cost: 100_000, usefulLifeMonths: 10, currency: 'USD' });
    await postDepreciation(t, id, monthEnd(ym(2)));
    expect(await balance(org, '790')).toBe(-75_000);
    // Sold for 600.00 USD in the sixth month. In USD: book value 1,000.00 - 500.00 = 500.00, a gain of 100.00. In AUD: the
    // cost 1,500.00 at 1.5, depreciation 750.00 from the ledger, proceeds 600.00 x 1.6 = 960.00, a gain of 210.00 (the
    // exchange difference included).
    const d = await create(controller, co, 'fa_disposal', { asset: id, disposalType: 'sale', disposalDate: `${ym(1)}-15`, reason: 'Sold overseas', proceedsVia: 'recorded', proceeds: 60_000 });
    expect(d.record.data).toMatchObject({ currency: 'USD', cost: 100_000, accumulated: 50_000, bookValue: 50_000, gainLoss: 10_000 });
    await step(owner, co, 'fa_disposal', d.record.id, 'approve');
    // the rate on the disposal's date: the latest on or before it
    await create(controller, co, 'fx_rate', { fromCurrency: 'USD', toCurrency: 'AUD', rate: 1.6, date: `${ym(1)}-01` });
    // the preview and the Finance tab name the workspace's currency, not the asset's
    expect((await action(controller, co, 'fa_disposal', d.record.id, 'preview')).currency).toBe('AUD');
    await action(accountant, co, 'fa_disposal', d.record.id, 'post');
    expect((await accountant.json('GET', obj(co, 'fa_disposal', `/${d.record.id}`))).postings).toMatchObject({ amountCurrency: 'AUD', journals: [{ amount: 171_000 }] });
    const [j] = await journalsOf(org, d.record.id);
    expect(await linesOf(j.id)).toEqual([
      ['790', 75_000, 0],
      ['735', 96_000, 0],
      ['710', 0, 150_000],
      ['280', 0, 21_000],
    ]);
    expect(j.memo).toContain('the cost at 1.5');
    expect(j.memo).toContain('proceeds and costs at 1.6');
    expect(await balance(org, '790')).toBe(0);
    expect(await unbalanced(org)).toBe(0);
  });
});
