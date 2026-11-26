// The Marketplace working model end to end (owner's brief "Complete Marketplace & Intelligence Working Model",
// 26 Nov 2026; docs/marketplace/README.md): a buyer, Acme Studio (invented test data, a registered company of its own,
// not the example company), finds an approved supplier through the product and service directory, sends a request with
// a confidential drawing and a target budget it keeps to itself, compares the answers (responses, declines, deviations,
// revisions), shortlists, rejects, awards, closes and records the order completed; and every failure the brief names:
// malware, scanner unavailable, email provider down, invalid registration, expired certificate, rejected and suspended
// suppliers, cancellation, duplicate notification, another business's records, staff without the right, an expired
// link and a status change out of order. BIZOMAT takes no payment and is not a party to the order at any step.
import { SELF, env } from 'cloudflare:test';
import { afterEach, describe, expect, it } from 'vitest';
import { signup } from './helpers';
import { flag, join, marketplaceOn, mk, pdf, readySupplier, registered, scanUntil, staff, upload, type Client, type Staff } from './marketplace-helpers';
import { scannerState } from '../src/worker/company/scan';
import { setEmailProviderForTests, type EmailProvider, type OutgoingEmail, type SendResult } from '../src/worker/services/email/provider';
import { processOutbox } from '../src/worker/services/email/outbox';
import { notify } from '../src/worker/marketplace/notify';
import { lifecycleStage } from '../src/worker/marketplace/rfq';

const A = '/api/mkt-admin';
const PUB = 'http://localhost/api/marketplace-public';
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

class Fake implements EmailProvider {
  readonly name = 'fake';
  sent: OutgoingEmail[] = [];
  fail: SendResult | null = null;
  async send(m: OutgoingEmail): Promise<SendResult> {
    if (this.fail) return this.fail;
    this.sent.push(m);
    return { ok: true, messageId: `<journey${this.sent.length}.${crypto.randomUUID()}@test>` };
  }
}

afterEach(async () => {
  setEmailProviderForTests(null);
  for (const k of ['marketplace_email', 'evidence_scanning', 'marketplace_public']) await flag(k, 'off');
});

/** An approved supplier with a published product listing, through the real application and review. */
async function approvedSupplier(admin: Staff, name: string, listing: { title: string; kind: 'product' | 'service' }) {
  const o = await signup(`${name} Owner`);
  const co = await registered(o, name);
  await readySupplier(o, co, name);
  await admin.json('POST', `${A}/suppliers/${co}/checks`, { checkType: 'abn_registry', result: 'passed', subject: 'ABN', note: 'Looked up by hand on ABN Lookup' });
  await admin.json('POST', `${A}/suppliers/${co}/approve`, { note: 'Identity confirmed' });
  const l = (await o.json('POST', mk(co, '/listings'), { kind: listing.kind, title: listing.title, summary: `${listing.title} to drawing`, description: '', categoryId: 'cnc-milling', reference: '' })).listing;
  await o.json('POST', mk(co, `/listings/${l.id}/publish`), {});
  return { o, co, slug: (await o.json('GET', mk(co))).supplier.slug as string };
}

const quote = (lineIds: string[], total: number, extra: Record<string, unknown> = {}) => ({
  totalCents: total,
  currency: 'AUD',
  priceBasis: 'Total for the lot, ex GST',
  validUntil: day(30),
  deliveryDays: 21,
  deliveryEstimate: 'Three weeks from order',
  exclusions: 'Freight',
  assumptions: 'Drawing revision B',
  lines: lineIds.map((id) => ({ lineId: id, unitPriceCents: 1500 })),
  ...extra,
});

