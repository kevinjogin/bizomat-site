// A project's budget versions and milestone billing (src/worker/company/project-money.ts; docs/projects/budgets-and-billing.md).
// The server decides who may see and do what; this page only shows what it was given.
import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { del, errorMessage, get, patch, post, put } from '../lib/api';
import { usePageTitle } from '../lib/hooks';
import { toolUrl } from '../lib/base';
import { formatMoney } from '../../shared/crm/money';
import { EmptyState, Loading, PageHeader } from '../components/ui/ui';
import { Icon } from '../components/ui/Icon';
import { Modal, useConfirm, useToast } from '../components/ui/overlays';
import { useCompany } from './lib';

interface Account { id: string; code: string; name: string }
interface Version {
  id: string;
  version: number;
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | 'superseded';
  note: string;
  total: number;
  createdBy: string | null;
  createdById: string | null;
  updatedById: string | null;
  submittedById: string | null;
  createdAt: number;
  submittedBy: string | null;
  submittedAt: number | null;
  decidedBy: string | null;
  decidedAt: number | null;
  decisionNote: string;
  lines: { accountId: string; code: string; name: string; description: string; amount: number }[];
}
interface Comparison {
  version: number;
  total: number;
  actual: number | null;
  remaining: number | null;
  lines: { accountId: string; code: string; name: string; description: string; budget: number; actual: number | null; remaining: number | null }[];
  unbudgeted: { accountId: string; code: string; name: string; actual: number }[];
}
interface BillingLine {
  id: string;
  itemId: string;
  milestone: { name: string; key: string | null; date: string | null; done: boolean } | null;
  description: string;
  amount: number;
  state: 'invoiced' | 'ready' | 'waiting' | 'no_milestone';
  earlyReason: string;
  invoice: { id: string; number: string; status: string; total: number; url: string } | null;
  invoicedBy: string | null;
  previousInvoiceVoided: boolean;
}
interface MoneyView {
  company: { id: string; name: string };
  project: { id: string; name: string; url: string };
  finance: boolean;
  access: boolean;
  tracked: boolean;
  canTrack: boolean;
  currency: string | null;
  budget: null | {
    seesActuals: boolean;
    canDraft: boolean;
    canDecide: boolean;
    me: string;
    accounts: Account[];
    comparison: Comparison | null;
    costsWithoutBudget: number | null;
    versions: Version[];
  };
  billing: null | {
    canEdit: boolean;
    business: boolean;
    contactId: string | null;
    suggestedContactId: string | null;
    accountId: string | null;
    contractValue: number | null;
    customers: { id: string; name: string }[];
    revenueAccounts: Account[];
    milestones: { itemId: string; key: string | null; name: string; date: string | null; done: boolean }[];
    lines: BillingLine[];
    totals: { scheduled: number; invoiced: number; approved: number; ready: number; toInvoice: number; unscheduled: number | null };
  };
}

