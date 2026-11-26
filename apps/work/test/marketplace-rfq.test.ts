// BIZOMAT Marketplace, Phase 2 (src/worker/marketplace/rfq.ts): the whole life of a request for quotation (draft,
// submitted, sent, responses, quotations and their revisions, comparison, outcome, closed), with several suppliers,
// clarification, cancellation and expiry; each supplier's quotations, threads and documents out of every other supplier's
// reach; short-lived document links; requests held for BIZOMAT's review; notifications delivered, skipped and failed.
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { signup } from './helpers';
import { approve, flag, join, marketplaceOn, mk, readySupplier, registered, scanClean, staff, upload, type Client, type Staff } from './marketplace-helpers';
import { MARKETPLACE_EMAIL_LIMITS, notify } from '../src/worker/marketplace/notify';
import { expireRfqs } from '../src/worker/marketplace/rfq';

const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

async function supplier(admin: Staff, name: string) {
  const o = await signup(`${name} Owner`);
  const co = await registered(o, name);
  await readySupplier(o, co, name);
  await approve(admin, co);
  const slug = (await o.json('GET', mk(co))).supplier.slug as string;
  return { o, co, slug };
}

async function buyer(name = 'Buyer Works') {
  const o = await signup(`${name} Owner`);
  const co = await registered(o, name);
  return { o, co };
}

const rfqBody = (extra: Record<string, unknown> = {}) => ({
  title: 'Machined brackets',
  description: 'Brackets for a conveyor upgrade',
  categoryId: 'cnc-milling',
  technicalRequirements: 'Drawings attached; tolerances per drawing',
  qualityRequirements: 'Material certificates required',
  deliverySuburb: 'Newcastle',
  deliveryState: 'NSW',
  requiredBy: day(40),
  replyBy: day(14),
  lines: [
    { item: 'Bracket A', material: '6061-T6 aluminium', process: 'CNC milling', quantity: 200, uom: 'each', finish: 'Anodised', tolerance: '±0.05 mm' },
    { item: 'Bracket B', material: '304 stainless', process: 'CNC milling', quantity: 50 },
  ],
  ...extra,
});

async function sentRfq(b: { o: Client; co: string }, slugs: string[]) {
  const r = (await b.o.json('POST', mk(b.co, '/rfqs'), rfqBody())).rfq;
  await b.o.json('PUT', mk(b.co, `/rfqs/${r.id}/suppliers`), { suppliers: slugs });
  const s = await b.o.json('POST', mk(b.co, `/rfqs/${r.id}/submit`), {});
  expect(s).toMatchObject({ held: false });
  expect(s.rfq.status).toBe('sent');
  return r.id as string;
}

const quote = (lineIds: string[], total: number, extra: Record<string, unknown> = {}) => ({
  totalCents: total,
  currency: 'AUD',
  priceBasis: 'Total for the lot, ex GST',
  validUntil: day(30),
  deliveryDays: 21,
  deliveryEstimate: 'Three weeks from order',
  exclusions: 'Freight',
  assumptions: 'Material to drawing revision B',
  lines: lineIds.map((id, i) => ({ lineId: id, unitPriceCents: 1000 + i })),
  ...extra,
});

