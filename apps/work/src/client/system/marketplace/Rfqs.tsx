// Requests for quotation in the ERP (Marketplace, Phase 2): the buyer's side (list, new request with structured
// requirements, suppliers chosen from the directory, documents, clarification, the quotation comparison, outcome and
// closing) and the supplier's side (requests received, accept or decline, questions, quotations and revisions, documents).
// The server enforces every rule and keeps each supplier out of every other supplier's records; these screens only show.
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage, get, post, put } from '../../lib/api';
import { useDebounced } from '../../lib/hooks';
import { Icon } from '../../components/ui/Icon';
import { EmptyState, ErrorBox, Loading } from '../../components/ui/ui';
import { Modal, useConfirm, useToast } from '../../components/ui/overlays';
import { categoryName, dateText, mkPage, mkPath, money, openDocument, timeText, toCents, uploadForm, type SupplierView } from './api';
import { CategorySelect, Notice } from './common';

const RFQ_DISCLAIMER = 'BIZOMAT passes requests and quotations between businesses. It takes no payment, holds no funds, charges no commission and is not a party to any contract: the buyer and the supplier agree, contract, invoice and pay each other directly.';
const RFQ_STATUS: Record<string, [string, string]> = { draft: ['Draft', ''], submitted: ['Held for BIZOMAT’s review', 'warning'], sent: ['Sent', 'info'], closed: ['Closed', 'success'], cancelled: ['Cancelled', ''], expired: ['Expired', 'danger'] };
const INV_STATUS: Record<string, string> = { selected: 'Chosen', invited: 'Invited', viewed: 'Opened', accepted: 'Accepted', declined: 'Declined', clarification: 'Asked a question', quoted: 'Quoted', withdrawn: 'Withdrew' };
const SCAN: Record<string, string> = { pending: 'Waiting for the malware scan', scanning: 'Being scanned', clean: '', infected: 'Refused: malware found', failed: 'Scan failed' };
const Badge = ({ s }: { s: string }) => <span className={`badge ${RFQ_STATUS[s]?.[1] ?? ''}`}>{RFQ_STATUS[s]?.[0] ?? s}</span>;

function useRfq(companyId: string, id: string) {
  return useQuery({ queryKey: ['mkt', companyId, 'rfq', id], queryFn: () => get<any>(mkPath(companyId, `/rfqs/${id}`)) });
}

// ------------------------------------------------------------------ the buyer

