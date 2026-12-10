// The supplier portal (src/worker/erp/supplier-portal.ts; flag supplier_portal): for buyers, the portal panel of a
// supplier (invite one of the supplier's people by email, see who uses it, end their access) and the supplier's answers
// on a purchase order; for a supplier's own people, their portal at /erp/supplier-portal: the orders and requests for
// quotation of that supplier in that company, the answer to an order, a quotation and documents. The server decides
// every permission; these screens only show what it sends.
import { useState } from 'react';
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errorMessage, get, post, put } from '../../lib/api';
import { appUrl } from '../../lib/base';
import { usePageTitle } from '../../lib/hooks';
import { Icon } from '../../components/ui/Icon';
import { EmptyState, ErrorBox, Loading, PageHeader } from '../../components/ui/ui';
import { useToast } from '../../components/ui/overlays';
import { Section } from './common';
import { erpPath, money } from './api';

// ------------------------------------------------------------------ for buyers

interface PortalPerson {
  id: string;
  email: string;
  status: 'invited' | 'active' | 'revoked';
  name: string | null;
  invitedAt: number;
  acceptedAt: number | null;
  expired: boolean;
}

export function SupplierPortalPanel({ companyId, supplierId, canEdit }: { companyId: string; supplierId: string; canEdit: boolean }) {
  const key = ['erp', companyId, 'supplier-portal', supplierId];
  const q = useQuery({ queryKey: key, queryFn: () => get<{ enabled: boolean; people: PortalPerson[] }>(erpPath(companyId, `/suppliers/${supplierId}/portal`)), retry: false });
  const qc = useQueryClient();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [link, setLink] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!q.data?.enabled) return null;
  const invite = async () => {
    setBusy(true);
    try {
      const r = await post<{ url: string; delivery: string; people: PortalPerson[] }>(erpPath(companyId, `/suppliers/${supplierId}/portal/invitations`), { email });
      qc.setQueryData(key, { enabled: true, people: r.people });
      setLink(r.url);
      setEmail('');
      toast(r.delivery === 'queued' ? 'Invitation sent' : 'Invitation made: send the link');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  const revoke = async (p: PortalPerson) => {
    try {
      const r = await post<{ people: PortalPerson[] }>(erpPath(companyId, `/suppliers/${supplierId}/portal/${p.id}/revoke`), {});
      qc.setQueryData(key, { enabled: true, people: r.people });
      toast(`Access of ${p.email} ended`);
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  return (
    <Section title="Supplier portal">
      <p className="muted small">The supplier’s own people, signed in with their own BIZOMAT account, see this supplier’s sent purchase orders and requests for quotation, answer orders, send quotations and add documents. They never see anything else of the company.</p>
      {q.data.people.length ? (
        <ul className="erp-list small">
          {q.data.people.map((p) => (
            <li key={p.id}>
              {p.name ? `${p.name}, ` : ''}{p.email} <span className="badge">{p.status === 'invited' ? (p.expired ? 'Invitation ended' : 'Invited') : p.status === 'active' ? 'Uses the portal' : 'Access ended'}</span>
              {canEdit && p.status !== 'revoked' ? <button className="btn sm ghost" onClick={() => void revoke(p)}>End access</button> : null}
            </li>
          ))}
        </ul>
      ) : <p className="muted small">Nobody uses the portal for this supplier yet.</p>}
      {canEdit ? (
        <div className="row wrap">
          <div className="field grow"><label htmlFor="sp-email">Invite by email</label><input id="sp-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@supplier.com" /></div>
          <button className="btn" disabled={busy || !email.includes('@')} onClick={() => void invite()}><Icon name="mail" /> Invite</button>
        </div>
      ) : null}
      {link ? <p className="small">Link for the invited person (it works for 14 days, once): <code>{link}</code></p> : null}
    </Section>
  );
}

export function PoPortalAnswers({ companyId, poId }: { companyId: string; poId: string }) {
  const q = useQuery({ queryKey: ['erp', companyId, 'po-portal', poId], queryFn: () => get<{ enabled: boolean; acknowledgements: { revision: number; decision: string; promisedDate: string | null; note: string; by: string | null; at: number }[] }>(erpPath(companyId, `/purchase-orders/${poId}/portal`)), retry: false });
  if (!q.data?.enabled) return null;
  return (
    <Section title="The supplier’s answer">
      {q.data.acknowledgements.length ? (
        <ul className="erp-list small">
          {q.data.acknowledgements.map((k) => (
            <li key={k.revision}>
              Revision {k.revision}: <strong>{k.decision === 'accepted' ? `Accepted, delivery promised for ${k.promisedDate}` : 'Declined'}</strong>{k.note ? `: ${k.note}` : ''} <span className="muted">({k.by ?? 'the supplier'}, through the supplier portal)</span>
            </li>
          ))}
        </ul>
      ) : <p className="muted small">The supplier has not answered through the portal.</p>}
    </Section>
  );
}

// ------------------------------------------------------------------ for a supplier's own people (/erp/supplier-portal)

const portalApi = (path: string) => `/supplier-portal${path}`;

export function SupplierPortalArea() {
  return (
    <Routes>
      <Route index element={<PortalList />} />
      <Route path="join/:token" element={<Join />} />
      <Route path=":company/:supplier" element={<PortalHome />} />
      <Route path=":company/:supplier/orders/:po" element={<PortalOrder />} />
      <Route path=":company/:supplier/rfqs/:rfq" element={<PortalRfq />} />
      <Route path=":company/:supplier/invoices" element={<PortalInvoices />} />
      <Route path=":company/:supplier/catalogue" element={<PortalCatalogue />} />
      <Route path=":company/:supplier/details" element={<PortalDetails />} />
    </Routes>
  );
}

function Frame({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  usePageTitle(title);
  return (
    <div className="page crm-page">
      <PageHeader title={title} subtitle={subtitle} />
      <div className="stack">{children}</div>
    </div>
  );
}

function PortalList() {
  const q = useQuery({ queryKey: ['supplier-portal'], queryFn: () => get<{ portals: { companyId: string; companyName: string; supplierId: string; supplierName: string }[] }>(portalApi('')), retry: false });
  return (
    <Frame title="Supplier portal" subtitle="The companies you supply, and their orders and requests for quotation.">
      {q.error ? <ErrorBox error={q.error} /> : null}
      {!q.data && !q.error ? <Loading /> : null}
      {q.data ? (
        q.data.portals.length ? (
          <ul className="erp-list">{q.data.portals.map((p) => <li key={`${p.companyId}:${p.supplierId}`}><Link to={`/supplier-portal/${p.companyId}/${p.supplierId}`}>{p.companyName}</Link> <span className="muted small">as {p.supplierName}</span></li>)}</ul>
        ) : <EmptyState icon="briefcase" title="No supplier portal yet">A company you supply invites you by email; open the link in its invitation.</EmptyState>
      ) : null}
    </Frame>
  );
}

function Join() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const q = useQuery({ queryKey: ['supplier-portal', 'invite', token], queryFn: () => get<{ companyName: string; supplierName: string; status: string; forYou: boolean; email: string | null }>(portalApi(`/invitations/${encodeURIComponent(token)}`)), retry: false });
  const accept = async () => {
    try {
      const r = await post<{ companyId: string; supplierId: string }>(portalApi(`/invitations/${encodeURIComponent(token)}/accept`), {});
      navigate(`/supplier-portal/${r.companyId}/${r.supplierId}`, { replace: true });
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  return (
    <Frame title="Supplier portal invitation">
      {q.error ? <ErrorBox error={q.error} /> : null}
      {!q.data && !q.error ? <Loading /> : null}
      {q.data ? (
        <section className="card card-pad stack">
          <p>{q.data.companyName} invites you to its supplier portal, for {q.data.supplierName}.</p>
          {q.data.status !== 'pending' ? <p className="warning-text">This invitation has ended. Ask {q.data.companyName} for a new one.</p> : q.data.forYou ? (
            <button className="btn primary" onClick={() => void accept()}>Accept and open the portal</button>
          ) : <p className="warning-text">This invitation was sent to another email address. Sign out and sign in (or create an account) with the address it was sent to.</p>}
        </section>
      ) : null}
    </Frame>
  );
}

interface Home {
  company: { id: string; name: string };
  supplier: { id: string; number: string; name: string };
  orders: { id: string; number: string; status: string; revision: number; orderDate: string; requiredDate: string | null; currency: string; totalCents: number; acknowledged: string | null; needsAnswer: boolean }[];
  rfqs: { id: string; number: string; title: string; open: boolean; replyBy: string | null; requiredDate: string | null; currency: string; quotedCents: number | null }[];
}

const STATUS_WORDS: Record<string, string> = { approved: 'Approved', sent: 'Sent', partially_received: 'Partly received', received: 'Received', closed: 'Closed', cancelled: 'Cancelled' };

function PortalHome() {
  const { company = '', supplier = '' } = useParams();
  const q = useQuery({ queryKey: ['supplier-portal', company, supplier], queryFn: () => get<Home>(portalApi(`/${company}/${supplier}`)), retry: false });
  if (q.error) return <Frame title="Supplier portal"><ErrorBox error={q.error} /></Frame>;
  if (!q.data) return <Loading />;
  const h = q.data;
  const base = `/supplier-portal/${company}/${supplier}`;
  return (
    <Frame title={h.company.name} subtitle={`Supplier portal, as ${h.supplier.name}`}>
      <Section title="Purchase orders">
        {h.orders.length ? (
          <table className="data-table responsive">
            <thead><tr><th>Order</th><th>Status</th><th>Ordered</th><th>Needed by</th><th className="num">Total</th><th>Your answer</th></tr></thead>
            <tbody>{h.orders.map((o) => <tr key={o.id}><td data-label="Order"><Link to={`${base}/orders/${o.id}`}>{o.number}</Link>{o.revision > 1 ? <span className="muted small"> revision {o.revision}</span> : null}</td><td data-label="Status">{STATUS_WORDS[o.status] ?? o.status}</td><td data-label="Ordered">{o.orderDate}</td><td data-label="Needed by">{o.requiredDate ?? ''}</td><td className="num" data-label="Total">{money(o.totalCents, o.currency)}</td><td data-label="Your answer">{o.acknowledged === 'accepted' ? 'Accepted' : o.acknowledged === 'declined' ? 'Declined' : o.needsAnswer ? <strong>Waiting for your answer</strong> : ''}</td></tr>)}</tbody>
          </table>
        ) : <p className="muted small">No purchase orders yet.</p>}
      </Section>
      <Section title="Requests for quotation">
        {h.rfqs.length ? (
          <ul className="erp-list">{h.rfqs.map((r) => <li key={r.id}><Link to={`${base}/rfqs/${r.id}`}>{r.number} {r.title}</Link> <span className="muted small">{r.open ? `Open${r.replyBy ? `, reply by ${r.replyBy}` : ''}` : 'Closed for quotations'}{r.quotedCents !== null ? `, your quotation ${money(r.quotedCents, r.currency)}` : ''}</span></li>)}</ul>
        ) : <p className="muted small">No requests for quotation yet.</p>}
      </Section>
      <Section title="Invoices, catalogue and your details">
        <ul className="erp-list">
          <li><Link to={`${base}/invoices`}>Your invoices</Link> <span className="muted small">send an invoice from an order's page; see which are accepted or disputed</span></li>
          <li><Link to={`${base}/catalogue`}>Your catalogue</Link> <span className="muted small">propose new prices, part numbers, lead times and items</span></li>
          <li><Link to={`${base}/details`}>Your details</Link> <span className="muted small">propose changes to contact details, addresses, contacts and certificates</span></li>
        </ul>
      </Section>
      <p className="small"><Link to="/supplier-portal">All your supplier portals</Link></p>
    </Frame>
  );
}

function PortalOrder() {
  const { company = '', supplier = '', po = '' } = useParams();
  const key = ['supplier-portal', company, supplier, 'po', po];
  const q = useQuery({ queryKey: key, queryFn: () => get<any>(portalApi(`/${company}/${supplier}/orders/${po}`)), retry: false });
  const qc = useQueryClient();
  const toast = useToast();
  const [decision, setDecision] = useState<'accepted' | 'declined'>('accepted');
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  if (q.error) return <Frame title="Purchase order"><ErrorBox error={q.error} /></Frame>;
  if (!q.data) return <Loading />;
  const d = q.data;
  const o = d.order;
  const answer = async () => {
    setBusy(true);
    try {
      await post(portalApi(`/${company}/${supplier}/orders/${po}/acknowledge`), { decision, promisedDate: decision === 'accepted' ? date : null, note });
      toast('Your answer is sent');
      await qc.invalidateQueries({ queryKey: ['supplier-portal', company, supplier] });
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    for (const file of Array.from(files)) {
      const form = new FormData();
      form.set('file', file);
      try {
        await api(portalApi(`/${company}/${supplier}/orders/${po}/files`), { method: 'POST', form });
        toast(`${file.name} added`);
      } catch (e) {
        toast(errorMessage(e), 'error');
      }
    }
    await qc.invalidateQueries({ queryKey: key });
  };
  return (
    <Frame title={`Purchase order ${o.number}`} subtitle={`${STATUS_WORDS[o.status] ?? o.status}${o.revision > 1 ? `, revision ${o.revision}` : ''}`}>
      <p className="small"><Link to={`/supplier-portal/${company}/${supplier}`}>Back to the portal</Link></p>
      <Section title="Order">
        <ul className="erp-list small">
          <li>Ordered {o.orderDate}{o.requiredDate ? `, needed by ${o.requiredDate}` : ''}</li>
          {o.deliveryAddress ? <li>Deliver to {o.deliveryAddress}</li> : null}
          {o.paymentTermsDays !== null ? <li>Payment terms: {o.paymentTermsDays} days</li> : null}
          {o.terms ? <li>Terms: {o.terms}</li> : null}
          {o.notes ? <li>Notes: {o.notes}</li> : null}
        </ul>
        <table className="data-table responsive">
          <thead><tr><th>Item</th><th className="num">Quantity</th><th className="num">Unit price</th><th className="num">Amount</th><th className="num">Received</th></tr></thead>
          <tbody>{d.lines.map((l: any) => <tr key={l.id}><td data-label="Item">{l.productNumber ? `${l.productNumber} ` : ''}{l.item}{l.specification ? <div className="muted small">{l.specification}</div> : null}</td><td className="num" data-label="Quantity">{l.quantity} {l.uom}</td><td className="num" data-label="Unit price">{money(l.unitPriceCents, o.currency)}{l.discountBp ? <div className="muted small">less {l.discountBp / 100}%</div> : null}</td><td className="num" data-label="Amount">{money(l.netCents, o.currency)}</td><td className="num" data-label="Received">{l.receivedQty}</td></tr>)}</tbody>
        </table>
        <p className="small">Total {money(o.totalCents, o.currency)}{o.taxCents ? ` (tax ${money(o.taxCents, o.currency)})` : ''}</p>
      </Section>
      <Section title="Your answer">
        {d.acknowledgement ? <p>{d.acknowledgement.decision === 'accepted' ? `Accepted, delivery promised for ${d.acknowledgement.promisedDate}` : 'Declined'}{d.acknowledgement.note ? `: ${d.acknowledgement.note}` : ''}</p> : d.canAnswer ? (
          <div className="stack">
            <div className="row wrap">
              <label className="row small"><input type="radio" name="sp-dec" checked={decision === 'accepted'} onChange={() => setDecision('accepted')} /> Accept</label>
              <label className="row small"><input type="radio" name="sp-dec" checked={decision === 'declined'} onChange={() => setDecision('declined')} /> Decline</label>
            </div>
            {decision === 'accepted' ? <div className="field"><label htmlFor="sp-date">Delivery promised for</label><input id="sp-date" className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div> : null}
            <div className="field"><label htmlFor="sp-note">{decision === 'declined' ? 'Why (required)' : 'Note'}</label><textarea id="sp-note" className="textarea" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} /></div>
            <button className="btn primary" disabled={busy || (decision === 'accepted' ? !date : !note.trim())} onClick={() => void answer()}>Send the answer</button>
          </div>
        ) : <p className="muted small">This order is no longer answered.</p>}
      </Section>
      {!o.cancelled ? <InvoiceForm company={company} supplier={supplier} po={po} order={o} lines={d.lines} /> : null}
      <Section title="Your documents">
        {d.files.length ? <ul className="erp-list small">{d.files.map((f: any) => <li key={f.id}><a href={appUrl(f.url)}>{f.name}</a></li>)}</ul> : <p className="muted small">None yet. Add a delivery docket, a certificate or your invoice (PDF or a picture).</p>}
        {!o.cancelled ? <input type="file" accept="application/pdf,image/*" multiple aria-label="Add documents" onChange={(e) => void upload(e.target.files)} /> : null}
      </Section>
    </Frame>
  );
}

function PortalRfq() {
  const { company = '', supplier = '', rfq = '' } = useParams();
  const key = ['supplier-portal', company, supplier, 'rfq', rfq];
  const q = useQuery({ queryKey: key, queryFn: () => get<any>(portalApi(`/${company}/${supplier}/rfqs/${rfq}`)), retry: false });
  const qc = useQueryClient();
  const toast = useToast();
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [reference, setReference] = useState('');
  const [lead, setLead] = useState('');
  const [busy, setBusy] = useState(false);
  if (q.error) return <Frame title="Request for quotation"><ErrorBox error={q.error} /></Frame>;
  if (!q.data) return <Loading />;
  const d = q.data;
  const r = d.rfq;
  const given = (lineId: string) => prices[lineId] ?? (d.quotation?.lines.find((l: any) => l.rfqLineId === lineId)?.unitPriceCents != null ? String(d.quotation.lines.find((l: any) => l.rfqLineId === lineId).unitPriceCents / 100) : '');
  // a price as people type it: 12.50, $12.50 or 1,250.00
  const cents = (v: string) => {
    const t = v.replace(/[$\s,]/g, '');
    if (!t) return null;
    if (!/^\d+(\.\d{1,2})?$/.test(t)) throw new Error(`“${v}” is not a price: use digits, for example 12.50`);
    return Math.round(Number(t) * 100);
  };
  const send = async () => {
    setBusy(true);
    try {
      await put(portalApi(`/${company}/${supplier}/rfqs/${rfq}/quotation`), {
        reference: reference || d.quotation?.reference || '',
        leadTimeDays: lead ? Number(lead) : (d.quotation?.leadTimeDays ?? null),
        lines: d.lines.map((l: any) => ({ rfqLineId: l.id, unitPriceCents: cents(given(l.id)) })),
      });
      toast('Your quotation is sent');
      await qc.invalidateQueries({ queryKey: key });
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Frame title={`Request for quotation ${r.number}`} subtitle={r.open ? `Open${r.replyBy ? `, reply by ${r.replyBy}` : ''}` : 'Closed for quotations'}>
      <p className="small"><Link to={`/supplier-portal/${company}/${supplier}`}>Back to the portal</Link></p>
      <Section title={r.title || 'What is asked'}>
        {r.notes ? <p className="small">{r.notes}</p> : null}
        <table className="data-table responsive">
          <thead><tr><th>Item</th><th className="num">Quantity</th><th className="num">Your unit price ({r.currency})</th></tr></thead>
          <tbody>{d.lines.map((l: any) => <tr key={l.id}><td data-label="Item">{l.productNumber ? `${l.productNumber} ` : ''}{l.item}{l.specification ? <div className="muted small">{l.specification}</div> : null}</td><td className="num" data-label="Quantity">{l.quantity} {l.uom}</td><td className="num" data-label="Your unit price">{r.open ? <input className="input erp-qty-input" inputMode="decimal" aria-label={`Unit price of ${l.item}`} value={given(l.id)} onChange={(e) => setPrices((x) => ({ ...x, [l.id]: e.target.value }))} /> : given(l.id)}</td></tr>)}</tbody>
        </table>
        {r.open ? (
          <div className="row wrap">
            <div className="field"><label htmlFor="sq-ref">Your reference</label><input id="sq-ref" className="input" maxLength={100} value={reference || d.quotation?.reference || ''} onChange={(e) => setReference(e.target.value)} /></div>
            <div className="field"><label htmlFor="sq-lead">Lead time (days)</label><input id="sq-lead" className="input erp-qty-input" type="number" min={0} max={1000} value={lead || (d.quotation?.leadTimeDays ?? '')} onChange={(e) => setLead(e.target.value)} /></div>
            <button className="btn primary" disabled={busy} onClick={() => void send()}>{d.quotation ? 'Send the new quotation' : 'Send the quotation'}</button>
          </div>
        ) : null}
        {d.quotation ? <p className="small">Your quotation: {money(d.quotation.totalCents, d.quotation.currency)}{d.quotation.source === 'staff' ? ' (entered by the company)' : ''}</p> : null}
      </Section>
    </Frame>
  );
}

// ------------------------------------------------------------------ invoices, catalogue and details (supplier side)

const STATE_WORDS: Record<string, string> = { submitted: 'Waiting for the company', accepted: 'Accepted', disputed: 'Disputed', rejected: 'Not accepted' };

function priceCents(v: string): number | null {
  const t = v.replace(/[$\s,]/g, '');
  if (!t) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(t)) throw new Error(`“${v}” is not an amount: use digits, for example 12.50`);
  return Math.round(Number(t) * 100);
}

function InvoiceForm({ company, supplier, po, order, lines }: { company: string; supplier: string; po: string; order: any; lines: any[] }) {
  const toast = useToast();
  const qc = useQueryClient();
  const [number, setNumber] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [qty, setQty] = useState<Record<string, string>>({});
  const [price, setPrice] = useState<Record<string, string>>({});
  const [tax, setTax] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async () => {
    setBusy(true);
    try {
      const out = lines
        .map((l) => ({ poLineId: l.id, quantity: Number(qty[l.id] ?? (l.receivedQty || l.quantity)), unitPriceCents: price[l.id] !== undefined ? priceCents(price[l.id]) : l.unitPriceCents }))
        .filter((l) => l.quantity > 0 && l.unitPriceCents !== null);
      if (!out.length) throw new Error('Give a quantity for at least one line');
      await post(portalApi(`/${company}/${supplier}/orders/${po}/invoices`), { invoiceNumber: number.trim(), invoiceDate: date, taxCents: priceCents(tax) ?? 0, lines: out });
      toast('Your invoice is sent');
      setNumber('');
      await qc.invalidateQueries({ queryKey: ['supplier-portal', company, supplier] });
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Section title="Send an invoice">
      <p className="muted small">Invoice this order line by line. The quantities start at what was received; leave a line at 0 to leave it out. Add the invoice PDF under Your documents. The company checks it against the order and what it received.</p>
      <div className="row wrap">
        <div className="field"><label htmlFor="si-num">Invoice number</label><input id="si-num" className="input" maxLength={60} value={number} onChange={(e) => setNumber(e.target.value)} /></div>
        <div className="field"><label htmlFor="si-date">Invoice date</label><input id="si-date" className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
        <div className="field"><label htmlFor="si-tax">Tax ({order.currency})</label><input id="si-tax" className="input erp-qty-input" inputMode="decimal" value={tax} onChange={(e) => setTax(e.target.value)} /></div>
      </div>
      <table className="data-table responsive">
        <thead><tr><th>Item</th><th className="num">Quantity</th><th className="num">Unit price ({order.currency})</th></tr></thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.id}>
              <td data-label="Item">{l.item}</td>
              <td className="num" data-label="Quantity"><input className="input erp-qty-input" inputMode="decimal" aria-label={`Quantity of ${l.item}`} value={qty[l.id] ?? String(l.receivedQty || l.quantity)} onChange={(e) => setQty((x) => ({ ...x, [l.id]: e.target.value }))} /></td>
              <td className="num" data-label="Unit price"><input className="input erp-qty-input" inputMode="decimal" aria-label={`Unit price of ${l.item}`} value={price[l.id] ?? String(l.unitPriceCents / 100)} onChange={(e) => setPrice((x) => ({ ...x, [l.id]: e.target.value }))} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <button className="btn primary" disabled={busy || !number.trim() || !date} onClick={() => void send()}>{busy ? 'Sending…' : 'Send the invoice'}</button>
    </Section>
  );
}

function PortalInvoices() {
  const { company = '', supplier = '' } = useParams();
  const q = useQuery({ queryKey: ['supplier-portal', company, supplier, 'invoices'], queryFn: () => get<{ invoices: any[] }>(portalApi(`/${company}/${supplier}/invoices`)), retry: false });
  return (
    <Frame title="Your invoices">
      <p className="small"><Link to={`/supplier-portal/${company}/${supplier}`}>Back to the portal</Link></p>
      {q.error ? <ErrorBox error={q.error} /> : null}
      {!q.data && !q.error ? <Loading /> : null}
      {q.data ? (
        q.data.invoices.length ? (
          <table className="data-table responsive">
            <thead><tr><th>Invoice</th><th>Order</th><th>Date</th><th className="num">Total</th><th>Status</th></tr></thead>
            <tbody>{q.data.invoices.map((i) => <tr key={i.id}><td data-label="Invoice">{i.invoiceNumber}</td><td data-label="Order"><Link to={`/supplier-portal/${company}/${supplier}/orders/${i.poId}`}>{i.poNumber}</Link></td><td data-label="Date">{i.invoiceDate}</td><td className="num" data-label="Total">{money(i.totalCents, i.currency)}</td><td data-label="Status">{STATE_WORDS[i.status] ?? i.status}{i.decisionNote ? <div className="muted small">{i.decisionNote}</div> : null}</td></tr>)}</tbody>
          </table>
        ) : <EmptyState icon="file" title="No invoices sent yet">Open an order and send its invoice there.</EmptyState>
      ) : null}
    </Frame>
  );
}

function PortalCatalogue() {
  const { company = '', supplier = '' } = useParams();
  const key = ['supplier-portal', company, supplier, 'catalogue'];
  const q = useQuery({ queryKey: key, queryFn: () => get<{ items: any[]; proposals: any[] }>(portalApi(`/${company}/${supplier}/catalogue`)), retry: false });
  const qc = useQueryClient();
  const toast = useToast();
  const [edits, setEdits] = useState<Record<string, { price: string; part: string; lead: string; moq: string }>>({});
  const [news, setNews] = useState<{ description: string; part: string; price: string }[]>([]);
  const [busy, setBusy] = useState(false);
  if (q.error) return <Frame title="Your catalogue"><ErrorBox error={q.error} /></Frame>;
  if (!q.data) return <Loading />;
  const send = async () => {
    setBusy(true);
    try {
      const items = [
        ...Object.entries(edits).map(([productId, e]) => ({ productId, supplierPartNumber: e.part, priceCents: priceCents(e.price), leadTimeDays: e.lead ? Number(e.lead) : null, moq: e.moq ? Number(e.moq) : null, currency: q.data!.items.find((x) => x.productId === productId)?.currency ?? 'AUD' })),
        ...news.filter((n) => n.description.trim()).map((n) => ({ productId: null, description: n.description.trim(), supplierPartNumber: n.part, priceCents: priceCents(n.price) })),
      ];
      if (!items.length) throw new Error('Change a line or add a new item first');
      await post(portalApi(`/${company}/${supplier}/catalogue/proposals`), { items });
      toast('Your catalogue update is sent to the company');
      setEdits({});
      setNews([]);
      await qc.invalidateQueries({ queryKey: key });
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  const edit = (it: any) => edits[it.productId] ?? { price: it.priceCents !== null ? String(it.priceCents / 100) : '', part: it.supplierPartNumber ?? '', lead: it.leadTimeDays !== null ? String(it.leadTimeDays) : '', moq: it.moq !== null ? String(it.moq) : '' };
  const set = (it: any, x: Partial<{ price: string; part: string; lead: string; moq: string }>) => setEdits({ ...edits, [it.productId]: { ...edit(it), ...x } });
  return (
    <Frame title="Your catalogue" subtitle="What the company records it buys from you. Changes go to the company, which accepts or rejects them.">
      <p className="small"><Link to={`/supplier-portal/${company}/${supplier}`}>Back to the portal</Link></p>
      <Section title="Items you supply">
        {q.data.items.length ? (
          <table className="data-table responsive">
            <thead><tr><th>Item</th><th>Your part number</th><th className="num">Price</th><th className="num">Lead time (days)</th><th className="num">Minimum order</th></tr></thead>
            <tbody>
              {q.data.items.map((it) => (
                <tr key={it.productId}>
                  <td data-label="Item">{it.productNumber} {it.productName}</td>
                  <td data-label="Your part number"><input className="input" aria-label={`Part number for ${it.productName}`} value={edit(it).part} onChange={(e) => set(it, { part: e.target.value })} /></td>
                  <td className="num" data-label="Price"><input className="input erp-qty-input" inputMode="decimal" aria-label={`Price of ${it.productName} (${it.currency})`} value={edit(it).price} onChange={(e) => set(it, { price: e.target.value })} /></td>
                  <td className="num" data-label="Lead time"><input className="input erp-qty-input" inputMode="numeric" aria-label={`Lead time of ${it.productName}`} value={edit(it).lead} onChange={(e) => set(it, { lead: e.target.value })} /></td>
                  <td className="num" data-label="Minimum order"><input className="input erp-qty-input" inputMode="decimal" aria-label={`Minimum order of ${it.productName}`} value={edit(it).moq} onChange={(e) => set(it, { moq: e.target.value })} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="muted small">The company records no items from you yet. Offer new items below.</p>}
      </Section>
      <Section title="New items you offer">
        {news.map((n, i) => (
          <div className="row wrap" key={i}>
            <input className="input grow" aria-label="Description" placeholder="Description" value={n.description} onChange={(e) => setNews(news.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))} />
            <input className="input" aria-label="Your part number" placeholder="Your part number" value={n.part} onChange={(e) => setNews(news.map((x, j) => (j === i ? { ...x, part: e.target.value } : x)))} />
            <input className="input erp-qty-input" aria-label="Price" placeholder="Price" inputMode="decimal" value={n.price} onChange={(e) => setNews(news.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)))} />
          </div>
        ))}
        <div className="row"><button className="btn ghost sm" onClick={() => setNews([...news, { description: '', part: '', price: '' }])}><Icon name="plus" /> Add an item</button></div>
      </Section>
      <button className="btn primary" disabled={busy} onClick={() => void send()}>{busy ? 'Sending…' : 'Send the update to the company'}</button>
      {q.data.proposals.length ? (
        <Section title="Updates you sent">
          <ul className="erp-list small">{q.data.proposals.map((p) => <li key={p.id}>{new Date(p.submittedAt).toLocaleDateString()}: {p.items.length} lines, {STATE_WORDS[p.status] ?? p.status}{p.decisionNote ? `: ${p.decisionNote}` : ''}</li>)}</ul>
        </Section>
      ) : null}
    </Frame>
  );
}

function PortalDetails() {
  const { company = '', supplier = '' } = useParams();
  const key = ['supplier-portal', company, supplier, 'details'];
  const q = useQuery({ queryKey: key, queryFn: () => get<any>(portalApi(`/${company}/${supplier}/details`)), retry: false });
  const qc = useQueryClient();
  const toast = useToast();
  const [f, setF] = useState<Record<string, string>>({});
  const [contacts, setContacts] = useState<{ name: string; role: string; email: string; phone: string }[]>([]);
  const [certs, setCerts] = useState<{ name: string; number: string; issuer: string; expiresOn: string }[]>([]);
  const [busy, setBusy] = useState(false);
  if (q.error) return <Frame title="Your details"><ErrorBox error={q.error} /></Frame>;
  if (!q.data) return <Loading />;
  const d = q.data.details;
  const pending = q.data.requests.find((r: any) => r.status === 'submitted');
  const send = async () => {
    setBusy(true);
    try {
      const body: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(f)) if (v !== (d as any)[k]) body[k] = v;
      const cs = contacts.filter((x) => x.name.trim());
      if (cs.length) body.contacts = cs;
      const ce = certs.filter((x) => x.name.trim()).map((x) => ({ ...x, expiresOn: x.expiresOn || null }));
      if (ce.length) body.certificates = ce;
      await post(portalApi(`/${company}/${supplier}/details`), body);
      toast('Your changes are sent to the company');
      setF({});
      setContacts([]);
      setCerts([]);
      await qc.invalidateQueries({ queryKey: key });
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  const field = (k: string, label: string, type = 'text') => (
    <div className="field"><label htmlFor={`sd-${k}`}>{label}</label><input id={`sd-${k}`} className="input" type={type} value={f[k] ?? d[k] ?? ''} onChange={(e) => setF({ ...f, [k]: e.target.value })} disabled={!!pending} /></div>
  );
  return (
    <Frame title="Your details" subtitle={`As ${q.data.details.tradingName || q.data.details.legalName} in the company's records`}>
      <p className="small"><Link to={`/supplier-portal/${company}/${supplier}`}>Back to the portal</Link></p>
      {pending ? <p className="info-box">A change you sent is waiting for the company. You can send another once it has answered.</p> : null}
      <Section title="Contact details">
        <div className="crm-form-grid">
          {field('email', 'Email', 'email')}
          {field('phone', 'Phone')}
          {field('website', 'Website')}
          {field('postalAddress', 'Postal address')}
          {field('deliveryAddress', 'Address for collections and returns')}
        </div>
        <p className="muted small">Bank details are never changed through the portal. The company confirms them with you by phone, on a number it already holds.</p>
      </Section>
      <Section title="Contacts">
        {q.data.contacts.length ? <ul className="erp-list small">{q.data.contacts.map((x: any, i: number) => <li key={i}>{x.name}{x.role ? `, ${x.role}` : ''} {x.email} {x.phone}</li>)}</ul> : <p className="muted small">None recorded.</p>}
        {contacts.map((x, i) => (
          <div className="row wrap" key={i}>
            {(['name', 'role', 'email', 'phone'] as const).map((k) => <input key={k} className="input" aria-label={k} placeholder={k[0].toUpperCase() + k.slice(1)} value={x[k]} onChange={(e) => setContacts(contacts.map((y, j) => (j === i ? { ...y, [k]: e.target.value } : y)))} />)}
          </div>
        ))}
        {!pending ? <button className="btn ghost sm" onClick={() => setContacts([...contacts, { name: '', role: '', email: '', phone: '' }])}><Icon name="plus" /> Add or update a contact</button> : null}
      </Section>
      <Section title="Certificates">
        <p className="muted small">Quality, insurance and licences, as you state them. The company records them as given; BIZOMAT does not check certificates.</p>
        {q.data.certificates.length ? <ul className="erp-list small">{q.data.certificates.map((x: any, i: number) => <li key={i}>{x.name}{x.number ? ` ${x.number}` : ''}{x.issuer ? `, ${x.issuer}` : ''}{x.expiresOn ? `, expires ${x.expiresOn}` : ''}</li>)}</ul> : <p className="muted small">None recorded.</p>}
        {certs.map((x, i) => (
          <div className="row wrap" key={i}>
            <input className="input" aria-label="Certificate" placeholder="Certificate" value={x.name} onChange={(e) => setCerts(certs.map((y, j) => (j === i ? { ...y, name: e.target.value } : y)))} />
            <input className="input" aria-label="Number" placeholder="Number" value={x.number} onChange={(e) => setCerts(certs.map((y, j) => (j === i ? { ...y, number: e.target.value } : y)))} />
            <input className="input" aria-label="Issued by" placeholder="Issued by" value={x.issuer} onChange={(e) => setCerts(certs.map((y, j) => (j === i ? { ...y, issuer: e.target.value } : y)))} />
            <input className="input" type="date" aria-label="Expires" value={x.expiresOn} onChange={(e) => setCerts(certs.map((y, j) => (j === i ? { ...y, expiresOn: e.target.value } : y)))} />
          </div>
        ))}
        {!pending ? <button className="btn ghost sm" onClick={() => setCerts([...certs, { name: '', number: '', issuer: '', expiresOn: '' }])}><Icon name="plus" /> Add a certificate</button> : null}
      </Section>
      {!pending ? <button className="btn primary" disabled={busy} onClick={() => void send()}>{busy ? 'Sending…' : 'Send the changes to the company'}</button> : null}
      {q.data.requests.length ? (
        <Section title="Changes you sent">
          <ul className="erp-list small">{q.data.requests.map((r: any) => <li key={r.id}>{new Date(r.submittedAt).toLocaleDateString()}: {Object.keys(r.changes).join(', ')}, {STATE_WORDS[r.status] ?? r.status}{r.decisionNote ? `: ${r.decisionNote}` : ''}</li>)}</ul>
        </Section>
      ) : null}
    </Frame>
  );
}

// ------------------------------------------------------------------ what the supplier sent, for buyers

export function SupplierPortalRequests({ companyId, supplierId }: { companyId: string; supplierId: string }) {
  const key = ['erp', companyId, 'supplier-portal-requests', supplierId];
  const q = useQuery({ queryKey: key, queryFn: () => get<any>(erpPath(companyId, `/suppliers/${supplierId}/portal/requests`)), retry: false });
  const qc = useQueryClient();
  const toast = useToast();
  if (!q.data) return null;
  const d = q.data;
  if (!d.invoices.length && !d.proposals.length && !d.details.length && !d.certificates.length) return null;
  const decide = async (path: string, accept: boolean, extra: Record<string, unknown> = {}) => {
    const note = accept ? '' : window.prompt('Why? The supplier sees your note.') ?? '';
    if (!accept && !note.trim()) return;
    try {
      const r = await post<{ message?: string }>(erpPath(companyId, path), { decision: accept ? 'accept' : 'reject', note, ...extra });
      toast(r.message ?? (accept ? 'Accepted' : 'Answered'));
      await qc.invalidateQueries({ queryKey: key });
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  return (
    <Section title="From the supplier portal">
      {d.invoices.length ? (
        <>
          <h3 className="small">Invoices</h3>
          <ul className="erp-list small">
            {d.invoices.map((i: any) => (
              <li key={i.id}>
                {i.invoiceNumber} for {i.poNumber}, {i.invoiceDate}, {money(i.totalCents, i.currency)} <span className="badge">{STATE_WORDS[i.status] ?? i.status}</span>
                {i.status === 'submitted' && d.can.invoices ? <> <button className="btn sm" onClick={() => void decide(`/supplier-invoices/${i.id}/decide`, true)}>Accept</button> <button className="btn sm ghost" onClick={() => void decide(`/supplier-invoices/${i.id}/decide`, false)}>Dispute</button></> : null}
                {i.decisionNote ? <div className="muted">{i.decisionNote}</div> : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {d.proposals.length ? (
        <>
          <h3 className="small">Catalogue updates</h3>
          <ul className="erp-list small">
            {d.proposals.map((p: any) => (
              <li key={p.id}>
                {p.items.map((it: any) => `${it.productId ? (it.supplierPartNumber || 'item') : `new: ${it.description}`}${it.priceCents != null ? ` ${money(it.priceCents, it.currency ?? 'AUD')}` : ''}`).join('; ')} <span className="badge">{STATE_WORDS[p.status] ?? p.status}</span>
                {p.status === 'submitted' && d.can.catalogue ? <> <button className="btn sm" onClick={() => void decide(`/catalogue-proposals/${p.id}/decide`, true)}>Accept</button> <button className="btn sm ghost" onClick={() => void decide(`/catalogue-proposals/${p.id}/decide`, false)}>Reject</button></> : null}
                {p.status === 'submitted' && p.items.some((it: any) => !it.productId) ? <div className="muted">New items are recorded; link one to a product from that product's suppliers.</div> : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {d.details.length ? (
        <>
          <h3 className="small">Changes to the supplier's details</h3>
          <ul className="erp-list small">
            {d.details.map((r: any) => (
              <li key={r.id}>
                {Object.entries(r.changes).map(([k, v]) => `${k}: ${Array.isArray(v) ? `${v.length} entries` : String(v)}`).join('; ')} <span className="badge">{STATE_WORDS[r.status] ?? r.status}</span>
                {r.status === 'submitted' && d.can.details ? <> <button className="btn sm" onClick={() => void decide(`/supplier-detail-requests/${r.id}/decide`, true)}>Accept</button> <button className="btn sm ghost" onClick={() => void decide(`/supplier-detail-requests/${r.id}/decide`, false)}>Reject</button></> : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {d.certificates.length ? (
        <>
          <h3 className="small">Certificates (as the supplier states them)</h3>
          <ul className="erp-list small">{d.certificates.map((x: any) => <li key={x.id}>{x.name}{x.number ? ` ${x.number}` : ''}{x.issuer ? `, ${x.issuer}` : ''}{x.expiresOn ? `, expires ${x.expiresOn}` : ''}</li>)}</ul>
        </>
      ) : null}
    </Section>
  );
}
