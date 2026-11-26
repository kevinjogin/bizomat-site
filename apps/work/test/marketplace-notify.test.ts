// Marketplace transactional notifications (owner's task "Marketplace transactional email notifications", 26 Nov 2026;
// marketplace/notify.ts, notify-settings.ts, remind.ts; docs/marketplace/README.md "Notifications"): every buyer and
// supplier event is told to the right company's people only, once; emails go through the existing outbox (retries,
// limits, suppression) with a reference and the event, never a message, a title of the request, a price or a document
// link; staff switch categories and limits and retry failures; people opt out by category; disabled and suspended
// people are never told; and a link in an email opens nothing without sign-in and the record's own checks.
import { env } from 'cloudflare:test';
import { afterEach, describe, expect, it } from 'vitest';
import { signup } from './helpers';
import { approve, flag, join, marketplaceOn, mk, pdf, readySupplier, registered, staff, upload, type Client, type Staff } from './marketplace-helpers';
import { setEmailProviderForTests, type EmailProvider, type OutgoingEmail, type SendResult } from '../src/worker/services/email/provider';
import { processOutbox } from '../src/worker/services/email/outbox';
import { expireRfqs } from '../src/worker/marketplace/rfq';
import { runReminders } from '../src/worker/marketplace/remind';
import { categoryOf } from '../src/worker/marketplace/notify-settings';

class Fake implements EmailProvider {
  readonly name = 'fake';
  sent: OutgoingEmail[] = [];
  fail: SendResult | null = null;
  async send(m: OutgoingEmail): Promise<SendResult> {
    if (this.fail) return this.fail;
    this.sent.push(m);
    return { ok: true, messageId: `<mkt${this.sent.length}.${crypto.randomUUID()}@test>` };
  }
}
let fake = new Fake();
afterEach(async () => {
  setEmailProviderForTests(null);
  await env.DB.prepare("DELETE FROM system_kv WHERE key = 'mkt:notify-settings'").run();
  await flag('marketplace_email', 'off');
});

const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
const SECRET = { title: 'SECRET-TURBINE-PROJECT', description: 'SECRET-DESCRIPTION-OF-WORK', message: 'SECRET-CLARIFICATION-TEXT', price: 987_654_321 };

async function supplier(admin: Staff, name: string) {
  const o = await signup(`${name} Owner`);
  const co = await registered(o, name);
  await readySupplier(o, co, name);
  await approve(admin, co);
  return { o, co, slug: (await o.json('GET', mk(co))).supplier.slug as string };
}
async function buyer(name: string) {
  const o = await signup(`${name} Owner`);
  return { o, co: await registered(o, name) };
}
async function sentRfq(b: { o: Client; co: string }, slugs: string[], extra: Record<string, unknown> = {}) {
  const r = (await b.o.json('POST', mk(b.co, '/rfqs'), { title: SECRET.title, description: SECRET.description, requiredBy: day(40), replyBy: day(14), lines: [{ item: 'SECRET-PART-NAME', quantity: 10 }], ...extra })).rfq;
  await b.o.json('PUT', mk(b.co, `/rfqs/${r.id}/suppliers`), { suppliers: slugs });
  expect((await b.o.json('POST', mk(b.co, `/rfqs/${r.id}/submit`), {})).rfq.status).toBe('sent');
  return r as { id: string; reference: string };
}
const rows = async (companyId: string, entity: string, channel: 'in_app' | 'email' = 'in_app') =>
  (await env.DB.prepare('SELECT kind, user_id, status, detail, title FROM mkt_notifications WHERE company_id = ? AND entity_id = ? AND channel = ? ORDER BY created_at, rowid').bind(companyId, entity, channel).all<{ kind: string; user_id: string; status: string; detail: string; title: string }>()).results;
const kinds = async (companyId: string, entity: string) => new Set((await rows(companyId, entity)).map((r) => r.kind));
const quote = (lineId: string, total: number) => ({ totalCents: total, currency: 'AUD', priceBasis: 'Lot', validUntil: day(30), deliveryDays: 10, deliveryEstimate: 'Two weeks', exclusions: '', assumptions: '', lines: [{ lineId, unitPriceCents: 1000 }] });

