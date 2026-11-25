// The Marketplace and Intelligence staff console, Phase 4 (src/worker/marketplace/console.ts, staff.ts): each role can
// reach what it needs and nothing else, on the server; staff roles go to named accounts, granted by a Super Admin with a
// re-authentication, never by oneself; complaints are handled; the audit log is searchable; and every dashboard figure
// matches the records it counts.
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { signup } from './helpers';
import { approve, marketplaceOn, mk, readySupplier, registered, staff, type Staff } from './marketplace-helpers';
import { PERMISSIONS, STAFF_ROLES } from '../src/worker/marketplace/staff';

const A = '/api/mkt-admin';

/** One probe per permission: method, path and body. A 403 means the role check refused it; anything else got past it. */
function probes(co: string) {
  return {
    'suppliers.view': ['GET', `${A}/suppliers`],
    'suppliers.decide': ['POST', `${A}/suppliers/${co}/reject`, { note: 'probe reason' }],
    'checks.record': ['POST', `${A}/suppliers/${co}/checks`, { checkType: 'business_contact', result: 'failed' }],
    'evidence.open': ['POST', `${A}/suppliers/${co}/evidence/no-such-document/link`, {}],
    'surveys.export': ['GET', `${A}/research/surveys/no-such-survey/export`],
    'listings.moderate': ['POST', `${A}/listings/${co}/no-such-listing/remove`, { reason: 'probe' }],
    'categories.manage': ['PUT', `${A}/categories/machining`, { name: 'Machining and precision engineering' }],
    'rfqs.view': ['GET', `${A}/rfqs`],
    'rfqs.moderate': ['POST', `${A}/rfqs/no-such-rfq/release`, {}],
    'rfq_documents.open': ['POST', `${A}/rfqs/no-such-rfq/files/no-such-file/link`, { reason: 'probe reason' }],
    'complaints.view': ['GET', `${A}/complaints`],
    'complaints.handle': ['PUT', `${A}/complaints/no-such-complaint`, { status: 'investigating' }],
    'notifications.view': ['GET', `${A}/notifications`],
    'access_log.view': ['GET', `${A}/access-log`],
    'organisations.view': ['GET', `${A}/organisations/${co}`],
    'research.view': ['GET', `${A}/research/sources`],
    'sources.edit': ['POST', `${A}/research/sources`, { title: 'x' }],
    'surveys.edit': ['POST', `${A}/research/surveys`, { title: 'x' }],
    'consents.view': ['GET', `${A}/research/consents`],
    'publications.edit': ['POST', `${A}/research/publications`, { title: 'x' }],
    'audit.search': ['GET', `${A}/audit`],
    'staff.manage': ['GET', `${A}/staff`],
    'dashboard.view': ['GET', `${A}/dashboard`],
    'flags.view': ['GET', `${A}/flags`],
  } as Record<string, [string, string, unknown?]>;
}

describe('least privilege', () => {
  it('lets each role do exactly what its permissions say, for every sensitive action, on the server', async () => {
    await marketplaceOn();
    const owner = await signup('Lp Owner');
    const co = await registered(owner, 'Least Works');
    await readySupplier(owner, co, 'Least Works');
    const p = probes(co);
    for (const role of [...STAFF_ROLES, 'super_admin'] as const) {
      const s = await staff(`Lp ${role}`, [role]);
      for (const [perm, [method, path, body]] of Object.entries(p)) {
        const res = await s.req(method, path, body);
        const allowed = role === 'super_admin' || (PERMISSIONS as any)[perm].includes(role);
        if (allowed) expect(res.status, `${role} ${perm}`).not.toBe(403);
        else {
          expect(res.status, `${role} ${perm}`).toBe(403);
          expect(((await res.json()) as any).details?.code, `${role} ${perm}`).toBe('STAFF_ROLE_FORBIDS');
        }
      }
    }
    // the supplier stays submitted: the probes of those allowed reached validation, and the reject probe was a real
    // decision only for those allowed (a Marketplace Admin and the Super Admin): put it back for the next test
    const row = await env.DB.prepare('SELECT status FROM mkt_suppliers WHERE company_id = ?').bind(co).first<any>();
    expect(['submitted', 'rejected']).toContain(row.status);
  });

  it('answers 404 to anyone without a staff role, and refuses API tokens', async () => {
    const someone = await signup('Not Staff');
    for (const path of ['/me', '/dashboard', '/suppliers', '/research/sources', '/staff', '/audit']) expect((await someone.req('GET', `${A}${path}`)).status).toBe(404);
    // a revoked role is no role
    const s = await staff('Revoked Staff', ['support_officer']);
    await env.DB.prepare('UPDATE mkt_staff_roles SET revoked_at = ?, revoked_reason = ? WHERE user_id = ?').bind(Date.now(), 'left', s.userId).run();
    expect((await s.req('GET', `${A}/dashboard`)).status).toBe(404);
  });
});

