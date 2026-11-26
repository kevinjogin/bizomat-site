// Supplier registration, onboarding and verification (owner's task of 26 Nov 2026; marketplace/onboarding.ts,
// supplier.ts, console.ts; docs/marketplace/README.md "Supplier onboarding"): drafts saved and resubmitted after a
// request for more information; the automated identity look-up (ABN Lookup, Companies House) verified, unsuccessful or
// unavailable, never a rejection and never invented; separate outcomes for identity, documents and capabilities;
// evidence statuses; duplicates flagged; reviewers' permissions; no way round approval through the API; isolation
// between businesses; publication and suspension; notifications; and the audit history.
import { SELF, env } from 'cloudflare:test';
import { afterEach, describe, expect, it } from 'vitest';
import { signup } from './helpers';
import { approve, flag, join, marketplaceOn, mk, pdf, readySupplier, registered, scanClean, staff, upload } from './marketplace-helpers';
import { setAbrFetchForTests } from '../src/worker/company/verify';
import { setCompaniesHouseFetchForTests, setRetrySleepForTests } from '../src/worker/company/verification';
import { runIdentityLookup } from '../src/worker/marketplace/onboarding';

const A = '/api/mkt-admin';
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
const abrAnswer = (o: { status?: string; name?: string; found?: boolean }) => async () =>
  new Response(`abr(${JSON.stringify(o.found === false ? { Message: 'No record found' } : { Abn: '1', AbnStatus: o.status ?? 'Active', EntityName: o.name ?? 'X', BusinessName: [] })})`);
const withAbr = { ...env, ABR_GUID: 'test-guid' } as any;
afterEach(() => {
  setAbrFetchForTests(null);
  setCompaniesHouseFetchForTests(null);
  setRetrySleepForTests(null);
});
const stageOf = async (o: any, co: string) => (await o.json('GET', mk(co))).application.stage as string;
const events = async (co: string) => (await env.DB.prepare('SELECT action FROM mkt_events WHERE company_id = ? ORDER BY created_at, rowid').bind(co).all<{ action: string }>()).results.map((e) => e.action);
const alerts = async (co: string) => (await env.DB.prepare("SELECT kind FROM mkt_notifications WHERE company_id = ? AND channel = 'in_app'").bind(co).all<{ kind: string }>()).results.map((r) => r.kind);