describe('every event, to the right company only', () => {
  it('tells buyers and suppliers of each step of a request, and never the other side or a third business', async () => {
    await marketplaceOn();
    const admin = await staff('Ntf Admin', ['marketplace_admin']);
    const s1 = await supplier(admin, 'Ntf Alpha');
    const s2 = await supplier(admin, 'Ntf Beta');
    const b = await buyer('Ntf Buyer');
    const r = await sentRfq(b, [s1.slug, s2.slug]);
    // supplier side: the invitation
    expect(await kinds(s1.co, r.id)).toContain('rfq_invitation');
    expect(await kinds(s2.co, r.id)).toContain('rfq_invitation');
    // buyer side: its own confirmation
    expect(await kinds(b.co, r.id)).toContain('rfq_sent');
    const inv = await s1.o.json('GET', mk(s1.co, `/invitations/${r.id}`));
    await s1.o.json('POST', mk(s1.co, `/invitations/${r.id}/respond`), { action: 'accept' });
    await s1.o.json('POST', mk(s1.co, `/invitations/${r.id}/questions`), { body: SECRET.message });
    await b.o.json('POST', mk(b.co, `/rfqs/${r.id}/messages`), { supplierCompanyId: s1.co, body: SECRET.message });
    await s1.o.json('POST', mk(s1.co, `/invitations/${r.id}/quotes`), quote(inv.lines[0].id, SECRET.price));
    await s1.o.json('POST', mk(s1.co, `/invitations/${r.id}/quotes`), quote(inv.lines[0].id, SECRET.price - 1));
    await s2.o.json('POST', mk(s2.co, `/invitations/${r.id}/respond`), { action: 'decline', reason: 'Fully booked this month' });
    await b.o.json('POST', mk(b.co, `/rfqs/${r.id}/outcome`), { outcome: 'awarded', supplierCompanyId: s1.co, note: 'Chosen' });
    await b.o.json('POST', mk(b.co, `/rfqs/${r.id}/close`), {});
    const buyerKinds = await kinds(b.co, r.id);
    for (const k of ['rfq_sent', 'rfq_accepted', 'rfq_question', 'rfq_quote', 'rfq_quote_revised', 'rfq_declined']) expect(buyerKinds, k).toContain(k);
    const s1Kinds = await kinds(s1.co, r.id);
    for (const k of ['rfq_invitation', 'rfq_clarification', 'rfq_awarded', 'rfq_closed']) expect(s1Kinds, k).toContain(k);
    expect(await kinds(s2.co, r.id)).not.toContain('rfq_clarification');
    expect(await kinds(s2.co, r.id)).not.toContain('rfq_awarded');
    // each alert went to members of that company only, in that company
    const members = async (co: string) => new Set((await env.DB.prepare('SELECT user_id FROM co_members WHERE company_id = ?').bind(co).all<{ user_id: string }>()).results.map((x) => x.user_id));
    for (const co of [b.co, s1.co, s2.co]) {
      const m = await members(co);
      for (const row of await rows(co, r.id)) expect(m.has(row.user_id), `${row.kind} to a member of ${co}`).toBe(true);
    }
    const third = await buyer('Ntf Third');
    expect((await rows(third.co, r.id)).length).toBe(0);
    // cancellations and expiry
    const r2 = await sentRfq(b, [s2.slug]);
    await b.o.json('POST', mk(b.co, `/rfqs/${r2.id}/cancel`), { reason: 'Project postponed' });
    expect(await kinds(s2.co, r2.id)).toContain('rfq_cancelled');
    const r3 = await sentRfq(b, [s2.slug]);
    await env.DB.prepare('UPDATE mkt_rfqs SET reply_by = ?, expires_on = ? WHERE id = ?').bind(day(-2), day(-1), r3.id).run();
    expect(await expireRfqs(env.DB, Date.now(), env as any)).toBeGreaterThanOrEqual(1);
    expect(await kinds(b.co, r3.id)).toContain('rfq_expired');
  });

  it('tells a supplier its application was received, decided or suspended, and sends reminders once', async () => {
    await marketplaceOn();
    const admin = await staff('Ntf2 Admin', ['marketplace_admin']);
    const o = await signup('Ntf2 Owner');
    const co = await registered(o, 'Ntf2 Works');
    await readySupplier(o, co, 'Ntf2 Works');
    expect(await kinds(co, co)).toContain('supplier_submitted');
    await approve(admin, co);
    expect([...(await kinds(co, co))].some((k) => k.startsWith('supplier_appro'))).toBe(true);
    // reminders: reply date near (supplier), reply date passed (buyer), a document about to expire
    const s = { o, co, slug: (await o.json('GET', mk(co))).supplier.slug as string };
    const b = await buyer('Ntf2 Buyer');
    const r = await sentRfq(b, [s.slug]);
    await env.DB.prepare('UPDATE mkt_rfqs SET reply_by = ? WHERE id = ?').bind(day(1), r.id).run();
    const out = await runReminders(env as any);
    expect(out.replyBy).toBeGreaterThanOrEqual(1);
    expect(await kinds(co, r.id)).toContain('rfq_reply_reminder');
    const before = (await rows(co, r.id)).filter((x) => x.kind === 'rfq_reply_reminder').length;
    await runReminders(env as any);
    expect((await rows(co, r.id)).filter((x) => x.kind === 'rfq_reply_reminder').length).toBe(before);
    await env.DB.prepare('UPDATE mkt_rfqs SET reply_by = ? WHERE id = ?').bind(day(-1), r.id).run();
    await runReminders(env as any);
    expect(await kinds(b.co, r.id)).toContain('rfq_reply_due');
    const up = await upload(o, mk(co, '/evidence'), { kind: 'insurance', title: 'Liability cover', expiresOn: day(5) }, pdf('cover.pdf'));
    const ev = ((await up.json()) as any).evidence.id as string;
    await runReminders(env as any);
    expect(await kinds(co, ev)).toContain('evidence_expiry');
    const n1 = (await rows(co, ev)).length;
    await runReminders(env as any);
    expect((await rows(co, ev)).length).toBe(n1);
  });
});

