// The first industrial pilot, end to end (owner's brief "Phase 6: Industrial Marketplace Pilot Readiness", 26 Nov 2026;
// docs/marketplace/PILOT-2026-11-26.md): a first-time supplier registers and publishes a free profile; a first-time buyer
// finds it in the public search, opens its public profile and sends it a free request for quotation with a drawing; the
// supplier opens the drawing (only after the malware scan, through a single-use link of its own) and quotes with a
// document; the buyer compares and records the outcome, and the transaction stays between them. Along the way: another
// business sees nothing, a read-only member cannot quote, uploads are refused by content and size, every opening and
// refusal is in the access log, the history records each step, and nothing is ever charged.
import { SELF, env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { signup } from './helpers';
import { approve, flag, join, marketplaceOn, mk, pdf, readySupplier, registered, scanClean, staff, upload } from './marketplace-helpers';

const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
const pub = (path: string) => `/api/marketplace-public${path}`;

// CAD Automation's malware scanner, as in test/verification.test.ts: the client cad's credentials.
const CAD_AUTH = `Basic ${btoa('cad:test-cad-status-secret')}`;
const scanCall = (path: 'next' | 'result', body?: unknown) =>
  SELF.fetch(`http://example.com/api/id/scan/${path}`, { method: 'POST', headers: { Authorization: CAD_AUTH, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
const sha256Of = async (bytes: Uint8Array) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map((b) => b.toString(16).padStart(2, '0')).join('');
async function scanUntil(id: string, verdict: 'clean' | 'infected') {
  for (let i = 0; i < 60; i++) {
    const r = await scanCall('next');
    if (r.status === 204) throw new Error(`document ${id} was never handed out`);
    const got = r.headers.get('X-Scan-Id')!;
    const sha = await sha256Of(new Uint8Array(await r.arrayBuffer()));
    const mine = got === id;
    expect((await scanCall('result', { id: got, sha256: sha, verdict: mine ? verdict : 'clean', signature: mine && verdict === 'infected' ? 'Eicar-Test-Signature' : '', engine: 'ClamAV' })).status).toBe(200);
    if (mine) return;
  }
  throw new Error('too many documents waiting');
}


describe('the industrial pilot, end to end', () => {
  it('takes a new supplier to a listed profile, a new buyer to a quotation, and keeps every document and record where it belongs', async () => {
    await marketplaceOn();
    await flag('marketplace_public', 'on');
    const admin = await staff('Pilot Admin', ['marketplace_admin']);

    // ---- a first-time supplier: register, describe, list, add a document, submit
    const so = await signup('Pilot Supplier Owner');
    const sco = await registered(so, 'Pilot Precision');
    await readySupplier(so, sco, 'Pilot Precision', { submit: false, state: 'VIC', suburb: 'Dandenong' });
    const listing = (await so.json('POST', mk(sco, '/listings'), { kind: 'service', title: 'Five-axis machining', summary: 'Short runs in aluminium and stainless', categoryId: 'cnc-milling' })).listing;
    await so.json('POST', mk(sco, `/listings/${listing.id}/publish`), {});
    // uploads: content decides, not the name; size is capped
    const exe = new File([new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x03])], 'insurance.pdf', { type: 'application/pdf' });
    expect((await upload(so, mk(sco, '/evidence'), { kind: 'insurance', title: 'Renamed program' }, exe)).status).toBe(400);
    const svg = new File(['<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'], 'cert.svg', { type: 'image/svg+xml' });
    expect((await upload(so, mk(sco, '/evidence'), { kind: 'certificate', title: 'An image with a script' }, svg)).status).toBe(400);
    const big = new File([new Uint8Array(10 * 1024 * 1024 + 1).fill(0x25)], 'big.pdf', { type: 'application/pdf' });
    expect((await upload(so, mk(sco, '/evidence'), { kind: 'insurance', title: 'Too big' }, big)).status).toBe(400);
    expect((await upload(so, mk(sco, '/evidence'), { kind: 'insurance', title: 'Public liability', issuer: 'Insurer Pty Ltd', expiresOn: day(300) }, pdf('liability.pdf', 'PRIVATE-POLICY-NUMBER'))).status).toBe(201);
    await so.json('POST', mk(sco, '/submit'), {});
    // not listed until BIZOMAT approves
    expect((await so.req('GET', pub('/suppliers/pilot-precision'))).status).toBe(404);
    await approve(admin, sco);
    const slug = (await so.json('GET', mk(sco))).supplier.slug as string;

    // ---- a first-time buyer: finds it in the public search, reads the profile
    const bo = await signup('Pilot Buyer Owner');
    const bco = await registered(bo, 'Pilot Conveyors');
    const found = await bo.json('GET', pub(`/suppliers?q=${encodeURIComponent('five-axis machining')}&state=VIC`));
    expect(found.results.map((r: any) => r.slug)).toContain(slug);
    const profile = await bo.json('GET', pub(`/suppliers/${slug}`));
    expect(profile.listings.map((l: any) => l.title)).toContain('Five-axis machining');
    const shown = JSON.stringify(profile);
    for (const secret of ['7 Secret Lane', 'PRIVATE-POLICY-NUMBER', 'liability.pdf', 'file_key', 'evidence/']) expect(shown, secret).not.toContain(secret);
    expect(profile.disclaimer).toMatch(/does not certify/);

    // ---- the buyer's free request with a drawing, to the supplier chosen on its profile (?supplier=<slug>)
    const rfq = (
      await bo.json('POST', mk(bco, '/rfqs'), {
        title: 'Conveyor end brackets',
        description: 'Brackets for a conveyor upgrade',
        categoryId: 'cnc-milling',
        deliverySuburb: 'Geelong',
        deliveryState: 'VIC',
        requiredBy: day(40),
        replyBy: day(14),
        lines: [{ item: 'End bracket', material: '6061-T6', process: 'CNC milling', quantity: 120, uom: 'each' }],
      })
    ).rfq;
    await bo.json('PUT', mk(bco, `/rfqs/${rfq.id}/suppliers`), { suppliers: [slug] });
    const drawing = await upload(bo, mk(bco, `/rfqs/${rfq.id}/files`), { kind: 'drawing', title: 'Bracket drawing rev B' }, pdf('bracket-revB.pdf', 'DRAWING-BYTES'));
    expect(drawing.status).toBe(201);
    const fileId = ((await drawing.json()) as any).file.id as string;
    const sent = await bo.json('POST', mk(bco, `/rfqs/${rfq.id}/submit`), {});
    expect(sent.rfq.status).toBe('sent');

    // ---- the supplier: told in the ERP, sees the request, cannot open the drawing before the scan
    const alert = await env.DB.prepare("SELECT 1 FROM erp_alerts WHERE company_id = ? AND kind = 'marketplace' AND record_id = ?").bind(sco, rfq.id).first();
    expect(alert).toBeTruthy();
    const inv = await so.json('GET', mk(sco, `/invitations/${rfq.id}`));
    expect(inv.lines).toHaveLength(1);
    const before = await so.req('POST', mk(sco, `/invitations/${rfq.id}/files/${fileId}/link`), {});
    expect(before.status).toBe(409);
    await scanClean(bco);
    const link = await so.json('POST', mk(sco, `/invitations/${rfq.id}/files/${fileId}/link`), {});
    const doc = await so.req('GET', link.url);
    expect(doc.status).toBe(200);
    expect(doc.headers.get('content-disposition')).toMatch(/attachment/);
    expect(await doc.text()).toContain('DRAWING-BYTES');
    // the link is single use and personal
    expect((await so.req('GET', link.url)).status).toBe(404);
    const link2 = await so.json('POST', mk(sco, `/invitations/${rfq.id}/files/${fileId}/link`), {});
    const stranger = await signup('Pilot Stranger');
    expect((await stranger.req('GET', link2.url)).status).toBe(404);

    // ---- another business sees nothing of it
    const oco = await registered(stranger, 'Pilot Elsewhere');
    expect((await stranger.req('GET', mk(oco, `/rfqs/${rfq.id}`))).status).toBe(404);
    expect((await stranger.req('GET', mk(oco, `/invitations/${rfq.id}`))).status).toBe(404);
    expect((await stranger.req('POST', mk(oco, `/invitations/${rfq.id}/files/${fileId}/link`), {})).status).toBe(404);
    // not a member of the buyer or the supplier: refused (404 does not even confirm the company's records exist)
    expect([403, 404]).toContain((await stranger.req('GET', mk(bco, `/rfqs/${rfq.id}`))).status);
    expect([403, 404]).toContain((await stranger.req('GET', mk(sco))).status);

    // ---- a read-only member of the supplier sees the request and cannot quote
    const ro = await signup('Pilot Read Only');
    await join(so, sco, ro, 'read_only');
    expect((await ro.req('GET', mk(sco, `/invitations/${rfq.id}`))).status).toBe(200);
    const lineId = inv.lines[0].id as string;
    const quoteBody = { totalCents: 384_000, currency: 'AUD', priceBasis: 'Total for 120, ex GST', validUntil: day(30), deliveryDays: 15, deliveryEstimate: 'Three weeks', exclusions: 'Freight', assumptions: 'Drawing rev B', lines: [{ lineId, unitPriceCents: 3200 }] };
    expect((await ro.req('POST', mk(sco, `/invitations/${rfq.id}/quotes`), quoteBody)).status).toBe(403);

    // ---- the supplier quotes, with its own quotation document
    await so.json('POST', mk(sco, `/invitations/${rfq.id}/respond`), { action: 'accept' });
    const q = await so.json('POST', mk(sco, `/invitations/${rfq.id}/quotes`), quoteBody);
    expect(q.quote).toMatchObject({ version: 1, status: 'current', totalCents: 384_000 });
    expect((await upload(so, mk(sco, `/invitations/${rfq.id}/files`), { kind: 'quote_document', title: 'Quotation Q-1' }, pdf('quote.pdf', 'QUOTE-BYTES'))).status).toBe(201);
    // the quotation document is the supplier's own record: it is stored and scanned under the supplier's company
    await scanClean(sco);

    // ---- the buyer compares, opens the quotation document, records the outcome; the deal is agreed directly
    const cmp = await bo.json('GET', mk(bco, `/rfqs/${rfq.id}/comparison`));
    expect(cmp.rows.find((r: any) => r.supplierCompanyId === sco).quote.totalCents).toBe(384_000);
    expect(cmp.disclaimer).toMatch(/pay each other directly/);
    const files = (await bo.json('GET', mk(bco, `/rfqs/${rfq.id}`))).files as any[];
    const qd = files.find((f: any) => f.kind === 'quote_document');
    const qlink = await bo.json('POST', mk(bco, `/rfqs/${rfq.id}/files/${qd.id}/link`), {});
    expect(await (await bo.req('GET', qlink.url)).text()).toContain('QUOTE-BYTES');
    await bo.json('POST', mk(bco, `/rfqs/${rfq.id}/outcome`), { outcome: 'awarded', supplierCompanyId: sco, note: 'Order placed with the supplier directly' });
    expect((await bo.json('POST', mk(bco, `/rfqs/${rfq.id}/close`), {})).rfq.status).toBe('closed');

    // ---- the record: history of each step, every document opening and refusal, no payment of any kind
    const acts = (await env.DB.prepare("SELECT action FROM mkt_events WHERE company_id IN (?, ?) ORDER BY created_at, rowid").bind(sco, bco).all<{ action: string }>()).results.map((e) => e.action);
    for (const a of ['supplier.registered', 'evidence.uploaded', 'supplier.submitted', 'supplier.approved', 'rfq.created', 'rfq.suppliers_chosen', 'rfq.document_added', 'rfq.sent', 'rfq.supplier_accepted', 'rfq.quote_submitted', 'rfq.outcome', 'rfq.closed']) expect(acts, a).toContain(a);
    const access = (await env.DB.prepare('SELECT actor_role, action FROM mkt_file_access WHERE file_id = ? ORDER BY created_at, rowid').bind(fileId).all<{ actor_role: string; action: string }>()).results.map((r) => `${r.actor_role}:${r.action}`);
    expect(access).toEqual(expect.arrayContaining(['supplier:link', 'supplier:download', 'unknown:denied']));
    for (const t of ['billing_subscriptions', 'billing_customers']) {
      const exists = await env.DB.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").bind(t).first();
      if (exists) expect(Number((await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first<any>()).n), t).toBe(0);
    }
    await flag('marketplace_public', 'off');
  });

  it('sends RFQ drawings through the real scan queue: an infected one is deleted and never opens, a clean one opens', async () => {
    await marketplaceOn();
    const admin = await staff('Scan Admin', ['marketplace_admin']);
    const so = await signup('Scan Supplier Owner');
    const sco = await registered(so, 'Scan Machining');
    await readySupplier(so, sco, 'Scan Machining');
    await approve(admin, sco);
    const slug = (await so.json('GET', mk(sco))).supplier.slug as string;
    const bo = await signup('Scan Buyer Owner');
    const bco = await registered(bo, 'Scan Conveyors');
    const rfq = (await bo.json('POST', mk(bco, '/rfqs'), { title: 'Scanned drawings', description: 'Two drawings', requiredBy: day(40), replyBy: day(14), lines: [{ item: 'Plate', quantity: 10 }] })).rfq;
    await bo.json('PUT', mk(bco, `/rfqs/${rfq.id}/suppliers`), { suppliers: [slug] });
    const add = async (name: string) => ((await (await upload(bo, mk(bco, `/rfqs/${rfq.id}/files`), { kind: 'drawing', title: name }, pdf(`${name}.pdf`, name))).json()) as any).file.id as string;
    const bad = await add('infected-drawing');
    const good = await add('clean-drawing');
    await bo.json('POST', mk(bco, `/rfqs/${rfq.id}/submit`), {});
    const docOf = async (fid: string) => (await env.DB.prepare('SELECT d.id, d.file_key FROM mkt_rfq_files f JOIN company_evidence d ON d.id = f.document_id WHERE f.id = ?').bind(fid).first<{ id: string; file_key: string }>())!;
    // with scanning off, nothing is handed out and nothing opens
    await flag('evidence_scanning', 'off');
    expect((await scanCall('next')).status).toBe(204);
    expect((await so.req('POST', mk(sco, `/invitations/${rfq.id}/files/${good}/link`), {})).status).toBe(409);
    // scanning on: the scanner takes each from the queue with CAD's credentials
    await flag('evidence_scanning', 'on');
    const b = await docOf(bad);
    const g = await docOf(good);
    await scanUntil(b.id, 'infected');
    await scanUntil(g.id, 'clean');
    const refused = await so.req('POST', mk(sco, `/invitations/${rfq.id}/files/${bad}/link`), {});
    expect(refused.status).toBe(409);
    expect(((await refused.json()) as any).details.scanStatus).toBe('infected');
    expect(await env.FILES.get(b.file_key)).toBeNull();
    const link = await so.json('POST', mk(sco, `/invitations/${rfq.id}/files/${good}/link`), {});
    expect(await (await so.req('GET', link.url)).text()).toContain('clean-drawing');
    // anyone else asking the queue is refused
    const wrong = await SELF.fetch('http://example.com/api/id/scan/next', { method: 'POST', headers: { Authorization: `Basic ${btoa('cad:wrong-secret')}` } });
    expect(wrong.status).toBe(401);
    await flag('evidence_scanning', 'off');
  });
});
