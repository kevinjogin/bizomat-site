// Supplier payment runs with an ABA bank file (batch B2; src/worker/fin/routes-payment-runs.ts). The list, a run (pick
// the bills, approve by someone else, make the bank file, record the payments once the bank has paid), the bank file
// settings for each bank account, and suppliers' bank details on a contact's page. BIZOMAT never connects to a bank.
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage, get, post, put } from '../lib/api';
import { usePageTitle } from '../lib/hooks';
import { Icon } from '../components/ui/Icon';
import { EmptyState, ErrorBox, Loading, PageHeader } from '../components/ui/ui';
import { Modal, useToast } from '../components/ui/overlays';
import { appUrl, fin, shortDate, todayLocal, useAccounts, useCurrentOrg, useRefresh } from './lib';
import { Hint, Money } from './ui';

interface RunSummary { id: string; number: string; accountId: string; payDate: string; status: string; total: number; lines: number; createdAt: number }
interface Bill { id: string; number: string; reference: string; contactId: string; contactName: string; issueDate: string; dueDate: string | null; due: number; hasBankDetails: boolean; otherRun: string | null }
interface RunLine { id: string; docId: string; billNumber: string; reference: string; contactId: string; contactName: string; dueDate: string | null; amount: number; stillDue: number; bank: { bsb: string; accountNumber: string; accountName: string } | null; paymentId: string | null }
interface Run {
  id: string;
  number: string;
  accountId: string;
  payDate: string;
  status: 'draft' | 'approved' | 'file_made' | 'recorded' | 'cancelled';
  total: number;
  note: string;
  createdBy: string | null;
  approvedBy: string | null;
  approvedAt: number | null;
  fileMadeAt: number | null;
  recordedAt: number | null;
  cancelReason: string | null;
  hasBankFileSettings: boolean;
  can: { edit: boolean; approve: boolean; file: boolean; record: boolean; cancel: boolean };
  lines: RunLine[];
}

export const RUN_STATUS: Record<string, string> = { draft: 'Draft', approved: 'Approved', file_made: 'Bank file made', recorded: 'Payments recorded', cancelled: 'Cancelled' };

function useBankAccounts() {
  const acc = useAccounts();
  return (acc.data ?? []).filter((a) => a.subtype === 'bank' && !(a as { archivedAt?: unknown }).archivedAt);
}

