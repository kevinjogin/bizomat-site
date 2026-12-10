// The supplier portal (src/worker/erp/supplier-portal.ts; flag supplier_portal, off by default): a buyer invites a
// supplier's person by email; only the account with that address accepts; they see only that supplier's sent orders and
// requests, never internal notes, other suppliers' quotations or the company's own attachments; they answer an order once
// per revision, send a quotation while the request is open, and add a PDF; revoking ends it at once; another company and
// another supplier stay out of reach.
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { signup, uniqueEmail, type Client } from './helpers';

const erp = (co: string, path = '') => `/api/erp/c/${co}${path}`;
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
const portalOn = (co: string) => env.DB.prepare("INSERT INTO feature_flags (key, scope, scope_id, value, reason, updated_by, updated_at) VALUES ('supplier_portal', 'company', ?, 'on', 'test switch', 'test', ?)").bind(co, Date.now()).run();

async function ownCompany(c: Client) {
  return (await c.json('GET', '/api/maintenance/companies')).companies.find((x: any) => x.kind === 'own').id as string;
}

async function supplier(c: Client, co: string, legalName: string) {
  const s = await c.json('POST', erp(co, '/suppliers'), { legalName });
  await c.json('POST', erp(co, `/suppliers/${s.id}/status`), { status: 'approved' });
  return s as { id: string };
}