describe('the RFQ lifecycle', () => {
  it('runs from draft to closed with two suppliers, a clarification, a revision, the comparison and the outcome', async () => {
    await marketplaceOn();
    const admin = await staff('Rfq Admin', ['marketplace_admin']);
    const s1 = await supplier(admin, 'Alpha Machining');
    const s2 = await supplier(admin, 'Beta Machining');
    const b = await buyer();
    // draft, validation, suppliers
    expect((await b.o.req('POST', mk(b.co, '/rfqs'), rfqBody({ title: 'X' }))).status).toBe(400);
    expect((await b.o.req('POST', mk(b.co, '/rfqs'), rfqBody({ lines: [{ item: 'Bracket', quantity: 0 }] }))).status).toBe(400);
    const draft = (await b.o.json('POST', mk(b.co, '/rfqs'), rfqBody({ lines: [] }))).rfq;
    expect(draft).toMatchObject({ status: 'draft', reference: expect.stringMatching(/^MQ-/) });
    const notReady = await b.o.req('POST', mk(b.co, `/rfqs/${draft.id}/submit`), {});
    expect(notReady.status).toBe(400);
    expect(((await notReady.json()) as any).details.problems).toEqual(expect.arrayContaining(['Add at least one requirement line.', 'Choose at least one supplier.']));
    await b.o.json('PUT', mk(b.co, `/rfqs/${draft.id}`), rfqBody());
    expect((await b.o.req('PUT', mk(b.co, `/rfqs/${draft.id}/suppliers`), { suppliers: ['not-a-supplier'] })).status).toBe(400);
    await b.o.json('PUT', mk(b.co, `/rfqs/${draft.id}/suppliers`), { suppliers: [s1.slug, s2.slug] });
    // a supplier sees nothing of a draft
    expect((await s1.o.json('GET', mk(s1.co, '/invitations'))).invitations).toEqual([]);
    expect((await s1.o.req('GET', mk(s1.co, `/invitations/${draft.id}`))).status).toBe(404);
    const sub = await b.o.json('POST', mk(b.co, `/rfqs/${draft.id}/submit`), {});
    expect(sub.rfq.status).toBe('sent');
    expect((await b.o.req('PUT', mk(b.co, `/rfqs/${draft.id}`), rfqBody())).status).toBe(409);
    // both suppliers are told; each sees the request
    const alerts = await env.DB.prepare("SELECT company_id FROM erp_alerts WHERE kind = 'marketplace' AND record_id = ?").bind(draft.id).all<{ company_id: string }>();
    expect(new Set(alerts.results.map((a) => a.company_id))).toEqual(new Set([s1.co, s2.co, b.co])); // the two invitations, and the buyer's own confirmation that it was sent
    const inv1 = await s1.o.json('GET', mk(s1.co, `/invitations/${draft.id}`));
    expect(inv1.invitation.status).toBe('invited');
    expect(inv1.lines).toHaveLength(2);
    expect(inv1.disclaimer).toMatch(/not a party to any contract/);
    const lineIds = inv1.lines.map((l: any) => l.id);
    // supplier 1 accepts, asks; the buyer answers it alone, then sends an addendum to all
    await s1.o.json('POST', mk(s1.co, `/invitations/${draft.id}/respond`), { action: 'accept' });
    await s1.o.json('POST', mk(s1.co, `/invitations/${draft.id}/questions`), { body: 'Is anodising clear or black?' });
    const view = await b.o.json('GET', mk(b.co, `/rfqs/${draft.id}`));
    expect(view.suppliers.find((x: any) => x.companyId === s1.co).status).toBe('clarification');
    await b.o.json('POST', mk(b.co, `/rfqs/${draft.id}/messages`), { supplierCompanyId: s1.co, body: 'Clear anodising.' });
    await b.o.json('POST', mk(b.co, `/rfqs/${draft.id}/messages`), { toAll: true, body: 'All brackets: clear anodising.' });
    const s2msgs = (await s2.o.json('GET', mk(s2.co, `/invitations/${draft.id}`))).messages;
    expect(s2msgs.map((m: any) => m.body)).toEqual(['All brackets: clear anodising.']);
    expect(s2msgs[0].supplierCompanyId).toBeNull();
    // quotations, a revision keeping history
    await s1.o.json('POST', mk(s1.co, `/invitations/${draft.id}/quotes`), quote(lineIds, 500_000));
    await s2.o.json('POST', mk(s2.co, `/invitations/${draft.id}/quotes`), quote(lineIds, 450_000));
    const rev = await s1.o.json('POST', mk(s1.co, `/invitations/${draft.id}/quotes`), quote(lineIds, 420_000, { notes: 'Revised after clarification' }));
    expect(rev.quote).toMatchObject({ version: 2, status: 'current' });
    const mine = (await s1.o.json('GET', mk(s1.co, `/invitations/${draft.id}`))).quotes;
    expect(mine.map((q: any) => [q.version, q.status])).toEqual([[2, 'current'], [1, 'superseded']]);
    await expect(env.DB.prepare('UPDATE mkt_quotes SET total_cents = 1 WHERE rfq_id = ?').bind(draft.id).run()).rejects.toThrow(/never changed/);
    // invalid quotations
    expect((await s1.o.req('POST', mk(s1.co, `/invitations/${draft.id}/quotes`), quote(lineIds, 1, { validUntil: day(-1) }))).status).toBe(400);
    expect((await s1.o.req('POST', mk(s1.co, `/invitations/${draft.id}/quotes`), quote(['other-line'], 1))).status).toBe(400);
    // the comparison: current quotations only, lowest marked
    const cmp = await b.o.json('GET', mk(b.co, `/rfqs/${draft.id}/comparison`));
    const byCo = Object.fromEntries(cmp.rows.map((r: any) => [r.supplierCompanyId, r]));
    expect(byCo[s1.co]).toMatchObject({ revisions: 2, lowestInCurrency: true, quote: { totalCents: 420_000, version: 2, exclusions: 'Freight', assumptions: 'Material to drawing revision B' } });
    expect(byCo[s2.co]).toMatchObject({ revisions: 1, lowestInCurrency: false });
    expect(cmp.disclaimer).toMatch(/pay each other directly/);
    // the outcome: only a supplier with a current quotation; then closed
    expect((await b.o.req('POST', mk(b.co, `/rfqs/${draft.id}/outcome`), { outcome: 'awarded' })).status).toBe(400);
    await b.o.json('POST', mk(b.co, `/rfqs/${draft.id}/outcome`), { outcome: 'awarded', supplierCompanyId: s1.co, note: 'Best price and lead time' });
    expect((await s1.o.json('GET', mk(s1.co, `/invitations/${draft.id}`))).rfq.outcome).toMatchObject({ outcome: 'awarded' });
    expect((await s2.o.json('GET', mk(s2.co, `/invitations/${draft.id}`))).rfq.outcome).toBeNull();
    const closed = await b.o.json('POST', mk(b.co, `/rfqs/${draft.id}/close`), {});
    expect(closed.rfq.status).toBe('closed');
    expect((await s2.o.req('POST', mk(s2.co, `/invitations/${draft.id}/quotes`), quote(lineIds, 1))).status).toBe(409);
    // the auditable record of every state change
    const acts = (await env.DB.prepare("SELECT action FROM mkt_events WHERE company_id = ? AND area = 'rfq' ORDER BY created_at, rowid").bind(b.co).all<{ action: string }>()).results.map((e) => e.action);
    for (const a of ['rfq.created', 'rfq.changed', 'rfq.suppliers_chosen', 'rfq.submitted', 'rfq.sent', 'rfq.viewed', 'rfq.supplier_accepted', 'rfq.question', 'rfq.answer', 'rfq.addendum', 'rfq.quote_submitted', 'rfq.quote_revised', 'rfq.outcome', 'rfq.closed']) expect(acts, a).toContain(a);
    // the buyer was told of the question and the quotations
    const told = await env.DB.prepare("SELECT kind FROM mkt_notifications WHERE company_id = ? AND channel = 'in_app' AND status = 'delivered' AND entity_id = ?").bind(b.co, draft.id).all<{ kind: string }>();
    expect(new Set(told.results.map((t) => t.kind))).toEqual(new Set(['rfq_sent', 'rfq_accepted', 'rfq_question', 'rfq_quote', 'rfq_quote_revised']));
  });

  it('keeps each supplier out of the other suppliers’ quotations, threads and documents, and out of requests it was not sent', async () => {
    await marketplaceOn();
    const admin = await staff('Conf Admin', ['marketplace_admin']);
    const s1 = await supplier(admin, 'Gamma Parts');
    const s2 = await supplier(admin, 'Delta Parts');
    const s3 = await supplier(admin, 'Epsilon Parts');
    const b = await buyer('Conf Buyer');
    const id = await sentRfq(b, [s1.slug, s2.slug]);
    const lines = (await s1.o.json('GET', mk(s1.co, `/invitations/${id}`))).lines.map((l: any) => l.id);
    // the buyer's drawing for everyone, and one sent only to supplier 1
    const drawing = ((await (await upload(b.o, mk(b.co, `/rfqs/${id}/files`), { kind: 'drawing', title: 'GA drawing' })).json()) as any).file;
    const private1 = ((await (await upload(b.o, mk(b.co, `/rfqs/${id}/files`), { kind: 'specification', title: 'Spec for Gamma only', supplierCompanyId: s1.co })).json()) as any).file;
    expect((await upload(b.o, mk(b.co, `/rfqs/${id}/files`), { kind: 'drawing', title: 'Big' }, new File([new Uint8Array(11 * 1024 * 1024)], 'big.pdf', { type: 'application/pdf' }))).status).toBe(400);
    expect((await upload(b.o, mk(b.co, `/rfqs/${id}/files`), { kind: 'drawing', title: 'Exe' }, new File(['MZ...'], 'x.pdf', { type: 'application/pdf' }))).status).toBe(400);
    await s1.o.json('POST', mk(s1.co, `/invitations/${id}/quotes`), quote(lines, 100_000, { notes: 'GAMMA-PRICE-NOTE' }));
    const q1doc = ((await (await upload(s1.o, mk(s1.co, `/invitations/${id}/files`), { kind: 'quote_document', title: 'Gamma quote' })).json()) as any).file;
    await s1.o.json('POST', mk(s1.co, `/invitations/${id}/questions`), { body: 'GAMMA-QUESTION' });
    await scanClean(b.co);
    await scanClean(s1.co);
    // supplier 2 sees the shared drawing only: no Gamma quote, thread, private spec or quote document
    const v2 = await s2.o.json('GET', mk(s2.co, `/invitations/${id}`));
    expect(v2.files.map((f: any) => f.id)).toEqual([drawing.id]);
    expect(v2.quotes).toEqual([]);
    expect(JSON.stringify(v2)).not.toMatch(/GAMMA-/);
    for (const fid of [private1.id, q1doc.id]) expect((await s2.o.req('POST', mk(s2.co, `/invitations/${id}/files/${fid}/link`), {})).status).toBe(404);
    // supplier 3 was never invited: nothing at all
    expect((await s3.o.req('GET', mk(s3.co, `/invitations/${id}`))).status).toBe(404);
    expect((await s3.o.req('POST', mk(s3.co, `/invitations/${id}/files/${drawing.id}/link`), {})).status).toBe(404);
    expect((await s3.o.req('POST', mk(s3.co, `/invitations/${id}/quotes`), quote(lines, 1))).status).toBe(404);
    // another company's id in the address: refused (not a member)
    expect((await s2.o.req('GET', mk(s1.co, `/invitations/${id}`))).status).toBe(404);
    // the buyer's own view as a supplier would be refused too
    expect((await s1.o.req('GET', mk(s1.co, `/rfqs/${id}`))).status).toBe(404);
    // refused attempts are recorded
    const denied = await env.DB.prepare("SELECT COUNT(*) AS n FROM mkt_file_access WHERE action = 'denied' AND file_id IN (?, ?, ?)").bind(private1.id, q1doc.id, drawing.id).first<{ n: number }>();
    expect(Number(denied!.n)).toBeGreaterThanOrEqual(3);
    // links: supplier 1 opens the private spec once; the link is personal and short-lived
    const link = await s1.o.json('POST', mk(s1.co, `/invitations/${id}/files/${private1.id}/link`), {});
    expect(link.expiresAt - Date.now()).toBeLessThanOrEqual(5 * 60_000);
    expect((await s2.o.req('GET', link.url)).status).toBe(404);
    expect((await s1.o.req('GET', link.url)).status).toBe(200);
    const expired = await s1.o.json('POST', mk(s1.co, `/invitations/${id}/files/${drawing.id}/link`), {});
    await env.DB.prepare('UPDATE mkt_file_links SET expires_at = ? WHERE user_id = ? AND used_at IS NULL').bind(Date.now() - 1000, s1.o.userId).run();
    expect((await s1.o.req('GET', expired.url)).status).toBe(404);
    // the buyer sees everything of its own request, and support opens a document only with a reason
    const bv = await b.o.json('GET', mk(b.co, `/rfqs/${id}`));
    expect(bv.files).toHaveLength(3);
    expect(bv.quotes).toHaveLength(1);
    const support = await staff('Conf Support', ['support_officer']);
    expect((await support.req('POST', `/api/mkt-admin/rfqs/${id}/files/${drawing.id}/link`, {})).status).toBe(400);
    const sl = await support.json('POST', `/api/mkt-admin/rfqs/${id}/files/${drawing.id}/link`, { reason: 'Buyer reports the drawing will not open' });
    expect((await support.req('GET', sl.url)).status).toBe(200);
    // support sees no prices; the auditor cannot open documents
    const sv = await support.json('GET', `/api/mkt-admin/rfqs/${id}`);
    expect(sv.quotes[0].totalCents).toBeUndefined();
    const auditor = await staff('Conf Auditor', ['auditor']);
    expect((await auditor.req('POST', `/api/mkt-admin/rfqs/${id}/files/${drawing.id}/link`, { reason: 'Looking around here' })).status).toBe(403);
    const acc = await env.DB.prepare("SELECT actor_role, action, detail FROM mkt_file_access WHERE file_id = ? AND actor_role = 'staff'").bind(drawing.id).all<any>();
    expect(acc.results.map((a) => a.detail)).toContain('Support: Buyer reports the drawing will not open');
  });

  it('cancels, declines, withdraws and expires', async () => {
    await marketplaceOn();
    const admin = await staff('Life Admin', ['marketplace_admin']);
    const s1 = await supplier(admin, 'Zeta Fab');
    const s2 = await supplier(admin, 'Eta Fab');
    const b = await buyer('Life Buyer');
    // cancellation tells the invited suppliers
    const c1 = await sentRfq(b, [s1.slug, s2.slug]);
    expect((await b.o.req('POST', mk(b.co, `/rfqs/${c1}/cancel`), {})).status).toBe(400);
    await b.o.json('POST', mk(b.co, `/rfqs/${c1}/cancel`), { reason: 'Project deferred' });
    expect((await s1.o.json('GET', mk(s1.co, `/invitations/${c1}`))).rfq.status).toBe('cancelled');
    expect(await env.DB.prepare("SELECT 1 FROM mkt_notifications WHERE company_id = ? AND kind = 'rfq_cancelled' AND entity_id = ?").bind(s1.co, c1).first()).toBeTruthy();
    // declining needs a reason; a quoted supplier withdraws first
    const c2 = await sentRfq(b, [s1.slug, s2.slug]);
    const lines = (await s1.o.json('GET', mk(s1.co, `/invitations/${c2}`))).lines.map((l: any) => l.id);
    expect((await s2.o.req('POST', mk(s2.co, `/invitations/${c2}/respond`), { action: 'decline' })).status).toBe(400);
    await s2.o.json('POST', mk(s2.co, `/invitations/${c2}/respond`), { action: 'decline', reason: 'No capacity this month' });
    expect((await s2.o.req('POST', mk(s2.co, `/invitations/${c2}/quotes`), quote(lines, 1))).status).toBe(409);
    await s1.o.json('POST', mk(s1.co, `/invitations/${c2}/quotes`), quote(lines, 9_000));
    expect((await s1.o.req('POST', mk(s1.co, `/invitations/${c2}/respond`), { action: 'decline', reason: 'Changed mind' })).status).toBe(409);
    await s1.o.json('POST', mk(s1.co, `/invitations/${c2}/quotes/withdraw`), {});
    const cmp = await b.o.json('GET', mk(b.co, `/rfqs/${c2}/comparison`));
    expect(cmp.rows.every((r: any) => r.quote === null)).toBe(true);
    // replies close on the reply date; the request expires after its expiry date
    const c3 = await sentRfq(b, [s1.slug]);
    await env.DB.prepare('UPDATE mkt_rfqs SET reply_by = ?, expires_on = ? WHERE id = ?').bind(day(-2), day(-1), c3).run();
    const l3 = (await s1.o.json('GET', mk(s1.co, `/invitations/${c3}`))).lines.map((l: any) => l.id);
    // the read above already expired it (reads expire due requests first)
    expect((await b.o.json('GET', mk(b.co, `/rfqs/${c3}`))).rfq.status).toBe('expired');
    expect((await s1.o.req('POST', mk(s1.co, `/invitations/${c3}/quotes`), quote(l3, 1))).status).toBe(409);
    expect(await env.DB.prepare("SELECT 1 FROM mkt_events WHERE entity_id = ? AND action = 'rfq.expired' AND actor_kind = 'system'").bind(c3).first()).toBeTruthy();
    // an expired request can still be closed with an outcome
    await b.o.json('POST', mk(b.co, `/rfqs/${c3}/outcome`), { outcome: 'no_decision' });
    expect((await b.o.json('POST', mk(b.co, `/rfqs/${c3}/close`), {})).rfq.status).toBe('closed');
    // the scheduled sweep does the same without a read
    const c4 = await sentRfq(b, [s1.slug]);
    await env.DB.prepare('UPDATE mkt_rfqs SET reply_by = ?, expires_on = ? WHERE id = ?').bind(day(-3), day(-1), c4).run();
    expect(await expireRfqs(env.DB)).toBeGreaterThanOrEqual(1);
    expect((await env.DB.prepare('SELECT status FROM mkt_rfqs WHERE id = ?').bind(c4).first<any>()).status).toBe('expired');
  });

  it('holds a suspicious request for BIZOMAT’s review, which releases or rejects it', async () => {
    await marketplaceOn();
    const admin = await staff('Hold Admin', ['marketplace_admin']);
    const s1 = await supplier(admin, 'Theta Cast');
    const b = await buyer('Hold Buyer');
    const r = (await b.o.json('POST', mk(b.co, '/rfqs'), rfqBody({ description: 'Email me at deals@example.net or visit https://example.net' }))).rfq;
    await b.o.json('PUT', mk(b.co, `/rfqs/${r.id}/suppliers`), { suppliers: [s1.slug] });
    const sub = await b.o.json('POST', mk(b.co, `/rfqs/${r.id}/submit`), {});
    expect(sub.held).toBe(true);
    expect(sub.rfq.status).toBe('submitted');
    expect(sub.rfq.reviewReasons).toEqual(expect.arrayContaining(['The request contains web links.']));
    expect((await s1.o.req('GET', mk(s1.co, `/invitations/${r.id}`))).status).toBe(404);
    const held = await admin.json('GET', '/api/mkt-admin/rfqs?view=held');
    expect(held.rfqs.map((x: any) => x.id)).toContain(r.id);
    const support = await staff('Hold Support', ['support_officer']);
    expect((await support.req('POST', `/api/mkt-admin/rfqs/${r.id}/release`, {})).status).toBe(403);
    await admin.json('POST', `/api/mkt-admin/rfqs/${r.id}/release`, { note: 'Genuine buyer' });
    expect((await s1.o.json('GET', mk(s1.co, `/invitations/${r.id}`))).rfq.status).toBe('sent');
    // a second one rejected: the buyer is told why
    const r2 = (await b.o.json('POST', mk(b.co, '/rfqs'), rfqBody({ description: 'see www.example.net' }))).rfq;
    await b.o.json('PUT', mk(b.co, `/rfqs/${r2.id}/suppliers`), { suppliers: [s1.slug] });
    await b.o.json('POST', mk(b.co, `/rfqs/${r2.id}/submit`), {});
    expect((await admin.req('POST', `/api/mkt-admin/rfqs/${r2.id}/reject`, {})).status).toBe(400);
    await admin.json('POST', `/api/mkt-admin/rfqs/${r2.id}/reject`, { note: 'Advertising, not a request' });
    expect((await b.o.json('GET', mk(b.co, `/rfqs/${r2.id}`))).rfq).toMatchObject({ status: 'cancelled', cancelReason: 'Not sent by BIZOMAT: Advertising, not a request' });
    // a supplier reports a request it received; the report reaches the console
    const rep = await s1.o.json('POST', '/api/marketplace/reports', { targetType: 'rfq', target: r.id, reason: 'spam', details: 'This looks like advertising.' });
    expect(rep.status).toBe('open');
    const outsider = await signup('Hold Outsider');
    expect((await outsider.req('POST', '/api/marketplace/reports', { targetType: 'rfq', target: r.id, reason: 'spam', details: 'I cannot see this one.' })).status).toBe(404);
    expect((await admin.json('GET', '/api/mkt-admin/rfqs?view=reported')).rfqs.map((x: any) => x.id)).toContain(r.id);
  });

  it('needs the RFQ switch, a company role that may edit, and a listed supplier', async () => {
    await marketplaceOn();
    const admin = await staff('Perm Admin', ['marketplace_admin']);
    const s1 = await supplier(admin, 'Iota Tools');
    const b = await buyer('Perm Buyer');
    await flag('marketplace_rfq', 'off');
    expect((await b.o.req('POST', mk(b.co, '/rfqs'), rfqBody())).status).toBe(404);
    await flag('marketplace_rfq', 'on');
    const emp = await signup('Perm Employee');
    await join(b.o, b.co, emp, 'employee');
    expect((await emp.req('POST', mk(b.co, '/rfqs'), rfqBody())).status).toBe(403);
    expect((await emp.req('GET', mk(b.co, '/rfqs'))).status).toBe(200);
    const r = (await b.o.json('POST', mk(b.co, '/rfqs'), rfqBody())).rfq;
    // a draft (unlisted) supplier cannot be chosen, nor the buyer itself
    const d = await signup('Perm Draft Owner');
    const dco = await registered(d, 'Kappa Draft');
    await readySupplier(d, dco, 'Kappa Draft', { submit: false });
    expect((await b.o.req('PUT', mk(b.co, `/rfqs/${r.id}/suppliers`), { suppliers: ['kappa-draft'] })).status).toBe(400);
    await readySupplier(b.o, b.co, 'Perm Buyer', { submit: true });
    await approve(admin, b.co);
    expect((await b.o.req('PUT', mk(b.co, `/rfqs/${r.id}/suppliers`), { suppliers: ['perm-buyer', s1.slug] })).status).toBe(400);
  });
});