export function PaymentRuns() {
  usePageTitle('Payment runs');
  const org = useCurrentOrg();
  const navigate = useNavigate();
  const q = useQuery({ queryKey: ['fin', org.id, 'payment-runs'], queryFn: () => get<{ runs: RunSummary[]; canPrepare: boolean; canApprove: boolean }>(fin(org.id, '/payment-runs')) });
  const pending = useQuery({ queryKey: ['fin', org.id, 'bank-details-pending'], queryFn: () => get<{ pending: any[] }>(fin(org.id, '/bank-details/pending')) });
  const banks = useBankAccounts();
  const [settings, setSettings] = useState(false);
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const name = (id: string) => banks.find((b) => b.id === id)?.name ?? '';
  return (
    <div className="stack">
      <PageHeader
        title="Payment runs"
        subtitle="Pay approved supplier bills together with one bank file"
        actions={
          <>
            <button className="btn" onClick={() => setSettings(true)}><Icon name="settings" /> Bank file settings</button>
            {q.data.canPrepare ? <button className="btn primary" onClick={() => navigate(`/o/${org.id}/payment-runs/new`)}><Icon name="plus" /> New payment run</button> : null}
          </>
        }
      />
      <Hint>Choose the approved bills to pay, have someone else approve the run, then download the ABA file and upload it to your bank’s internet banking. Once the bank has paid, record the payments here. BIZOMAT never connects to your bank and never sends money.</Hint>
      {pending.data?.pending.length ? (
        <div className="info-box">
          {pending.data.pending.length} supplier{pending.data.pending.length === 1 ? ' has' : 's have'} new bank details waiting for approval:{' '}
          {pending.data.pending.map((p, i) => (
            <span key={p.id}>
              {i ? ', ' : ''}
              <Link to={`/o/${org.id}/contacts/${p.contactId}`}>{p.contactName}</Link>
            </span>
          ))}
          .
        </div>
      ) : null}
      {q.data.runs.length ? (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Run</th><th>Pays from</th><th>Pay date</th><th>Bills</th><th>Status</th><th className="fin-num">Total</th></tr></thead>
            <tbody>
              {q.data.runs.map((r) => (
                <tr key={r.id}>
                  <td><Link to={`/o/${org.id}/payment-runs/${r.id}`}>{r.number}</Link></td>
                  <td>{name(r.accountId)}</td>
                  <td>{shortDate(r.payDate)}</td>
                  <td>{r.lines}</td>
                  <td><span className={`badge fin-run-${r.status}`}>{RUN_STATUS[r.status] ?? r.status}</span></td>
                  <td className="fin-num"><Money value={r.total} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState icon="dollar" title="No payment runs yet">Approved supplier bills can be paid together in a payment run.</EmptyState>}
      {settings ? <BankFileSettings onClose={() => setSettings(false)} /> : null}
    </div>
  );
}

// ------------------------------------------------------------------ one run

export function PaymentRunPage() {
  const { runId = '' } = useParams();
  return runId === 'new' ? <RunEditor /> : <RunView id={runId} />;
}

function RunEditor({ run, onDone }: { run?: Run; onDone?: () => void }) {
  usePageTitle(run ? `Change ${run.number}` : 'New payment run');
  const org = useCurrentOrg();
  const navigate = useNavigate();
  const toast = useToast();
  const banks = useBankAccounts();
  const [dueBy, setDueBy] = useState(todayLocal());
  const [accountId, setAccountId] = useState(run?.accountId ?? '');
  const [payDate, setPayDate] = useState(run?.payDate ?? todayLocal());
  const [note, setNote] = useState(run?.note ?? '');
  const [picked, setPicked] = useState<Record<string, number>>(() => Object.fromEntries((run?.lines ?? []).map((l) => [l.docId, l.amount])));
  const [busy, setBusy] = useState(false);
  const q = useQuery({ queryKey: ['fin', org.id, 'payment-runs', 'suggest', dueBy], queryFn: () => get<{ bills: Bill[] }>(fin(org.id, `/payment-runs/suggest?dueBy=${dueBy}`)) });
  const bills = useMemo(() => {
    const list = (q.data?.bills ?? []).filter((b) => !b.otherRun || b.otherRun === run?.number);
    // Bills already in this run stay listed even when due later than the date chosen.
    for (const l of run?.lines ?? []) if (!list.some((b) => b.id === l.docId)) list.push({ id: l.docId, number: l.billNumber, reference: l.reference, contactId: l.contactId, contactName: l.contactName, issueDate: '', dueDate: l.dueDate, due: l.stillDue, hasBankDetails: !!l.bank, otherRun: null });
    return list;
  }, [q.data, run]);
  const account = accountId || banks[0]?.id || '';
  const total = Object.values(picked).reduce((s, v) => s + v, 0);
  const count = Object.keys(picked).length;
  const allOn = bills.length > 0 && bills.every((b) => picked[b.id] !== undefined);
  const toggle = (b: Bill) => setPicked((p) => {
    const n = { ...p };
    if (n[b.id] !== undefined) delete n[b.id];
    else n[b.id] = b.due;
    return n;
  });
  const save = async () => {
    setBusy(true);
    try {
      const payload = { accountId: account, payDate, note: note.trim() || undefined, lines: Object.entries(picked).map(([docId, amount]) => ({ docId, amount })) };
      const r = run ? await put<Run>(fin(org.id, `/payment-runs/${run.id}`), payload) : await post<Run>(fin(org.id, '/payment-runs'), payload);
      toast(run ? 'Payment run saved' : `${r.number} prepared`);
      if (onDone) onDone();
      else navigate(`/o/${org.id}/payment-runs/${r.id}`, { replace: true });
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="stack">
      <PageHeader title={run ? `Change ${run.number}` : 'New payment run'} subtitle={<Link to={`/o/${org.id}/payment-runs`}>All payment runs</Link>} />
      <section className="card card-pad">
        <div className="fin-form-grid">
          <div className="field">
            <label htmlFor="run-account">Pay from</label>
            <select id="run-account" className="select" value={account} onChange={(e) => setAccountId(e.target.value)}>
              {banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="run-date">Pay date</label>
            <input id="run-date" className="input" type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="run-due">Bills due by</label>
            <input id="run-due" className="input" type="date" value={dueBy} onChange={(e) => setDueBy(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="run-note">Note</label>
            <input id="run-note" className="input" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
        </div>
      </section>
      <section className="card table-wrap">
        {q.error ? <ErrorBox error={q.error} /> : null}
        {!q.data ? <Loading /> : bills.length ? (
          <table className="table">
            <thead>
              <tr>
                <th><input type="checkbox" aria-label="Pay every bill listed" checked={allOn} onChange={() => setPicked(allOn ? {} : Object.fromEntries(bills.map((b) => [b.id, b.due])))} /></th>
                <th>Supplier</th><th>Bill</th><th>Due</th><th>Bank details</th><th className="fin-num">Still due</th><th className="fin-num">Pay</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((b) => (
                <tr key={b.id}>
                  <td><input type="checkbox" aria-label={`Pay ${b.number}`} checked={picked[b.id] !== undefined} onChange={() => toggle(b)} /></td>
                  <td><Link to={`/o/${org.id}/contacts/${b.contactId}`}>{b.contactName}</Link></td>
                  <td><Link to={`/o/${org.id}/bills/${b.id}`}>{b.number}</Link>{b.reference !== b.number ? <div className="muted small">{b.reference}</div> : null}</td>
                  <td>{b.dueDate ? shortDate(b.dueDate) : ''}</td>
                  <td>{b.hasBankDetails ? <span className="muted small">Approved</span> : <span className="badge warning">Missing</span>}</td>
                  <td className="fin-num"><Money value={b.due} /></td>
                  <td className="fin-num">
                    {picked[b.id] !== undefined ? (
                      <input className="input fin-num fin-pay-input" inputMode="decimal" aria-label={`Amount for ${b.number}`} defaultValue={(picked[b.id] / 100).toFixed(2)} onBlur={(e) => {
                        const cents = Math.round(Number(e.target.value.replace(/[^0-9.]/g, '')) * 100);
                        setPicked((p) => ({ ...p, [b.id]: Math.min(b.due, Math.max(1, cents || b.due)) }));
                      }} />
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <EmptyState icon="check" title="No approved bills due by then">Approve bills, or choose a later date in Bills due by.</EmptyState>}
      </section>
      <div className="row between wrap fin-run-bar">
        <span><strong>{count}</strong> bill{count === 1 ? '' : 's'} · <Money value={total} strong /></span>
        <div className="row">
          {onDone ? <button className="btn" onClick={onDone}>Cancel</button> : null}
          <button className="btn primary" disabled={busy || !count || !account} onClick={() => void save()}>{busy ? 'Saving…' : run ? 'Save the run' : 'Prepare the run'}</button>
        </div>
      </div>
    </div>
  );
}

function RunView({ id }: { id: string }) {
  const org = useCurrentOrg();
  const toast = useToast();
  const qc = useQueryClient();
  const refresh = useRefresh();
  const banks = useBankAccounts();
  const key = ['fin', org.id, 'payment-runs', id];
  const q = useQuery({ queryKey: key, queryFn: () => get<Run>(fin(org.id, `/payment-runs/${id}`)) });
  const [editing, setEditing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [busy, setBusy] = useState(false);
  usePageTitle(q.data ? q.data.number : 'Payment run');
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const r = q.data;
  if (editing) return <RunEditor run={r} onDone={() => { setEditing(false); void q.refetch(); }} />;
  const act = async (path: string, done: string, payload: object = {}) => {
    setBusy(true);
    try {
      const res = await post<any>(fin(org.id, `/payment-runs/${r.id}${path}`), payload);
      if (res?.failed?.length) toast(`${res.recorded} recorded; ${res.failed.length} not: ${res.failed[0].error}`, 'error');
      else toast(done);
      await qc.invalidateQueries({ queryKey: ['fin', org.id, 'payment-runs'] });
      refresh('docs');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  const missing = r.lines.filter((l) => !l.bank).length;
  const steps = [
    { key: 'draft', label: 'Prepared', done: true, who: r.createdBy },
    { key: 'approved', label: 'Approved', done: !!r.approvedAt, who: r.approvedBy },
    { key: 'file_made', label: 'Bank file made', done: !!r.fileMadeAt, who: null },
    { key: 'recorded', label: 'Payments recorded', done: !!r.recordedAt, who: null },
  ];
  return (
    <div className="stack">
      <PageHeader
        title={`Payment run ${r.number}`}
        subtitle={`${banks.find((b) => b.id === r.accountId)?.name ?? ''} · pays ${shortDate(r.payDate)} · ${RUN_STATUS[r.status]}`}
        actions={
          <>
            {r.can.edit ? <button className="btn" onClick={() => setEditing(true)}><Icon name="edit" /> Change</button> : null}
            {r.can.cancel ? <button className="btn ghost" onClick={() => setCancelling(true)}>Cancel the run</button> : null}
          </>
        }
      />
      {r.status === 'cancelled' ? <div className="info-box">Cancelled: {r.cancelReason}</div> : (
        <ol className="fin-steps" aria-label="Progress">
          {steps.map((s) => (
            <li key={s.key} className={s.done ? 'done' : ''}>
              <span className="fin-step-dot" aria-hidden>{s.done ? <Icon name="check" size={12} /> : null}</span>
              <span>{s.label}{s.who ? <span className="muted small"> · {s.who}</span> : null}</span>
            </li>
          ))}
        </ol>
      )}
      <section className="card table-wrap">
        <table className="table">
          <thead><tr><th>Supplier</th><th>Bill</th><th>Paid into</th><th>Reference</th><th className="fin-num">Amount</th><th /></tr></thead>
          <tbody>
            {r.lines.map((l) => (
              <tr key={l.id}>
                <td><Link to={`/o/${org.id}/contacts/${l.contactId}`}>{l.contactName}</Link></td>
                <td><Link to={`/o/${org.id}/bills/${l.docId}`}>{l.billNumber}</Link></td>
                <td>{l.bank ? <span className="mono small">{l.bank.bsb} {l.bank.accountNumber}<div className="muted">{l.bank.accountName}</div></span> : <span className="badge warning">No approved bank details</span>}</td>
                <td className="small">{l.reference}</td>
                <td className="fin-num"><Money value={l.amount} /></td>
                <td>{l.paymentId ? <span className="badge">Recorded</span> : null}</td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan={4}><strong>Total</strong></td><td className="fin-num"><Money value={r.total} strong /></td><td /></tr></tfoot>
        </table>
      </section>
      {r.note ? <p className="small">Note: {r.note}</p> : null}
      <section className="card card-pad stack">
        {r.status === 'draft' ? (
          <>
            <p>{missing ? `${missing} bill${missing === 1 ? ' has' : 's have'} no approved bank details yet: approve them on the supplier’s page first.` : 'Ready for approval.'}</p>
            {r.can.approve ? <div><button className="btn primary" disabled={busy || !!missing} onClick={() => void act('/approve', 'Payment run approved')}>Approve the run</button></div> : <p className="muted small">Someone who approves bills, other than the person who prepared the run, approves it.</p>}
          </>
        ) : null}
        {r.status === 'approved' || r.status === 'file_made' ? (
          <>
            {r.can.file ? (
              r.hasBankFileSettings ? (
                <div className="row wrap">
                  <a className="btn primary" href={appUrl(`/api${fin(org.id, `/payment-runs/${r.id}/aba`)}`)} onClick={() => setTimeout(() => void q.refetch(), 1500)}><Icon name="download" /> Download the ABA file</a>
                  <span className="muted small">Upload it to your bank’s internet banking. Each download is recorded.</span>
                </div>
              ) : <p>Set up the <strong>bank file settings</strong> for this account on the Payment runs page first.</p>
            ) : null}
            {r.can.record ? (
              <div className="row wrap">
                <button className="btn" disabled={busy} onClick={() => void act('/record', 'Payments recorded on each bill')}>Record the payments</button>
                <span className="muted small">Once your bank has paid. Each bill gets its payment, dated {shortDate(r.payDate)}.</span>
              </div>
            ) : null}
          </>
        ) : null}
        {r.status === 'recorded' ? <p>Every payment is recorded on its bill. Reconcile them against the bank statement in Banking.</p> : null}
      </section>
      {cancelling ? <CancelRun run={r} onClose={() => setCancelling(false)} onDone={() => { setCancelling(false); void q.refetch(); }} /> : null}
    </div>
  );
}

function CancelRun({ run, onClose, onDone }: { run: Run; onClose: () => void; onDone: () => void }) {
  const org = useCurrentOrg();
  const toast = useToast();
  const [reason, setReason] = useState('');
  const go = async () => {
    try {
      await post(fin(org.id, `/payment-runs/${run.id}/cancel`), { reason: reason.trim() });
      toast(`${run.number} cancelled`);
      onDone();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  return (
    <Modal title={`Cancel ${run.number}`} onClose={onClose} footer={<><button className="btn" onClick={onClose}>Keep it</button><button className="btn danger" disabled={reason.trim().length < 5} onClick={() => void go()}>Cancel the run</button></>}>
      <div className="stack">
        {run.status === 'file_made' ? <div className="info-box">A bank file was made for this run. Make sure it was not uploaded to the bank, or that the bank has rejected it.</div> : null}
        <div className="field">
          <label htmlFor="run-cancel">Why is it cancelled?</label>
          <textarea id="run-cancel" className="textarea" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>
      </div>
    </Modal>
  );
}

// ------------------------------------------------------------------ bank file settings

function BankFileSettings({ onClose }: { onClose: () => void }) {
  const org = useCurrentOrg();
  const toast = useToast();
  const banks = useBankAccounts();
  const q = useQuery({ queryKey: ['fin', org.id, 'aba-settings'], queryFn: () => get<{ canManage: boolean; settings: any[] }>(fin(org.id, '/aba-settings')) });
  const [accountId, setAccountId] = useState('');
  const account = accountId || banks[0]?.id || '';
  const current = q.data?.settings.find((s) => s.accountId === account);
  const empty = { bsb: '', accountNumber: '', accountTitle: '', fiCode: '', apcaId: '', userName: '', remitterName: '', description: 'CREDITORS', balancing: false };
  const [f, setF] = useState<typeof empty | null>(null);
  const form = f ?? { ...empty, ...(current ?? {}) };
  const can = !!q.data?.canManage;
  const save = async () => {
    try {
      await put(fin(org.id, `/aba-settings/${account}`), form);
      toast('Bank file settings saved');
      await q.refetch();
      setF(null);
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  const field = (k: keyof typeof empty, label: string, hint?: string, max?: number) => (
    <div className="field">
      <label htmlFor={`aba-${k}`}>{label}</label>
      <input id={`aba-${k}`} className="input" maxLength={max} disabled={!can} value={String(form[k])} onChange={(e) => setF({ ...form, [k]: e.target.value })} />
      {hint ? <span className="hint">{hint}</span> : null}
    </div>
  );
  return (
    <Modal title="Bank file settings" onClose={onClose} wide footer={<><button className="btn" onClick={onClose}>Close</button>{can ? <button className="btn primary" disabled={!account} onClick={() => void save()}>Save</button> : null}</>}>
      {!q.data ? <Loading /> : (
        <div className="stack">
          <Hint>How this bank account appears in the ABA file. Your bank gives you the APCA user id and the user name when it sets up direct entry (sometimes called bulk payments or batch payments).</Hint>
          <div className="field">
            <label htmlFor="aba-account">Bank account</label>
            <select id="aba-account" className="select" value={account} onChange={(e) => { setAccountId(e.target.value); setF(null); }}>
              {banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="fin-form-grid">
            {field('bsb', 'BSB', 'Six digits, for example 062-000', 7)}
            {field('accountNumber', 'Account number', undefined, 9)}
            {field('accountTitle', 'Account name', undefined, 100)}
            {field('fiCode', 'Bank code', 'Three letters, for example CBA, WBC, NAB, ANZ', 3)}
            {field('apcaId', 'APCA user id', 'Six digits, from your bank', 6)}
            {field('userName', 'User name', 'As your bank knows you (26 characters)', 26)}
            {field('remitterName', 'Name on suppliers’ statements', '16 characters at most', 16)}
            {field('description', 'Description', 'For example CREDITORS (12 characters)', 12)}
          </div>
          <label className="row">
            <input type="checkbox" disabled={!can} checked={form.balancing} onChange={(e) => setF({ ...form, balancing: e.target.checked })} /> Add a balancing debit from this account (only if your bank asks for one)
          </label>
          {!can ? <p className="muted small">Only people who manage the workspace settings change these.</p> : null}
        </div>
      )}
    </Modal>
  );
}

// ------------------------------------------------------------------ a supplier's bank details

export function SupplierBankDetails({ contactId }: { contactId: string }) {
  const org = useCurrentOrg();
  const toast = useToast();
  const key = ['fin', org.id, 'bank-details', contactId];
  const q = useQuery({ queryKey: key, queryFn: () => get<{ active: any; pending: any; history: any[]; canPropose: boolean; canApprove: boolean }>(fin(org.id, `/contacts/${contactId}/bank-details`)), retry: false });
  const [proposing, setProposing] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [why, setWhy] = useState('');
  const [f, setF] = useState({ bsb: '', accountNumber: '', accountName: '' });
  if (!q.data) return null;
  const d = q.data;
  const decide = async (decision: 'approve' | 'reject' | 'withdraw') => {
    const note = decision === 'reject' ? why.trim() : undefined;
    try {
      await post(fin(org.id, `/bank-details/${d.pending.id}/${decision}`), note ? { note } : {});
      toast(decision === 'approve' ? 'Bank details approved' : decision === 'reject' ? 'Bank details rejected' : 'Proposal withdrawn');
      setRejecting(false);
      setWhy('');
      await q.refetch();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  const propose = async () => {
    try {
      await post(fin(org.id, `/contacts/${contactId}/bank-details`), f);
      toast('Sent for approval');
      setProposing(false);
      setF({ bsb: '', accountNumber: '', accountName: '' });
      await q.refetch();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  return (
    <section className="card card-pad stack">
      <h2 className="crm-subhead">Bank details for payments</h2>
      {d.active ? (
        <p><span className="mono">{d.active.bsb} {d.active.accountNumber}</span> · {d.active.accountName} <span className="muted small">approved by {d.active.decidedBy ?? 'someone'}{d.active.decidedAt ? `, ${new Date(d.active.decidedAt).toLocaleDateString()}` : ''}</span></p>
      ) : <p className="muted">No approved bank details.</p>}
      {d.pending ? (
        <div className="info-box stack">
          <p>
            New details waiting for approval: <span className="mono">{d.pending.bsb} {d.pending.accountNumber}</span> · {d.pending.accountName}, proposed by {d.pending.proposedBy ?? 'someone'}.
          </p>
          <p className="small">Before approving, confirm the change with the supplier by phone on a number you already hold, never one given in the same email. Changed bank details are a common fraud.</p>
          <div className="row">
            {d.canApprove && !d.pending.mine ? (
              <>
                <button className="btn primary sm" onClick={() => void decide('approve')}>Approve</button>
                <button className="btn sm" onClick={() => setRejecting(true)}>Reject</button>
              </>
            ) : null}
            {d.pending.mine ? <button className="btn ghost sm" onClick={() => void decide('withdraw')}>Withdraw</button> : null}
            {d.pending.mine ? <span className="muted small">Someone else who approves bills approves them.</span> : null}
          </div>
          {rejecting ? (
            <div className="row wrap">
              <input className="input grow" aria-label="Why are they rejected?" placeholder="Why are they rejected?" maxLength={500} value={why} onChange={(e) => setWhy(e.target.value)} />
              <button className="btn sm" disabled={!why.trim()} onClick={() => void decide('reject')}>Reject</button>
              <button className="btn ghost sm" onClick={() => setRejecting(false)}>Cancel</button>
            </div>
          ) : null}
        </div>
      ) : null}
      {d.canPropose && !d.pending ? (
        proposing ? (
          <div className="stack">
            <div className="fin-form-grid">
              <div className="field"><label htmlFor="pb-bsb">BSB</label><input id="pb-bsb" className="input" maxLength={7} value={f.bsb} onChange={(e) => setF({ ...f, bsb: e.target.value })} /></div>
              <div className="field"><label htmlFor="pb-acc">Account number</label><input id="pb-acc" className="input" maxLength={9} value={f.accountNumber} onChange={(e) => setF({ ...f, accountNumber: e.target.value })} /></div>
              <div className="field"><label htmlFor="pb-name">Account name</label><input id="pb-name" className="input" maxLength={100} value={f.accountName} onChange={(e) => setF({ ...f, accountName: e.target.value })} /></div>
            </div>
            <div className="row">
              <button className="btn" onClick={() => setProposing(false)}>Cancel</button>
              <button className="btn primary" disabled={!f.bsb || !f.accountNumber || !f.accountName.trim()} onClick={() => void propose()}>Send for approval</button>
            </div>
          </div>
        ) : <div><button className="btn sm" onClick={() => setProposing(true)}>{d.active ? 'Change bank details' : 'Add bank details'}</button></div>
      ) : null}
    </section>
  );
}