describe('registration and the application', () => {
  it('saves a draft, records the participation statement, runs the look-up on submission, and takes a resubmission after more information is asked', async () => {
    await marketplaceOn();
    const admin = await staff('Ob Admin', ['marketplace_admin']);
    const o = await signup('Ob Owner');
    const co = await registered(o, 'Ob Fabrication');
    await o.json('POST', mk(co, '/register'), { displayName: 'Ob Fabrication', confirm: true });
    let v = await o.json('GET', mk(co));
    expect(v.application.stage).toBe('draft');
    expect(v.supplier).toMatchObject({ participationVersion: 1 });
    expect(v.supplier.participationAcceptedAt).toBeGreaterThan(0);
    expect(v.participation.statement).toMatch(/not a certification/);
    // a partial draft: contact details and areas, then later the rest
    await o.json('PUT', mk(co, '/profile'), { displayName: 'Ob Fabrication', summary: 'Steel fabrication for mining and agriculture.', primaryCategoryId: 'metal-fabrication', contactName: 'Pat Example', contactEmail: 'pat@example.com', contactPhone: '(02) 9876 5432', areasServed: 'Hunter Valley and Central Coast' });
    v = await o.json('GET', mk(co));
    expect(v.supplier).toMatchObject({ contactName: 'Pat Example', contactEmail: 'pat@example.com', areasServed: 'Hunter Valley and Central Coast' });
    // a profile change without the contact fields keeps them
    await o.json('PUT', mk(co, '/profile'), { displayName: 'Ob Fabrication', summary: 'Steel fabrication for mining and agriculture.', primaryCategoryId: 'metal-fabrication' });
    expect((await o.json('GET', mk(co))).supplier.contactName).toBe('Pat Example');
    // optional technical detail: a capability with processes and equipment, others left empty
    await o.json('POST', mk(co, '/locations'), { kind: 'factory', suburb: 'Maitland', state: 'NSW', postcode: '2320' });
    await o.json('POST', mk(co, '/capabilities'), { categoryId: 'welding', title: 'Structural welding', processes: 'MIG, TIG, stick', equipment: 'Two Lincoln 500 A sets, 10 t overhead crane' });
    expect((await o.json('GET', mk(co))).capabilities[0]).toMatchObject({ processes: 'MIG, TIG, stick', equipment: 'Two Lincoln 500 A sets, 10 t overhead crane', capacity: '' });
    // submitted: without ABN Lookup set up here the look-up is unavailable, the application waits for a reviewer
    await o.json('POST', mk(co, '/submit'), {});
    v = await o.json('GET', mk(co));
    expect(v.application.stage).toBe('identity_check_pending');
    expect(v.identityLookups[0]).toMatchObject({ source: 'abn_lookup', outcome: 'unavailable' });
    expect(v.identityLookups[0].detail).toMatch(/not set up on this server/);
    expect(v.supplier.status).toBe('submitted');
    // more information required: back to the business with a note it sees
    const ask = await admin.req('POST', `${A}/suppliers/${co}/request-info`, { note: 'short' });
    expect(ask.status).toBe(400);
    await admin.json('POST', `${A}/suppliers/${co}/request-info`, { note: 'Please add your public liability insurance certificate.' });
    v = await o.json('GET', mk(co));
    expect(v.application).toMatchObject({ stage: 'info_required', infoRequest: 'Please add your public liability insurance certificate.' });
    expect(await alerts(co)).toContain('supplier_info_required');
    expect((await admin.json('GET', `${A}/suppliers?status=info_required`)).suppliers.map((s: any) => s.companyId)).toContain(co);
    // the business adds it and submits again
    await upload(o, mk(co, '/evidence'), { kind: 'insurance', title: 'Public liability', issuer: 'Insurer Pty Ltd', expiresOn: day(200) }, pdf('pl.pdf'));
    await o.json('POST', mk(co, '/submit'), {});
    expect(await stageOf(o, co)).toBe('identity_check_pending');
    expect((await admin.json('GET', `${A}/suppliers?status=identity_check_pending`)).suppliers.map((s: any) => s.companyId)).toContain(co);
    // the reviewer checks identity by hand: the document is still waiting for review
    await admin.json('POST', `${A}/suppliers/${co}/checks`, { checkType: 'abn_registry', result: 'passed', subject: 'ABN', note: 'Looked up by hand on abr.business.gov.au' });
    expect(await stageOf(o, co)).toBe('evidence_review_pending');
    const ev = (await o.json('GET', mk(co))).evidence[0];
    expect(ev.reviewLabel).toBe('Waiting for BIZOMAT’s review');
    // a document is reviewed only after its scan
    expect((await admin.req('POST', `${A}/suppliers/${co}/checks`, { checkType: 'insurance_sighted', result: 'passed', evidenceId: ev.id, subject: 'Public liability' })).status).toBe(409);
    await scanClean(co);
    await admin.json('POST', `${A}/suppliers/${co}/checks`, { checkType: 'insurance_sighted', result: 'passed', evidenceId: ev.id, subject: 'Public liability' });
    expect(await stageOf(o, co)).toBe('submitted');
    const reviewed = (await o.json('GET', mk(co))).evidence[0];
    expect(reviewed).toMatchObject({ reviewLabel: 'Sighted by BIZOMAT', review: { status: 'verified', reviewer: 'Ob Admin' } });
    expect(await alerts(co)).toEqual(expect.arrayContaining(['supplier_submitted', 'supplier_evidence_reviewed', 'supplier_identity_checked']));
    // the staff detail and the dashboard
    const d = await admin.json('GET', `${A}/suppliers/${co}`);
    expect(d.application).toMatchObject({ stage: 'submitted', participationVersion: 1 });
    expect(d.identityLookups.length).toBeGreaterThanOrEqual(2);
    expect(d.checks.find((k: any) => k.type === 'abn_registry').automated).toBe(false);
    const dash = await admin.json('GET', `${A}/dashboard`);
    expect(dash.applications.stages.submitted).toBeGreaterThanOrEqual(1);
    expect(dash.applications.reviewers.some((r: any) => r.name === 'Ob Admin' && r.checks >= 2)).toBe(true);
    // approved, listed, suspended, reinstated
    await admin.json('POST', `${A}/suppliers/${co}/approve`, { note: '' });
    await flag('marketplace_public', 'on');
    const slug = (await o.json('GET', mk(co))).supplier.slug;
    const pub = await (await SELF.fetch(`http://localhost/api/marketplace-public/suppliers/${slug}`)).json() as any;
    expect(pub.profile.capabilities[0]).toMatchObject({ processes: 'MIG, TIG, stick', equipment: 'Two Lincoln 500 A sets, 10 t overhead crane' });
    expect(JSON.stringify(pub)).not.toContain('pat@example.com');
    expect(JSON.stringify(pub)).not.toContain('Pat Example');
    await admin.json('POST', `${A}/suppliers/${co}/suspend`, { note: 'Complaint under investigation' });
    expect((await SELF.fetch(`http://localhost/api/marketplace-public/suppliers/${slug}`)).status).toBe(404);
    expect(await stageOf(o, co)).toBe('suspended');
    await admin.json('POST', `${A}/suppliers/${co}/reinstate`, { note: 'Investigation closed' });
    expect((await SELF.fetch(`http://localhost/api/marketplace-public/suppliers/${slug}`)).status).toBe(200);
    await flag('marketplace_public', 'off');
    // the history
    const acts = await events(co);
    for (const a of ['supplier.registered', 'profile.changed', 'identity.lookup_unavailable', 'supplier.submitted', 'supplier.info_requested', 'evidence.uploaded', 'check.recorded', 'supplier.approved', 'supplier.suspended', 'supplier.reinstated']) expect(acts, a).toContain(a);
  });
});