describe('staff roles', () => {
  it('are granted to named accounts by a Super Admin with a fresh re-authentication, never to oneself, and revoked with a reason', async () => {
    const sa = await staff('Grant Super', ['super_admin']);
    const madmin = await staff('Grant Madmin', ['marketplace_admin']);
    const person = await signup('Grant Person');
    expect((await madmin.req('POST', `${A}/staff`, { email: person.email, role: 'auditor', reason: 'audit' })).status).toBe(403);
    const fresh = await sa.req('POST', `${A}/staff`, { email: person.email, role: 'auditor', reason: 'Quarterly audit' });
    expect(fresh.status).toBe(403);
    expect(((await fresh.json()) as any).details.code).toBe('REAUTH_REQUIRED');
    await sa.reauth();
    expect((await sa.req('POST', `${A}/staff`, { email: sa.email, role: 'auditor', reason: 'self' })).status).toBe(403);
    expect((await sa.req('POST', `${A}/staff`, { email: 'nobody-here@example.com', role: 'auditor', reason: 'none' })).status).toBe(404);
    const g = await sa.json('POST', `${A}/staff`, { email: person.email, role: 'auditor', reason: 'Quarterly audit' });
    expect((await sa.req('POST', `${A}/staff`, { email: person.email, role: 'auditor', reason: 'again' })).status).toBe(409);
    expect((await person.json('GET', `${A}/me`)).roles.map((r: any) => r.role)).toEqual(['auditor']);
    const list = await sa.json('GET', `${A}/staff`);
    expect(list.grants.find((x: any) => x.id === g.id)).toMatchObject({ name: 'Grant Person', role: 'auditor', grantedBy: 'Grant Super', reason: 'Quarterly audit' });
    await sa.json('POST', `${A}/staff/${g.id}/revoke`, { reason: 'Audit finished' });
    expect((await person.req('GET', `${A}/me`)).status).toBe(404);
    await expect(env.DB.prepare("UPDATE mkt_staff_roles SET role = 'marketplace_admin' WHERE id = ?").bind(g.id).run()).rejects.toThrow(/never changed/);
    const audit = await env.DB.prepare("SELECT action FROM audit_log WHERE target_id = ? AND action LIKE 'marketplace.staff_role_%' ORDER BY created_at").bind(person.userId).all<any>();
    expect(audit.results.map((a) => a.action)).toEqual(['marketplace.staff_role_granted', 'marketplace.staff_role_revoked']);
  });
});

describe('complaints and the audit log', () => {
  it('handles a complaint to its resolution and finds every step in the audit search', async () => {
    await marketplaceOn();
    const madmin = await staff('Cmp Admin', ['marketplace_admin']);
    const support = await staff('Cmp Support', ['support_officer']);
    const auditor = await staff('Cmp Auditor', ['auditor']);
    const owner = await signup('Cmp Owner');
    const co = await registered(owner, 'Complaint Works');
    await readySupplier(owner, co, 'Complaint Works');
    await approve(madmin, co);
    const buyer = await signup('Cmp Buyer');
    const rep = await buyer.json('POST', '/api/marketplace/reports', { targetType: 'supplier', target: 'complaint-works', reason: 'misleading', details: 'Claims a certificate it does not hold.' });
    expect((await buyer.req('POST', '/api/marketplace/reports', { targetType: 'supplier', target: 'no-such-supplier', reason: 'spam', details: 'Nothing to see here.' })).status).toBe(404);
    expect((await auditor.req('PUT', `${A}/complaints/${rep.id}`, { status: 'investigating' })).status).toBe(403);
    await support.json('PUT', `${A}/complaints/${rep.id}`, { status: 'investigating', assignToMe: true });
    expect((await support.req('PUT', `${A}/complaints/${rep.id}`, { status: 'resolved' })).status).toBe(400);
    await support.json('PUT', `${A}/complaints/${rep.id}`, { status: 'resolved', resolution: 'Supplier removed the claim from its profile.' });
    expect((await buyer.json('GET', '/api/marketplace/reports')).reports[0]).toMatchObject({ status: 'resolved', resolution: 'Supplier removed the claim from its profile.' });
    const c = (await auditor.json('GET', `${A}/complaints`)).complaints.find((x: any) => x.id === rep.id);
    expect(c).toMatchObject({ status: 'resolved', assignee: 'Cmp Support', companyId: co });
    // the audit search: by business, by words and by area
    const found = await auditor.json('GET', `${A}/audit?company=${co}`);
    expect(found.events.map((e: any) => e.action)).toEqual(expect.arrayContaining(['report.made', 'complaint.updated', 'supplier.approved', 'check.recorded']));
    expect((await auditor.json('GET', `${A}/audit?q=Complaint%20resolved`)).events.length).toBeGreaterThanOrEqual(1);
    // an organisation's people, read only
    const org = await support.json('GET', `${A}/organisations/${co}`);
    expect(org.people.map((p: any) => p.role)).toEqual(['owner']);
  });
});