describe('Acme Studio, from finding a supplier to a completed order', () => {
  it('runs the whole working model with a confidential drawing, a hidden budget, deviations, marks, the award and completion', async () => {
    await marketplaceOn();
    await flag('evidence_scanning', 'on');
    await flag('marketplace_email', 'on');
    const fake = new Fake();
    setEmailProviderForTests(fake);
    const admin = await staff('Journey Admin', ['marketplace_admin']);
    const s1 = await approvedSupplier(admin, 'Journey Alpha Machining', { title: 'Journey turbine bracket machining', kind: 'service' });
    const s2 = await approvedSupplier(admin, 'Journey Beta Machining', { title: 'Journey turbine bracket blanks', kind: 'product' });

    // 1. The directory: the listing is found by words and kind, and links to its supplier
    await flag('marketplace_public', 'on');
    const found = (await (await SELF.fetch(`${PUB}/listings?q=journey+turbine&kind=service`)).json()) as any;
    expect(found.results.map((r: any) => r.supplier.slug)).toEqual([s1.slug]);
    expect(found.results[0]).toMatchObject({ kind: 'service', category: { id: 'cnc-milling' }, supplier: { states: ['NSW'] } });
    const both = (await (await SELF.fetch(`${PUB}/listings?q=journey+turbine`)).json()) as any;
    expect(both.total).toBe(2);
    expect((await SELF.fetch(`${PUB}/listings?state=XX`)).status).toBe(400);
    expect(JSON.stringify(both)).not.toMatch(/Secret Lane|sales@example\.com/);

    // 2. Acme Studio drafts the request: a target budget it keeps to itself, and how its documents may be shared
    const acmeOwner = await signup('Acme Studio Owner');
    const acme = await registered(acmeOwner, 'Acme Studio');
    const rfq = (
      await acmeOwner.json('POST', mk(acme, '/rfqs'), {
        title: 'ACME-CONFIDENTIAL turbine brackets',
        description: 'Brackets for a test rig',
        categoryId: 'cnc-milling',
        requiredBy: day(40),
        replyBy: day(14),
        targetBudgetCents: 1_234_500,
        budgetShared: false,
        sharingNote: 'Drawings are confidential: do not share them outside your business.',
        lines: [{ item: 'Bracket A', material: '6061-T6', quantity: 200 }],
      })
    ).rfq;
    expect(rfq).toMatchObject({ status: 'draft', stage: { key: 'draft' }, targetBudgetCents: 1_234_500, budgetShared: false });
    await acmeOwner.json('PUT', mk(acme, `/rfqs/${rfq.id}/suppliers`), { suppliers: [s1.slug, s2.slug] });
    const sent = await acmeOwner.json('POST', mk(acme, `/rfqs/${rfq.id}/submit`), {});
    expect(sent.rfq).toMatchObject({ status: 'sent', stage: { key: 'open' } });

    // 3. A confidential drawing: closed until the scanner says clean, then opened only by invited suppliers
    const up = await upload(acmeOwner, mk(acme, `/rfqs/${rfq.id}/files`), { kind: 'drawing', title: 'GA drawing' }, pdf('acme-ga.pdf', 'ACME drawing bytes'));
    expect(up.status).toBe(201);
    const drawing = ((await up.json()) as any).file;
    const docId = (await env.DB.prepare('SELECT document_id FROM mkt_rfq_files WHERE id = ?').bind(drawing.id).first<{ document_id: string }>())!.document_id;
    expect((await s1.o.req('POST', mk(s1.co, `/invitations/${rfq.id}/files/${drawing.id}/link`), {})).status).toBe(409);
    await scanUntil(docId, 'clean');
    const link = await s1.o.json('POST', mk(s1.co, `/invitations/${rfq.id}/files/${drawing.id}/link`), {});
    expect((await s1.o.req('GET', link.url)).status).toBe(200);
    expect((await s1.o.req('GET', link.url)).status).toBe(404); // one use only

    // 4. The suppliers: no budget (not shared), the sharing note shown; one declines, one quotes with deviations and revises
    const inv = await s1.o.json('GET', mk(s1.co, `/invitations/${rfq.id}`));
    expect(inv.rfq.targetBudgetCents).toBeNull();
    expect(inv.rfq.sharingNote).toMatch(/confidential/);
    expect(JSON.stringify(inv)).not.toContain('1234500');
    const lineIds = inv.lines.map((l: any) => l.id);
    await s2.o.json('POST', mk(s2.co, `/invitations/${rfq.id}/respond`), { action: 'decline', reason: 'No capacity this month' });
    await s1.o.json('POST', mk(s1.co, `/invitations/${rfq.id}/quotes`), quote(lineIds, 1_300_000, { deviations: '6082-T6 offered in place of 6061-T6' }));
    await s1.o.json('POST', mk(s1.co, `/invitations/${rfq.id}/quotes`), quote(lineIds, 1_200_000, { deviations: '6082-T6 offered in place of 6061-T6', notes: 'Revised' }));
    await expect(env.DB.prepare("UPDATE mkt_quotes SET deviations = 'none' WHERE rfq_id = ?").bind(rfq.id).run()).rejects.toThrow();

    // 5. The comparison: invited, quoted, declined and outstanding; deviations and the revision history
    const cmp = await acmeOwner.json('GET', mk(acme, `/rfqs/${rfq.id}/comparison`));
    expect(cmp.summary).toEqual({ invited: 2, quoted: 1, declined: 1, outstanding: 0 });
    const row1 = cmp.rows.find((r: any) => r.supplierCompanyId === s1.co);
    expect(row1).toMatchObject({ response: 'quoted', revisions: 2, quote: { totalCents: 1_200_000, deviations: '6082-T6 offered in place of 6061-T6' } });
    expect(row1.history.map((h: any) => [h.version, h.status])).toEqual([[2, 'current'], [1, 'superseded']]);
    expect(cmp.rows.find((r: any) => r.supplierCompanyId === s2.co)).toMatchObject({ response: 'declined', declineReason: 'No capacity this month', quote: null });

    // 6. The buyer's marks are its own: shortlisted, rejected; the suppliers never see them
    await acmeOwner.json('POST', mk(acme, `/rfqs/${rfq.id}/suppliers/${s1.co}/mark`), { mark: 'shortlisted' });
    await acmeOwner.json('POST', mk(acme, `/rfqs/${rfq.id}/suppliers/${s2.co}/mark`), { mark: 'rejected' });
    expect((await acmeOwner.req('POST', mk(acme, `/rfqs/${rfq.id}/suppliers/${s1.co}/mark`), { mark: 'winner' })).status).toBe(400);
    expect((await acmeOwner.req('POST', mk(acme, `/rfqs/${rfq.id}/suppliers/not-invited/mark`), { mark: 'shortlisted' })).status).toBe(404);
    const marks = (await acmeOwner.json('GET', mk(acme, `/rfqs/${rfq.id}/comparison`))).rows.map((r: any) => [r.supplierCompanyId, r.mark]);
    expect(Object.fromEntries(marks)).toEqual({ [s1.co]: 'shortlisted', [s2.co]: 'rejected' });
    expect(JSON.stringify(await s1.o.json('GET', mk(s1.co, `/invitations/${rfq.id}`)))).not.toMatch(/shortlisted|rejected/);

    // 7. Completed only after an award and the close; once
    expect((await acmeOwner.req('POST', mk(acme, `/rfqs/${rfq.id}/complete`), { note: '' })).status).toBe(409);
    await acmeOwner.json('POST', mk(acme, `/rfqs/${rfq.id}/outcome`), { outcome: 'awarded', supplierCompanyId: s1.co, note: 'Best lead time' });
    const closed = await acmeOwner.json('POST', mk(acme, `/rfqs/${rfq.id}/close`), {});
    expect(closed.rfq.stage.key).toBe('awarded');
    const done = await acmeOwner.json('POST', mk(acme, `/rfqs/${rfq.id}/complete`), { note: 'Delivered and accepted' });
    expect(done.rfq).toMatchObject({ stage: { key: 'completed', label: 'Completed' }, completionNote: 'Delivered and accepted' });
    expect(done.rfq.completedAt).toBeGreaterThan(0);
    expect((await acmeOwner.req('POST', mk(acme, `/rfqs/${rfq.id}/complete`), { note: '' })).status).toBe(409);
    expect((await s1.o.json('GET', mk(s1.co, `/invitations/${rfq.id}`))).rfq.completedAt).toBeNull();

    // 8. Email: through the outbox, with the reference only, never the title, the budget, a price or a document address
    await processOutbox(env as any, { max: 200 });
    const mails = fake.sent.filter((m) => m.subject.includes(rfq.reference));
    expect(mails.length).toBeGreaterThanOrEqual(3);
    for (const m of mails) {
      const all = `${m.subject}\n${m.html}\n${m.text}`;
      for (const secret of ['ACME-CONFIDENTIAL', '12,345', '1234500', '12,000', 'acme-ga', '/api/marketplace/files/', 'confidential: do not share']) expect(all, `${m.subject}: ${secret}`).not.toContain(secret);
    }

    // 9. The record of each step, and no payment anywhere
    const acts = (await env.DB.prepare("SELECT action FROM mkt_events WHERE company_id = ? AND area = 'rfq' ORDER BY created_at, rowid").bind(acme).all<{ action: string }>()).results.map((e) => e.action);
    for (const a of ['rfq.created', 'rfq.sent', 'rfq.supplier_declined', 'rfq.quote_submitted', 'rfq.quote_revised', 'rfq.marked', 'rfq.outcome', 'rfq.closed', 'rfq.completed']) expect(acts, a).toContain(a);
    expect(JSON.stringify(cmp.disclaimer)).toMatch(/pay each other directly/);
  });

  it('shows the budget to suppliers only when the buyer shares it, and works out each stage of a request', async () => {
    await marketplaceOn();
    const admin = await staff('Journey Budget Admin', ['marketplace_admin']);
    const s = await approvedSupplier(admin, 'Journey Gamma Works', { title: 'Journey gamma part', kind: 'product' });
    const o = await signup('Acme Studio Budget Owner');
    const acme = await registered(o, 'Acme Studio Budget');
    const r = (await o.json('POST', mk(acme, '/rfqs'), { title: 'Shared budget request', requiredBy: day(40), replyBy: day(14), targetBudgetCents: 500_000, budgetShared: true, lines: [{ item: 'Part', quantity: 5 }] })).rfq;
    expect((await o.req('POST', mk(acme, '/rfqs'), { title: 'Bad budget', replyBy: day(14), targetBudgetCents: -1, lines: [{ item: 'Part', quantity: 5 }] })).status).toBe(400);
    await o.json('PUT', mk(acme, `/rfqs/${r.id}/suppliers`), { suppliers: [s.slug] });
    await o.json('POST', mk(acme, `/rfqs/${r.id}/submit`), {});
    expect((await s.o.json('GET', mk(s.co, `/invitations/${r.id}`))).rfq.targetBudgetCents).toBe(500_000);
    // the stages, worked out from the record
    const at = Date.UTC(2026, 10, 26);
    const d = (n: number) => new Date(at + n * 86_400_000).toISOString().slice(0, 10);
    expect(lifecycleStage({ status: 'submitted', reply_by: d(10), outcome: null }, at).key).toBe('held');
    expect(lifecycleStage({ status: 'sent', reply_by: d(10), outcome: null }, at).key).toBe('open');
    expect(lifecycleStage({ status: 'sent', reply_by: d(1), outcome: null }, at).key).toBe('closing_soon');
    expect(lifecycleStage({ status: 'sent', reply_by: d(-1), outcome: null }, at).key).toBe('under_evaluation');
    expect(lifecycleStage({ status: 'closed', reply_by: d(-1), outcome: 'not_awarded' }, at)).toEqual({ key: 'closed', label: 'Closed: no award' });
    expect(lifecycleStage({ status: 'cancelled', reply_by: d(1), outcome: null }, at).label).toBe('Cancelled');
    expect(lifecycleStage({ status: 'expired', reply_by: d(-5), outcome: null }, at).label).toBe('Expired');
  });
});

