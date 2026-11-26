// BIZOMAT Marketplace, Phase 1 (src/worker/marketplace; docs/marketplace/README.md): supplier registration and its
// validation, company roles, profile ownership, the staff's approval and its permissions, what the public sees and does
// not see, another company's records out of reach, documents and their expiry, listings published and removed, the
// Marketplace history, and public search with category and state filters.
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { raw, signup } from './helpers';
import { approve, events, flag, join, marketplaceOn, mk, readySupplier, registered, scanClean, staff, upload } from './marketplace-helpers';
import { CATEGORY_IDS } from '../src/shared/marketplace';

const pub = (path: string) => raw('GET', `/api/marketplace-public${path}`);
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

describe('switches', () => {
  it('answers that the Marketplace is not open while its flags are off, and opens per company', async () => {
    await flag('marketplace_enabled', 'off');
    await flag('marketplace_public', 'off');
    const owner = await signup('Mkt Off');
    const co = await registered(owner);
    expect((await owner.json('GET', mk(co))).enabled).toBe(false);
    expect((await owner.req('POST', mk(co, '/register'), { displayName: 'Off Works', confirm: true })).status).toBe(404);
    expect((await pub('/suppliers')).status).toBe(404);
    expect(await (await pub('/status')).json()).toMatchObject({ open: false });
    await flag('marketplace_enabled', 'on', 'company', co);
    expect((await owner.json('GET', mk(co))).enabled).toBe(true);
  });
});

describe('supplier registration', () => {
  it('validates registration and lets only owners and administrators of a registered company register it', async () => {
    await marketplaceOn();
    const owner = await signup('Mkt Owner');
    const co = await registered(owner, 'Reg Works');
    // a person's own company is not a registered company: not found
    const own = (await owner.json('GET', '/api/maintenance/companies')).companies.find((x: any) => x.kind === 'own').id;
    expect((await owner.req('POST', mk(own, '/register'), { displayName: 'Own Name', confirm: true })).status).toBe(404);
    // validation
    expect((await owner.req('POST', mk(co, '/register'), { displayName: 'Reg Works' })).status).toBe(400);
    expect((await owner.req('POST', mk(co, '/register'), { displayName: 'R', confirm: true })).status).toBe(400);
    expect((await owner.req('POST', mk(co, '/register'), { displayName: 'Reg Works', confirm: true, primaryCategoryId: 'not-a-category' })).status).toBe(400);
    // a manager cannot register; the owner can, once
    const mgr = await signup('Mkt Manager');
    await join(owner, co, mgr, 'manager');
    expect((await mgr.req('POST', mk(co, '/register'), { displayName: 'Reg Works', confirm: true })).status).toBe(403);
    const r = await owner.json('POST', mk(co, '/register'), { displayName: 'Reg Works & Sons', confirm: true, primaryCategoryId: 'machining' });
    expect(r.supplier).toMatchObject({ status: 'draft', slug: 'reg-works-and-sons' });
    expect((await owner.req('POST', mk(co, '/register'), { displayName: 'Again', confirm: true })).status).toBe(409);
    // a second business with the same name gets its own address
    const other = await signup('Mkt Other');
    const co2 = await registered(other, 'Reg Works 2');
    expect((await other.json('POST', mk(co2, '/register'), { displayName: 'Reg Works & Sons', confirm: true })).supplier.slug).toBe('reg-works-and-sons-2');
    // submission needs a complete profile
    const sub = await owner.req('POST', mk(co, '/submit'), {});
    expect(sub.status).toBe(400);
    expect(((await sub.json()) as any).details.problems.length).toBeGreaterThanOrEqual(3);
    // profile validation
    expect((await owner.req('PUT', mk(co, '/profile'), { displayName: 'Reg Works', website: 'http://insecure.example.com' })).status).toBe(400);
    expect((await owner.req('POST', mk(co, '/locations'), { kind: 'factory', suburb: 'Perth', state: 'XX', postcode: '6000' })).status).toBe(400);
    expect((await owner.req('POST', mk(co, '/locations'), { kind: 'factory', suburb: 'Perth', state: 'WA', postcode: '60' })).status).toBe(400);
  });
});