describe('who is told, and when email is sent', () => {
  it('never tells disabled accounts or suspended members, and honours people’s choices and the staff switches', async () => {
    await marketplaceOn();
    await flag('marketplace_email', 'on');
    fake = new Fake();
    setEmailProviderForTests(fake);
    const admin = await staff('Ntf3 Admin', ['marketplace_admin']);
    const s = await supplier(admin, 'Ntf3 Supplier');
    const mgr = await signup('Ntf3 Manager');
    await join(s.o, s.co, mgr, 'manager');
    const gone = await signup('Ntf3 Gone');
    await join(s.o, s.co, gone, 'manager');
    await env.DB.prepare('UPDATE users SET disabled_at = ? WHERE id = ?').bind(Date.now(), gone.userId).run();
    const away = await signup('Ntf3 Away');
    await join(s.o, s.co, away, 'manager');
    await env.DB.prepare('UPDATE co_members SET suspended_at = ? WHERE company_id = ? AND user_id = ?').bind(Date.now(), s.co, away.userId).run();
    // the manager turns invitation emails off for themselves
    await mgr.json('PUT', '/api/marketplace/notification-preferences', { categories: [{ key: 'rfq_invitations', email: false }] });
    const prefs = await mgr.json('GET', '/api/marketplace/notification-preferences');
    expect(prefs.categories.find((c: any) => c.key === 'rfq_invitations').email).toBe(false);
    const b = await buyer('Ntf3 Buyer');
    const r = await sentRfq(b, [s.slug]);
    const told = await rows(s.co, r.id);
    const users = new Set(told.map((x) => x.user_id));
    expect(users.has(s.o.userId)).toBe(true);
    expect(users.has(mgr.userId)).toBe(true);
    expect(users.has(gone.userId)).toBe(false);
    expect(users.has(away.userId)).toBe(false);
    const emails = await rows(s.co, r.id, 'email');
    expect(emails.find((e) => e.user_id === s.o.userId)?.status).toBe('queued');
    expect(emails.find((e) => e.user_id === mgr.userId)).toMatchObject({ status: 'skipped', detail: 'The person turned off Marketplace emails of this kind' });
    // staff switch a category off: no email of it for anyone, the in-app alert still delivered
    const settings = (await admin.json('GET', '/api/mkt-admin/notification-settings')).settings;
    const support = await staff('Ntf3 Support', ['support_officer']);
    expect((await support.req('PUT', '/api/mkt-admin/notification-settings', { ...settings, reason: 'try' })).status).toBe(403);
    expect((await admin.req('PUT', '/api/mkt-admin/notification-settings', { ...settings, limits: { ...settings.limits, platformPerDay: 1000 }, reason: 'too many' })).status).toBe(400);
    await admin.json('PUT', '/api/mkt-admin/notification-settings', { ...settings, categories: { ...settings.categories, rfq_responses: false }, reason: 'Pilot: buyers read answers in the ERP' });
    await s.o.json('POST', mk(s.co, `/invitations/${r.id}/respond`), { action: 'accept' });
    const accepted = (await rows(b.co, r.id, 'email')).filter((e) => e.kind === 'rfq_accepted');
    expect(accepted.length).toBeGreaterThanOrEqual(1);
    for (const e of accepted) expect(e).toMatchObject({ status: 'skipped', detail: 'Email for this category (rfq_responses) is switched off by BIZOMAT' });
    expect((await kinds(b.co, r.id)).has('rfq_accepted')).toBe(true);
    expect(await env.DB.prepare("SELECT 1 FROM mkt_events WHERE action = 'notifications.settings_changed'").first()).toBeTruthy();
  });

  it('sends one email per event and person, through the outbox, with no confidential content', async () => {
    await marketplaceOn();
    await flag('marketplace_email', 'on');
    fake = new Fake();
    setEmailProviderForTests(fake);
    const admin = await staff('Ntf4 Admin', ['marketplace_admin']);
    const s = await supplier(admin, 'Ntf4 Supplier');
    const b = await buyer('Ntf4 Buyer');
    const r = await sentRfq(b, [s.slug]);
    const inv = await s.o.json('GET', mk(s.co, `/invitations/${r.id}`));
    await upload(b.o, mk(b.co, `/rfqs/${r.id}/files`), { kind: 'drawing', title: 'SECRET-DRAWING-TITLE' }, pdf('SECRET-DRAWING.pdf', 'SECRET-DRAWING-BYTES'));
    await s.o.json('POST', mk(s.co, `/invitations/${r.id}/questions`), { body: SECRET.message });
    await b.o.json('POST', mk(b.co, `/rfqs/${r.id}/messages`), { supplierCompanyId: s.co, body: SECRET.message });
    await s.o.json('POST', mk(s.co, `/invitations/${r.id}/quotes`), quote(inv.lines[0].id, SECRET.price));
    await processOutbox(env as any, { max: 100 });
    const mine = fake.sent.filter((m) => m.subject.includes(r.reference));
    expect(mine.length).toBeGreaterThanOrEqual(4);
    for (const m of mine) {
      const all = `${m.subject}\n${m.html}\n${m.text}`;
      for (const secret of [SECRET.title, SECRET.description, SECRET.message, 'SECRET-PART-NAME', 'SECRET-DRAWING', String(SECRET.price), '9,876,543', '/api/marketplace/files/']) expect(all, `${m.subject}: ${secret}`).not.toContain(secret);
      expect(m.html).toMatch(/\/erp\/c\//);
      expect(m.from.email).toBeTruthy();
    }
    // the same event again: no second email
    const before = fake.sent.length;
    const { notify } = await import('../src/worker/marketplace/notify');
    const again = await notify(env as any, { companyId: s.co, area: 'rfq', kind: 'rfq_invitation', entityId: r.id, title: `Again ${r.reference}`, link: `/c/${s.co}/marketplace/invitations/${r.id}`, dedupe: `invite:${r.id}` });
    expect(again.email.queued).toBe(0);
    await processOutbox(env as any, { max: 100 });
    expect(fake.sent.length).toBe(before);
    expect(categoryOf('rfq_quote_revised')).toBe('rfq_responses');
  });

  it('records a provider failure and lets staff send it again, a limited number of times', async () => {
    await marketplaceOn();
    await flag('marketplace_email', 'on');
    fake = new Fake();
    fake.fail = { ok: false, kind: 'permanent', status: 400, error: 'Rejected by the provider' };
    setEmailProviderForTests(fake);
    const admin = await staff('Ntf5 Admin', ['marketplace_admin']);
    const s = await supplier(admin, 'Ntf5 Supplier');
    const b = await buyer('Ntf5 Buyer');
    const r = await sentRfq(b, [s.slug]);
    await processOutbox(env as any, { max: 100 });
    const email = (await env.DB.prepare("SELECT n.id, o.status AS outbox FROM mkt_notifications n JOIN email_outbox o ON o.idempotency_key = n.email_key WHERE n.company_id = ? AND n.entity_id = ? AND n.channel = 'email' AND n.user_id = ?").bind(s.co, r.id, s.o.userId).first<any>())!;
    expect(email.outbox).toBe('failed');
    const support = await staff('Ntf5 Support', ['support_officer']);
    const failed = await support.json('GET', '/api/mkt-admin/notifications?status=queued');
    expect(failed.notifications.find((n: any) => n.id === email.id)).toMatchObject({ retryable: true });
    const auditor = await staff('Ntf5 Auditor', ['auditor']);
    expect((await auditor.req('POST', `/api/mkt-admin/notifications/${email.id}/retry`, {})).status).toBe(403);
    fake.fail = null;
    const first = await support.json('POST', `/api/mkt-admin/notifications/${email.id}/retry`, {});
    expect(first.status).toBe('queued');
    await processOutbox(env as any, { max: 100 });
    expect(fake.sent.some((m) => m.to.email === s.o.email && m.subject.includes(r.reference))).toBe(true);
    for (let i = 0; i < 2; i++) await support.json('POST', `/api/mkt-admin/notifications/${email.id}/retry`, {});
    const fourth = await support.req('POST', `/api/mkt-admin/notifications/${email.id}/retry`, {});
    expect(fourth.status).toBe(409);
    expect(((await fourth.json()) as any).details.code).toBe('RETRY_LIMIT');
    // an email that was never meant to go is not retried
    const skipped = (await env.DB.prepare("SELECT id FROM mkt_notifications WHERE channel = 'email' AND status = 'skipped' LIMIT 1").first<any>())!;
    expect((await support.req('POST', `/api/mkt-admin/notifications/${skipped.id}/retry`, {})).status).toBe(409);
  });
});

describe('after clicking an email link', () => {
  it('opens the record only for a signed-in member of the company it is about', async () => {
    await marketplaceOn();
    const admin = await staff('Ntf6 Admin', ['marketplace_admin']);
    const s = await supplier(admin, 'Ntf6 Supplier');
    const b = await buyer('Ntf6 Buyer');
    const r = await sentRfq(b, [s.slug]);
    const link = (await rows(s.co, r.id))[0].title ? (await env.DB.prepare("SELECT link FROM mkt_notifications WHERE company_id = ? AND entity_id = ? AND kind = 'rfq_invitation' LIMIT 1").bind(s.co, r.id).first<any>()).link : '';
    expect(link).toBe(`/c/${s.co}/marketplace/invitations/${r.id}`);
    // the page's data comes from the API: without a session 401, another company's person 403 or 404, the member 200
    const { SELF } = await import('cloudflare:test');
    expect((await SELF.fetch(`http://localhost/api/marketplace/c/${s.co}/invitations/${r.id}`, { headers: { Accept: 'application/json' } })).status).toBe(401);
    const stranger = await signup('Ntf6 Stranger');
    expect([403, 404]).toContain((await stranger.req('GET', mk(s.co, `/invitations/${r.id}`))).status);
    expect([403, 404]).toContain((await b.o.req('GET', mk(s.co, `/invitations/${r.id}`))).status);
    expect((await s.o.req('GET', mk(s.co, `/invitations/${r.id}`))).status).toBe(200);
  });
});