describe('notifications', () => {
  it('records in-app delivery, skips email while it is off or not set up, queues it when on, and records failures', async () => {
    await marketplaceOn();
    const owner = await signup('Notify Owner');
    const co = await registered(owner, 'Notify Works');
    const input = { companyId: co, area: 'rfq' as const, kind: 'rfq_test', entityId: 'e-1', title: 'Test', link: `/c/${co}/marketplace`, dedupe: `t-${Math.random()}` };
    // email switched off
    let r = await notify(env as any, input);
    expect(r).toMatchObject({ recipients: 1, inApp: { delivered: 1, failed: 0 }, email: { skipped: 1 } });
    // switched on, email not set up on this service
    await flag('marketplace_email', 'on');
    r = await notify(env as any, { ...input, dedupe: `t-${Math.random()}` });
    expect(r.email.skipped).toBe(1);
    const why = await env.DB.prepare("SELECT detail FROM mkt_notifications WHERE company_id = ? AND channel = 'email' ORDER BY created_at DESC, rowid DESC LIMIT 1").bind(co).first<any>();
    expect(why.detail).toBe('Email is not set up on this service');
    // set up: queued in the outbox with an idempotency key
    const logEnv = { ...env, EMAIL_PROVIDER: 'log' } as any;
    r = await notify(logEnv, { ...input, dedupe: 'queued-1' });
    expect(r.email.queued).toBe(1);
    const q = await env.DB.prepare("SELECT n.status, o.status AS outbox FROM mkt_notifications n JOIN email_outbox o ON o.idempotency_key = n.email_key WHERE n.company_id = ? AND n.channel = 'email' AND n.status = 'queued'").bind(co).first<any>();
    expect(q).toMatchObject({ status: 'queued', outbox: 'queued' });
    // the same event again is not sent twice
    r = await notify(logEnv, { ...input, dedupe: 'queued-1' });
    expect(r.email).toMatchObject({ queued: 0, skipped: 1 });
    // a suppressed address: a recorded failure, the in-app alert still delivered, nothing thrown
    await env.DB.prepare("INSERT OR IGNORE INTO email_suppressions (email, reason, created_at) VALUES (?, 'hard_bounce', ?)").bind(owner.email.toLowerCase(), Date.now()).run().catch(async () => {
      await env.DB.prepare('INSERT OR IGNORE INTO email_suppressions (email, created_at) VALUES (?, ?)').bind(owner.email.toLowerCase(), Date.now()).run();
    });
    r = await notify(logEnv, { ...input, dedupe: 'suppressed-1' });
    expect(r).toMatchObject({ inApp: { delivered: 1 }, email: { failed: 1 } });
    const failed = await env.DB.prepare("SELECT detail FROM mkt_notifications WHERE company_id = ? AND status = 'failed'").bind(co).first<any>();
    expect(failed.detail).toMatch(/bounced or was blocked/);
    // the console shows the failure to those allowed to see it
    const support = await staff('Notify Support', ['support_officer']);
    const list = await support.json('GET', '/api/mkt-admin/notifications?status=failed');
    expect(list.notifications.some((n: any) => n.companyId === co)).toBe(true);
    const editor = await staff('Notify Editor', ['research_editor']);
    expect((await editor.req('GET', '/api/mkt-admin/notifications')).status).toBe(403);
    await flag('marketplace_email', 'off');
  });

  it('keeps Marketplace email inside its own daily limits (per person, per company, platform), and always delivers the in-app alert', async () => {
    await marketplaceOn();
    const owner = await signup('Limit Owner');
    const co = await registered(owner, 'Limit Works');
    const other = await signup('Limit Other');
    await flag('marketplace_email', 'on');
    const logEnv = { ...env, EMAIL_PROVIDER: 'log' } as any;
    const input = (d: string) => ({ companyId: co, area: 'rfq' as const, kind: 'rfq_test', entityId: 'e-lim', title: 'Test', link: `/c/${co}/marketplace`, dedupe: d });
    const fill = async (n: number, companyId: string, userId: string) => {
      const t = Date.now();
      const stmts = Array.from({ length: n }, (_, i) => env.DB.prepare("INSERT INTO mkt_notifications (id, company_id, user_id, area, kind, entity_id, channel, status, created_at) VALUES (?, ?, ?, 'rfq', 'fill', 'x', 'email', 'queued', ?)").bind(`fill-${companyId}-${userId}-${i}-${t}`, companyId, userId, t));
      for (let i = 0; i < stmts.length; i += 50) await env.DB.batch(stmts.slice(i, i + 50));
    };
    const lastDetail = async () => (await env.DB.prepare("SELECT detail FROM mkt_notifications WHERE company_id = ? AND channel = 'email' AND kind = 'rfq_test' ORDER BY created_at DESC, rowid DESC LIMIT 1").bind(co).first<any>()).detail as string;
    const L = MARKETPLACE_EMAIL_LIMITS;
    expect(L.platformPerDay).toBeLessThan(250);
    // per person
    await fill(L.perPersonPerDay, co, owner.userId);
    let r = await notify(logEnv, input('lim-1'));
    expect(r).toMatchObject({ inApp: { delivered: 1 }, email: { queued: 0, skipped: 1 } });
    expect(await lastDetail()).toMatch(/person’s daily Marketplace email limit/);
    // per company (spread over other people of the company)
    await env.DB.prepare("DELETE FROM mkt_notifications WHERE kind = 'fill'").run();
    await fill(L.perCompanyPerDay, co, other.userId);
    r = await notify(logEnv, input('lim-2'));
    expect(r.email).toMatchObject({ queued: 0, skipped: 1 });
    expect(await lastDetail()).toMatch(/company’s daily Marketplace email limit/);
    // platform-wide (other companies' Marketplace email)
    await env.DB.prepare("DELETE FROM mkt_notifications WHERE kind = 'fill'").run();
    await fill(L.platformPerDay, 'other-co', other.userId);
    r = await notify(logEnv, input('lim-3'));
    expect(r.email).toMatchObject({ queued: 0, skipped: 1 });
    expect(await lastDetail()).toMatch(/Marketplace’s daily email limit/);
    // under every limit again: queued
    await env.DB.prepare("DELETE FROM mkt_notifications WHERE kind = 'fill'").run();
    r = await notify(logEnv, input('lim-4'));
    expect(r.email.queued).toBe(1);
    await flag('marketplace_email', 'off');
  });
});