describe('the failures the working model must survive', () => {
  it('malware, an absent scanner and an expired certificate never open or count as reviewed', async () => {
    await marketplaceOn();
    await flag('evidence_scanning', 'on');
    const o = await signup('Journey Malware Owner');
    const co = await registered(o, 'Journey Malware Works');
    await readySupplier(o, co, 'Journey Malware Works', { submit: false });
    const ev = ((await (await upload(o, mk(co, '/evidence'), { kind: 'insurance', title: 'Public liability', expiresOn: day(100) }, pdf('bad.pdf', 'X5O!P%@AP'))).json()) as any).evidence;
    const doc = (await env.DB.prepare('SELECT document_id FROM mkt_evidence WHERE id = ?').bind(ev.id).first<{ document_id: string }>())!.document_id;
    await scanUntil(doc, 'infected');
    expect((await o.req('POST', mk(co, `/evidence/${ev.id}/link`), {})).status).toBe(409);
    const admin = await staff('Journey Malware Admin', ['marketplace_admin']);
    expect((await admin.req('POST', `${A}/suppliers/${co}/checks`, { checkType: 'insurance_sighted', result: 'passed', evidenceId: ev.id, subject: 'Public liability' })).status).toBe(409);
    // the scanner silent for more than ten minutes: shown as unavailable, documents stay closed
    await env.DB.prepare("UPDATE system_kv SET value = ? WHERE key = 'scan:last_poll'").bind(String(Date.now() - 11 * 60_000)).run();
    expect((await scannerState(env.DB)).state).toBe('unavailable');
    const ev2 = ((await (await upload(o, mk(co, '/evidence'), { kind: 'insurance', title: 'Renewed policy', expiresOn: day(-1) }, pdf('old.pdf', 'old policy'))).json()) as any).evidence;
    expect((await o.req('POST', mk(co, `/evidence/${ev2.id}/link`), {})).status).toBe(409);
    // an expired certificate reads as expired, never as sighted
    const doc2 = (await env.DB.prepare('SELECT document_id FROM mkt_evidence WHERE id = ?').bind(ev2.id).first<{ document_id: string }>())!.document_id;
    await env.DB.prepare("UPDATE company_evidence SET scan_status = 'clean', scanned_at = ? WHERE id = ?").bind(Date.now(), doc2).run();
    const view = await o.json('GET', mk(co));
    expect(view.evidence.find((e: any) => e.id === ev2.id)).toMatchObject({ review: { status: 'expired' }, reviewLabel: 'Expired' });
  });

  it('an email provider that is down: recorded, the in-app alert still delivered, nothing sent twice', async () => {
    await marketplaceOn();
    await flag('marketplace_email', 'on');
    const fake = new Fake();
    fake.fail = { ok: false, kind: 'permanent', status: 503, error: 'Provider unavailable' };
    setEmailProviderForTests(fake);
    const o = await signup('Journey Mail Owner');
    const co = await registered(o, 'Journey Mail Works');
    const input = { companyId: co, area: 'rfq' as const, kind: 'rfq_test', entityId: 'journey-mail', title: 'Test', link: `/c/${co}/marketplace`, dedupe: 'journey-mail-1' };
    const first = await notify(env as any, input);
    expect(first.inApp.delivered).toBe(1);
    await processOutbox(env as any, { max: 100 });
    const st = await env.DB.prepare("SELECT o.status FROM mkt_notifications n JOIN email_outbox o ON o.idempotency_key = n.email_key WHERE n.company_id = ? AND n.channel = 'email'").bind(co).first<{ status: string }>();
    expect(st!.status).toBe('failed');
    expect(fake.sent).toHaveLength(0);
    // the same event again: not queued twice
    expect((await notify(env as any, input)).email.queued).toBe(0);
  });

  it('refuses an invalid registration, hides rejected and suspended suppliers, and refuses steps out of order', async () => {
    await marketplaceOn();
    const admin = await staff('Journey Rules Admin', ['marketplace_admin']);
    const o = await signup('Journey Rules Owner');
    const co = await registered(o, 'Journey Rules Works');
    expect((await o.req('POST', mk(co, '/register'), { displayName: 'J', confirm: true })).status).toBe(400);
    expect((await o.req('POST', mk(co, '/register'), { displayName: 'Journey Rules Works', confirm: false })).status).toBe(400);
    // submitted without a location or capability: refused with what is missing
    await o.json('POST', mk(co, '/register'), { displayName: 'Journey Rules Works', confirm: true });
    expect((await o.req('POST', mk(co, '/submit'), {})).status).toBe(400);
    // approval before an identity check: refused; rejected: never public
    await o.json('PUT', mk(co, '/profile'), { displayName: 'Journey Rules Works', summary: 'Journey Rules Works makes parts for industry.', primaryCategoryId: 'machining' });
    await o.json('POST', mk(co, '/locations'), { kind: 'factory', suburb: 'Wollongong', state: 'NSW', postcode: '2500' });
    await o.json('POST', mk(co, '/capabilities'), { categoryId: 'cnc-milling', title: '3-axis CNC milling' });
    await o.json('POST', mk(co, '/submit'), {});
    expect((await admin.req('POST', `${A}/suppliers/${co}/approve`, { note: '' })).status).toBe(409);
    await admin.json('POST', `${A}/suppliers/${co}/reject`, { note: 'Not an industrial supplier' });
    await flag('marketplace_public', 'on');
    const slug = (await o.json('GET', mk(co))).supplier.slug;
    expect((await SELF.fetch(`${PUB}/suppliers/${slug}`)).status).toBe(404);
    // an approved one, then suspended: gone from the directory and the listings
    const s = await approvedSupplier(admin, 'Journey Suspended Works', { title: 'Journey suspended listing', kind: 'product' });
    expect(((await (await SELF.fetch(`${PUB}/listings?q=journey+suspended`)).json()) as any).total).toBe(1);
    await admin.json('POST', `${A}/suppliers/${s.co}/suspend`, { note: 'Complaint under investigation' });
    expect(((await (await SELF.fetch(`${PUB}/listings?q=journey+suspended`)).json()) as any).total).toBe(0);
    expect((await SELF.fetch(`${PUB}/suppliers/${s.slug}`)).status).toBe(404);
    // a suspended supplier cannot be invited; a cancelled request takes no quotation, outcome or completion
    const b = await signup('Acme Studio Rules Owner');
    const acme = await registered(b, 'Acme Studio Rules');
    const r = (await b.json('POST', mk(acme, '/rfqs'), { title: 'Rules request', requiredBy: day(40), replyBy: day(14), lines: [{ item: 'Part', quantity: 1 }] })).rfq;
    expect((await b.req('PUT', mk(acme, `/rfqs/${r.id}/suppliers`), { suppliers: [s.slug] })).status).toBe(400);
    const t = await approvedSupplier(admin, 'Journey Third Works', { title: 'Journey third listing', kind: 'service' });
    await b.json('PUT', mk(acme, `/rfqs/${r.id}/suppliers`), { suppliers: [t.slug] });
    expect((await b.req('POST', mk(acme, `/rfqs/${r.id}/close`), {})).status).toBe(409); // a draft is not closed
    await b.json('POST', mk(acme, `/rfqs/${r.id}/submit`), {});
    await b.json('POST', mk(acme, `/rfqs/${r.id}/cancel`), { reason: 'Project deferred' });
    const lines = (await t.o.json('GET', mk(t.co, `/invitations/${r.id}`))).lines.map((l: any) => l.id);
    expect((await t.o.req('POST', mk(t.co, `/invitations/${r.id}/quotes`), quote(lines, 1))).status).toBe(409);
    expect((await b.req('POST', mk(acme, `/rfqs/${r.id}/complete`), { note: '' })).status).toBe(409);
    expect((await b.req('POST', mk(acme, `/rfqs/${r.id}/submit`), {})).status).toBe(409);
  });

  it('keeps another business, staff without the right and an expired link out', async () => {
    await marketplaceOn();
    const admin = await staff('Journey Access Admin', ['marketplace_admin']);
    const s = await approvedSupplier(admin, 'Journey Access Works', { title: 'Journey access listing', kind: 'product' });
    const b = await signup('Acme Studio Access Owner');
    const acme = await registered(b, 'Acme Studio Access');
    const r = (await b.json('POST', mk(acme, '/rfqs'), { title: 'Access request', requiredBy: day(40), replyBy: day(14), targetBudgetCents: 99_000, lines: [{ item: 'Part', quantity: 1 }] })).rfq;
    await b.json('PUT', mk(acme, `/rfqs/${r.id}/suppliers`), { suppliers: [s.slug] });
    await b.json('POST', mk(acme, `/rfqs/${r.id}/submit`), {});
    // another business: nothing of Acme's request, comparison, marks or completion
    const other = await signup('Journey Access Other');
    const oco = await registered(other, 'Journey Access Elsewhere');
    for (const [m, p] of [['GET', `/rfqs/${r.id}`], ['GET', `/rfqs/${r.id}/comparison`], ['POST', `/rfqs/${r.id}/suppliers/${s.co}/mark`], ['POST', `/rfqs/${r.id}/complete`]] as const) {
      expect([403, 404], `${m} ${p} with another company's address`).toContain((await other.req(m, mk(acme, p), m === 'GET' ? undefined : { mark: 'rejected', note: '' })).status);
      expect((await other.req(m, mk(oco, p), m === 'GET' ? undefined : { mark: 'rejected', note: '' })).status, `${m} ${p} under its own company`).toBe(404);
    }
    // the invited supplier cannot mark or complete as if it were the buyer
    expect((await s.o.req('POST', mk(s.co, `/rfqs/${r.id}/suppliers/${s.co}/mark`), { mark: 'shortlisted' })).status).toBe(404);
    // an employee of the buyer reads, never marks
    const emp = await signup('Acme Studio Access Employee');
    await join(b, acme, emp, 'employee');
    expect((await emp.req('POST', mk(acme, `/rfqs/${r.id}/suppliers/${s.co}/mark`), { mark: 'shortlisted' })).status).toBe(403);
    // staff without the right
    const editor = await staff('Journey Access Editor', ['research_editor']);
    for (const [m, p] of [['POST', `${A}/suppliers/${s.co}/suspend`], ['PUT', `${A}/notification-settings`], ['POST', `${A}/suppliers/${s.co}/request-info`]] as const) expect((await editor.req(m, p, { note: 'Not allowed to do this' })).status, p).toBe(403);
    const signedIn = await signup('Journey Access Nobody');
    expect([403, 404]).toContain((await signedIn.req('GET', `${A}/dashboard`)).status);
    // an expired document link opens nothing
    await env.DB.prepare("UPDATE company_evidence SET scan_status = 'clean', scanned_at = ? WHERE company_id = ?").bind(Date.now(), acme).run();
    const up = await upload(b, mk(acme, `/rfqs/${r.id}/files`), { kind: 'drawing', title: 'Access drawing' }, pdf('access.pdf', 'access drawing'));
    const file = ((await up.json()) as any).file;
    await env.DB.prepare("UPDATE company_evidence SET scan_status = 'clean', scanned_at = ? WHERE company_id = ?").bind(Date.now(), acme).run();
    const link = await s.o.json('POST', mk(s.co, `/invitations/${r.id}/files/${file.id}/link`), {});
    await env.DB.prepare('UPDATE mkt_file_links SET expires_at = ? WHERE user_id = ? AND used_at IS NULL').bind(Date.now() - 1000, s.o.userId).run();
    expect((await s.o.req('GET', link.url)).status).toBe(404);
  });
});

