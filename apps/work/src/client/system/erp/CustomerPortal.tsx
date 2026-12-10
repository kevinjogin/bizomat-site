// The customer portal (batch B1; flag customer_portal, off; src/worker/erp/customer-portal.ts). The company's side: a
// panel on a sales order's page to invite the customer's people and see their enquiries. The customer's side, at
// /erp/customer-portal: their orders with deliveries, their invoices and what is owed, and enquiries to the company.
import { useState } from 'react';
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage, get, post } from '../../lib/api';
import { usePageTitle } from '../../lib/hooks';
import { Icon } from '../../components/ui/Icon';
import { EmptyState, ErrorBox, Loading, PageHeader } from '../../components/ui/ui';
import { useToast } from '../../components/ui/overlays';
import { Section } from './common';
import { erpPath, money } from './api';

interface Person { id: string; email: string; customerName: string; status: 'invited' | 'active' | 'revoked'; name: string | null; expired: boolean }
interface Enquiry { id: string; customerName: string; subject: string; message: string; soNumber: string | null; by: string | null; email: string | null; createdAt: number }

export function CustomerPortalPanel({ companyId, customerKey, canEdit }: { companyId: string; customerKey: string; canEdit: boolean }) {
  const key = ['erp', companyId, 'customer-portal', customerKey];
  const q = useQuery({ queryKey: key, queryFn: () => get<{ enabled: boolean; people: Person[] }>(erpPath(companyId, `/customer-portal?customer=${encodeURIComponent(customerKey)}`)), retry: false });
  const eq = useQuery({ queryKey: [...key, 'enquiries'], queryFn: () => get<{ enquiries: Enquiry[] }>(erpPath(companyId, `/customer-portal/enquiries?customer=${encodeURIComponent(customerKey)}`)), enabled: !!q.data?.enabled, retry: false });
  const qc = useQueryClient();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [link, setLink] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!q.data?.enabled) return null;
  const invite = async () => {
    setBusy(true);
    try {
      const r = await post<{ url: string; delivery: string; people: Person[] }>(erpPath(companyId, '/customer-portal/invitations'), { customer: customerKey, email });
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
  const revoke = async (p: Person) => {
    try {
      const r = await post<{ people: Person[] }>(erpPath(companyId, `/customer-portal/${p.id}/revoke`), {});
      qc.setQueryData(key, { enabled: true, people: r.people });
      toast(`Access of ${p.email} ended`);
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  return (
    <Section title="Customer portal">
      <p className="muted small">The customer’s own people, signed in with their own BIZOMAT account, see this customer’s confirmed orders and deliveries and its invoices, and send enquiries. They never see anything else of the company.</p>
      {q.data.people.length ? (
        <ul className="erp-list small">
          {q.data.people.map((p) => (
            <li key={p.id}>
              {p.name ? `${p.name}, ` : ''}{p.email} <span className="badge">{p.status === 'invited' ? (p.expired ? 'Invitation ended' : 'Invited') : p.status === 'active' ? 'Uses the portal' : 'Access ended'}</span>
              {canEdit && p.status !== 'revoked' ? <button className="btn sm ghost" onClick={() => void revoke(p)}>End access</button> : null}
            </li>
          ))}
        </ul>
      ) : <p className="muted small">Nobody uses the portal for this customer yet.</p>}
      {canEdit ? (
        <div className="row wrap">
          <div className="field grow"><label htmlFor="cp-email">Invite by email</label><input id="cp-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@customer.com" /></div>
          <button className="btn" disabled={busy || !email.includes('@')} onClick={() => void invite()}><Icon name="mail" /> Invite</button>
        </div>
      ) : null}
      {link ? <p className="small">Link for the invited person (it works for 14 days, once): <code>{link}</code></p> : null}
      {eq.data?.enquiries.length ? (
        <>
          <h3 className="small">Enquiries from the portal</h3>
          <ul className="erp-list small">{eq.data.enquiries.slice(0, 20).map((e) => <li key={e.id}><strong>{e.subject}</strong>{e.soNumber ? ` (${e.soNumber})` : ''}: {e.message} <span className="muted">{e.by ?? ''} {e.email ?? ''}, {new Date(e.createdAt).toLocaleDateString()}</span></li>)}</ul>
        </>
      ) : null}
    </Section>
  );
}

// ------------------------------------------------------------------ for a customer's own people (/erp/customer-portal)

const portalApi = (path: string) => `/customer-portal${path}`;

const SO_WORDS: Record<string, string> = { confirmed: 'Confirmed', partially_allocated: 'Being prepared', allocated: 'Ready to ship', partially_shipped: 'Partly shipped', shipped: 'Shipped', closed: 'Completed', cancelled: 'Cancelled' };
const SHIP_WORDS: Record<string, string> = { planned: 'Planned', picking: 'Being picked', picked: 'Picked', packed: 'Packed', dispatched: 'On its way', delivered: 'Delivered' };

export function CustomerPortalArea() {
  return (
    <Routes>
      <Route index element={<PortalList />} />
      <Route path="join/:token" element={<Join />} />
      <Route path=":portal" element={<PortalHome />} />
      <Route path=":portal/orders/:so" element={<PortalOrder />} />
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
  const q = useQuery({ queryKey: ['customer-portal'], queryFn: () => get<{ portals: { id: string; companyName: string; customerName: string }[] }>(portalApi('')), retry: false });
  return (
    <Frame title="Customer portal" subtitle="The companies you buy from, and your orders, deliveries and invoices with them.">
      {q.error ? <ErrorBox error={q.error} /> : null}
      {!q.data && !q.error ? <Loading /> : null}
      {q.data ? (
        q.data.portals.length ? (
          <ul className="erp-list">{q.data.portals.map((p) => <li key={p.id}><Link to={`/customer-portal/${p.id}`}>{p.companyName}</Link> <span className="muted small">as {p.customerName}</span></li>)}</ul>
        ) : <EmptyState icon="briefcase" title="No customer portal yet">A company you buy from invites you by email; open the link in its invitation.</EmptyState>
      ) : null}
    </Frame>
  );
}

function Join() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const q = useQuery({ queryKey: ['customer-portal', 'invite', token], queryFn: () => get<{ companyName: string; customerName: string; status: string; forYou: boolean }>(portalApi(`/invitations/${encodeURIComponent(token)}`)), retry: false });
  const accept = async () => {
    try {
      const r = await post<{ portal: string }>(portalApi(`/invitations/${encodeURIComponent(token)}/accept`), {});
      navigate(`/customer-portal/${r.portal}`, { replace: true });
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  return (
    <Frame title="Customer portal invitation">
      {q.error ? <ErrorBox error={q.error} /> : null}
      {!q.data && !q.error ? <Loading /> : null}
      {q.data ? (
        <section className="card card-pad stack">
          <p>{q.data.companyName} invites you to its customer portal, for {q.data.customerName}.</p>
          {q.data.status !== 'pending' ? <p className="warning-text">This invitation has ended. Ask {q.data.companyName} for a new one.</p> : q.data.forYou ? (
            <button className="btn primary" onClick={() => void accept()}>Accept and open the portal</button>
          ) : <p className="warning-text">This invitation was sent to another email address. Sign out and sign in (or create an account) with the address it was sent to.</p>}
        </section>
      ) : null}
    </Frame>
  );
}

interface Home {
  company: { name: string };
  customer: { name: string };
  orders: { id: string; number: string; status: string; orderDate: string; promisedDate: string | null; reference: string; currency: string; totalCents: number }[];
  invoices: { number: string; issueDate: string; dueDate: string | null; total: number; paid: number; owed: number; overdue: boolean }[];
  account: { currency: string; owed: number; overdue: number };
}

function PortalHome() {
  const { portal = '' } = useParams();
  const q = useQuery({ queryKey: ['customer-portal', portal], queryFn: () => get<Home>(portalApi(`/${portal}`)), retry: false });
  if (q.error) return <Frame title="Customer portal"><ErrorBox error={q.error} /></Frame>;
  if (!q.data) return <Loading />;
  const d = q.data;
  return (
    <Frame title={d.company.name} subtitle={`Customer portal, as ${d.customer.name}`}>
      <Section title="Your orders">
        {d.orders.length ? (
          <table className="data-table responsive">
            <thead><tr><th>Order</th><th>Your reference</th><th>Ordered</th><th>Promised</th><th>Status</th><th className="num">Total</th></tr></thead>
            <tbody>{d.orders.map((o) => <tr key={o.id}><td data-label="Order"><Link to={`/customer-portal/${portal}/orders/${o.id}`}>{o.number}</Link></td><td data-label="Your reference">{o.reference}</td><td data-label="Ordered">{o.orderDate}</td><td data-label="Promised">{o.promisedDate ?? ''}</td><td data-label="Status">{SO_WORDS[o.status] ?? o.status}</td><td className="num" data-label="Total">{money(o.totalCents, o.currency)}</td></tr>)}</tbody>
          </table>
        ) : <p className="muted small">No confirmed orders yet.</p>}
      </Section>
      <Section title="Your invoices">
        <p className="small"><strong>Owed: {money(d.account.owed, d.account.currency)}</strong>{d.account.overdue ? <> · overdue {money(d.account.overdue, d.account.currency)}</> : null}</p>
        {d.invoices.length ? (
          <table className="data-table responsive">
            <thead><tr><th>Invoice</th><th>Date</th><th>Due</th><th className="num">Total</th><th className="num">Owed</th></tr></thead>
            <tbody>{d.invoices.map((i) => <tr key={i.number}><td data-label="Invoice">{i.number}</td><td data-label="Date">{i.issueDate}</td><td data-label="Due">{i.dueDate ?? ''}{i.overdue ? <span className="badge">Overdue</span> : null}</td><td className="num" data-label="Total">{money(i.total, d.account.currency)}</td><td className="num" data-label="Owed">{money(i.owed, d.account.currency)}</td></tr>)}</tbody>
          </table>
        ) : <p className="muted small">No invoices yet.</p>}
      </Section>
      <EnquiryForm portal={portal} orders={d.orders} />
      <p className="small"><Link to="/customer-portal">All your customer portals</Link></p>
    </Frame>
  );
}

function EnquiryForm({ portal, orders, orderId }: { portal: string; orders: Home['orders']; orderId?: string }) {
  const toast = useToast();
  const [f, setF] = useState({ subject: '', message: '', orderId: orderId ?? '' });
  const [busy, setBusy] = useState(false);
  const send = async () => {
    setBusy(true);
    try {
      await post(portalApi(`/${portal}/enquiries`), { subject: f.subject.trim(), message: f.message.trim(), ...(f.orderId ? { orderId: f.orderId } : {}) });
      toast('Your enquiry is sent to the company');
      setF({ subject: '', message: '', orderId: orderId ?? '' });
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Section title="Send an enquiry">
      <p className="muted small">Ask about an order, a delivery or an invoice, or ask to reorder. The company answers you directly.</p>
      <div className="stack">
        {!orderId && orders.length ? <div className="field"><label htmlFor="ce-order">About an order (optional)</label><select id="ce-order" className="select" value={f.orderId} onChange={(e) => setF({ ...f, orderId: e.target.value })}><option value="">None</option>{orders.map((o) => <option key={o.id} value={o.id}>{o.number}</option>)}</select></div> : null}
        <div className="field"><label htmlFor="ce-subject">Subject</label><input id="ce-subject" className="input" maxLength={120} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></div>
        <div className="field"><label htmlFor="ce-message">Message</label><textarea id="ce-message" className="textarea" rows={4} maxLength={2000} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></div>
        <div><button className="btn primary" disabled={busy || !f.subject.trim() || !f.message.trim()} onClick={() => void send()}>{busy ? 'Sending…' : 'Send'}</button></div>
      </div>
    </Section>
  );
}

function PortalOrder() {
  const { portal = '', so = '' } = useParams();
  const q = useQuery({ queryKey: ['customer-portal', portal, 'order', so], queryFn: () => get<any>(portalApi(`/${portal}/orders/${so}`)), retry: false });
  if (q.error) return <Frame title="Order"><ErrorBox error={q.error} /></Frame>;
  if (!q.data) return <Loading />;
  const { order: o, lines, shipments } = q.data;
  return (
    <Frame title={`Order ${o.number}`} subtitle={`${SO_WORDS[o.status] ?? o.status}${o.promisedDate ? `, promised ${o.promisedDate}` : ''}`}>
      <p className="small"><Link to={`/customer-portal/${portal}`}>Back to the portal</Link></p>
      <Section title="Lines">
        <table className="data-table responsive">
          <thead><tr><th>Item</th><th className="num">Ordered</th><th className="num">Shipped</th><th>Promised</th><th className="num">Price</th><th className="num">Before tax</th></tr></thead>
          <tbody>{lines.map((l: any, i: number) => <tr key={i}><td data-label="Item">{l.productNumber ? `${l.productNumber} ` : ''}{l.description}</td><td className="num" data-label="Ordered">{l.quantity} {l.uom}</td><td className="num" data-label="Shipped">{l.shippedQty}</td><td data-label="Promised">{l.promisedDate ?? ''}</td><td className="num" data-label="Price">{money(l.unitPriceCents, o.currency)}</td><td className="num" data-label="Before tax">{money(l.netCents, o.currency)}</td></tr>)}</tbody>
        </table>
        <p className="small">Total {money(o.totalCents, o.currency)} (tax {money(o.taxCents, o.currency)})</p>
      </Section>
      <Section title="Deliveries">
        {shipments.length ? <ul className="erp-list small">{shipments.map((s: any) => <li key={s.number}>{s.number}: {SHIP_WORDS[s.status] ?? s.status}{s.carrier ? `, ${s.carrier}` : ''}{s.tracking ? `, tracking ${s.tracking}` : ''}{s.plannedDate ? `, planned ${s.plannedDate}` : ''}{s.deliveredAt ? `, delivered ${new Date(s.deliveredAt).toLocaleDateString()}` : ''}</li>)}</ul> : <p className="muted small">Not shipped yet.</p>}
      </Section>
      <EnquiryForm portal={portal} orders={[]} orderId={o.id} />
    </Frame>
  );
}