export function RfqList({ companyId, view }: { companyId: string; view: SupplierView }) {
  const q = useQuery({ queryKey: ['mkt', companyId, 'rfqs'], queryFn: () => get<any>(mkPath(companyId, '/rfqs')), retry: false });
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  return (
    <section className="card card-pad stack">
      <div className="row"><h2 className="crm-subhead grow">Requests for quotation you send</h2>{view.can?.edit ? <Link className="btn primary" to={mkPage(companyId, '/rfqs/new')}><Icon name="plus" /> New request</Link> : null}</div>
      <Notice>{RFQ_DISCLAIMER}</Notice>
      {!q.data.rfqs.length ? <EmptyState icon="message" title="No requests yet">Describe what you need, choose suppliers from the Marketplace and ask them to quote. Free.</EmptyState> : (
        <div className="crm-table-scroll">
          <table className="data-table responsive">
            <thead><tr><th>Reference</th><th>Title</th><th>Status</th><th>Replies by</th><th className="num">Suppliers</th><th className="num">Quotations</th></tr></thead>
            <tbody>
              {q.data.rfqs.map((r: any) => (
                <tr key={r.id}>
                  <td data-label="Reference"><Link className="mt-primary mt-num" to={mkPage(companyId, `/rfqs/${r.id}`)}>{r.reference}</Link></td>
                  <td data-label="Title">{r.title}</td>
                  <td data-label="Status"><Badge s={r.status} />{r.outcome ? <div className="muted small">Outcome: {r.outcome.outcome.replace('_', ' ')}</div> : null}</td>
                  <td data-label="Replies by">{dateText(r.replyBy)}</td>
                  <td data-label="Suppliers" className="num">{r.suppliers}</td>
                  <td data-label="Quotations" className="num">{r.quotes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

interface Line { item: string; material: string; process: string; quantity: string; uom: string; finish: string; tolerance: string; notes: string }
const blankLine = (): Line => ({ item: '', material: '', process: '', quantity: '1', uom: 'each', finish: '', tolerance: '', notes: '' });

function RfqForm({ companyId, view, initial, onSaved }: { companyId: string; view: SupplierView; initial?: any; onSaved: (id: string) => void }) {
  const toast = useToast();
  const r = initial?.rfq;
  const [f, setF] = useState({
    title: r?.title ?? '',
    description: r?.description ?? '',
    categoryId: r?.categoryId ?? '',
    technicalRequirements: r?.technicalRequirements ?? '',
    qualityRequirements: r?.qualityRequirements ?? '',
    deliverySuburb: r?.delivery.suburb ?? '',
    deliveryState: r?.delivery.state ?? '',
    deliveryTerms: r?.delivery.terms ?? '',
    requiredBy: r?.requiredBy ?? '',
    replyBy: r?.replyBy ?? '',
    expiresOn: r?.expiresOn ?? '',
    currency: r?.currency ?? 'AUD',
    targetBudget: r?.targetBudgetCents != null ? String(r.targetBudgetCents / 100) : '',
    budgetShared: !!r?.budgetShared,
    sharingNote: r?.sharingNote ?? '',
  });
  const [lines, setLines] = useState<Line[]>(initial?.lines?.length ? initial.lines.map((l: any) => ({ ...l, quantity: String(l.quantity) })) : [blankLine()]);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const save = async (e: FormEvent) => {
    e.preventDefault();
    const { targetBudget, ...rest } = f;
    const body = { ...rest, targetBudgetCents: targetBudget.trim() ? toCents(targetBudget) : null, categoryId: f.categoryId || null, requiredBy: f.requiredBy || null, replyBy: f.replyBy || null, expiresOn: f.expiresOn || null, lines: lines.filter((l) => l.item.trim()).map((l) => ({ ...l, quantity: Number(l.quantity) })) };
    try {
      const out = r ? await put<any>(mkPath(companyId, `/rfqs/${r.id}`), body) : await post<any>(mkPath(companyId, '/rfqs'), body);
      toast('Saved as a draft');
      onSaved(out.rfq.id);
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  const line = (i: number, k: keyof Line) => (e: { target: { value: string } }) => setLines(lines.map((l, j) => (j === i ? { ...l, [k]: e.target.value } : l)));
  return (
    <form className="card card-pad stack" onSubmit={save}>
      <h2 className="crm-subhead">{r ? `Edit ${r.reference}` : 'New request for quotation'}</h2>
      <div className="form-grid">
        <div className="field mkt-span-2"><label htmlFor="rf-title">Title</label><input id="rf-title" className="input" maxLength={160} value={f.title} onChange={set('title')} required /></div>
        <div className="field"><label htmlFor="rf-cat">Category</label><CategorySelect id="rf-cat" categories={view.categories ?? []} value={f.categoryId} onChange={(v) => setF({ ...f, categoryId: v })} allowEmpty="Not stated" /></div>
        <div className="field"><label htmlFor="rf-cur">Currency you would like quotes in</label><input id="rf-cur" className="input" maxLength={3} value={f.currency} onChange={(e) => setF({ ...f, currency: e.target.value.toUpperCase() })} /></div>
        <div className="field mkt-span-2"><label htmlFor="rf-desc">What you need</label><textarea id="rf-desc" className="input" rows={3} maxLength={5000} value={f.description} onChange={set('description')} /></div>
        <div className="field mkt-span-2"><label htmlFor="rf-tech">Technical requirements</label><textarea id="rf-tech" className="input" rows={3} maxLength={5000} value={f.technicalRequirements} onChange={set('technicalRequirements')} placeholder="Drawings, tolerances, finishes, inspection" /></div>
        <div className="field mkt-span-2"><label htmlFor="rf-qual">Quality and documents you need from the supplier</label><textarea id="rf-qual" className="input" rows={2} maxLength={2000} value={f.qualityRequirements} onChange={set('qualityRequirements')} placeholder="For example: material certificates, first article inspection" /></div>
        <div className="field"><label htmlFor="rf-sub">Deliver to (suburb)</label><input id="rf-sub" className="input" maxLength={80} value={f.deliverySuburb} onChange={set('deliverySuburb')} /></div>
        <div className="field"><label htmlFor="rf-state">State</label><input id="rf-state" className="input" maxLength={60} value={f.deliveryState} onChange={set('deliveryState')} /></div>
        <div className="field mkt-span-2"><label htmlFor="rf-terms">Delivery terms</label><input id="rf-terms" className="input" maxLength={300} value={f.deliveryTerms} onChange={set('deliveryTerms')} /></div>
        <div className="field"><label htmlFor="rf-req">Needed by</label><input id="rf-req" type="date" className="input" value={f.requiredBy} onChange={set('requiredBy')} /></div>
        <div className="field"><label htmlFor="rf-reply">Replies by</label><input id="rf-reply" type="date" className="input" value={f.replyBy} onChange={set('replyBy')} /></div>
        <div className="field"><label htmlFor="rf-bud">Target budget (optional)</label><input id="rf-bud" className="input" inputMode="decimal" value={f.targetBudget} onChange={(e) => setF({ ...f, targetBudget: e.target.value })} /><label className="row small"><input type="checkbox" checked={f.budgetShared} onChange={(e) => setF({ ...f, budgetShared: e.target.checked })} /> Show it to the invited suppliers</label></div>
        <div className="field mkt-span-2"><label htmlFor="rf-share">Instructions on sharing the documents (optional)</label><input id="rf-share" className="input" maxLength={500} value={f.sharingNote} onChange={(e) => setF({ ...f, sharingNote: e.target.value })} placeholder="For example: drawings are confidential; do not share outside your business" /><span className="muted small">Documents are only ever opened by the suppliers you invite, through one-use links.</span></div>
        <div className="field"><label htmlFor="rf-exp">Request open until (optional)</label><input id="rf-exp" type="date" className="input" value={f.expiresOn} onChange={set('expiresOn')} /><span className="muted small">Not set: 60 days after the reply date.</span></div>
      </div>
      <h3 className="small">Requirements</h3>
      {lines.map((l, i) => (
        <div key={i} className="form-grid card card-pad">
          <div className="field mkt-span-2"><label htmlFor={`rl-item-${i}`}>Item {i + 1}</label><input id={`rl-item-${i}`} className="input" maxLength={160} value={l.item} onChange={line(i, 'item')} /></div>
          <div className="field"><label htmlFor={`rl-mat-${i}`}>Material</label><input id={`rl-mat-${i}`} className="input" maxLength={160} value={l.material} onChange={line(i, 'material')} /></div>
          <div className="field"><label htmlFor={`rl-proc-${i}`}>Process</label><input id={`rl-proc-${i}`} className="input" maxLength={160} value={l.process} onChange={line(i, 'process')} /></div>
          <div className="field"><label htmlFor={`rl-qty-${i}`}>Quantity</label><input id={`rl-qty-${i}`} className="input" inputMode="decimal" value={l.quantity} onChange={line(i, 'quantity')} /></div>
          <div className="field"><label htmlFor={`rl-uom-${i}`}>Unit</label><input id={`rl-uom-${i}`} className="input" maxLength={20} value={l.uom} onChange={line(i, 'uom')} /></div>
          <div className="field"><label htmlFor={`rl-fin-${i}`}>Finish</label><input id={`rl-fin-${i}`} className="input" maxLength={160} value={l.finish} onChange={line(i, 'finish')} /></div>
          <div className="field"><label htmlFor={`rl-tol-${i}`}>Tolerance</label><input id={`rl-tol-${i}`} className="input" maxLength={160} value={l.tolerance} onChange={line(i, 'tolerance')} /></div>
          <div className="field mkt-span-2"><label htmlFor={`rl-notes-${i}`}>Notes</label><input id={`rl-notes-${i}`} className="input" maxLength={1000} value={l.notes} onChange={line(i, 'notes')} /></div>
          {lines.length > 1 ? <div className="row mkt-span-2"><div className="grow" /><button type="button" className="btn sm ghost danger" onClick={() => setLines(lines.filter((_, j) => j !== i))}>Remove item</button></div> : null}
        </div>
      ))}
      <div className="row"><button type="button" className="btn" onClick={() => setLines([...lines, blankLine()])}><Icon name="plus" /> Add item</button><div className="grow" /><button className="btn primary">Save draft</button></div>
    </form>
  );
}

/**
 * A new request. Opened from a supplier's public profile ("Ask for a quotation", ?supplier=<slug>), the supplier is
 * chosen as soon as the draft is saved; more can be added before it is submitted.
 */
export function RfqNew({ companyId, view }: { companyId: string; view: SupplierView }) {
  const nav = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const [params] = useSearchParams();
  const wanted = /^[a-z0-9-]{3,60}$/.test(params.get('supplier') ?? '') ? params.get('supplier')! : null;
  return (
    <div className="stack">
      {wanted ? <Notice>The supplier you chose on its public profile ({wanted}) is added to this request when you save the draft. You can add up to 19 more before you submit it.</Notice> : null}
      <RfqForm
        companyId={companyId}
        view={view}
        onSaved={async (id) => {
          if (wanted) {
            try {
              await put(mkPath(companyId, `/rfqs/${id}/suppliers`), { suppliers: [wanted] });
            } catch (err) {
              toast(`The draft is saved, but the supplier could not be added: ${errorMessage(err)}`, 'error');
            }
          }
          await qc.invalidateQueries({ queryKey: ['mkt', companyId, 'rfqs'] });
          nav(mkPage(companyId, `/rfqs/${id}`));
        }}
      />
    </div>
  );
}

function SupplierPicker({ companyId, chosen, onSave }: { companyId: string; chosen: { slug: string; name: string }[]; onSave: (slugs: string[]) => Promise<void> }) {
  const [q, setQ] = useState('');
  const term = useDebounced(q, 300);
  const [picked, setPicked] = useState(chosen);
  const res = useQuery({ queryKey: ['mkt', companyId, 'directory', term], queryFn: () => get<any>(`${mkPath(companyId, '/directory')}?q=${encodeURIComponent(term)}`), enabled: term.trim().length >= 2 });
  return (
    <div className="stack">
      <div className="field"><label htmlFor="sp-q">Find suppliers in the Marketplace</label><input id="sp-q" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="For example: CNC milling Newcastle" /></div>
      {res.data?.results?.length ? (
        <ul className="mkt-list">
          {res.data.results.map((s: any) => (
            <li key={s.slug} className="row">
              <span className="grow"><strong>{s.displayName}</strong> <span className="muted small">{s.primaryCategory?.name ?? ''} {s.states.join(', ')}</span><div className="small">{s.summary}</div></span>
              {picked.some((p) => p.slug === s.slug) ? <span className="badge success">Chosen</span> : <button type="button" className="btn sm" onClick={() => setPicked([...picked, { slug: s.slug, name: s.displayName }])}>Choose</button>}
            </li>
          ))}
        </ul>
      ) : term.trim().length >= 2 && res.data ? <p className="muted small">No listed supplier matches.</p> : null}
      <div><strong>Chosen ({picked.length} of up to 20)</strong></div>
      <ul className="mkt-list">{picked.map((p) => <li key={p.slug} className="row"><span className="grow">{p.name}</span><button type="button" className="btn sm ghost danger" onClick={() => setPicked(picked.filter((x) => x.slug !== p.slug))}>Remove</button></li>)}</ul>
      <div className="row"><div className="grow" /><button type="button" className="btn primary" onClick={() => void onSave(picked.map((p) => p.slug))}>Save suppliers</button></div>
    </div>
  );
}

function FileList({ files, open }: { files: any[]; open: (id: string) => void }) {
  if (!files.length) return <p className="muted small">No documents.</p>;
  return (
    <ul className="mkt-list">
      {files.filter((f) => !f.removedAt).map((f) => (
        <li key={f.id} className="row wrap">
          <span className="grow"><strong>{f.title}</strong> <span className="muted small">{f.kind.replace('_', ' ')}, {f.fromBuyer ? 'from the buyer' : 'from the supplier'}</span>{SCAN[f.scanStatus] ? <div className="muted small">{SCAN[f.scanStatus]}</div> : null}</span>
          {f.scanStatus === 'clean' ? <button className="btn sm" onClick={() => open(f.id)}><Icon name="download" /> Open</button> : null}
        </li>
      ))}
    </ul>
  );
}

function UploadDoc({ path, kinds, extra, onDone }: { path: string; kinds: [string, string][]; extra?: Record<string, string>; onDone: () => void }) {
  const toast = useToast();
  const [kind, setKind] = useState(kinds[0][0]);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const send = async () => {
    if (!file) return toast('Choose a file', 'error');
    const form = new FormData();
    form.set('kind', kind);
    form.set('title', title);
    for (const [k, v] of Object.entries(extra ?? {})) form.set(k, v);
    form.set('file', file);
    try {
      await uploadForm(path, form);
      toast('Uploaded. It is scanned for malware before anyone can open it.');
      setTitle('');
      setFile(null);
      onDone();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  return (
    <div className="form-grid">
      <div className="field"><label htmlFor="ud-kind">Document</label><select id="ud-kind" className="select" value={kind} onChange={(e) => setKind(e.target.value)}>{kinds.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
      <div className="field"><label htmlFor="ud-title">Title</label><input id="ud-title" className="input" maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} /></div>
      <div className="field mkt-span-2"><label htmlFor="ud-file">File (PDF, PNG or JPEG, up to 2 MB; drawings as PDF)</label><input id="ud-file" type="file" accept="application/pdf,image/png,image/jpeg" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
      <div className="row mkt-span-2"><div className="grow" /><button type="button" className="btn" onClick={() => void send()}><Icon name="upload" /> Upload</button></div>
    </div>
  );
}

export function RfqDetail({ companyId, view }: { companyId: string; view: SupplierView }) {
  const { rfqId = '' } = useParams();
  const toast = useToast();
  const confirm = useConfirm();
  const qc = useQueryClient();
  const q = useRfq(companyId, rfqId);
  const cmp = useQuery({ queryKey: ['mkt', companyId, 'rfq', rfqId, 'cmp'], queryFn: () => get<any>(mkPath(companyId, `/rfqs/${rfqId}/comparison`)), enabled: !!q.data && q.data.rfq.status !== 'draft' });
  const [editing, setEditing] = useState(false);
  const [picking, setPicking] = useState(false);
  const [msg, setMsg] = useState({ to: '', body: '' });
  const [outcome, setOutcome] = useState({ outcome: 'awarded', supplierCompanyId: '', note: '' });
  const refresh = () => qc.invalidateQueries({ queryKey: ['mkt', companyId] });
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const d = q.data;
  const r = d.rfq;
  const edit = !!view.can?.edit;
  const names: Record<string, string> = Object.fromEntries(d.suppliers.map((s: any) => [s.companyId, s.name]));
  const act = async (path: string, body: unknown, done: string) => {
    try {
      const out = await post<any>(mkPath(companyId, `/rfqs/${r.id}${path}`), body);
      toast(out?.held ? 'Submitted: BIZOMAT reviews it before it is sent' : done);
      await refresh();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  if (editing) return <RfqForm companyId={companyId} view={view} initial={d} onSaved={async () => { setEditing(false); await refresh(); }} />;
  return (
    <div className="stack">
      <section className="card card-pad stack">
        <div className="row wrap"><h2 className="crm-subhead grow">{r.reference}: {r.title}</h2><Badge s={r.status} />{r.stage && r.stage.key !== r.status ? <span className="badge">{r.stage.label}</span> : null}</div>
        {r.targetBudgetCents != null ? <p className="small muted">Target budget {money(r.targetBudgetCents, r.currency)} ({r.budgetShared ? 'shown to the invited suppliers' : 'kept to your business'}).</p> : null}
        {r.status === 'submitted' && r.reviewReasons.length ? <p>BIZOMAT reviews this request before it is sent, because: {r.reviewReasons.join(' ')}</p> : null}
        {r.cancelReason ? <p className="muted">{r.cancelReason}</p> : null}
        <p>{r.description}</p>
        <div className="mkt-two">
          <div className="small"><div><strong>Category</strong>: {categoryName(view.categories, r.categoryId) || 'Not stated'}</div><div><strong>Deliver to</strong>: {[r.delivery.suburb, r.delivery.state].filter(Boolean).join(' ')} {r.delivery.terms}</div></div>
          <div className="small"><div><strong>Needed by</strong>: {dateText(r.requiredBy)}</div><div><strong>Replies by</strong>: {dateText(r.replyBy)}{r.repliesClosed ? ' (closed)' : ''}</div><div><strong>Open until</strong>: {dateText(r.expiresOn)}</div></div>
        </div>
        {r.technicalRequirements ? <p className="small"><strong>Technical requirements</strong>: {r.technicalRequirements}</p> : null}
        {r.qualityRequirements ? <p className="small"><strong>Quality and documents</strong>: {r.qualityRequirements}</p> : null}
        <div className="crm-table-scroll">
          <table className="data-table responsive">
            <thead><tr><th>Item</th><th>Material</th><th>Process</th><th className="num">Quantity</th><th>Finish</th><th>Tolerance</th></tr></thead>
            <tbody>{d.lines.map((l: any) => <tr key={l.id}><td data-label="Item">{l.item}{l.notes ? <div className="muted small">{l.notes}</div> : null}</td><td data-label="Material">{l.material}</td><td data-label="Process">{l.process}</td><td data-label="Quantity" className="num">{l.quantity} {l.uom}</td><td data-label="Finish">{l.finish}</td><td data-label="Tolerance">{l.tolerance}</td></tr>)}</tbody>
          </table>
        </div>
        {edit ? (
          <div className="row wrap">
            {r.status === 'draft' ? <><button className="btn" onClick={() => setEditing(true)}>Edit</button><button className="btn" onClick={() => setPicking(true)}>Choose suppliers</button><button className="btn primary" onClick={() => void act('/submit', {}, 'Sent to the suppliers')}>Submit and send</button></> : null}
            {['draft', 'submitted', 'sent'].includes(r.status) ? <button className="btn ghost danger" onClick={async () => { const reason = window.prompt('Why is it cancelled? The suppliers are told.') ?? ''; if (reason.trim().length >= 3 && (await confirm({ title: 'Cancel this request?', confirmLabel: 'Cancel request', danger: true }))) void act('/cancel', { reason }, 'Cancelled'); }}>Cancel request</button> : null}
          </div>
        ) : null}
        <Notice>{RFQ_DISCLAIMER}</Notice>
      </section>
      <section className="card card-pad stack">
        <h2 className="crm-subhead">Suppliers</h2>
        {!d.suppliers.length ? <p className="muted">None chosen yet.</p> : <ul className="mkt-list">{d.suppliers.map((s: any) => <li key={s.companyId} className="row"><span className="grow"><strong>{s.name}</strong>{s.declineReason ? <span className="muted small"> ({s.declineReason})</span> : null}</span><span className="badge">{INV_STATUS[s.status] ?? s.status}</span></li>)}</ul>}
      </section>
      <section className="card card-pad stack">
        <h2 className="crm-subhead">Documents</h2>
        <FileList files={d.files} open={(id) => void openDocument(mkPath(companyId, `/rfqs/${r.id}/files/${id}/link`)).catch((err) => toast(errorMessage(err), 'error'))} />
        {edit && ['draft', 'submitted', 'sent'].includes(r.status) ? <UploadDoc path={mkPath(companyId, `/rfqs/${r.id}/files`)} kinds={[['drawing', 'Drawing'], ['specification', 'Specification'], ['other', 'Other']]} onDone={() => void refresh()} /> : null}
      </section>
      {r.status !== 'draft' ? (
        <section className="card card-pad stack">
          <h2 className="crm-subhead">Questions and clarifications</h2>
          <div className="mkt-thread">
            {!d.messages.length ? <p className="muted small">None yet.</p> : d.messages.map((m: any) => (
              <div key={m.id} className={`mkt-msg${m.fromBuyer ? ' from-buyer' : ''}`}><div className="muted small">{m.kind === 'addendum' ? 'To every supplier' : m.fromBuyer ? `To ${names[m.supplierCompanyId] ?? 'supplier'}` : `From ${names[m.supplierCompanyId] ?? 'supplier'}`}, {timeText(m.at)}</div>{m.body}</div>
            ))}
          </div>
          {edit && r.status === 'sent' ? (
            <div className="form-grid">
              <div className="field"><label htmlFor="bm-to">To</label><select id="bm-to" className="select" value={msg.to} onChange={(e) => setMsg({ ...msg, to: e.target.value })}><option value="">Every supplier (does not say who asked)</option>{d.suppliers.map((s: any) => <option key={s.companyId} value={s.companyId}>{s.name}</option>)}</select></div>
              <div className="field mkt-span-2"><label htmlFor="bm-body">Message</label><textarea id="bm-body" className="input" rows={2} maxLength={4000} value={msg.body} onChange={(e) => setMsg({ ...msg, body: e.target.value })} /></div>
              <div className="row mkt-span-2"><div className="grow" /><button className="btn" onClick={async () => { await act('/messages', msg.to ? { supplierCompanyId: msg.to, body: msg.body } : { toAll: true, body: msg.body }, 'Sent'); setMsg({ to: msg.to, body: '' }); }}>Send</button></div>
            </div>
          ) : null}
        </section>
      ) : null}
      {cmp.data ? (
        <section className="card card-pad stack">
          <h2 className="crm-subhead">Quotations compared</h2>
          <Notice>{cmp.data.note}</Notice>
          {cmp.data.summary ? <p className="small">{cmp.data.summary.invited} invited: {cmp.data.summary.quoted} quoted, {cmp.data.summary.declined} declined, {cmp.data.summary.outstanding} still to answer.</p> : null}
          <div className="crm-table-scroll">
            <table className="data-table responsive">
              <thead><tr><th>Supplier</th><th className="num">Total</th><th>Basis</th><th>Valid until</th><th>Delivery</th><th>Conditions</th><th className="num">Revisions</th><th>Your mark</th></tr></thead>
              <tbody>
                {cmp.data.rows.map((x: any) => (
                  <tr key={x.supplierCompanyId}>
                    <td data-label="Supplier">{x.name}<div className="muted small">{INV_STATUS[x.status] ?? x.status}{x.declineReason ? `: ${x.declineReason}` : ''}</div></td>
                    <td data-label="Total" className={`num${x.lowestInCurrency ? ' mkt-lowest' : ''}`}>{x.quote ? money(x.quote.totalCents, x.quote.currency) : ''}{x.lowestInCurrency ? <div className="badge success">Lowest in {x.quote.currency}</div> : null}</td>
                    <td data-label="Basis">{x.quote?.priceBasis}</td>
                    <td data-label="Valid until">{x.quote ? <>{dateText(x.quote.validUntil)}{x.quote.expired ? <div className="badge danger">Expired</div> : null}</> : null}</td>
                    <td data-label="Delivery">{x.quote ? `${x.quote.deliveryDays !== null ? `${x.quote.deliveryDays} days. ` : ''}${x.quote.deliveryEstimate}` : ''}</td>
                    <td data-label="Conditions">{x.quote ? (['deviations', 'exclusions', 'assumptions'] as const).filter((k) => x.quote[k]).map((k) => <div key={k} className="small"><strong>{k === 'deviations' ? 'Deviations' : k === 'exclusions' ? 'Exclusions' : 'Assumptions'}:</strong> <span>{x.quote[k]}</span></div>) : null}</td>
                    <td data-label="Revisions" className="num">{x.revisions}{x.history?.length > 1 ? <div className="muted small">{x.history.map((h: any) => `v${h.version} ${money(h.totalCents, h.currency)}`).join(', ')}</div> : null}</td>
                    <td data-label="Your mark">{x.mark ? <span className="badge">{x.mark === 'shortlisted' ? 'Shortlisted' : 'Rejected'}</span> : null}{edit && x.quote && (r.status === 'sent' || r.status === 'closed') ? <div className="row">{x.mark !== 'shortlisted' ? <button className="btn sm" onClick={() => void act(`/suppliers/${x.supplierCompanyId}/mark`, { mark: 'shortlisted' }, 'Shortlisted')}>Shortlist</button> : null}{x.mark !== 'rejected' ? <button className="btn sm" onClick={() => void act(`/suppliers/${x.supplierCompanyId}/mark`, { mark: 'rejected' }, 'Marked rejected')}>Reject</button> : null}{x.mark ? <button className="btn sm ghost" onClick={() => void act(`/suppliers/${x.supplierCompanyId}/mark`, { mark: '' }, 'Mark removed')}>Clear</button> : null}</div> : null}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {edit && (r.status === 'sent' || r.status === 'expired') ? (
            <div className="form-grid">
              <div className="field"><label htmlFor="oc-o">Outcome (optional)</label><select id="oc-o" className="select" value={outcome.outcome} onChange={(e) => setOutcome({ ...outcome, outcome: e.target.value })}><option value="awarded">A quotation was chosen</option><option value="not_awarded">None was chosen</option><option value="no_decision">No decision</option></select></div>
              {outcome.outcome === 'awarded' ? <div className="field"><label htmlFor="oc-s">Supplier</label><select id="oc-s" className="select" value={outcome.supplierCompanyId} onChange={(e) => setOutcome({ ...outcome, supplierCompanyId: e.target.value })}><option value="">Choose</option>{cmp.data.rows.filter((x: any) => x.quote).map((x: any) => <option key={x.supplierCompanyId} value={x.supplierCompanyId}>{x.name}</option>)}</select></div> : null}
              <div className="field mkt-span-2"><label htmlFor="oc-n">Note (for your records)</label><input id="oc-n" className="input" maxLength={1000} value={outcome.note} onChange={(e) => setOutcome({ ...outcome, note: e.target.value })} /></div>
              <div className="row mkt-span-2"><button className="btn" onClick={() => void act('/outcome', { ...outcome, supplierCompanyId: outcome.supplierCompanyId || null }, 'Outcome recorded')}>Record outcome</button><div className="grow" /><button className="btn primary" onClick={() => void act('/close', {}, 'Closed')}>Close the request</button></div>
            </div>
          ) : null}
          {edit && r.status === 'closed' && r.outcome?.outcome === 'awarded' && !r.completedAt ? <div className="row"><button className="btn" onClick={() => void act('/complete', { note: '' }, 'Recorded as completed')}>Record the order as completed</button><span className="muted small">Optional, for your records: BIZOMAT takes no part in the order or its payment.</span></div> : null}
          {r.completedAt ? <p className="small">Order recorded as completed {timeText(r.completedAt)}.</p> : null}
          {r.outcome ? <p className="small">Outcome recorded {timeText(r.outcome.at)}: {r.outcome.outcome.replace('_', ' ')}{r.outcome.supplierCompanyId ? ` (${names[r.outcome.supplierCompanyId] ?? ''})` : ''}.</p> : null}
        </section>
      ) : null}
      {picking ? (
        <Modal title="Choose suppliers" onClose={() => setPicking(false)} wide>
          <SupplierPicker companyId={companyId} chosen={d.suppliers.map((s: any) => ({ slug: s.slug, name: s.name }))} onSave={async (slugs) => { try { await put(mkPath(companyId, `/rfqs/${r.id}/suppliers`), { suppliers: slugs }); setPicking(false); await refresh(); } catch (err) { toast(errorMessage(err), 'error'); } }} />
        </Modal>
      ) : null}
    </div>
  );
}

// ------------------------------------------------------------------ the supplier

export function InvitationList({ companyId }: { companyId: string }) {
  const q = useQuery({ queryKey: ['mkt', companyId, 'invitations'], queryFn: () => get<any>(mkPath(companyId, '/invitations')), retry: false });
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  return (
    <section className="card card-pad stack">
      <h2 className="crm-subhead">Requests for quotation you received</h2>
      <Notice>{RFQ_DISCLAIMER}</Notice>
      {!q.data.invitations.length ? <EmptyState icon="inbox" title="No requests yet">When a buyer chooses your business, its request shows here.</EmptyState> : (
        <div className="crm-table-scroll">
          <table className="data-table responsive">
            <thead><tr><th>Reference</th><th>Title</th><th>Buyer</th><th>Request</th><th>Your response</th><th>Replies by</th></tr></thead>
            <tbody>
              {q.data.invitations.map((r: any) => (
                <tr key={r.rfqId}>
                  <td data-label="Reference"><Link className="mt-primary mt-num" to={mkPage(companyId, `/invitations/${r.rfqId}`)}>{r.reference}</Link></td>
                  <td data-label="Title">{r.title}</td>
                  <td data-label="Buyer">{r.buyer}</td>
                  <td data-label="Request"><Badge s={r.rfqStatus} /></td>
                  <td data-label="Your response">{INV_STATUS[r.status] ?? r.status}{r.quoteVersion ? ` (version ${r.quoteVersion})` : ''}</td>
                  <td data-label="Replies by">{dateText(r.replyBy)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function InvitationDetail({ companyId, view }: { companyId: string; view: SupplierView }) {
  const { rfqId = '' } = useParams();
  const toast = useToast();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['mkt', companyId, 'inv', rfqId], queryFn: () => get<any>(mkPath(companyId, `/invitations/${rfqId}`)) });
  const [question, setQuestion] = useState('');
  const [qf, setQf] = useState({ total: '', currency: 'AUD', priceBasis: '', validUntil: '', deliveryDays: '', deliveryEstimate: '', exclusions: '', deviations: '', assumptions: '', notes: '' });
  const [unit, setUnit] = useState<Record<string, string>>({});
  const [reporting, setReporting] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ['mkt', companyId] });
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const d = q.data;
  const r = d.rfq;
  const edit = !!view.can?.edit;
  const open = r.status === 'sent' && !['declined', 'withdrawn'].includes(d.invitation.status);
  const call = async (path: string, body: unknown, done: string) => {
    try {
      await post(mkPath(companyId, `/invitations/${r.id}${path}`), body);
      toast(done);
      await refresh();
      return true;
    } catch (err) {
      toast(errorMessage(err), 'error');
      return false;
    }
  };
  const sendQuote = async () => {
    const total = toCents(qf.total);
    if (total === null || total === 'bad') return toast('Enter the total like 1250.00', 'error');
    const lines = Object.entries(unit).map(([lineId, v]) => ({ lineId, c: toCents(v) })).filter((x) => typeof x.c === 'number').map((x) => ({ lineId: x.lineId, unitPriceCents: x.c as number }));
    await call('/quotes', { totalCents: total, currency: qf.currency, priceBasis: qf.priceBasis, validUntil: qf.validUntil, deliveryDays: qf.deliveryDays ? Number(qf.deliveryDays) : null, deliveryEstimate: qf.deliveryEstimate, exclusions: qf.exclusions, deviations: qf.deviations, assumptions: qf.assumptions, notes: qf.notes, lines }, 'Quotation sent to the buyer');
  };
  const current = d.quotes.find((x: any) => x.status === 'current');
  return (
    <div className="stack">
      <section className="card card-pad stack">
        <div className="row wrap"><h2 className="crm-subhead grow">{r.reference}: {r.title}</h2><Badge s={r.status} /><span className="badge">{INV_STATUS[d.invitation.status] ?? d.invitation.status}</span></div>
        {r.targetBudgetCents != null ? <p className="small">The buyer's target budget: {money(r.targetBudgetCents, r.currency)}.</p> : null}
        {r.sharingNote ? <Notice>The buyer asks: {r.sharingNote}</Notice> : null}
        <p className="muted small">From {d.buyer.name}. Replies by {dateText(r.replyBy)}{r.repliesClosed ? ' (closed)' : ''}.</p>
        {r.outcome?.outcome === 'awarded' ? <p className="badge success">The buyer chose your quotation. Agree the order with the buyer directly.</p> : null}
        <p>{r.description}</p>
        {r.technicalRequirements ? <p className="small"><strong>Technical requirements</strong>: {r.technicalRequirements}</p> : null}
        {r.qualityRequirements ? <p className="small"><strong>Quality and documents</strong>: {r.qualityRequirements}</p> : null}
        <div className="crm-table-scroll">
          <table className="data-table responsive">
            <thead><tr><th>Item</th><th>Material</th><th>Process</th><th className="num">Quantity</th><th>Finish</th><th>Tolerance</th></tr></thead>
            <tbody>{d.lines.map((l: any) => <tr key={l.id}><td data-label="Item">{l.item}{l.notes ? <div className="muted small">{l.notes}</div> : null}</td><td data-label="Material">{l.material}</td><td data-label="Process">{l.process}</td><td data-label="Quantity" className="num">{l.quantity} {l.uom}</td><td data-label="Finish">{l.finish}</td><td data-label="Tolerance">{l.tolerance}</td></tr>)}</tbody>
          </table>
        </div>
        {edit && open ? (
          <div className="row wrap">
            {['invited', 'viewed', 'clarification'].includes(d.invitation.status) ? <button className="btn" onClick={() => void call('/respond', { action: 'accept' }, 'Accepted')}>Accept the invitation</button> : null}
            {d.invitation.status !== 'quoted' ? <button className="btn ghost danger" onClick={() => { const reason = window.prompt('Why do you decline? The buyer is told.') ?? ''; if (reason.trim().length >= 3) void call('/respond', { action: 'decline', reason }, 'Declined'); }}>Decline</button> : null}
          </div>
        ) : null}
        <div className="row"><div className="grow" /><button className="btn sm ghost" onClick={() => setReporting(true)}><Icon name="flag" /> Report this request</button></div>
        <Notice>{RFQ_DISCLAIMER}</Notice>
      </section>
      <section className="card card-pad stack">
        <h2 className="crm-subhead">Documents</h2>
        <FileList files={d.files} open={(id) => void openDocument(mkPath(companyId, `/invitations/${r.id}/files/${id}/link`)).catch((err) => toast(errorMessage(err), 'error'))} />
        {edit && open ? <UploadDoc path={mkPath(companyId, `/invitations/${r.id}/files`)} kinds={[['quote_document', 'Quotation document'], ['drawing', 'Drawing'], ['other', 'Other']]} onDone={() => void refresh()} /> : null}
      </section>
      <section className="card card-pad stack">
        <h2 className="crm-subhead">Questions</h2>
        <div className="mkt-thread">{!d.messages.length ? <p className="muted small">None yet.</p> : d.messages.map((m: any) => <div key={m.id} className={`mkt-msg${m.fromBuyer ? ' from-buyer' : ''}`}><div className="muted small">{m.kind === 'addendum' ? 'From the buyer, to every supplier' : m.fromBuyer ? 'From the buyer' : 'You asked'}, {timeText(m.at)}</div>{m.body}</div>)}</div>
        {edit && open ? <div className="row"><input aria-label="Your question" className="input grow" maxLength={4000} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask the buyer a question" /><button className="btn" onClick={async () => { if (await call('/questions', { body: question }, 'Question sent')) setQuestion(''); }}>Ask</button></div> : null}
      </section>
      <section className="card card-pad stack">
        <h2 className="crm-subhead">Your quotation</h2>
        {current ? <p>Current: version {current.version}, {money(current.totalCents, current.currency)}, valid until {dateText(current.validUntil)}{current.expired ? ' (expired)' : ''}.</p> : null}
        {edit && open && !r.repliesClosed ? (
          <div className="form-grid">
            <div className="field"><label htmlFor="qt-total">Total</label><input id="qt-total" className="input" inputMode="decimal" value={qf.total} onChange={(e) => setQf({ ...qf, total: e.target.value })} placeholder="1250.00" /></div>
            <div className="field"><label htmlFor="qt-cur">Currency</label><input id="qt-cur" className="input" maxLength={3} value={qf.currency} onChange={(e) => setQf({ ...qf, currency: e.target.value.toUpperCase() })} /></div>
            <div className="field"><label htmlFor="qt-basis">Price basis</label><input id="qt-basis" className="input" maxLength={160} value={qf.priceBasis} onChange={(e) => setQf({ ...qf, priceBasis: e.target.value })} placeholder="For example: total for the lot, ex GST" /></div>
            <div className="field"><label htmlFor="qt-valid">Valid until</label><input id="qt-valid" type="date" className="input" value={qf.validUntil} onChange={(e) => setQf({ ...qf, validUntil: e.target.value })} /></div>
            <div className="field"><label htmlFor="qt-days">Delivery (days from order)</label><input id="qt-days" className="input" inputMode="numeric" value={qf.deliveryDays} onChange={(e) => setQf({ ...qf, deliveryDays: e.target.value })} /></div>
            <div className="field"><label htmlFor="qt-est">Delivery estimate</label><input id="qt-est" className="input" maxLength={300} value={qf.deliveryEstimate} onChange={(e) => setQf({ ...qf, deliveryEstimate: e.target.value })} /></div>
            <div className="field mkt-span-2"><label htmlFor="qt-exc">Exclusions</label><textarea id="qt-exc" className="input" rows={2} maxLength={2000} value={qf.exclusions} onChange={(e) => setQf({ ...qf, exclusions: e.target.value })} /></div>
            <div className="field mkt-span-2"><label htmlFor="qt-dev">Technical deviations (optional)</label><textarea id="qt-dev" className="input" rows={2} maxLength={2000} value={qf.deviations} onChange={(e) => setQf({ ...qf, deviations: e.target.value })} placeholder="Where your offer differs from the request: material, tolerance, finish, standard" /></div>
            <div className="field mkt-span-2"><label htmlFor="qt-ass">Assumptions</label><textarea id="qt-ass" className="input" rows={2} maxLength={2000} value={qf.assumptions} onChange={(e) => setQf({ ...qf, assumptions: e.target.value })} /></div>
            {d.lines.map((l: any) => <div key={l.id} className="field"><label htmlFor={`qt-l-${l.id}`}>Unit price: {l.item}</label><input id={`qt-l-${l.id}`} className="input" inputMode="decimal" value={unit[l.id] ?? ''} onChange={(e) => setUnit({ ...unit, [l.id]: e.target.value })} /></div>)}
            <div className="field mkt-span-2"><label htmlFor="qt-notes">Notes</label><textarea id="qt-notes" className="input" rows={2} maxLength={2000} value={qf.notes} onChange={(e) => setQf({ ...qf, notes: e.target.value })} /></div>
            <div className="row mkt-span-2">{current ? <button className="btn ghost danger" onClick={() => void call('/quotes/withdraw', {}, 'Quotation withdrawn')}>Withdraw quotation</button> : null}<div className="grow" /><button className="btn primary" onClick={() => void sendQuote()}>{current ? 'Send a revision' : 'Send quotation'}</button></div>
          </div>
        ) : null}
        {d.quotes.length ? (
          <>
            <h3 className="small">Versions (kept)</h3>
            <ul className="mkt-list">{d.quotes.map((x: any) => <li key={x.id}>Version {x.version}: {money(x.totalCents, x.currency)}, valid until {dateText(x.validUntil)}, {x.status} <span className="muted small">{timeText(x.submittedAt)} by {x.submittedByName}</span></li>)}</ul>
          </>
        ) : null}
      </section>
      {reporting ? <ReportDialog targetType="rfq" target={r.id} onClose={() => setReporting(false)} /> : null}
    </div>
  );
}

export function ReportDialog({ targetType, target, onClose }: { targetType: string; target: string; onClose: () => void }) {
  const toast = useToast();
  const [reason, setReason] = useState('spam');
  const [details, setDetails] = useState('');
  const send = async () => {
    try {
      await post('/marketplace/reports', { targetType, target, reason, details });
      toast('Reported. BIZOMAT reviews every report.');
      onClose();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  return (
    <Modal title="Report to BIZOMAT" onClose={onClose} footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" onClick={() => void send()}>Send report</button></>}>
      <div className="form-grid">
        <div className="field mkt-span-2"><label htmlFor="rp-reason">Reason</label><select id="rp-reason" className="select" value={reason} onChange={(e) => setReason(e.target.value)}>{[['spam', 'Spam or advertising'], ['fraud', 'Looks fraudulent'], ['misleading', 'Misleading'], ['inappropriate', 'Inappropriate'], ['privacy', 'Personal information'], ['access', 'A problem opening documents'], ['other', 'Something else']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        <div className="field mkt-span-2"><label htmlFor="rp-details">What happened</label><textarea id="rp-details" className="input" rows={4} maxLength={2000} value={details} onChange={(e) => setDetails(e.target.value)} /></div>
      </div>
    </Modal>
  );
}
