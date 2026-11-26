// BIZOMAT Marketplace inside the ERP, for a company's own people (/erp/c/<company>/marketplace): the supplier profile
// (registration, profile, locations, capabilities, listings, documents and BIZOMAT's checks, submission), requests for
// quotation the company sends, and those it receives. Everything is checked again on the server
// (src/worker/marketplace); these screens only show what the person may do. Free: nothing here is billed.
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { del, errorMessage, get, post, put } from '../../lib/api';
import { usePageTitle } from '../../lib/hooks';
import { Icon } from '../../components/ui/Icon';
import { EmptyState, ErrorBox, Loading, PageHeader } from '../../components/ui/ui';
import { Modal, useConfirm, useToast } from '../../components/ui/overlays';
import '../../styles/maintenance.css';
import '../../styles/erp.css';
import '../../styles/marketplace.css';
import { DISCLAIMER, categoryName, dateText, mkPage, mkPath, openDocument, timeText, uploadForm, type Capability, type Category, type Evidence, type Listing, type Location, type MktEvent, type SupplierView } from './api';
import { RfqDetail, RfqList, RfqNew, InvitationDetail, InvitationList } from './Rfqs';
import { CategorySelect, Notice } from './common';

const STATUS_BADGE: Record<string, string> = { draft: '', submitted: 'warning', approved: 'success', rejected: 'danger', suspended: 'danger', withdrawn: '' };
const AU_STATES = ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'];

export function useSupplierView(companyId: string) {
  return useQuery({ queryKey: ['mkt', companyId], queryFn: () => get<SupplierView>(mkPath(companyId)) });
}

export function MarketplaceArea({ companyId, companyName }: { companyId: string; companyName: string }) {
  usePageTitle('Marketplace', companyName);
  const q = useSupplierView(companyId);
  if (q.error) return <div className="page"><ErrorBox error={q.error} retry={() => q.refetch()} /></div>;
  if (!q.data) return <Loading />;
  if (!q.data.enabled) {
    return (
      <div className="page crm-page">
        <PageHeader title="Marketplace" subtitle={companyName} />
        <EmptyState icon="globe" title="The Marketplace is not open for this company yet">
          BIZOMAT is opening the Marketplace to businesses in stages. It is free for every business. When it opens for {companyName}, its owner and administrators can register it as a supplier here, and its people can send requests for quotation.
        </EmptyState>
      </div>
    );
  }
  const tab = (to: string, label: string, icon: string, end = false) => (
    <NavLink to={mkPage(companyId, to)} end={end} className={({ isActive }) => `tab${isActive ? ' active' : ''}`}><Icon name={icon} size={14} /> {label}</NavLink>
  );
  return (
    <div className="page crm-page">
      <PageHeader title="Marketplace" subtitle={`${companyName}: your supplier profile, and requests for quotation sent and received. Free for every business.`} />
      <nav className="tabs mt-tabs erp-area-tabs" aria-label="Marketplace sections">
        {tab('', 'Overview', 'home', true)}
        {q.data.supplier ? tab('/profile', 'Profile', 'building') : null}
        {q.data.supplier ? tab('/listings', 'Products and services', 'diamond') : null}
        {q.data.supplier && q.data.can?.manage ? tab('/documents', 'Documents and checks', 'shield') : null}
        {tab('/rfqs', 'Requests sent', 'message')}
        {tab('/invitations', 'Requests received', 'inbox')}
        {tab('/history', 'History', 'history')}
      </nav>
      <Routes>
        <Route index element={<Overview companyId={companyId} view={q.data} />} />
        <Route path="profile" element={<ProfilePage companyId={companyId} view={q.data} />} />
        <Route path="listings" element={<ListingsPage companyId={companyId} view={q.data} />} />
        <Route path="documents" element={<DocumentsPage companyId={companyId} view={q.data} />} />
        <Route path="rfqs" element={<RfqList companyId={companyId} view={q.data} />} />
        <Route path="rfqs/new" element={<RfqNew companyId={companyId} view={q.data} />} />
        <Route path="rfqs/:rfqId" element={<RfqDetail companyId={companyId} view={q.data} />} />
        <Route path="invitations" element={<InvitationList companyId={companyId} />} />
        <Route path="invitations/:rfqId" element={<InvitationDetail companyId={companyId} view={q.data} />} />
        <Route path="history" element={<HistoryPage companyId={companyId} />} />
      </Routes>
    </div>
  );
}

function useRefresh(companyId: string) {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ['mkt', companyId] });
}

// ------------------------------------------------------------------ overview