describe('the automated identity look-up', () => {
  it('verifies an active ABN whose name matches, and never rejects on any other answer', async () => {
    await marketplaceOn();
    setRetrySleepForTests(async () => undefined);
    const o = await signup('Ab Owner');
    const co = await registered(o, 'Ab Precision');
    await readySupplier(o, co, 'Ab Precision');
    // active, the name matches: verified, with an automated identity check
    setAbrFetchForTests(abrAnswer({ name: 'AB PRECISION PTY LTD' }));
    let r = await runIdentityLookup(withAbr, co, null);
    expect(r).toMatchObject({ outcome: 'verified', source: 'abn_lookup' });
    const auto = await env.DB.prepare("SELECT checked_by, checked_by_name, check_type FROM mkt_checks WHERE company_id = ? AND area = 'identity'").bind(co).first<any>();
    expect(auto).toMatchObject({ checked_by: null, checked_by_name: 'BIZOMAT automated check (ABN Lookup)', check_type: 'abn_registry' });
    expect((await o.json('GET', mk(co))).checks.find((k: any) => k.type === 'abn_registry').automated).toBe(true);
    const checksBefore = Number((await env.DB.prepare('SELECT COUNT(*) AS n FROM mkt_checks WHERE company_id = ?').bind(co).first<any>()).n);
    // a different name, cancelled, not found, unreachable: recorded, no check, still submitted
    for (const [answer, outcome] of [
      [abrAnswer({ name: 'SOMEONE ELSE ENTIRELY PTY LTD' }), 'unsuccessful'],
      [abrAnswer({ status: 'Cancelled', name: 'AB PRECISION PTY LTD' }), 'unsuccessful'],
      [abrAnswer({ found: false }), 'unsuccessful'],
      [async () => { throw new Error('network down'); }, 'unavailable'],
    ] as const) {
      setAbrFetchForTests(answer as any);
      r = await runIdentityLookup(withAbr, co, null);
      expect(r.outcome).toBe(outcome);
    }
    expect(Number((await env.DB.prepare('SELECT COUNT(*) AS n FROM mkt_checks WHERE company_id = ?').bind(co).first<any>()).n)).toBe(checksBefore);
    expect((await env.DB.prepare('SELECT status FROM mkt_suppliers WHERE company_id = ?').bind(co).first<any>()).status).toBe('submitted');
    const outcomes = (await env.DB.prepare('SELECT outcome FROM mkt_identity_lookups WHERE company_id = ? ORDER BY checked_at, rowid').bind(co).all<{ outcome: string }>()).results.map((x) => x.outcome);
    expect(outcomes.slice(-5)).toEqual(['verified', 'unsuccessful', 'unsuccessful', 'unsuccessful', 'unavailable']);
    // the record is never changed or deleted
    await expect(env.DB.prepare("UPDATE mkt_identity_lookups SET outcome = 'verified' WHERE company_id = ?").bind(co).run()).rejects.toThrow(/never changed/);
    await expect(env.DB.prepare('DELETE FROM mkt_identity_lookups WHERE company_id = ?').bind(co).run()).rejects.toThrow(/never deleted/);
  });

  it('takes an overseas registration to manual review, or to Companies House where it is set up', async () => {
    await marketplaceOn();
    setRetrySleepForTests(async () => undefined);
    const o = await signup('Uk Owner');
    const co = await registered(o, 'Uk Castings');
    await env.DB.prepare("UPDATE companies SET country = 'GB', registration_type = 'CRN', registration_number = '01234567' WHERE id = ?").bind(co).run();
    await readySupplier(o, co, 'Uk Castings');
    const v = await o.json('GET', mk(co));
    expect(v.identityLookups[0].outcome).toBe('unavailable');
    expect(v.application.stage).toBe('identity_check_pending');
    setCompaniesHouseFetchForTests((async () => new Response(JSON.stringify({ company_name: 'UK CASTINGS LIMITED', company_status: 'active' }), { headers: { 'Content-Type': 'application/json' } })) as any);
    const r = await runIdentityLookup({ ...env, COMPANIES_HOUSE_API_KEY: 'test-key' } as any, co, null);
    expect(r).toMatchObject({ source: 'companies_house', outcome: 'verified' });
    const k = await env.DB.prepare("SELECT check_type, checked_by FROM mkt_checks WHERE company_id = ? AND area = 'identity'").bind(co).first<any>();
    expect(k).toMatchObject({ check_type: 'company_register', checked_by: null });
  });
});