describe('company roles and ownership', () => {
  it('lets managers edit content but not submit or hold documents, employees and read-only people only read, and outsiders nothing', async () => {
    await marketplaceOn();
    const owner = await signup('Role Owner');
    const co = await registered(owner, 'Role Works');
    await readySupplier(owner, co, 'Role Works', { submit: false });
    const [admin, mgr, emp, ro] = [await signup('Role Admin'), await signup('Role Mgr'), await signup('Role Emp'), await signup('Role Ro')];
    await join(owner, co, admin, 'admin');
    await join(owner, co, mgr, 'manager');
    await join(owner, co, emp, 'employee');
    await join(owner, co, ro, 'read_only');
    const profile = { displayName: 'Role Works', summary: 'A summary long enough for review here.', primaryCategoryId: 'machining' };
    expect((await mgr.req('PUT', mk(co, '/profile'), profile)).status).toBe(200);
    expect((await mgr.req('POST', mk(co, '/capabilities'), { categoryId: 'grinding', title: 'Surface grinding' })).status).toBe(201);
    expect((await mgr.req('POST', mk(co, '/submit'), {})).status).toBe(403);
    expect((await upload(mgr, mk(co, '/evidence'), { kind: 'insurance', title: 'Public liability' })).status).toBe(403);
    for (const p of [emp, ro]) {
      expect((await p.req('GET', mk(co))).status).toBe(200);
      expect((await p.json('GET', mk(co))).evidence).toBeNull();
      expect((await p.req('PUT', mk(co, '/profile'), profile)).status).toBe(403);
      expect((await p.req('POST', mk(co, '/listings'), { kind: 'product', title: 'Widget', categoryId: 'fasteners' })).status).toBe(403);
    }
    expect((await admin.req('POST', mk(co, '/submit'), {})).status).toBe(200);
    // someone of another company cannot tell the company exists, nor change its profile
    const outsider = await signup('Role Outsider');
    await registered(outsider, 'Outsider Works');
    expect((await outsider.req('GET', mk(co))).status).toBe(404);
    expect((await outsider.req('PUT', mk(co, '/profile'), profile)).status).toBe(404);
    // an API token is refused (browser sessions only)
    const tok = await owner.json('POST', '/api/me/tokens', { name: 'mkt', companyId: co });
    expect(tok.token).toMatch(/^wos_/);
    expect((await raw('GET', mk(co), { headers: { Authorization: `Bearer ${tok.token}` } })).status).toBe(403);
    expect([403, 404]).toContain((await raw('GET', '/api/mkt-admin/me', { headers: { Authorization: `Bearer ${tok.token}` } })).status);
  });

  it('keeps another business’s records out of reach by id', async () => {
    await marketplaceOn();
    const a = await signup('Cross A');
    const coA = await registered(a, 'Cross A Works');
    await readySupplier(a, coA, 'Cross A Works', { submit: false });
    const b = await signup('Cross B');
    const coB = await registered(b, 'Cross B Works');
    await readySupplier(b, coB, 'Cross B Works', { submit: false });
    const locB = (await b.json('GET', mk(coB))).locations[0].id;
    const capB = (await b.json('GET', mk(coB))).capabilities[0].id;
    const listB = (await b.json('POST', mk(coB, '/listings'), { kind: 'product', title: 'B widget', categoryId: 'fasteners' })).listing.id;
    // a's company in the address, b's record ids: never found
    expect((await a.req('PUT', mk(coA, `/locations/${locB}`), { kind: 'factory', suburb: 'Hacked', state: 'NSW', postcode: '2000' })).status).toBe(404);
    expect((await a.req('DELETE', mk(coA, `/capabilities/${capB}`))).status).toBe(404);
    expect((await a.req('POST', mk(coA, `/listings/${listB}/publish`), {})).status).toBe(404);
    const after = await b.json('GET', mk(coB));
    expect(after.locations[0].suburb).toBe('Wollongong');
    expect(after.capabilities).toHaveLength(1);
    expect(after.listings[0].status).toBe('draft');
  });
});