function Overview({ companyId, view }: { companyId: string; view: SupplierView }) {
  const toast = useToast();
  const confirm = useConfirm();
  const refresh = useRefresh(companyId);
  const s = view.supplier;
  const [name, setName] = useState(view.company?.name ?? '');
  const [ok, setOk] = useState(false);
  const register = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await post(mkPath(companyId, '/register'), { displayName: name, confirm: ok });
      toast('Registered as a supplier. Build the profile, then submit it for review.');
      await refresh();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  const act = async (path: string, done: string) => {
    try {
      await post(mkPath(companyId, path), {});
      toast(done);
      await refresh();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  return (
    <div className="stack">
      {!s ? (
        view.can?.manage ? (
          <form className="card card-pad stack" onSubmit={register}>
            <h2 className="crm-subhead">Register {view.company?.name} as a supplier</h2>
            <p className="muted">Registration, a basic profile and product and service listings are free. Buyers find you, ask for quotations, and agree, contract, invoice and pay you directly: BIZOMAT takes no payment and no commission.</p>
            <div className="field">
              <label htmlFor="mk-name">The name buyers know the business by</label>
              <input id="mk-name" className="input" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} required />
            </div>
            <label className="row"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /> I may register this business, and what it publishes will be accurate.</label>
            <div className="row"><div className="grow" /><button className="btn primary" disabled={!ok || name.trim().length < 2}>Register</button></div>
          </form>
        ) : (
          <EmptyState icon="building" title="Not registered as a supplier">The company’s owner or an administrator registers it. You can still send requests for quotation if your role allows.</EmptyState>
        )
      ) : (
        <section className="card card-pad stack">
          <div className="row">
            <h2 className="crm-subhead grow">{s.displayName}</h2>
            <span className={`badge ${STATUS_BADGE[s.status] ?? ''}`}>{s.statusLabel}</span>
          </div>
          {s.decisionNote && (s.status === 'rejected' || s.status === 'suspended' || s.decision === 'changes_rejected') ? <p><strong>BIZOMAT’s note:</strong> {s.decisionNote}</p> : null}
          {view.published ? (
            <p>Listed since {dateText(view.published.approvedAt)} (version {view.published.version}). <a href={`https://bizomat.ai${view.published.url}`} rel="noopener">See the public profile</a>.</p>
          ) : null}
          {s.changesPending ? <p className="muted">You have changes that are not public yet. {s.changesSubmitted ? 'They are waiting for BIZOMAT’s review.' : 'Submit them for review to publish them.'}</p> : null}
          {view.problems?.length && s.status !== 'approved' ? (
            <div>
              <strong>Before you submit</strong>
              <ul>{view.problems.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          ) : null}
          {view.can?.manage ? (
            <div className="row wrap">
              {['draft', 'rejected', 'withdrawn'].includes(s.status) ? <button className="btn primary" disabled={!!view.problems?.length} onClick={() => void act('/submit', 'Submitted for review')}>Submit for review</button> : null}
              {s.status === 'approved' && s.changesPending && !s.changesSubmitted ? <button className="btn primary" onClick={() => void act('/submit', 'Changes submitted for review')}>Submit changes for review</button> : null}
              {s.status === 'approved' || s.status === 'submitted' ? (
                <button className="btn" onClick={async () => (await confirm({ title: 'Withdraw from the Marketplace?', message: 'Your profile and listings are hidden from buyers at once. You can submit it again later.', confirmLabel: 'Withdraw', danger: true })) && void act('/withdraw', 'Withdrawn')}>Withdraw</button>
              ) : null}
            </div>
          ) : <Notice>Only the company’s owner and administrators submit or withdraw the profile.</Notice>}
        </section>
      )}
      {s ? <ApplicationCard view={view} /> : null}
      {s ? <Checklist companyId={companyId} view={view} /> : null}
      <EmailChoices />
      <section className="card card-pad stack">
        <h2 className="crm-subhead">What BIZOMAT checks, and what it does not</h2>
        <ul>
          <li><strong>Business identity checks</strong>: who the business is (its registration, name, address, contact). Each check shows on the profile with its date.</li>
          <li><strong>Documents sighted</strong>: a certificate, licence or insurance document issued by someone else that BIZOMAT has seen, with its issuer and expiry date. BIZOMAT does not certify anyone.</li>
          <li><strong>Quality</strong>: BIZOMAT does not assess the quality of any supplier’s products, services or work.</li>
        </ul>
        <Notice>{DISCLAIMER}</Notice>
      </section>
    </div>
  );
}

/** Where the application stands, what BIZOMAT asked for, what was checked and the latest alerts (Phase 6, onboarding). */
function ApplicationCard({ view }: { view: SupplierView }) {
  const app = view.application;
  if (!app) return null;
  const outcome = { verified: 'Confirmed on the register', unsuccessful: 'Not confirmed: a BIZOMAT reviewer checks it', unavailable: 'Not available: a BIZOMAT reviewer checks it by hand' } as const;
  const identity = (view.checks ?? []).filter((k: any) => k.area === 'identity' && !k.revokedAt);
  return (
    <section className="card card-pad stack" aria-labelledby="mkt-application">
      <div className="row"><h2 id="mkt-application" className="crm-subhead grow">Your application</h2><span className="badge">{app.label}</span></div>
      {app.infoRequest ? <div className="notice"><strong>BIZOMAT asks:</strong> {app.infoRequest} Make the changes, then choose Submit for review again.</div> : null}
      <div className="mkt-grid-2">
        <div>
          <h3 className="small">Business identity</h3>
          {identity.length ? <ul className="mkt-list">{identity.map((k: any) => <li key={k.id}>{k.label}: {k.result === 'passed' ? 'passed' : 'not passed'} <span className="muted small">({k.automated ? 'automated check' : 'checked by BIZOMAT'}, {dateText(k.checkedAt)})</span></li>)}</ul> : <p className="muted small">No identity check yet.</p>}
          {view.identityLookups?.length ? <p className="small muted">Last register look-up: {outcome[view.identityLookups[0].outcome]} ({dateText(view.identityLookups[0].checkedAt)}). {view.identityLookups[0].detail}</p> : null}
        </div>
        <div>
          <h3 className="small">Documents</h3>
          {view.evidence?.length ? <ul className="mkt-list">{view.evidence.filter((e) => !e.removedAt).map((e) => <li key={e.id}>{e.title}: {e.reviewLabel ?? e.scanStatus}{e.expiresOn ? <span className="muted small"> (expires {dateText(e.expiresOn)})</span> : null}</li>)}</ul> : <p className="muted small">No documents. They are optional.</p>}
        </div>
      </div>
      <p className="small muted">An identity check says who the business is. It is not a certification and says nothing about the quality of the work.</p>
      {view.alerts?.length ? <><h3 className="small">Latest Marketplace alerts</h3><ul className="mkt-list">{view.alerts.map((a, i) => <li key={i}><a href={`/erp${a.link}`}>{a.title}</a> <span className="muted small">{dateText(a.at)}</span></li>)}</ul></> : null}
    </section>
  );
}

/** The person's own choice of Marketplace emails, by category; in-app alerts always arrive. */
function EmailChoices() {
  const toast = useToast();
  const q = useQuery({ queryKey: ['mkt', 'email-choices'], queryFn: () => get<{ categories: { key: string; label: string; email: boolean }[] }>('/marketplace/notification-preferences') });
  const save = async (key: string, email: boolean) => {
    try {
      await put('/marketplace/notification-preferences', { categories: [{ key, email }] });
      await q.refetch();
      toast(email ? 'You will get these emails' : 'No more emails of this kind; the alerts stay in BIZOMAT ERP');
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  if (!q.data) return null;
  return (
    <section className="card card-pad stack" aria-labelledby="mkt-email-choices">
      <h2 id="mkt-email-choices" className="crm-subhead">Your Marketplace emails</h2>
      <p className="small muted">Alerts always appear in BIZOMAT ERP. Choose which ones you also get by email (when BIZOMAT sends Marketplace email). Emails never hold drawings, quotations or messages: they link here.</p>
      <ul className="mkt-list">{q.data.categories.map((c) => <li key={c.key}><label className="row"><input type="checkbox" checked={c.email} onChange={(e) => void save(c.key, e.target.checked)} /> {c.label}</label></li>)}</ul>
    </section>
  );
}

/** The steps from registration to a listed, free profile (Phase 6, the pilot): each with where to do it. */
function Checklist({ companyId, view }: { companyId: string; view: SupplierView }) {
  const s = view.supplier!;
  const submitted = ['submitted', 'approved'].includes(s.status);
  const steps: { done: boolean; label: string; to?: string; optional?: boolean }[] = [
    { done: true, label: 'Register the company as a supplier' },
    { done: !!(s.summary && s.primaryCategoryId), label: 'Describe the business: a short summary and its main category', to: '/profile' },
    { done: !!view.locations?.length, label: 'Add at least one location (suburb and state; street addresses are never published)', to: '/profile' },
    { done: !!view.capabilities?.length, label: 'Add at least one capability: what the business makes or does', to: '/profile' },
    { done: !!view.listings?.some((l) => l.status === 'published'), label: 'List a product or service (free)', to: '/listings', optional: true },
    { done: !!view.evidence?.length, label: 'Add documents for BIZOMAT to sight, such as insurance or certificates (they stay private)', to: '/documents', optional: true },
    { done: submitted, label: 'Submit the profile for BIZOMAT’s review' },
    { done: s.status === 'approved' && !!view.published, label: 'BIZOMAT approves it: buyers can find the business and ask it to quote' },
  ];
  const left = steps.filter((x) => !x.done && !x.optional).length;
  return (
    <section className="card card-pad stack" aria-labelledby="mkt-steps">
      <h2 id="mkt-steps" className="crm-subhead">{left ? `Getting listed: ${left} step${left === 1 ? '' : 's'} to go` : 'Listed in the Marketplace'}</h2>
      <ol className="mkt-steps">
        {steps.map((x) => (
          <li key={x.label} className={x.done ? 'done' : ''}>
            <span className={`badge ${x.done ? 'success' : ''}`}>{x.done ? 'Done' : x.optional ? 'Optional' : 'To do'}</span>{' '}
            {x.to && !x.done ? <Link to={mkPage(companyId, x.to)}>{x.label}</Link> : x.label}
          </li>
        ))}
      </ol>
      <p className="small muted">Everything here is free. Buyers contact you through requests for quotation; you agree the price, contract, invoice and payment with them directly.</p>
    </section>
  );
}

// ------------------------------------------------------------------ profile, locations, capabilities

function ProfilePage({ companyId, view }: { companyId: string; view: SupplierView }) {
  const toast = useToast();
  const refresh = useRefresh(companyId);
  const s = view.supplier!;
  const cats = view.categories ?? [];
  const edit = !!view.can?.edit && s.status !== 'suspended';
  const [f, setF] = useState({ displayName: s.displayName, summary: s.summary, description: s.description, website: s.website, publicEmail: s.publicEmail, publicPhone: s.publicPhone, yearEstablished: s.yearEstablished ? String(s.yearEstablished) : '', employees: s.employees, primaryCategoryId: s.primaryCategoryId ?? '', contactName: (s as any).contactName ?? '', contactEmail: (s as any).contactEmail ?? '', contactPhone: (s as any).contactPhone ?? '', areasServed: (s as any).areasServed ?? '' });
  const save = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await put(mkPath(companyId, '/profile'), { ...f, yearEstablished: f.yearEstablished ? Number(f.yearEstablished) : null, primaryCategoryId: f.primaryCategoryId || null });
      toast(s.status === 'approved' ? 'Saved. Submit the changes for review to publish them.' : 'Saved');
      await refresh();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  const field = (k: keyof typeof f, label: string, opts: { hint?: string; type?: string; max?: number; area?: boolean } = {}) => (
    <div className={`field${opts.area ? ' mkt-span-2' : ''}`}>
      <label htmlFor={`mkp-${k}`}>{label}</label>
      {opts.area ? (
        <textarea id={`mkp-${k}`} className="input" rows={4} maxLength={opts.max} disabled={!edit} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
      ) : (
        <input id={`mkp-${k}`} className="input" type={opts.type ?? 'text'} maxLength={opts.max} disabled={!edit} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
      )}
      {opts.hint ? <span className="muted small">{opts.hint}</span> : null}
    </div>
  );
  return (
    <div className="stack">
      <form className="card card-pad stack" onSubmit={save}>
        <h2 className="crm-subhead">Business profile</h2>
        <Notice>Everything on this card is public once BIZOMAT approves it. The legal name and ABN come from your company’s registration.</Notice>
        <div className="form-grid">
          {field('displayName', 'Name', { max: 120 })}
          <div className="field">
            <label htmlFor="mkp-cat">Main category</label>
            <CategorySelect id="mkp-cat" categories={cats} value={f.primaryCategoryId} onChange={(v) => setF({ ...f, primaryCategoryId: v })} disabled={!edit} allowEmpty="Choose" />
          </div>
          {field('summary', 'Summary', { max: 300, area: true, hint: 'At least 20 characters. Shown in search results.' })}
          {field('description', 'About the business', { max: 5000, area: true })}
          {field('website', 'Website', { hint: 'A full https:// address', max: 200 })}
          {field('publicEmail', 'Public email for enquiries', { type: 'email', max: 254, hint: 'Optional. Shown to everyone.' })}
          {field('publicPhone', 'Public phone', { max: 30, hint: 'Optional. Shown to everyone.' })}
          {field('areasServed', 'Areas served', { max: 300, hint: 'Optional. For example: Hunter Valley and Central Coast, or all of Australia.' })}
          {field('yearEstablished', 'Year established', { type: 'number' })}
          <div className="field">
            <label htmlFor="mkp-emp">Employees</label>
            <select id="mkp-emp" className="select" disabled={!edit} value={f.employees} onChange={(e) => setF({ ...f, employees: e.target.value })}>
              <option value="">Not stated</option>
              {['1-4', '5-19', '20-199', '200+'].map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
        </div>
        <h3 className="small">Your contact for BIZOMAT (private)</h3>
        <Notice>Never published: BIZOMAT uses it about your application and your profile.</Notice>
        <div className="form-grid">
          {field('contactName', 'Contact name', { max: 120 })}
          {field('contactEmail', 'Business email', { type: 'email', max: 254 })}
          {field('contactPhone', 'Business phone', { max: 30 })}
        </div>
        {edit ? <div className="row"><div className="grow" /><button className="btn primary">Save profile</button></div> : <Notice>Your role can only view this profile.</Notice>}
      </form>
      <Locations companyId={companyId} locations={view.locations ?? []} edit={edit} />
      <Capabilities companyId={companyId} items={view.capabilities ?? []} categories={cats} edit={edit} />
    </div>
  );
}

function Locations({ companyId, locations, edit }: { companyId: string; locations: Location[]; edit: boolean }) {
  const toast = useToast();
  const refresh = useRefresh(companyId);
  const blank = { kind: 'factory', label: '', addressLine: '', suburb: '', state: 'NSW', postcode: '', country: 'AU' };
  const [f, setF] = useState<typeof blank & { id?: string }>(blank);
  const [open, setOpen] = useState(false);
  const save = async () => {
    try {
      if (f.id) await put(mkPath(companyId, `/locations/${f.id}`), f);
      else await post(mkPath(companyId, '/locations'), f);
      setOpen(false);
      await refresh();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  const remove = async (id: string) => {
    try {
      await del(mkPath(companyId, `/locations/${id}`));
      await refresh();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  return (
    <section className="card card-pad stack">
      <div className="row"><h2 className="crm-subhead grow">Locations</h2>{edit ? <button className="btn" onClick={() => { setF(blank); setOpen(true); }}><Icon name="plus" /> Add location</button> : null}</div>
      <Notice>The public profile shows the suburb, state, postcode and country. The street address stays private.</Notice>
      {!locations.length ? <p className="muted">No locations yet.</p> : (
        <ul className="mkt-list">
          {locations.map((l) => (
            <li key={l.id} className="row">
              <span className="grow"><strong>{l.kindLabel}</strong>{l.label ? `: ${l.label}` : ''}. {l.suburb} {l.state} {l.postcode}{l.country !== 'AU' ? `, ${l.country}` : ''}{l.addressLine ? <span className="muted small"> (private: {l.addressLine})</span> : null}</span>
              {edit ? <><button className="btn sm" onClick={() => { setF({ ...l }); setOpen(true); }}>Edit</button><button className="btn sm ghost danger" onClick={() => void remove(l.id)}>Remove</button></> : null}
            </li>
          ))}
        </ul>
      )}
      {open ? (
        <Modal title={f.id ? 'Edit location' : 'Add location'} onClose={() => setOpen(false)} footer={<><button className="btn" onClick={() => setOpen(false)}>Cancel</button><button className="btn primary" onClick={() => void save()}>Save</button></>}>
          <div className="form-grid">
            <div className="field"><label htmlFor="ml-kind">Kind</label><select id="ml-kind" className="select" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>{[['head_office', 'Head office'], ['branch', 'Branch'], ['factory', 'Factory or workshop'], ['warehouse', 'Warehouse'], ['service_centre', 'Service centre']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <div className="field"><label htmlFor="ml-label">Label (optional)</label><input id="ml-label" className="input" maxLength={80} value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} /></div>
            <div className="field mkt-span-2"><label htmlFor="ml-addr">Street address (private)</label><input id="ml-addr" className="input" maxLength={200} value={f.addressLine} onChange={(e) => setF({ ...f, addressLine: e.target.value })} /></div>
            <div className="field"><label htmlFor="ml-sub">Suburb or town</label><input id="ml-sub" className="input" maxLength={80} value={f.suburb} onChange={(e) => setF({ ...f, suburb: e.target.value })} /></div>
            <div className="field"><label htmlFor="ml-country">Country</label><input id="ml-country" className="input" maxLength={2} value={f.country} onChange={(e) => setF({ ...f, country: e.target.value.toUpperCase() })} /></div>
            <div className="field"><label htmlFor="ml-state">State</label>{f.country === 'AU' ? <select id="ml-state" className="select" value={f.state} onChange={(e) => setF({ ...f, state: e.target.value })}>{AU_STATES.map((s) => <option key={s}>{s}</option>)}</select> : <input id="ml-state" className="input" maxLength={60} value={f.state} onChange={(e) => setF({ ...f, state: e.target.value })} />}</div>
            <div className="field"><label htmlFor="ml-pc">Postcode</label><input id="ml-pc" className="input" maxLength={12} value={f.postcode} onChange={(e) => setF({ ...f, postcode: e.target.value })} /></div>
          </div>
        </Modal>
      ) : null}
    </section>
  );
}

function Capabilities({ companyId, items, categories, edit }: { companyId: string; items: Capability[]; categories: Category[]; edit: boolean }) {
  const toast = useToast();
  const refresh = useRefresh(companyId);
  const blank = { categoryId: categories[0]?.children[0]?.id ?? '', title: '', description: '', processes: '', equipment: '', materials: '', capacity: '', standards: '' };
  const [f, setF] = useState<typeof blank & { id?: string }>(blank);
  const [open, setOpen] = useState(false);
  const save = async () => {
    try {
      if (f.id) await put(mkPath(companyId, `/capabilities/${f.id}`), f);
      else await post(mkPath(companyId, '/capabilities'), f);
      setOpen(false);
      await refresh();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  return (
    <section className="card card-pad stack">
      <div className="row"><h2 className="crm-subhead grow">Capabilities</h2>{edit ? <button className="btn" onClick={() => { setF(blank); setOpen(true); }}><Icon name="plus" /> Add capability</button> : null}</div>
      <Notice>What the business can do, as the business declares it. Standards listed here are declared by you, not checked by BIZOMAT.</Notice>
      {!items.length ? <p className="muted">No capabilities yet.</p> : (
        <ul className="mkt-list">
          {items.map((x) => (
            <li key={x.id} className="row">
              <span className="grow"><strong>{x.title}</strong> <span className="muted small">{categoryName(categories, x.categoryId)}</span>{x.processes ? <div className="small">Processes: {x.processes}</div> : null}{x.equipment ? <div className="small">Equipment: {x.equipment}</div> : null}{x.materials ? <div className="small">Materials: {x.materials}</div> : null}{x.capacity ? <div className="small">Capacity: {x.capacity}</div> : null}{x.standards ? <div className="small">Standards (declared): {x.standards}</div> : null}</span>
              {edit ? <><button className="btn sm" onClick={() => { setF({ ...blank, ...x, processes: x.processes ?? "", equipment: x.equipment ?? "" }); setOpen(true); }}>Edit</button><button className="btn sm ghost danger" onClick={async () => { try { await del(mkPath(companyId, `/capabilities/${x.id}`)); await refresh(); } catch (err) { toast(errorMessage(err), 'error'); } }}>Remove</button></> : null}
            </li>
          ))}
        </ul>
      )}
      {open ? (
        <Modal title={f.id ? 'Edit capability' : 'Add capability'} onClose={() => setOpen(false)} footer={<><button className="btn" onClick={() => setOpen(false)}>Cancel</button><button className="btn primary" onClick={() => void save()}>Save</button></>}>
          <div className="form-grid">
            <div className="field mkt-span-2"><label htmlFor="mc-title">Capability</label><input id="mc-title" className="input" maxLength={120} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="For example: 5-axis CNC milling" /></div>
            <div className="field mkt-span-2"><label htmlFor="mc-cat">Category</label><CategorySelect id="mc-cat" categories={categories} value={f.categoryId} onChange={(v) => setF({ ...f, categoryId: v })} /></div>
            <div className="field mkt-span-2"><label htmlFor="mc-desc">Description</label><textarea id="mc-desc" className="input" rows={3} maxLength={2000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
            <div className="field"><label htmlFor="mc-proc">Processes (optional)</label><input id="mc-proc" className="input" maxLength={300} value={f.processes} onChange={(e) => setF({ ...f, processes: e.target.value })} placeholder="For example: MIG and TIG welding" /></div>
            <div className="field"><label htmlFor="mc-eq">Equipment and machinery (optional)</label><input id="mc-eq" className="input" maxLength={300} value={f.equipment} onChange={(e) => setF({ ...f, equipment: e.target.value })} placeholder="For example: 3 m press brake" /></div>
            <div className="field"><label htmlFor="mc-mat">Materials and grades (optional)</label><input id="mc-mat" className="input" maxLength={300} value={f.materials} onChange={(e) => setF({ ...f, materials: e.target.value })} /></div>
            <div className="field"><label htmlFor="mc-cap">Capacity (optional)</label><input id="mc-cap" className="input" maxLength={300} value={f.capacity} onChange={(e) => setF({ ...f, capacity: e.target.value })} /></div>
            <div className="field mkt-span-2"><label htmlFor="mc-std">Standards you work to (declared)</label><input id="mc-std" className="input" maxLength={300} value={f.standards} onChange={(e) => setF({ ...f, standards: e.target.value })} /></div>
          </div>
        </Modal>
      ) : null}
    </section>
  );
}

// ------------------------------------------------------------------ listings

function ListingsPage({ companyId, view }: { companyId: string; view: SupplierView }) {
  const toast = useToast();
  const refresh = useRefresh(companyId);
  const cats = view.categories ?? [];
  const edit = !!view.can?.edit && view.supplier?.status !== 'suspended';
  const blank = { kind: 'product', title: '', summary: '', description: '', categoryId: cats[0]?.children[0]?.id ?? '', reference: '' };
  const [f, setF] = useState<typeof blank & { id?: string }>(blank);
  const [open, setOpen] = useState(false);
  const save = async () => {
    try {
      if (f.id) await put(mkPath(companyId, `/listings/${f.id}`), f);
      else await post(mkPath(companyId, '/listings'), f);
      setOpen(false);
      await refresh();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  const act = async (l: Listing, action: 'publish' | 'unpublish' | 'remove') => {
    try {
      await post(mkPath(companyId, `/listings/${l.id}/${action}`), action === 'remove' ? { reason: '' } : {});
      await refresh();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  const list = (view.listings ?? []).filter((l) => l.status !== 'removed' || l.removedByAdmin);
  return (
    <section className="card card-pad stack">
      <div className="row"><h2 className="crm-subhead grow">Products and services</h2>{edit ? <button className="btn primary" onClick={() => { setF(blank); setOpen(true); }}><Icon name="plus" /> New listing</button> : null}</div>
      <Notice>Listings are free. A published listing is public while your profile is listed. No prices are shown: buyers ask for a quotation.</Notice>
      {!list.length ? <p className="muted">No listings yet.</p> : (
        <div className="crm-table-scroll">
          <table className="data-table responsive">
            <thead><tr><th>Listing</th><th>Kind</th><th>Category</th><th>Status</th><th /></tr></thead>
            <tbody>
              {list.map((l) => (
                <tr key={l.id}>
                  <td data-label="Listing"><strong>{l.title}</strong>{l.summary ? <div className="muted small">{l.summary}</div> : null}</td>
                  <td data-label="Kind">{l.kind === 'product' ? 'Product' : 'Service'}</td>
                  <td data-label="Category">{categoryName(cats, l.categoryId)}</td>
                  <td data-label="Status">{l.status === 'published' ? <span className="badge success">Published</span> : l.removedByAdmin ? <span className="badge danger" title={l.removedReason}>Removed by BIZOMAT</span> : <span className="badge">Draft</span>}</td>
                  <td data-label="">
                    {edit && l.status !== 'removed' ? (
                      <div className="row wrap">
                        <button className="btn sm" onClick={() => { setF({ ...l }); setOpen(true); }}>Edit</button>
                        {l.status === 'draft' ? <button className="btn sm primary" onClick={() => void act(l, 'publish')}>Publish</button> : <button className="btn sm" onClick={() => void act(l, 'unpublish')}>Unpublish</button>}
                        <button className="btn sm ghost danger" onClick={() => void act(l, 'remove')}>Remove</button>
                      </div>
                    ) : l.removedByAdmin ? <span className="muted small">{l.removedReason}</span> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {open ? (
        <Modal title={f.id ? 'Edit listing' : 'New listing'} onClose={() => setOpen(false)} footer={<><button className="btn" onClick={() => setOpen(false)}>Cancel</button><button className="btn primary" onClick={() => void save()}>Save</button></>}>
          <div className="form-grid">
            <div className="field"><label htmlFor="mli-kind">Kind</label><select id="mli-kind" className="select" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}><option value="product">Product</option><option value="service">Service</option></select></div>
            <div className="field"><label htmlFor="mli-ref">Your reference (optional)</label><input id="mli-ref" className="input" maxLength={80} value={f.reference} onChange={(e) => setF({ ...f, reference: e.target.value })} /></div>
            <div className="field mkt-span-2"><label htmlFor="mli-title">Title</label><input id="mli-title" className="input" maxLength={120} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
            <div className="field mkt-span-2"><label htmlFor="mli-cat">Category</label><CategorySelect id="mli-cat" categories={cats} value={f.categoryId} onChange={(v) => setF({ ...f, categoryId: v })} /></div>
            <div className="field mkt-span-2"><label htmlFor="mli-sum">Summary</label><input id="mli-sum" className="input" maxLength={300} value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} /></div>
            <div className="field mkt-span-2"><label htmlFor="mli-desc">Description</label><textarea id="mli-desc" className="input" rows={4} maxLength={5000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
          </div>
        </Modal>
      ) : null}
    </section>
  );
}

// ------------------------------------------------------------------ documents and checks

const EXPIRY_BADGE: Record<string, ReactNode> = { none: null, valid: <span className="badge success">Current</span>, expiring: <span className="badge warning">Expires soon</span>, expired: <span className="badge danger">Expired</span> };
const SCAN_TEXT: Record<string, string> = { pending: 'Waiting for the malware scan', scanning: 'Being scanned', clean: 'Scanned clean', infected: 'Refused: malware found', failed: 'Scan failed: upload it again' };

function DocumentsPage({ companyId, view }: { companyId: string; view: SupplierView }) {
  const toast = useToast();
  const refresh = useRefresh(companyId);
  const [f, setF] = useState({ kind: 'certificate', title: '', issuer: '', reference: '', issuedOn: '', expiresOn: '' });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const docs = view.evidence ?? [];
  const checks = view.checks ?? [];
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return toast('Choose a file', 'error');
    const form = new FormData();
    for (const [k, v] of Object.entries(f)) if (v) form.set(k, v);
    form.set('file', file);
    setBusy(true);
    try {
      await uploadForm(mkPath(companyId, '/evidence'), form);
      toast('Uploaded. It is scanned for malware before anyone can open it.');
      setF({ ...f, title: '', issuer: '', reference: '', issuedOn: '', expiresOn: '' });
      setFile(null);
      await refresh();
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };
  const area = (a: 'identity' | 'document') => checks.filter((k) => k.area === a);
  return (
    <div className="stack">
      <section className="card card-pad stack">
        <h2 className="crm-subhead">Checks recorded by BIZOMAT</h2>
        <div className="mkt-two">
          {(['identity', 'document'] as const).map((a) => (
            <div key={a}>
              <h3 className="small">{a === 'identity' ? 'Business identity checks' : 'Documents sighted (not a certification by BIZOMAT)'}</h3>
              {!area(a).length ? <p className="muted small">None yet.</p> : (
                <ul className="mkt-list">
                  {area(a).map((k) => (
                    <li key={k.id}>
                      <span className={`badge ${k.revokedAt ? '' : k.result === 'passed' ? 'success' : 'danger'}`}>{k.revokedAt ? 'Revoked' : k.result === 'passed' ? 'Passed' : 'Not passed'}</span> {k.label}{k.subject ? `: ${k.subject}` : ''} <span className="muted small">{dateText(k.checkedAt)}{k.validUntil ? `, valid until ${dateText(k.validUntil)}` : ''}{k.revokedReason ? `. ${k.revokedReason}` : ''}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
        <Notice>BIZOMAT does not assess the quality of products, services or work.</Notice>
      </section>
      <form className="card card-pad stack" onSubmit={submit}>
        <h2 className="crm-subhead">Add a document for review</h2>
        <Notice>Documents are private: only your company’s owner and administrators, and the BIZOMAT staff who review suppliers, can open them, never the public. PDF, PNG or JPEG, up to 2 MB each; you can keep up to 10 documents at a time.</Notice>
        <div className="form-grid">
          <div className="field"><label htmlFor="me-kind">Kind</label><select id="me-kind" className="select" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>{[['business_registration', 'Business registration document'], ['certificate', 'Certificate'], ['licence', 'Licence or accreditation'], ['insurance', 'Insurance certificate of currency'], ['other', 'Other']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div className="field"><label htmlFor="me-title">Title</label><input id="me-title" className="input" maxLength={160} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="For example: ISO 9001 certificate" /></div>
          <div className="field"><label htmlFor="me-issuer">Issued by</label><input id="me-issuer" className="input" maxLength={160} value={f.issuer} onChange={(e) => setF({ ...f, issuer: e.target.value })} /></div>
          <div className="field"><label htmlFor="me-ref">Number or reference (private)</label><input id="me-ref" className="input" maxLength={120} value={f.reference} onChange={(e) => setF({ ...f, reference: e.target.value })} /></div>
          <div className="field"><label htmlFor="me-issued">Issued on</label><input id="me-issued" type="date" className="input" value={f.issuedOn} onChange={(e) => setF({ ...f, issuedOn: e.target.value })} /></div>
          <div className="field"><label htmlFor="me-exp">Expires on</label><input id="me-exp" type="date" className="input" value={f.expiresOn} onChange={(e) => setF({ ...f, expiresOn: e.target.value })} /></div>
          <div className="field mkt-span-2"><label htmlFor="me-file">File</label><input id="me-file" type="file" accept="application/pdf,image/png,image/jpeg" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
        </div>
        <div className="row"><div className="grow" /><button className="btn primary" disabled={busy}>Upload</button></div>
      </form>
      <section className="card card-pad stack">
        <h2 className="crm-subhead">Your documents</h2>
        {!docs.length ? <p className="muted">No documents yet.</p> : (
          <ul className="mkt-list">
            {docs.map((d: Evidence) => (
              <li key={d.id} className="row wrap">
                <span className="grow"><strong>{d.title}</strong> <span className="muted small">{d.kindLabel}{d.issuer ? `, ${d.issuer}` : ''}{d.expiresOn ? `, expires ${dateText(d.expiresOn)}` : ''}</span> {EXPIRY_BADGE[d.expiry]} {d.removedAt ? <span className="badge">Withdrawn</span> : null}<div className="muted small">{SCAN_TEXT[d.scanStatus] ?? d.scanStatus}{d.reviewLabel ? `. ${d.reviewLabel}${d.review?.reviewedAt ? ` (${dateText(d.review.reviewedAt)})` : ''}` : ''}</div></span>
                {d.scanStatus === 'clean' ? <button className="btn sm" onClick={() => void openDocument(mkPath(companyId, `/evidence/${d.id}/link`)).catch((err) => toast(errorMessage(err), 'error'))}><Icon name="download" /> Open</button> : null}
                {!d.removedAt ? <button className="btn sm ghost danger" onClick={async () => { try { await post(mkPath(companyId, `/evidence/${d.id}/remove`), {}); await refresh(); } catch (err) { toast(errorMessage(err), 'error'); } }}>Withdraw</button> : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

// ------------------------------------------------------------------ history

function HistoryPage({ companyId }: { companyId: string }) {
  const q = useQuery({ queryKey: ['mkt', companyId, 'events'], queryFn: () => get<{ events: MktEvent[] }>(mkPath(companyId, '/events')) });
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  return (
    <section className="card card-pad stack">
      <h2 className="crm-subhead">Marketplace history</h2>
      {!q.data.events.length ? <p className="muted">Nothing yet.</p> : (
        <ul className="mkt-list">
          {q.data.events.map((e) => <li key={e.id}><span className="muted small">{timeText(e.at)}</span> {e.summary} <span className="muted small">({e.actorKind === 'admin' ? `BIZOMAT: ${e.actorName}` : e.actorName || 'BIZOMAT'})</span></li>)}
        </ul>
      )}
    </section>
  );
}