const STATUS: Record<Version['status'], { label: string; tone: string }> = {
  draft: { label: 'Draft', tone: '' },
  submitted: { label: 'Waiting for approval', tone: 'warning' },
  approved: { label: 'Approved', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
  superseded: { label: 'Superseded', tone: '' },
};
const INVOICE_STATUS: Record<string, string> = { draft: 'Draft', submitted: 'Awaiting approval', approved: 'Approved', part_paid: 'Part paid', paid: 'Paid' };

/** Typed money to minor units: null when empty, NaN when not an amount. */
function parseMoney(text: string): number | null {
  const t = text.trim().replace(/[,$\s]/g, '');
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : Number.NaN;
}
const toText = (minor: number | null | undefined) => (minor == null ? '' : String(minor / 100));
const day = (ms: number | null) => (ms ? new Date(ms).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const dateText = (iso: string | null) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No date');

export function ProjectMoney() {
  const { boardId = '' } = useParams();
  const view = useCompany().data!;
  const key = ['company', view.company.id, 'project-money', boardId];
  const q = useQuery({ queryKey: key, queryFn: () => get<MoneyView>(`/company/links/projects/${boardId}/money`) });
  const toast = useToast();
  usePageTitle(q.data ? `${q.data.project.name}: budget and billing` : 'Project budget and billing');
  const back = <Link to={`/c/${view.company.id}/projects`} className="btn ghost"><Icon name="chevronLeft" /> Projects</Link>;
  if (q.error) return <div className="page crm-page"><PageHeader title="Budget and billing" actions={back} /><p className="warning-text">{errorMessage(q.error)}</p></div>;
  if (!q.data) return <Loading />;
  const v = q.data;
  const money = (n: number | null | undefined) => (n == null ? '—' : formatMoney(n, v.currency ?? 'AUD'));
  const track = async () => {
    try {
      await post(`/company/links/projects/${boardId}/finance`, {});
      toast('Tracked in Finance. Tag income and costs with this project there.');
      await q.refetch();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  const header = (
    <PageHeader
      title={v.project.name}
      subtitle="The project’s budget against the costs posted in Finance, and its milestone billing."
      actions={<>{back}<a className="btn" href={toolUrl(v.project.url)}><Icon name="external" /> Open project</a></>}
    />
  );
  if (!v.finance) return <div className="page crm-page">{header}<EmptyState icon="dollar" title="The company does not run Finance">Budgets and billing use the company’s Finance workspace.</EmptyState></div>;
  if (!v.access) return <div className="page crm-page">{header}<EmptyState icon="lock" title="No access to Finance">Your role in the company’s Finance does not show this project’s budget or billing.</EmptyState></div>;
  if (!v.tracked) {
    return (
      <div className="page crm-page">
        {header}
        <EmptyState icon="dollar" title="Not tracked in Finance yet" action={v.canTrack ? <button className="btn primary" onClick={track}>Track in Finance</button> : undefined}>
          Tracking gives the project a Finance tracking project. Costs and income tagged with it show here against the budget, and milestone invoices carry it.
          {v.canTrack ? null : ' Ask someone whose Finance role manages accounting to track it.'}
        </EmptyState>
      </div>
    );
  }
  const cmp = v.budget?.comparison ?? null;
  const t = v.billing?.totals;
  const refresh = () => q.refetch();
  return (
    <div className="page crm-page">
      {header}
      <div className="crm-stats">
        <div className="crm-stat card">
          <span className="crm-stat-label">Approved budget</span>
          <span className="crm-stat-value">{cmp ? money(cmp.total) : '—'}</span>
          <span className="crm-stat-hint">{cmp ? `Version ${cmp.version}` : 'No version approved yet'}</span>
        </div>
        <div className="crm-stat card">
          <span className="crm-stat-label">Costs to date</span>
          <span className="crm-stat-value">{money(cmp ? cmp.actual : (v.budget?.costsWithoutBudget ?? null))}</span>
          <span className="crm-stat-hint">Posted in Finance to this project</span>
        </div>
        <div className="crm-stat card">
          <span className="crm-stat-label">Remaining budget</span>
          <span className={`crm-stat-value${cmp?.remaining != null && cmp.remaining < 0 ? ' danger' : ''}`}>{money(cmp?.remaining ?? null)}</span>
          <span className="crm-stat-hint">{cmp?.remaining != null && cmp.remaining < 0 ? 'Over budget' : 'Budget less costs'}</span>
        </div>
        <div className="crm-stat card">
          <span className="crm-stat-label">Invoiced</span>
          <span className="crm-stat-value">{t ? money(t.invoiced) : '—'}</span>
          <span className="crm-stat-hint">{t ? (v.billing!.contractValue != null ? `of ${money(v.billing!.contractValue)} contract value` : `of ${money(t.scheduled)} scheduled`) : 'Your Finance role does not show sales'}</span>
        </div>
      </div>
      {v.budget ? <BudgetSection v={v} boardId={boardId} money={money} refresh={refresh} /> : <p className="muted small">Your Finance role does not show budgets.</p>}
      {v.billing ? <BillingSection v={v} boardId={boardId} money={money} refresh={refresh} /> : <p className="muted small">Your Finance role does not show sales invoices, so milestone billing is hidden.</p>}
      <p className="muted small">Figures are in {v.currency}, before tax. Costs are read from posted entries in Finance tagged with the project. Milestone invoices are made as drafts in Finance; they reach the ledger only when Finance approves them.</p>
    </div>
  );
}

// ------------------------------------------------------------------ budget

function BudgetSection({ v, boardId, money, refresh }: { v: MoneyView; boardId: string; money: (n: number | null | undefined) => string; refresh: () => Promise<unknown> }) {
  const b = v.budget!;
  const toast = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState<{ version: Version | null; copyFrom?: Version } | null>(null);
  const [rejecting, setRejecting] = useState<Version | null>(null);
  const cmp = b.comparison;
  const open = b.versions.find((x) => x.status === 'draft' || x.status === 'submitted');
  const approved = b.versions.find((x) => x.status === 'approved');
  const act = async (fn: () => Promise<unknown>, done: string) => {
    try {
      await fn();
      toast(done);
      await refresh();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  const base = `/company/links/projects/${boardId}/budgets`;
  const used = (spent: number | null, budget: number) => (spent == null || budget <= 0 ? null : Math.round((spent / budget) * 100));
  return (
    <section className="pm-section" aria-labelledby="pm-budget">
      <div className="pm-section-head">
        <h2 id="pm-budget">Budget against actual</h2>
        {b.canDraft && !open ? (
          <div className="row">
            {approved ? <button className="btn" onClick={() => setEditing({ version: null, copyFrom: approved })}><Icon name="copy" /> New version from {approved.version}</button> : null}
            <button className="btn primary" onClick={() => setEditing({ version: null })}><Icon name="plus" /> New budget version</button>
          </div>
        ) : null}
      </div>
      {cmp ? (
        <div className="card crm-table-card">
          <div className="crm-table-scroll">
            <table className="data-table crm-table pm-table">
              <thead>
                <tr><th>Account</th><th>Description</th><th className="num">Budget</th><th className="num">Actual</th><th className="num">Remaining</th><th className="pm-used-col">Used</th></tr>
              </thead>
              <tbody>
                {cmp.lines.map((l) => {
                  const u = used(l.actual, l.budget);
                  return (
                    <tr key={l.accountId}>
                      <td><span className="pm-code">{l.code}</span> {l.name}</td>
                      <td className="muted">{l.description || '—'}</td>
                      <td className="num">{money(l.budget)}</td>
                      <td className="num">{money(l.actual)}</td>
                      <td className={`num${l.remaining != null && l.remaining < 0 ? ' pm-over' : ''}`}>{money(l.remaining)}</td>
                      <td className="pm-used-col">{u == null ? <span className="muted">—</span> : <span className="pm-used"><progress className={`pm-meter${u > 100 ? ' over' : ''}`} max={100} value={Math.min(u, 100)} aria-label={`${u}% used`} /><span className="pm-used-pct">{u}%</span></span>}</td>
                    </tr>
                  );
                })}
                {cmp.unbudgeted.map((l) => (
                  <tr key={`u-${l.accountId}`} className="pm-unbudgeted">
                    <td><span className="pm-code">{l.code}</span> {l.name}</td>
                    <td><span className="badge warning">Not budgeted</span></td>
                    <td className="num">{money(0)}</td>
                    <td className="num">{money(l.actual)}</td>
                    <td className="num pm-over">{money(-l.actual)}</td>
                    <td className="pm-used-col" />
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><th colSpan={2}>Total</th><th className="num">{money(cmp.total)}</th><th className="num">{money(cmp.actual)}</th><th className={`num${cmp.remaining != null && cmp.remaining < 0 ? ' pm-over' : ''}`}>{money(cmp.remaining)}</th><th className="pm-used-col" /></tr>
              </tfoot>
            </table>
          </div>
        </div>
      ) : (
        <div className="card card-pad">
          <EmptyState icon="target" title="No approved budget yet">
            Make a budget version with an amount for each expense account, submit it, and someone else with Finance’s budgets right approves it.
          </EmptyState>
        </div>
      )}
      {!b.seesActuals ? <p className="muted small">Your Finance role does not show reports, so actual costs are hidden.</p> : null}

      <h3 className="pm-subhead">Versions</h3>
      {b.versions.length ? (
        <div className="card crm-table-card">
          <div className="crm-table-scroll">
            <table className="data-table crm-table pm-table">
              <thead><tr><th>Version</th><th>Status</th><th className="num">Total</th><th>Made</th><th>Decided</th><th aria-label="Actions" /></tr></thead>
              <tbody>
                {b.versions.map((x) => {
                  const mine = [x.createdById, x.updatedById, x.submittedById].includes(b.me);
                  return (
                    <tr key={x.id}>
                      <td><strong>Version {x.version}</strong>{x.note ? <div className="muted small">{x.note}</div> : null}</td>
                      <td><span className={`badge ${STATUS[x.status].tone}`}>{STATUS[x.status].label}</span></td>
                      <td className="num">{money(x.total)}</td>
                      <td>{x.createdBy ?? 'Someone'}<div className="muted small">{day(x.createdAt)}{x.submittedBy ? `, submitted by ${x.submittedBy}` : ''}</div></td>
                      <td>{x.decidedBy ? <>{x.decidedBy}<div className="muted small">{day(x.decidedAt)}{x.decisionNote ? `: ${x.decisionNote}` : ''}</div></> : <span className="muted">—</span>}</td>
                      <td>
                        <div className="pm-actions">
                          {x.status === 'draft' && b.canDraft ? (
                            <>
                              <button className="btn sm" onClick={() => setEditing({ version: x })}>Edit</button>
                              <button className="btn primary sm" onClick={() => act(() => post(`${base}/${x.id}/submit`), 'Submitted for approval')}>Submit</button>
                              <button className="btn ghost danger sm" onClick={async () => { if (await confirm({ title: `Withdraw version ${x.version}?`, message: 'The draft is removed. Approved versions are not affected.', confirmLabel: 'Withdraw', danger: true })) await act(() => del(`${base}/${x.id}`), 'Draft withdrawn'); }}>Withdraw</button>
                            </>
                          ) : null}
                          {x.status === 'submitted' && b.canDecide && !mine ? (
                            <>
                              <button className="btn primary sm" onClick={() => act(() => post(`${base}/${x.id}/approve`, {}), `Version ${x.version} approved`)}>Approve</button>
                              <button className="btn ghost danger sm" onClick={() => setRejecting(x)}>Reject</button>
                            </>
                          ) : null}
                          {x.status === 'submitted' && mine ? <span className="muted small">Someone else approves it</span> : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : <p className="muted small">No versions yet.</p>}
      {editing ? <VersionEditor boardId={boardId} accounts={b.accounts} editing={editing} currency={v.currency ?? 'AUD'} onClose={() => setEditing(null)} onSaved={async () => { setEditing(null); await refresh(); }} /> : null}
      {rejecting ? (
        <NoteDialog
          title={`Reject version ${rejecting.version}?`}
          label="Why it is rejected"
          action="Reject"
          onClose={() => setRejecting(null)}
          onSubmit={async (note) => { await post(`${base}/${rejecting.id}/reject`, { note }); toast(`Version ${rejecting.version} rejected`); setRejecting(null); await refresh(); }}
        />
      ) : null}
    </section>
  );
}

function VersionEditor({ boardId, accounts, editing, currency, onClose, onSaved }: { boardId: string; accounts: Account[]; editing: { version: Version | null; copyFrom?: Version }; currency: string; onClose: () => void; onSaved: () => Promise<void> }) {
  const toast = useToast();
  const start = editing.version ?? editing.copyFrom ?? null;
  const [note, setNote] = useState(editing.version?.note ?? '');
  const [rows, setRows] = useState(start?.lines.length ? start.lines.map((l) => ({ accountId: l.accountId, description: l.description, amount: toText(l.amount) })) : [{ accountId: '', description: '', amount: '' }]);
  const [busy, setBusy] = useState(false);
  const set = (i: number, k: 'accountId' | 'description' | 'amount', val: string) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: val } : r)));
  const parsed = rows.map((r) => ({ ...r, cents: parseMoney(r.amount) }));
  const total = parsed.reduce((s, r) => s + (r.cents && Number.isFinite(r.cents) ? r.cents : 0), 0);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const lines = parsed.filter((r) => r.accountId || r.amount.trim());
    if (lines.some((r) => !r.accountId)) return toast('Choose an account on every line', 'error');
    if (lines.some((r) => r.cents === null || !Number.isFinite(r.cents))) return toast('Enter each amount, for example 12500', 'error');
    const body = { note, lines: lines.map((r) => ({ accountId: r.accountId, description: r.description, amount: r.cents as number })) };
    setBusy(true);
    try {
      if (editing.version) await put(`/company/links/projects/${boardId}/budgets/${editing.version.id}`, body);
      else await post(`/company/links/projects/${boardId}/budgets`, body);
      toast(editing.version ? 'Draft saved' : 'Draft version made. Submit it when it is ready.');
      await onSaved();
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      title={editing.version ? `Edit version ${editing.version.version}` : 'New budget version'}
      onClose={onClose}
      wide
      footer={<><span className="pm-modal-total">Total <strong>{formatMoney(total, currency)}</strong></span><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" type="submit" form="pm-version" disabled={busy}>Save draft</button></>}
    >
      <form id="pm-version" className="stack" onSubmit={submit}>
        <div className="pm-lines" role="table" aria-label="Budget lines">
          <div className="pm-line pm-line-head" role="row"><span role="columnheader">Expense account</span><span role="columnheader">Description</span><span role="columnheader" className="num">Amount</span><span /></div>
          {rows.map((r, i) => (
            <div className="pm-line" role="row" key={i}>
              <select className="select" aria-label={`Account, line ${i + 1}`} value={r.accountId} onChange={(e) => set(i, 'accountId', e.target.value)}>
                <option value="">Choose an account</option>
                {accounts.map((a) => <option key={a.id} value={a.id} disabled={rows.some((o, j) => j !== i && o.accountId === a.id)}>{a.code} {a.name}</option>)}
              </select>
              <input className="input" aria-label={`Description, line ${i + 1}`} placeholder="Optional" value={r.description} maxLength={300} onChange={(e) => set(i, 'description', e.target.value)} />
              <input className="input num" aria-label={`Amount, line ${i + 1}`} inputMode="decimal" placeholder="0.00" value={r.amount} onChange={(e) => set(i, 'amount', e.target.value)} />
              <button type="button" className="btn ghost icon sm" aria-label={`Remove line ${i + 1}`} onClick={() => setRows(rows.length > 1 ? rows.filter((_, j) => j !== i) : [{ accountId: '', description: '', amount: '' }])}><Icon name="x" /></button>
            </div>
          ))}
        </div>
        <div><button type="button" className="btn sm" onClick={() => setRows([...rows, { accountId: '', description: '', amount: '' }])} disabled={rows.length >= 100}><Icon name="plus" /> Add a line</button></div>
        <div className="field">
          <label htmlFor="pm-note">Note</label>
          <textarea id="pm-note" className="input" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What this version is for, for example the agreed contract or a variation" />
        </div>
        <p className="muted small">Amounts are before tax. A version never changes once submitted; someone with Finance’s budgets right who did not make, change or submit it approves it.</p>
      </form>
    </Modal>
  );
}

function NoteDialog({ title, label, action, required = true, intro, onClose, onSubmit }: { title: string; label: string; action: string; required?: boolean; intro?: string; onClose: () => void; onSubmit: (note: string) => Promise<void> }) {
  const toast = useToast();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (required && note.trim().length < 5) return toast('Write a few words', 'error');
    setBusy(true);
    try {
      await onSubmit(note.trim());
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal title={title} onClose={onClose} footer={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" type="submit" form="pm-note-form" disabled={busy}>{action}</button></>}>
      <form id="pm-note-form" className="stack" onSubmit={submit}>
        {intro ? <p>{intro}</p> : null}
        <div className="field">
          <label htmlFor="pm-note-text">{label}</label>
          <textarea id="pm-note-text" className="input" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
      </form>
    </Modal>
  );
}

// ------------------------------------------------------------------ milestone billing

function BillingSection({ v, boardId, money, refresh }: { v: MoneyView; boardId: string; money: (n: number | null | undefined) => string; refresh: () => Promise<unknown> }) {
  const b = v.billing!;
  const toast = useToast();
  const confirm = useConfirm();
  const [settings, setSettings] = useState(false);
  const [line, setLine] = useState<BillingLine | 'new' | null>(null);
  const [early, setEarly] = useState<BillingLine | null>(null);
  const base = `/company/links/projects/${boardId}/billing`;
  const customer = b.customers.find((c) => c.id === b.contactId)?.name ?? null;
  const account = b.revenueAccounts.find((a) => a.id === b.accountId);
  const invoice = async (l: BillingLine, earlyReason?: string) => {
    const r = await post<{ number: string; url: string }>(`${base}/${l.id}/invoice`, earlyReason ? { earlyReason } : {});
    toast(`Draft invoice ${r.number} made in Finance`);
    await refresh();
  };
  return (
    <section className="pm-section" aria-labelledby="pm-billing">
      <div className="pm-section-head">
        <h2 id="pm-billing">Milestone billing</h2>
        {b.canEdit ? (
          <div className="row">
            <button className="btn" onClick={() => setSettings(true)}><Icon name="settings" /> Billing details</button>
            <button className="btn primary" onClick={() => setLine('new')} disabled={!b.milestones.length}><Icon name="plus" /> Add a billing line</button>
          </div>
        ) : null}
      </div>
      {!b.business ? <p className="warning-text">Invoices exist only in a business Finance workspace.</p> : null}
      <dl className="pm-facts card card-pad">
        <div><dt>Customer</dt><dd>{customer ?? <span className="muted">Not chosen</span>}</dd></div>
        <div><dt>Revenue account</dt><dd>{account ? `${account.code} ${account.name}` : <span className="muted">Finance’s default</span>}</dd></div>
        <div><dt>Contract value</dt><dd className="pm-num">{b.contractValue != null ? money(b.contractValue) : <span className="muted">Not set</span>}</dd></div>
        <div><dt>Scheduled</dt><dd className="pm-num">{money(b.totals.scheduled)}</dd></div>
        <div><dt>Ready to invoice</dt><dd className="pm-num">{money(b.totals.ready)}</dd></div>
        <div><dt>Not yet scheduled</dt><dd className={`pm-num${b.totals.unscheduled != null && b.totals.unscheduled < 0 ? ' pm-over' : ''}`}>{b.totals.unscheduled != null ? money(b.totals.unscheduled) : <span className="muted">—</span>}</dd></div>
      </dl>
      {b.lines.length ? (
        <div className="card crm-table-card">
          <div className="crm-table-scroll">
            <table className="data-table crm-table pm-table">
              <thead><tr><th>Milestone</th><th>Description</th><th className="num">Amount</th><th>Status</th><th aria-label="Actions" /></tr></thead>
              <tbody>
                {b.lines.map((l) => (
                  <tr key={l.id}>
                    <td>{l.milestone ? <><strong>{l.milestone.name}</strong><div className="muted small">{l.milestone.key ? `${l.milestone.key} · ` : ''}{dateText(l.milestone.date)}</div></> : <span className="warning-text">Milestone removed</span>}</td>
                    <td>{l.description}{l.earlyReason ? <div className="muted small">Invoiced early: {l.earlyReason}</div> : null}</td>
                    <td className="num">{money(l.amount)}</td>
                    <td>
                      {l.invoice ? (
                        <><a href={toolUrl(l.invoice.url)}>{l.invoice.number}</a> <span className={`badge ${['approved', 'part_paid', 'paid'].includes(l.invoice.status) ? 'success' : ''}`}>{INVOICE_STATUS[l.invoice.status] ?? l.invoice.status}</span>{l.invoicedBy ? <div className="muted small">by {l.invoicedBy}</div> : null}</>
                      ) : l.state === 'ready' ? <span className="badge accent">Ready to invoice</span> : l.state === 'waiting' ? <span className="badge">Milestone not done</span> : <span className="badge warning">Choose a milestone</span>}
                      {!l.invoice && l.previousInvoiceVoided ? <div className="muted small">Its invoice was voided</div> : null}
                    </td>
                    <td>
                      {b.canEdit && !l.invoice ? (
                        <div className="pm-actions">
                          {l.state === 'ready' ? <button className="btn primary sm" disabled={!b.contactId} onClick={() => invoice(l).catch((e) => toast(errorMessage(e), 'error'))}>Make invoice</button> : null}
                          {l.state === 'waiting' ? <button className="btn sm" disabled={!b.contactId} onClick={() => setEarly(l)}>Invoice early</button> : null}
                          <button className="btn ghost sm" onClick={() => setLine(l)}>Edit</button>
                          <button className="btn ghost danger sm" onClick={async () => { if (await confirm({ title: 'Remove this billing line?', message: l.description, confirmLabel: 'Remove', danger: true })) { try { await del(`${base}/${l.id}`); toast('Line removed'); await refresh(); } catch (e) { toast(errorMessage(e), 'error'); } } }}>Remove</button>
                        </div>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><th colSpan={2}>Total scheduled</th><th className="num">{money(b.totals.scheduled)}</th><th colSpan={2}>{money(b.totals.invoiced)} invoiced, {money(b.totals.toInvoice)} still to invoice</th></tr>
              </tfoot>
            </table>
          </div>
        </div>
      ) : (
        <div className="card card-pad">
          <EmptyState icon="calendar" title={b.milestones.length ? 'No billing lines yet' : 'No milestones on this project'}>
            {b.milestones.length
              ? 'Add a line for each payment the contract sets, tied to the milestone that earns it. Each line becomes one draft invoice in Finance when its milestone is done.'
              : 'Mark the project’s payment points as milestones on its Overview, then add a billing line for each.'}
          </EmptyState>
        </div>
      )}
      {b.canEdit && !b.contactId && b.lines.length ? <p className="muted small">Choose the customer under Billing details before making invoices.</p> : null}
      {settings ? <BillingSettings v={v} boardId={boardId} onClose={() => setSettings(false)} onSaved={async () => { setSettings(false); await refresh(); }} /> : null}
      {line ? <LineEditor v={v} boardId={boardId} line={line === 'new' ? null : line} onClose={() => setLine(null)} onSaved={async () => { setLine(null); await refresh(); }} /> : null}
      {early ? (
        <NoteDialog
          title="Invoice before the milestone is done?"
          intro={`${early.milestone?.name ?? 'The milestone'} is not marked done. The reason is kept with the line and written on the draft invoice.`}
          label="Why it is invoiced now"
          action="Make invoice"
          onClose={() => setEarly(null)}
          onSubmit={async (note) => { await invoice(early, note); setEarly(null); }}
        />
      ) : null}
    </section>
  );
}

function BillingSettings({ v, boardId, onClose, onSaved }: { v: MoneyView; boardId: string; onClose: () => void; onSaved: () => Promise<void> }) {
  const b = v.billing!;
  const toast = useToast();
  const [f, setF] = useState({ contactId: b.contactId ?? b.suggestedContactId ?? '', accountId: b.accountId ?? '', contract: toText(b.contractValue) });
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const contractValue = parseMoney(f.contract);
    if (contractValue !== null && !Number.isFinite(contractValue)) return toast('Enter the contract value as an amount, for example 90000', 'error');
    try {
      await put(`/company/links/projects/${boardId}/billing/settings`, { contactId: f.contactId || null, accountId: f.accountId || null, contractValue });
      toast('Billing details saved');
      await onSaved();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  return (
    <Modal title="Billing details" onClose={onClose} footer={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" type="submit" form="pm-settings">Save</button></>}>
      <form id="pm-settings" className="stack" onSubmit={submit}>
        <div className="field">
          <label htmlFor="pm-customer">Customer</label>
          <select id="pm-customer" className="select" value={f.contactId} onChange={(e) => setF({ ...f, contactId: e.target.value })}>
            <option value="">Choose a customer</option>
            {b.customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {!b.contactId && b.suggestedContactId ? <p className="muted small">Suggested from the deal the project was started from.</p> : null}
        </div>
        <div className="field">
          <label htmlFor="pm-account">Revenue account</label>
          <select id="pm-account" className="select" value={f.accountId} onChange={(e) => setF({ ...f, accountId: e.target.value })}>
            <option value="">Finance’s default sales account</option>
            {b.revenueAccounts.map((a) => <option key={a.id} value={a.id}>{a.code} {a.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="pm-contract">Contract value, before tax ({v.currency})</label>
          <input id="pm-contract" className="input num" inputMode="decimal" value={f.contract} onChange={(e) => setF({ ...f, contract: e.target.value })} placeholder="Optional" />
        </div>
      </form>
    </Modal>
  );
}

function LineEditor({ v, boardId, line, onClose, onSaved }: { v: MoneyView; boardId: string; line: BillingLine | null; onClose: () => void; onSaved: () => Promise<void> }) {
  const b = v.billing!;
  const toast = useToast();
  const [f, setF] = useState({ itemId: line?.itemId ?? b.milestones.find((m) => !b.lines.some((l) => l.itemId === m.itemId))?.itemId ?? b.milestones[0]?.itemId ?? '', description: line?.description ?? '', amount: toText(line?.amount), percent: '' });
  const fromPercent = (p: string) => {
    const n = Number(p);
    const ok = b.contractValue != null && p.trim() !== '' && Number.isFinite(n) && n > 0 && n <= 100;
    setF((x) => ({ ...x, percent: p, amount: ok ? toText(Math.round((b.contractValue! * n) / 100)) : x.amount }));
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const amount = parseMoney(f.amount);
    if (!amount || !Number.isFinite(amount)) return toast('Enter the amount to bill, for example 27000', 'error');
    const body = { itemId: f.itemId, description: f.description.trim(), amount };
    try {
      if (line) await patch(`/company/links/projects/${boardId}/billing/${line.id}`, body);
      else await post(`/company/links/projects/${boardId}/billing`, body);
      toast(line ? 'Line saved' : 'Billing line added');
      await onSaved();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  return (
    <Modal title={line ? 'Edit billing line' : 'Add a billing line'} onClose={onClose} footer={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" type="submit" form="pm-line">Save</button></>}>
      <form id="pm-line" className="stack" onSubmit={submit}>
        <div className="field">
          <label htmlFor="pm-ms">Milestone that earns it</label>
          <select id="pm-ms" className="select" value={f.itemId} onChange={(e) => setF({ ...f, itemId: e.target.value })}>
            {b.milestones.map((m) => <option key={m.itemId} value={m.itemId}>{m.name} ({dateText(m.date)}{m.done ? ', done' : ''})</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="pm-desc">Description on the invoice</label>
          <input id="pm-desc" className="input" maxLength={300} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="For example: Design stage, 30% of the contract" required />
        </div>
        <div className="pm-two">
          <div className="field">
            <label htmlFor="pm-amount">Amount, before tax ({v.currency})</label>
            <input id="pm-amount" className="input num" inputMode="decimal" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value, percent: '' })} required />
          </div>
          {b.contractValue != null ? (
            <div className="field">
              <label htmlFor="pm-pct">Or percent of the contract</label>
              <input id="pm-pct" className="input num" inputMode="decimal" value={f.percent} onChange={(e) => fromPercent(e.target.value)} placeholder="%" />
            </div>
          ) : null}
        </div>
      </form>
    </Modal>
  );
}