describe('review and approval by BIZOMAT staff', () => {
  it('needs a staff role and two-factor sign-in, an identity check before approval, and no conflict of interest', async () => {
    await marketplaceOn();
    const owner = await signup('Rev Owner');
    const co = await registered(owner, 'Review Works');
    await readySupplier(owner, co, 'Review Works');
    // not staff: the console does not exist for them
    expect((await owner.req('GET', '/api/mkt-admin/suppliers')).status).toBe(404);
    expect((await owner.req('POST', `/api/mkt-admin/suppliers/${co}/approve`, {})).status).toBe(404);
    // a reviewer records checks but cannot approve; a support officer cannot record checks
    const reviewer = await staff('Rev Reviewer', ['verification_reviewer']);
    const support = await staff('Rev Support', ['support_officer']);
    const madmin = await staff('Rev Admin', ['marketplace_admin']);
    expect((await support.req('POST', `/api/mkt-admin/suppliers/${co}/checks`, { checkType: 'abn_registry', result: 'passed' })).status).toBe(403);
    expect((await reviewer.req('POST', `/api/mkt-admin/suppliers/${co}/approve`, {})).status).toBe(403);
    // without a passed identity check, no approval
    const early = await madmin.req('POST', `/api/mkt-admin/suppliers/${co}/approve`, {});
    expect(early.status).toBe(409);
    // a document check needs a document; an identity check does not
    expect((await reviewer.req('POST', `/api/mkt-admin/suppliers/${co}/checks`, { checkType: 'certificate_sighted', result: 'passed', subject: 'ISO 9001' })).status).toBe(400);
    expect((await reviewer.req('POST', `/api/mkt-admin/suppliers/${co}/checks`, { checkType: 'abn_registry', result: 'passed', note: 'ABN Lookup' })).status).toBe(201);
    // a staff member who works in the business does not decide about it
    const insider = await staff('Rev Insider', ['marketplace_admin']);
    await join(owner, co, insider, 'employee');
    expect((await insider.req('POST', `/api/mkt-admin/suppliers/${co}/approve`, {})).status).toBe(403);
    // rejection needs a reason, then the business can submit again
    expect((await madmin.req('POST', `/api/mkt-admin/suppliers/${co}/reject`, {})).status).toBe(400);
    await madmin.json('POST', `/api/mkt-admin/suppliers/${co}/reject`, { note: 'Add your capacity' });
    expect((await owner.json('GET', mk(co))).supplier).toMatchObject({ status: 'rejected', decisionNote: 'Add your capacity' });
    await owner.json('POST', mk(co, '/submit'), {});
    const ok = await madmin.json('POST', `/api/mkt-admin/suppliers/${co}/approve`, { note: 'Fine' });
    expect(ok.supplier.status).toBe('approved');
    // who approved is recorded on the record, the history and the audit log
    const row = await env.DB.prepare('SELECT decided_by, decision FROM mkt_suppliers WHERE company_id = ?').bind(co).first<any>();
    expect(row).toMatchObject({ decided_by: madmin.userId, decision: 'approved' });
    const published = await env.DB.prepare('SELECT approved_by, version FROM mkt_published WHERE company_id = ?').bind(co).first<any>();
    expect(published).toMatchObject({ approved_by: madmin.userId, version: 1 });
    expect(await env.DB.prepare("SELECT 1 FROM audit_log WHERE actor_id = ? AND action = 'marketplace.supplier_approved' AND target_id = ?").bind(madmin.userId, co).first()).toBeTruthy();
    // suspension hides it; reinstatement lists it again as last approved
    await madmin.json('POST', `/api/mkt-admin/suppliers/${co}/suspend`, { note: 'Complaint under review' });
    expect((await pub('/suppliers/review-works')).status).toBe(404);
    expect((await owner.req('PUT', mk(co, '/profile'), { displayName: 'Changed' })).status).toBe(409);
    await madmin.json('POST', `/api/mkt-admin/suppliers/${co}/reinstate`, { note: 'Resolved' });
    expect((await pub('/suppliers/review-works')).status).toBe(200);
  });

  it('refuses console requests until two-factor sign-in is proved in the session', async () => {
    const c = await signup('No Mfa');
    await env.DB.prepare('INSERT INTO mkt_staff_roles (id, user_id, role, reason, granted_at) VALUES (?, ?, ?, ?, ?)').bind(crypto.randomUUID(), c.userId, 'marketplace_admin', 'test', Date.now()).run();
    expect((await c.json('GET', '/api/mkt-admin/me')).roles[0].role).toBe('marketplace_admin');
    const r = await c.req('GET', '/api/mkt-admin/suppliers');
    expect(r.status).toBe(403);
    expect(((await r.json()) as any).details.code).toBe('MFA_ENROLMENT_REQUIRED');
  });
});