describe('reviewers, isolation and no way round approval', () => {
  it('lets only reviewers decide, keeps businesses apart, and ignores status changes sent by a business', async () => {
    await marketplaceOn();
    const o = await signup('Iso Owner');
    const co = await registered(o, 'Iso Works');
    await readySupplier(o, co, 'Iso Works');
    // a business cannot approve itself or set its status
    await o.json('PUT', mk(co, '/profile'), { displayName: 'Iso Works', summary: 'Iso Works makes precision parts for industry.', primaryCategoryId: 'machining', status: 'approved', decision: 'approved' } as any);
    expect((await env.DB.prepare('SELECT status FROM mkt_suppliers WHERE company_id = ?').bind(co).first<any>()).status).toBe('submitted');
    for (const path of ['/approve', '/publish', '/status']) expect([404, 405]).toContain((await o.req('POST', mk(co, path), { status: 'approved' })).status);
    expect((await o.req('POST', `${A}/suppliers/${co}/approve`, { note: '' })).status).toBe(404);
    expect((await o.req('POST', `${A}/suppliers/${co}/request-info`, { note: 'Please add more detail here.' })).status).toBe(404);
    // staff without the right are refused
    for (const role of ['research_editor', 'support_officer', 'auditor']) {
      const s = await staff(`Iso ${role}`, [role]);
      expect((await s.req('POST', `${A}/suppliers/${co}/request-info`, { note: 'Please add more detail here.' })).status, role).toBe(403);
    }
    const editor = await staff('Iso Editor Two', ['research_editor']);
    expect((await editor.req('POST', `${A}/suppliers/${co}/identity-lookup`, {})).status).toBe(403);
    // a reviewer who is a member of the business may not review it
    const reviewer = await staff('Iso Reviewer', ['verification_reviewer']);
    await join(o, co, reviewer, 'employee');
    expect((await reviewer.req('POST', `${A}/suppliers/${co}/checks`, { checkType: 'business_contact', result: 'passed' })).status).toBe(403);
    // another business sees and changes nothing of this one
    const other = await signup('Iso Other');
    const oco = await registered(other, 'Iso Elsewhere');
    expect([403, 404]).toContain((await other.req('GET', mk(co))).status);
    expect([403, 404]).toContain((await other.req('PUT', mk(co, '/profile'), { displayName: 'Taken over' })).status);
    expect([403, 404]).toContain((await other.req('POST', mk(co, '/submit'), {})).status);
    expect((await other.json('GET', mk(oco))).supplier).toBeNull();
    // an approval still needs a standing identity check
    const admin = await staff('Iso Admin', ['marketplace_admin']);
    const r = await admin.req('POST', `${A}/suppliers/${co}/approve`, { note: '' });
    expect(r.status).toBe(409);
    expect(((await r.json()) as any).details.code).toBe('IDENTITY_CHECK_REQUIRED');
  });

  it('flags possible duplicates for the reviewer without refusing anyone', async () => {
    await marketplaceOn();
    const admin = await staff('Dup Admin', ['marketplace_admin']);
    const a = await signup('Dup Owner A');
    const coA = await registered(a, 'Dup Engineering A');
    await readySupplier(a, coA, 'Dup Engineering');
    const b = await signup('Dup Owner B');
    const coB = await registered(b, 'Dup Engineering B');
    await readySupplier(b, coB, 'Dup Engineering');
    const d = await admin.json('GET', `${A}/suppliers/${coB}`);
    const dup = d.possibleDuplicates.find((x: any) => x.companyId === coA);
    expect(dup.reasons).toEqual(expect.arrayContaining(['the same name', 'the same website']));
    expect(d.supplier.status).toBe('submitted');
    await approve(admin, coB);
    expect((await env.DB.prepare('SELECT status FROM mkt_suppliers WHERE company_id = ?').bind(coB).first<any>()).status).toBe('approved');
  });

  it('marks a document expired, or not accepted, and says so to the business', async () => {
    await marketplaceOn();
    const admin = await staff('Exp Admin', ['marketplace_admin']);
    const o = await signup('Exp Owner');
    const co = await registered(o, 'Exp Works');
    await readySupplier(o, co, 'Exp Works', { submit: false });
    await upload(o, mk(co, '/evidence'), { kind: 'certificate', title: 'ISO 9001 certificate', issuer: 'Cert Body', expiresOn: day(100) }, pdf('iso.pdf'));
    await upload(o, mk(co, '/evidence'), { kind: 'licence', title: 'Pressure licence', issuer: 'Regulator', expiresOn: day(50) }, pdf('lic.pdf'));
    await scanClean(co);
    const [iso, lic] = (await o.json('GET', mk(co))).evidence.sort((x: any, y: any) => x.title.localeCompare(y.title)).reverse();
    await admin.json('POST', `${A}/suppliers/${co}/checks`, { checkType: 'licence_sighted', result: 'failed', evidenceId: lic.id, subject: 'Pressure licence' });
    await env.DB.prepare('UPDATE mkt_evidence SET issued_on = ?, expires_on = ? WHERE id = ?').bind(day(-400), day(-1), iso.id).run();
    const ev = (await o.json('GET', mk(co))).evidence;
    expect(ev.find((e: any) => e.id === lic.id).reviewLabel).toBe('Not accepted by BIZOMAT');
    expect(ev.find((e: any) => e.id === iso.id).reviewLabel).toBe('Expired');
    expect((await admin.req('POST', `${A}/suppliers/${co}/checks`, { checkType: 'certificate_sighted', result: 'passed', evidenceId: iso.id, subject: 'ISO 9001' })).status).toBe(409);
  });
});