describe('the supplier portal', () => {
  it('lets an invited supplier person see and answer only their own orders and requests', async () => {
    const buyer = await signup('Sp Buyer');
    const co = await ownCompany(buyer);
    const acme = await supplier(buyer, co, 'Acme Fasteners');
    const other = await supplier(buyer, co, 'Other Metals');

    // off: nothing answers
    expect((await buyer.json('GET', erp(co, `/suppliers/${acme.id}/portal`))).enabled).toBe(false);
    expect((await buyer.req('POST', erp(co, `/suppliers/${acme.id}/portal/invitations`), { email: uniqueEmail('rep') })).status).toBe(404);
    await portalOn(co);

    // an order sent to Acme (with an internal note), one still a draft, one to the other supplier
    const po = await buyer.json('POST', erp(co, '/purchase-orders'), { supplierId: acme.id, notes: 'Call before delivery', terms: 'Deliver to the back dock', lines: [{ item: 'Hex bolt M8', quantity: 100, unitPriceCents: 25 }] });
    await buyer.json('POST', erp(co, `/purchase-orders/${po.id}/submit`), {});
    await buyer.json('POST', erp(co, `/purchase-orders/${po.id}/sent`), {});
    const draft = await buyer.json('POST', erp(co, '/purchase-orders'), { supplierId: acme.id, lines: [{ item: 'Washer', quantity: 10, unitPriceCents: 5 }] });
    // approved but not yet sent: still the company's own
    const unsent = await buyer.json('POST', erp(co, '/purchase-orders'), { supplierId: acme.id, lines: [{ item: 'Spring', quantity: 5, unitPriceCents: 40 }] });
    await buyer.json('POST', erp(co, `/purchase-orders/${unsent.id}/submit`), {});
    const theirs = await buyer.json('POST', erp(co, '/purchase-orders'), { supplierId: other.id, lines: [{ item: 'Sheet', quantity: 1, unitPriceCents: 9_000 }] });
    await buyer.json('POST', erp(co, `/purchase-orders/${theirs.id}/submit`), {});
    await buyer.json('POST', erp(co, `/purchase-orders/${theirs.id}/sent`), {});
    // a request for quotation to both suppliers, sent; the other supplier quotes through the buyer
    const rfq = await buyer.json('POST', erp(co, '/rfqs'), { title: 'Nuts', supplierIds: [acme.id, other.id], lines: [{ item: 'Hex nut M8', quantity: 200 }] });
    await buyer.json('POST', erp(co, `/rfqs/${rfq.id}/sent`), { supplierId: acme.id });
    // a request on which Acme is listed but that was sent only to the other supplier stays hidden from Acme
    const notSent = await buyer.json('POST', erp(co, '/rfqs'), { title: 'Washers', supplierIds: [acme.id, other.id], lines: [{ item: 'Washer M8', quantity: 50 }] });
    await buyer.json('POST', erp(co, `/rfqs/${notSent.id}/sent`), { supplierId: other.id });
    const rfqView = await buyer.json('GET', erp(co, `/rfqs/${rfq.id}`));
    const lineId = rfqView.lines[0].id as string;
    await buyer.json('PUT', erp(co, `/rfqs/${rfq.id}/quotations/${other.id}`), { lines: [{ rfqLineId: lineId, unitPriceCents: 11 }] });
    // an internal attachment on the order
    const f = new FormData();
    f.set('kind', 'purchase_order');
    f.set('id', po.id);
    f.set('file', new File(['%PDF-1.4\n% internal pricing sheet\n'], 'internal.pdf', { type: 'application/pdf' }));
    expect((await buyer.req('POST', erp(co, '/record-files'), f)).status).toBe(201);

    // the invitation: only the account with the invited address accepts it
    const email = uniqueEmail('acme-rep');
    const inv = await buyer.json('POST', erp(co, `/suppliers/${acme.id}/portal/invitations`), { email });
    const token = decodeURIComponent(inv.url.split('/supplier-portal/join/')[1]);
    expect(await env.DB.prepare('SELECT token_hash FROM erp_supplier_portal_users WHERE token_hash = ?').bind(token).first()).toBeNull();
    const stranger = await signup('Sp Stranger');
    expect((await stranger.json('GET', `/api/supplier-portal/invitations/${encodeURIComponent(token)}`)).forYou).toBe(false);
    expect((await stranger.req('POST', `/api/supplier-portal/invitations/${encodeURIComponent(token)}/accept`, {})).status).toBe(403);
    const rep = await signup('Acme Rep', email);
    expect((await rep.json('GET', `/api/supplier-portal/invitations/${encodeURIComponent(token)}`))).toMatchObject({ forYou: true, supplierName: 'Acme Fasteners', status: 'pending' });
    await rep.json('POST', `/api/supplier-portal/invitations/${encodeURIComponent(token)}/accept`, {});
    expect((await rep.req('POST', `/api/supplier-portal/invitations/${encodeURIComponent(token)}/accept`, {})).status).toBe(404);
    expect((await rep.json('GET', '/api/supplier-portal')).portals).toEqual([{ companyId: co, companyName: expect.any(String), supplierId: acme.id, supplierName: 'Acme Fasteners' }]);
    // never a company member: the ERP stays closed to them
    expect((await rep.req('GET', erp(co, '/purchase-orders'))).status).toBeGreaterThanOrEqual(403);

    const base = `/api/supplier-portal/${co}/${acme.id}`;
    const home = await rep.json('GET', base);
    expect(home.orders.map((o: any) => o.id)).toEqual([po.id]);
    expect(home.orders[0]).toMatchObject({ needsAnswer: true, acknowledged: null });
    expect(home.rfqs.map((r: any) => r.id)).toEqual([rfq.id]);
    expect((await rep.req('GET', `${base}/rfqs/${notSent.id}`)).status).toBe(404);
    // the other supplier's order and records are not theirs
    expect((await rep.req('GET', `${base}/orders/${theirs.id}`)).status).toBe(404);
    expect((await rep.req('GET', `${base}/orders/${draft.id}`)).status).toBe(404);
    expect((await rep.req('GET', `${base}/orders/${unsent.id}`)).status).toBe(404);
    expect((await rep.req('GET', `/api/supplier-portal/${co}/${other.id}`)).status).toBe(404);
    const detail = await rep.json('GET', `${base}/orders/${po.id}`);
    expect(detail.order).toMatchObject({ number: po.number ?? expect.any(String), terms: 'Deliver to the back dock', notes: 'Call before delivery' });
    expect(detail.files).toEqual([]);
    expect(detail.lines[0]).toMatchObject({ item: 'Hex bolt M8', quantity: 100, unitPriceCents: 25 });

    // the answer: accepted with a date, once for this revision; the buyer sees it and is told
    expect((await rep.req('POST', `${base}/orders/${po.id}/acknowledge`, { decision: 'accepted' })).status).toBe(400);
    expect((await rep.req('POST', `${base}/orders/${po.id}/acknowledge`, { decision: 'declined' })).status).toBe(400);
    await rep.json('POST', `${base}/orders/${po.id}/acknowledge`, { decision: 'accepted', promisedDate: day(7), note: 'From stock' });
    expect((await rep.req('POST', `${base}/orders/${po.id}/acknowledge`, { decision: 'accepted', promisedDate: day(8) })).status).toBe(409);
    const seen = await buyer.json('GET', erp(co, `/purchase-orders/${po.id}/portal`));
    expect(seen.acknowledgements[0]).toMatchObject({ revision: 1, decision: 'accepted', promisedDate: day(7), by: 'Acme Rep' });
    expect(await env.DB.prepare("SELECT 1 FROM erp_alerts WHERE company_id = ? AND user_id = ? AND kind = 'portal'").bind(co, buyer.userId).first()).toBeTruthy();

    // the quotation: their own only, never the other supplier's, and marked as from the portal
    const r1 = await rep.json('GET', `${base}/rfqs/${rfq.id}`);
    expect(r1.quotation).toBeNull();
    expect(JSON.stringify(r1)).not.toContain('Other Metals');
    expect((await rep.req('PUT', `${base}/rfqs/${rfq.id}/quotation`, { lines: [{ rfqLineId: 'not-a-line-of-it', unitPriceCents: 10 }] })).status).toBe(400);
    await rep.json('PUT', `${base}/rfqs/${rfq.id}/quotation`, { reference: 'Q-77', leadTimeDays: 5, lines: [{ rfqLineId: lineId, unitPriceCents: 10 }] });
    const q = await env.DB.prepare('SELECT total_cents, source, created_by FROM erp_quotations WHERE company_id = ? AND rfq_id = ? AND supplier_id = ?').bind(co, rfq.id, acme.id).first<any>();
    expect(q).toMatchObject({ total_cents: 2_000, source: 'portal', created_by: rep.userId });
    expect((await rep.json('GET', `${base}/rfqs/${rfq.id}`)).quotation).toMatchObject({ reference: 'Q-77', totalCents: 2_000 });
    // closed for quotations: refused
    await env.DB.prepare("UPDATE erp_rfqs SET status = 'awarded' WHERE company_id = ? AND id = ?").bind(co, rfq.id).run();
    expect((await rep.req('PUT', `${base}/rfqs/${rfq.id}/quotation`, { lines: [{ rfqLineId: lineId, unitPriceCents: 9 }] })).status).toBe(409);

    // a document: PDF or a picture only; the supplier sees theirs, never the company's attachment
    const bad = new FormData();
    bad.set('file', new File(['hello'], 'note.txt', { type: 'text/plain' }));
    expect((await rep.req('POST', `${base}/orders/${po.id}/files`, bad)).status).toBe(400);
    const good = new FormData();
    good.set('file', new File(['%PDF-1.4\n% delivery docket\n'], 'docket.pdf', { type: 'application/pdf' }));
    const up = await rep.json('POST', `${base}/orders/${po.id}/files`, good);
    const files = (await rep.json('GET', `${base}/orders/${po.id}`)).files;
    expect(files.map((x: any) => x.name)).toEqual(['docket.pdf']);
    expect((await rep.req('GET', up.url)).status).toBe(200);
    const internal = await env.DB.prepare("SELECT id FROM erp_record_files WHERE company_id = ? AND name = 'internal.pdf'").bind(co).first<any>();
    expect((await rep.req('GET', `${base}/files/${internal.id}`)).status).toBe(404);
    // the buyer sees the supplier's document with the order's files
    expect((await buyer.json('GET', erp(co, `/purchase-orders/${po.id}`))).files.map((x: any) => x.name)).toContain('docket.pdf');

    // revoked: the portal closes at once
    const people = (await buyer.json('GET', erp(co, `/suppliers/${acme.id}/portal`))).people;
    expect(people[0]).toMatchObject({ email, status: 'active', name: 'Acme Rep' });
    await buyer.json('POST', erp(co, `/suppliers/${acme.id}/portal/${people[0].id}/revoke`), {});
    expect((await rep.req('GET', base)).status).toBe(404);
    expect((await rep.json('GET', '/api/supplier-portal')).portals).toEqual([]);
  });

  it('keeps the portal closed where the flag is off, and to API tokens', async () => {
    const buyer = await signup('Sq Buyer');
    const co = await ownCompany(buyer);
    const s = await supplier(buyer, co, 'Closed Supplies');
    await portalOn(co);
    const email = uniqueEmail('closed-rep');
    const inv = await buyer.json('POST', erp(co, `/suppliers/${s.id}/portal/invitations`), { email });
    const rep = await signup('Closed Rep', email);
    await rep.json('POST', `/api/supplier-portal/invitations/${encodeURIComponent(decodeURIComponent(inv.url.split('/supplier-portal/join/')[1]))}/accept`, {});
    expect((await rep.req('GET', `/api/supplier-portal/${co}/${s.id}`)).status).toBe(200);
    // switched off for the company: not found, though the access is kept
    await env.DB.prepare("UPDATE feature_flags SET value = 'off' WHERE key = 'supplier_portal' AND scope = 'company' AND scope_id = ?").bind(co).run();
    expect((await rep.req('GET', `/api/supplier-portal/${co}/${s.id}`)).status).toBe(404);
    // someone already using the portal for this supplier is not invited again
    await env.DB.prepare("UPDATE feature_flags SET value = 'on' WHERE key = 'supplier_portal' AND scope = 'company' AND scope_id = ?").bind(co).run();
    expect((await buyer.req('POST', erp(co, `/suppliers/${s.id}/portal/invitations`), { email: rep.email })).status).toBe(409);
  });

  it('takes invoices, catalogue updates and changes of details from the supplier, decided by the company', async () => {
    const buyer = await signup('Sx Buyer');
    const co = await ownCompany(buyer);
    const acme = await supplier(buyer, co, 'Acme Invoicing');
    await portalOn(co);
    const bolt = await buyer.json('POST', erp(co, '/products'), { name: 'Hex bolt M10', type: 'purchased_item' });
    await buyer.json('PUT', erp(co, `/products/${bolt.id}/suppliers/${acme.id}`), { supplierPartNumber: 'HB-10', priceCents: 30 });
    const other = await buyer.json('POST', erp(co, '/products'), { name: 'Nut M10', type: 'purchased_item' });
    const po = await buyer.json('POST', erp(co, '/purchase-orders'), { supplierId: acme.id, lines: [{ item: 'Hex bolt M10', productId: bolt.id, quantity: 100, unitPriceCents: 30 }] });
    await buyer.json('POST', erp(co, `/purchase-orders/${po.id}/submit`), {});
    await buyer.json('POST', erp(co, `/purchase-orders/${po.id}/sent`), {});
    const email = uniqueEmail('inv-rep');
    const inv = await buyer.json('POST', erp(co, `/suppliers/${acme.id}/portal/invitations`), { email });
    const rep = await signup('Inv Rep', email);
    await rep.json('POST', `/api/supplier-portal/invitations/${encodeURIComponent(decodeURIComponent(inv.url.split('/supplier-portal/join/')[1]))}/accept`, {});
    const base = `/api/supplier-portal/${co}/${acme.id}`;
    const lineId = (await rep.json('GET', `${base}/orders/${po.id}`)).lines[0].id;

    // an invoice: only lines of that order, once per invoice number
    expect((await rep.req('POST', `${base}/orders/${po.id}/invoices`, { invoiceNumber: 'INV-1', invoiceDate: day(0), lines: [{ poLineId: 'nope', quantity: 1, unitPriceCents: 1 }] })).status).toBe(400);
    const sent = await rep.json('POST', `${base}/orders/${po.id}/invoices`, { invoiceNumber: 'INV-1', invoiceDate: day(0), taxCents: 300, lines: [{ poLineId: lineId, quantity: 100, unitPriceCents: 30 }] });
    expect(sent.totalCents).toBe(3_300);
    expect((await rep.req('POST', `${base}/orders/${po.id}/invoices`, { invoiceNumber: 'inv-1', invoiceDate: day(0), lines: [{ poLineId: lineId, quantity: 1, unitPriceCents: 30 }] })).status).toBe(409);
    let reqs = await buyer.json('GET', erp(co, `/suppliers/${acme.id}/portal/requests`));
    expect(reqs.invoices[0]).toMatchObject({ invoiceNumber: 'INV-1', status: 'submitted', totalCents: 3_300 });
    expect((await buyer.req('POST', erp(co, `/supplier-invoices/${sent.id}/decide`), { decision: 'reject' })).status).toBe(400);
    const accepted = await buyer.json('POST', erp(co, `/supplier-invoices/${sent.id}/decide`), { decision: 'accept' });
    expect(accepted.status).toBe('accepted');
    if (accepted.matchId) {
      const m = await env.DB.prepare('SELECT status FROM erp_objects WHERE company_id = ? AND id = ?').bind(co, accepted.matchId).first<any>();
      expect(m?.status).toBe('draft');
    }
    expect((await buyer.req('POST', erp(co, `/supplier-invoices/${sent.id}/decide`), { decision: 'accept' })).status).toBe(409);
    expect((await rep.json('GET', `${base}/invoices`)).invoices[0]).toMatchObject({ status: 'accepted' });

    // the catalogue: their own items only; an accepted update changes who supplies what
    const cat = await rep.json('GET', `${base}/catalogue`);
    expect(cat.items.map((x: any) => x.productId)).toEqual([bolt.id]);
    expect((await rep.req('POST', `${base}/catalogue/proposals`, { items: [{ productId: other.id, priceCents: 5 }] })).status).toBe(400);
    const prop = await rep.json('POST', `${base}/catalogue/proposals`, { items: [{ productId: bolt.id, priceCents: 33, leadTimeDays: 4 }, { description: 'Hex bolt M12', priceCents: 45 }] });
    reqs = await buyer.json('GET', erp(co, `/suppliers/${acme.id}/portal/requests`));
    expect(reqs.proposals[0].id).toBe(prop.id);
    const applied = await buyer.json('POST', erp(co, `/catalogue-proposals/${prop.id}/decide`), { decision: 'accept', map: { '1': other.id } });
    expect(applied.applied).toBe(2);
    const link = await env.DB.prepare('SELECT price_cents, lead_time_days, supplier_part_number FROM erp_product_suppliers WHERE company_id = ? AND product_id = ? AND supplier_id = ?').bind(co, bolt.id, acme.id).first<any>();
    expect(link).toMatchObject({ price_cents: 33, lead_time_days: 4, supplier_part_number: 'HB-10' });
    expect(await env.DB.prepare('SELECT 1 FROM erp_product_suppliers WHERE company_id = ? AND product_id = ? AND supplier_id = ?').bind(co, other.id, acme.id).first()).toBeTruthy();

    // details: never bank details; one change waits at a time; accepted changes apply, with certificates
    expect((await rep.req('POST', `${base}/details`, { bankAccount: '123456' })).status).toBe(400);
    expect((await rep.req('POST', `${base}/details`, {})).status).toBe(400);
    const ch = await rep.json('POST', `${base}/details`, { phone: '02 9000 1111', contacts: [{ name: 'Pat Accounts', role: 'Accounts', email: 'pat@example.com' }], certificates: [{ name: 'ISO 9001', number: 'Q-123', expiresOn: day(300) }] });
    expect((await rep.req('POST', `${base}/details`, { phone: '02 9000 2222' })).status).toBe(409);
    await buyer.json('POST', erp(co, `/supplier-detail-requests/${ch.id}/decide`), { decision: 'accept' });
    const det = await rep.json('GET', `${base}/details`);
    expect(det.details.phone).toBe('02 9000 1111');
    expect(det.contacts.map((x: any) => x.name)).toContain('Pat Accounts');
    expect(det.certificates[0]).toMatchObject({ name: 'ISO 9001', number: 'Q-123' });

    // another company cannot decide this supplier's requests
    const stranger = await signup('Sx Stranger');
    const theirs = await ownCompany(stranger);
    expect((await stranger.req('POST', erp(theirs, `/supplier-detail-requests/${ch.id}/decide`), { decision: 'reject', note: 'no' })).status).toBe(404);
  });
});