describe('what the public sees', () => {
  it('shows only the approved fields; changes wait for approval; documents, notes and addresses never appear', async () => {
    await marketplaceOn();
    const owner = await signup('Pub Owner');
    const co = await registered(owner, 'Public Works');
    await readySupplier(owner, co, 'Public Works');
    const r = await upload(owner, mk(co, '/evidence'), { kind: 'certificate', title: 'ISO 9001 certificate', issuer: 'Cert Body Ltd', reference: 'CERT-SECRET-123', expiresOn: day(200) });
    expect(r.status).toBe(201);
    const evId = ((await r.json()) as any).evidence.id;
    const madmin = await staff('Pub Admin', ['marketplace_admin']);
    // the document cannot be relied on before its scan, nor opened
    expect((await madmin.req('POST', `/api/mkt-admin/suppliers/${co}/checks`, { checkType: 'certificate_sighted', result: 'passed', evidenceId: evId, subject: 'ISO 9001:2015' })).status).toBe(409);
    expect((await madmin.req('POST', `/api/mkt-admin/suppliers/${co}/evidence/${evId}/link`, {})).status).toBe(409);
    await scanClean(co);
    await madmin.json('POST', `/api/mkt-admin/suppliers/${co}/checks`, { checkType: 'certificate_sighted', result: 'passed', evidenceId: evId, subject: 'ISO 9001:2015', note: 'PRIVATE-NOTE' });
    await approve(madmin, co);
    const res = await pub('/suppliers/public-works');
    expect(res.status).toBe(200);
    const text = await res.text();
    const p = JSON.parse(text);
    expect(p.profile).toMatchObject({ displayName: 'Public Works', summary: 'Public Works makes precision parts for industry.', website: 'https://example.com' });
    expect(p.profile.locations[0]).toEqual({ kind: 'factory', kindLabel: 'Factory or workshop', label: 'Main works', suburb: 'Wollongong', state: 'NSW', postcode: '2500', country: 'AU' });
    expect(p.checks.identity.map((x: any) => x.type)).toEqual(['abn_registry']);
    expect(p.checks.documents[0]).toMatchObject({ type: 'certificate_sighted', subject: 'ISO 9001:2015', issuer: 'Cert Body Ltd', expiresOn: day(200) });
    expect(p.disclaimer).toMatch(/does not certify suppliers/);
    for (const secret of ['7 Secret Lane', 'CERT-SECRET-123', 'PRIVATE-NOTE', 'doc.pdf', 'Identity confirmed', co, owner.email]) expect(text, secret).not.toContain(secret);
    // a change after approval stays private until it is approved
    await owner.json('PUT', mk(co, '/profile'), { displayName: 'Public Works', summary: 'A NEW UNAPPROVED SUMMARY for the profile.', primaryCategoryId: 'machining', website: 'https://example.com' });
    expect((await (await pub('/suppliers/public-works')).json() as any).profile.summary).toBe('Public Works makes precision parts for industry.');
    expect((await owner.json('GET', mk(co))).supplier.changesPending).toBe(true);
    await owner.json('POST', mk(co, '/submit'), {});
    expect((await madmin.json('GET', '/api/mkt-admin/suppliers?status=changes')).suppliers.map((s: any) => s.companyId)).toContain(co);
    await madmin.json('POST', `/api/mkt-admin/suppliers/${co}/approve`, {});
    expect((await (await pub('/suppliers/public-works')).json() as any).profile.summary).toBe('A NEW UNAPPROVED SUMMARY for the profile.');
    expect((await env.DB.prepare('SELECT version FROM mkt_published WHERE company_id = ?').bind(co).first<any>()).version).toBe(2);
    // the private document: never for other people, only through a short-lived link for the owner
    const outsider = await signup('Pub Outsider');
    const coX = await registered(outsider, 'Pub Outsider Works');
    expect((await outsider.req('POST', mk(coX, `/evidence/${evId}/link`), {})).status).toBe(404);
    const link = await owner.json('POST', mk(co, `/evidence/${evId}/link`), {});
    expect(link.url).toMatch(/^\/api\/marketplace\/files\//);
    expect((await outsider.req('GET', link.url)).status).toBe(404);
    const dl = await owner.req('GET', link.url);
    expect(dl.status).toBe(200);
    expect(dl.headers.get('Cache-Control')).toBe('private, no-store');
    expect((await owner.req('GET', link.url)).status).toBe(404); // used once
    const access = await env.DB.prepare('SELECT action FROM mkt_file_access WHERE file_id = ? ORDER BY created_at, rowid').bind(evId).all<{ action: string }>();
    expect(access.results.map((a) => a.action)).toEqual(expect.arrayContaining(['link', 'download', 'denied']));
  });
});

describe('documents and their expiry', () => {
  it('labels documents expiring or expired, refuses checks on expired ones, and drops an expired document check from the public profile', async () => {
    await marketplaceOn();
    const owner = await signup('Exp Owner');
    const co = await registered(owner, 'Expiry Works');
    await readySupplier(owner, co, 'Expiry Works');
    expect((await upload(owner, mk(co, '/evidence'), { kind: 'insurance', title: 'Liability', expiresOn: day(10), issuedOn: day(20) })).status).toBe(400);
    expect((await upload(owner, mk(co, '/evidence'), { kind: 'insurance', title: 'Text file' }, new File(['hello'], 'x.pdf', { type: 'application/pdf' }))).status).toBe(400);
    const soon = ((await (await upload(owner, mk(co, '/evidence'), { kind: 'insurance', title: 'Liability', issuer: 'Insurer', expiresOn: day(10) })).json()) as any).evidence;
    const past = ((await (await upload(owner, mk(co, '/evidence'), { kind: 'licence', title: 'Old licence', expiresOn: day(-1) })).json()) as any).evidence;
    expect(soon.expiry).toBe('expiring');
    expect(past.expiry).toBe('expired');
    await scanClean(co);
    const madmin = await staff('Exp Admin', ['marketplace_admin']);
    const r = await madmin.req('POST', `/api/mkt-admin/suppliers/${co}/checks`, { checkType: 'licence_sighted', result: 'passed', evidenceId: past.id, subject: 'Licence' });
    expect(r.status).toBe(409);
    expect(((await r.json()) as any).details.code).toBe('EVIDENCE_EXPIRED');
    await madmin.json('POST', `/api/mkt-admin/suppliers/${co}/checks`, { checkType: 'insurance_sighted', result: 'passed', evidenceId: soon.id, subject: 'Public liability' });
    await approve(madmin, co);
    expect(((await (await pub('/suppliers/expiry-works')).json()) as any).checks.documents).toHaveLength(1);
    // the dashboard counts it as expiring
    expect((await madmin.json('GET', '/api/mkt-admin/dashboard')).evidence.expiringIn30Days).toBeGreaterThanOrEqual(1);
    // the day after its expiry it is no longer shown (no one has to act)
    await env.DB.prepare('UPDATE mkt_evidence SET expires_on = ? WHERE company_id = ? AND id = ?').bind(day(-1), co, soon.id).run();
    expect(((await (await pub('/suppliers/expiry-works')).json()) as any).checks.documents).toHaveLength(0);
    // a verification record is never changed
    await expect(env.DB.prepare("UPDATE mkt_checks SET result = 'passed' WHERE company_id = ?").bind(co).run()).rejects.toThrow(/never changed/);
  });
});

describe('listings', () => {
  it('publishes, unpublishes and removes listings; one BIZOMAT removed cannot be published again', async () => {
    await marketplaceOn();
    const owner = await signup('List Owner');
    const co = await registered(owner, 'Listing Works');
    await readySupplier(owner, co, 'Listing Works');
    const madmin = await staff('List Admin', ['marketplace_admin']);
    const l1 = (await owner.json('POST', mk(co, '/listings'), { kind: 'product', title: 'Titanium flange', summary: 'Grade 5', categoryId: 'metals' })).listing;
    const l2 = (await owner.json('POST', mk(co, '/listings'), { kind: 'service', title: 'Weld repair', categoryId: 'welding' })).listing;
    expect((await owner.req('POST', mk(co, '/listings'), { kind: 'product', title: 'X', categoryId: 'metals' })).status).toBe(400);
    await owner.json('POST', mk(co, `/listings/${l1.id}/publish`), {});
    await owner.json('POST', mk(co, `/listings/${l2.id}/publish`), {});
    // not public before the supplier is approved
    expect((await pub('/suppliers/listing-works')).status).toBe(404);
    await approve(madmin, co);
    let p = (await (await pub('/suppliers/listing-works')).json()) as any;
    expect(p.listings.map((l: any) => l.title).sort()).toEqual(['Titanium flange', 'Weld repair']);
    await owner.json('POST', mk(co, `/listings/${l2.id}/unpublish`), {});
    p = (await (await pub('/suppliers/listing-works')).json()) as any;
    expect(p.listings.map((l: any) => l.title)).toEqual(['Titanium flange']);
    await owner.json('POST', mk(co, `/listings/${l2.id}/remove`), { reason: 'Discontinued' });
    expect((await owner.req('POST', mk(co, `/listings/${l2.id}/publish`), {})).status).toBe(409);
    // moderation: a removal by BIZOMAT needs the right role and a reason, and blocks republishing
    const reviewer = await staff('List Reviewer', ['verification_reviewer']);
    expect((await reviewer.req('POST', `/api/mkt-admin/listings/${co}/${l1.id}/remove`, { reason: 'Misleading' })).status).toBe(403);
    expect((await madmin.req('POST', `/api/mkt-admin/listings/${co}/${l1.id}/remove`, {})).status).toBe(400);
    await madmin.json('POST', `/api/mkt-admin/listings/${co}/${l1.id}/remove`, { reason: 'Misleading claim' });
    p = (await (await pub('/suppliers/listing-works')).json()) as any;
    expect(p.listings).toEqual([]);
    const blocked = await owner.req('POST', mk(co, `/listings/${l1.id}/publish`), {});
    expect(blocked.status).toBe(409);
    expect(((await blocked.json()) as any).error).toMatch(/BIZOMAT removed/);
    await madmin.json('POST', `/api/mkt-admin/listings/${co}/${l1.id}/restore`, { reason: 'Corrected' });
    await owner.json('POST', mk(co, `/listings/${l1.id}/publish`), {});
    expect(((await (await pub('/suppliers/listing-works')).json()) as any).listings).toHaveLength(1);
  });
});

describe('the Marketplace history', () => {
  it('records every change and decision with who made it, and cannot be changed or deleted', async () => {
    await marketplaceOn();
    const owner = await signup('Hist Owner');
    const co = await registered(owner, 'History Works');
    await readySupplier(owner, co, 'History Works');
    const madmin = await staff('Hist Admin', ['marketplace_admin']);
    await approve(madmin, co);
    const list = await events(co);
    expect(list.map((e) => e.action)).toEqual(['supplier.registered', 'profile.changed', 'location.added', 'capability.added', 'supplier.submitted', 'identity.lookup_unavailable', 'check.recorded', 'supplier.approved']);
    expect(list.find((e) => e.action === 'supplier.approved')).toMatchObject({ actor_kind: 'admin', actor_name: 'Hist Admin' });
    expect(list.find((e) => e.action === 'supplier.registered')).toMatchObject({ actor_kind: 'business', actor_name: 'Hist Owner' });
    expect((await owner.json('GET', mk(co, '/events'))).events.length).toBe(list.length);
    await expect(env.DB.prepare('UPDATE mkt_events SET summary = ? WHERE company_id = ?').bind('x', co).run()).rejects.toThrow(/append-only/);
    await expect(env.DB.prepare('DELETE FROM mkt_events WHERE company_id = ?').bind(co).run()).rejects.toThrow(/append-only/);
  });
});

describe('public search', () => {
  it('finds approved suppliers by words, category (with its children) and state; never drafts, suspended or deleted ones', async () => {
    await marketplaceOn();
    const madmin = await staff('Search Admin', ['marketplace_admin']);
    const mkSupplier = async (name: string, category: string, state: string, suburb: string, doApprove = true) => {
      const o = await signup(`${name} Owner`);
      const co = await registered(o, name);
      await readySupplier(o, co, name, { category, state, suburb });
      if (doApprove) await approve(madmin, co);
      return { o, co };
    };
    const tag = Math.random().toString(36).slice(2, 7);
    const mill = await mkSupplier(`Zq${tag} Milling`, 'machining', 'VIC', 'Geelong');
    await mkSupplier(`Zq${tag} Welders`, 'metal-fabrication', 'QLD', 'Townsville');
    await mkSupplier(`Zq${tag} Draft`, 'machining', 'VIC', 'Ballarat', false);
    const listing = (await mill.o.json('POST', mk(mill.co, '/listings'), { kind: 'product', title: `Hydro${tag} pump housing`, categoryId: 'pumps-valves' })).listing;
    await mill.o.json('POST', mk(mill.co, `/listings/${listing.id}/publish`), {});
    const names = async (q: string) => ((await (await pub(`/suppliers?${q}`)).json()) as any).results.map((r: any) => r.displayName).sort();
    expect(await names(`q=zq${tag}`)).toEqual([`Zq${tag} Milling`, `Zq${tag} Welders`]);
    expect(await names(`q=zq${tag}&category=machining`)).toEqual([`Zq${tag} Milling`]);
    // a child category through its parent, and a category matched by a listing
    expect(await names(`q=zq${tag}&category=cnc-milling`)).toEqual([`Zq${tag} Milling`]);
    expect(await names(`q=zq${tag}&category=mechanical`)).toEqual([`Zq${tag} Milling`]);
    expect(await names(`q=zq${tag}&state=QLD`)).toEqual([`Zq${tag} Welders`]);
    expect(await names(`q=hydro${tag}`)).toEqual([`Zq${tag} Milling`]);
    expect(await names(`q=zq${tag} geelong`)).toEqual([`Zq${tag} Milling`]);
    // wildcards are taken literally
    expect(await names('q=%25%25%25')).toEqual([]);
    expect((await pub('/suppliers?category=nope')).status).toBe(400);
    expect((await pub('/suppliers?state=XX')).status).toBe(400);
    // the category counts
    const cats = ((await (await pub('/categories')).json()) as any).categories;
    expect(cats.map((c: any) => c.id)).toEqual(CATEGORY_IDS.filter((id) => cats.some((c: any) => c.id === id)));
    expect(cats.find((c: any) => c.id === 'machining').suppliers).toBeGreaterThanOrEqual(1);
    // a suspended company disappears from search
    await env.DB.prepare('UPDATE co_companies SET suspended_at = ? WHERE id = ?').bind(Date.now(), mill.co).run();
    expect(await names(`q=zq${tag}`)).toEqual([`Zq${tag} Welders`]);
  });
});