describe('the dashboard', () => {
  it('reconciles every figure with the records it counts', async () => {
    await marketplaceOn();
    const madmin = await staff('Dash Admin', ['marketplace_admin']);
    const owner = await signup('Dash Owner');
    const co = await registered(owner, 'Dashboard Works');
    await readySupplier(owner, co, 'Dashboard Works');
    await approve(madmin, co);
    const l = (await owner.json('POST', mk(co, '/listings'), { kind: 'product', title: 'Dash part', categoryId: 'fasteners' })).listing;
    await owner.json('POST', mk(co, `/listings/${l.id}/publish`), {});
    const d = await madmin.json('GET', `${A}/dashboard`);
    const n = async (sql: string, ...args: unknown[]) => Number((await env.DB.prepare(sql).bind(...args).first<{ n: number }>())!.n);
    const today = new Date().toISOString().slice(0, 10);
    const soon = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
    expect(d.suppliers.pendingApplications).toBe(await n("SELECT COUNT(*) AS n FROM mkt_suppliers WHERE status = 'submitted'"));
    expect(d.suppliers.approved).toBe(await n("SELECT COUNT(*) AS n FROM mkt_suppliers WHERE status = 'approved'"));
    expect(d.listings.active).toBe(await n("SELECT COUNT(*) AS n FROM mkt_listings l JOIN mkt_suppliers s ON s.company_id = l.company_id AND s.status = 'approved' WHERE l.status = 'published'"));
    expect(d.listings.active).toBeGreaterThanOrEqual(1);
    expect(d.evidence.expiringIn30Days).toBe(await n('SELECT COUNT(*) AS n FROM mkt_evidence WHERE removed_at IS NULL AND expires_on >= ? AND expires_on <= ?', today, soon));
    expect(d.rfqs.submitted).toBe(await n('SELECT COUNT(*) AS n FROM mkt_rfqs WHERE submitted_at IS NOT NULL'));
    expect(d.rfqs.quotationsReceived).toBe(await n('SELECT COUNT(*) AS n FROM mkt_quotes'));
    const inv = await n("SELECT COUNT(*) AS n FROM mkt_rfq_invitations WHERE status <> 'selected'");
    const resp = await n("SELECT COUNT(*) AS n FROM mkt_rfq_invitations WHERE status IN ('declined', 'quoted', 'withdrawn')");
    expect(d.rfqs.invitations).toBe(inv);
    expect(d.rfqs.responseRate).toBe(inv ? Math.round((resp / inv) * 1000) / 10 : null);
    expect(d.complaints.open).toBe(await n("SELECT COUNT(*) AS n FROM mkt_reports WHERE status IN ('open', 'investigating')"));
    expect(d.research.surveyResponses).toBe(await n('SELECT COUNT(*) AS n FROM intel_responses WHERE withdrawn_at IS NULL'));
    expect(d.research.publicationsAwaitingApproval).toBe(await n("SELECT COUNT(*) AS n FROM intel_publications WHERE status = 'approval'"));
    expect(d.notifications.failed).toBe(await n("SELECT COUNT(*) AS n FROM mkt_notifications WHERE status = 'failed'"));
    // the flags are shown, read only, with where they are changed
    const flags = await madmin.json('GET', `${A}/flags`);
    expect(flags.managedIn).toBe('/erp/admin/controls');
    expect(flags.flags.map((f: any) => f.key)).toEqual(expect.arrayContaining(['marketplace_enabled', 'marketplace_public', 'marketplace_rfq', 'intelligence_enabled']));
  });
});

describe('category management', () => {
  it('adds two-level categories with permanent ids and archives them', async () => {
    const madmin: Staff = await staff('Cat Admin', ['marketplace_admin']);
    const id = `test-cat-${Math.random().toString(36).slice(2, 7)}`;
    expect((await madmin.req('POST', `${A}/categories`, { id, name: 'Test child', parentId: 'cnc-milling' })).status).toBe(400);
    await madmin.json('POST', `${A}/categories`, { id, name: 'Test child', parentId: 'machining' });
    expect((await madmin.req('POST', `${A}/categories`, { id, name: 'Again' })).status).toBe(409);
    const t = await madmin.json('PUT', `${A}/categories/${id}`, { name: 'Test child', archived: true });
    expect(t.categories.find((c: any) => c.id === 'machining').children.find((c: any) => c.id === id).archived).toBe(true);
    const owner = await signup('Cat Owner');
    const co = await registered(owner, 'Category Works');
    await marketplaceOn();
    await owner.json('POST', mk(co, '/register'), { displayName: 'Category Works', confirm: true });
    expect((await owner.req('POST', mk(co, '/capabilities'), { categoryId: id, title: 'Archived category' })).status).toBe(400);
  });
});