describe('Intelligence sources record where the data comes from', () => {
  it('keeps geographic and industry coverage and the methodology with each source', async () => {
    await marketplaceOn();
    const editor = await staff('Journey Src Editor', ['research_editor']);
    const s = (
      await editor.json('POST', '/api/mkt-admin/research/sources', {
        title: 'Australian Industry, 2024-25',
        publisher: 'Australian Bureau of Statistics',
        url: 'https://www.abs.gov.au/statistics/industry/industry-overview/australian-industry',
        datasetName: 'Australian Industry',
        publishedOn: '2026-05-29',
        dataPeriod: '2024-25 financial year',
        licence: 'Creative Commons Attribution 4.0 International',
        permittedUse: 'Reuse with attribution',
        collectedOn: '2026-11-20',
        version: '2024-25',
        limitations: 'Estimates.',
        geographicCoverage: 'Australia, by state',
        industryCoverage: 'ANZSIC Division C, Manufacturing',
        methodology: 'Business Activity Statement data with the Economic Activity Survey',
      })
    ).source;
    expect(s).toMatchObject({ geographicCoverage: 'Australia, by state', industryCoverage: 'ANZSIC Division C, Manufacturing', methodology: 'Business Activity Statement data with the Economic Activity Survey' });
    const back = (await editor.json('GET', '/api/mkt-admin/research/sources')).sources.find((x: any) => x.id === s.id);
    expect(back.methodology).toMatch(/Economic Activity Survey/);
  });
});

export type { Client };
