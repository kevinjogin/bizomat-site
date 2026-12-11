// Budget versions and their approval (batch B2; src/worker/fin/routes-budget-versions.ts). Shown under a budget's
// amounts: save the working amounts as a version, submit it, have someone else approve or reject it, restore a version
// into the working amounts, and compare any two. The server checks every step again.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { del, errorMessage, get, post } from '../lib/api';
import { ErrorBox, Loading } from '../components/ui/ui';
import { Modal, useConfirm, useToast } from '../components/ui/overlays';
import { VERSION_STATUS_LABELS, type VersionStatus } from '../../shared/fin/budget-versions';
import { Hint, Money } from './ui';
import { fin, shortDate, useCurrentOrg } from './lib';

interface Totals {
  income: number;
  expenses: number;
  net: number;
}
interface Version extends Totals {
  id: string;
  number: number;
  name: string;
  note: string;
  status: VersionStatus;
  createdBy: string | null;
  createdAt: number;
  submittedBy: string | null;
  submittedAt: number | null;
  decidedBy: string | null;
  decidedAt: number | null;
  decisionNote: string;
  can: { submit: boolean; withdraw: boolean; approve: boolean; reject: boolean; delete: boolean; restore: boolean };
  approveRefusal: string | null;
}
interface VersionsView {
  budgetId: string;
  canManage: boolean;
  working: Totals;
  versions: Version[];
}
interface CompareView {
  a: Totals & { label: string };
  b: Totals & { label: string };
  rows: { accountId: string; code: string; name: string; type: string; a: number; b: number; change: number }[];
}

const day = (ms: number | null) => (ms ? shortDate(new Date(ms).toISOString()) : '');

export function BudgetVersions({ budgetId, dirty, onRestored }: { budgetId: string; dirty: boolean; onRestored: () => void }) {
  const org = useCurrentOrg();
  const toast = useToast();
  const confirm = useConfirm();
  const qc = useQueryClient();
  const key = ['fin', org.id, 'budgets', budgetId, 'versions'];
  const q = useQuery({ queryKey: key, queryFn: () => get<VersionsView>(fin(org.id, `/budgets/${budgetId}/versions`)) });
  const [saving, setSaving] = useState(false);
  const [rejecting, setRejecting] = useState<Version | null>(null);
  const [comparing, setComparing] = useState(false);
  const [busy, setBusy] = useState(false);
  if (q.error) return <ErrorBox error={q.error} />;
  if (!q.data) return <Loading />;
  const v = q.data;
  const approved = v.versions.find((x) => x.status === 'approved');
  const act = async (x: Version, action: 'submit' | 'withdraw' | 'approve', done: string) => {
    setBusy(true);
    try {
      await post(fin(org.id, `/budgets/${budgetId}/versions/${x.id}/${action}`), {});
      toast(done);
      await qc.invalidateQueries({ queryKey: key });
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  const restore = async (x: Version) => {
    if (!(await confirm({ title: `Restore version ${x.number}?`, message: 'The working amounts are replaced by this version’s. Save a version of them first if you want to keep them.', confirmLabel: 'Restore' }))) return;
    try {
      await post(fin(org.id, `/budgets/${budgetId}/versions/${x.id}/restore`), {});
      toast(`Version ${x.number} restored`);
      onRestored();
      await qc.invalidateQueries({ queryKey: key });
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  const remove = async (x: Version) => {
    if (!(await confirm({ title: `Delete version ${x.number}?`, confirmLabel: 'Delete', danger: true }))) return;
    try {
      await del(fin(org.id, `/budgets/${budgetId}/versions/${x.id}`));
      await qc.invalidateQueries({ queryKey: key });
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  return (
    <section className="card card-pad stack crm-pad-top">
      <div className="row wrap between">
        <h2 className="crm-subhead">Versions</h2>
        <div className="row wrap">
          {v.versions.length ? (
            <button className="btn ghost sm" onClick={() => setComparing(true)}>
              Compare
            </button>
          ) : null}
          {approved && org.perms.reports.view ? (
            <Link className="btn ghost sm" to={`/o/${org.id}/reports/budget_actual?budget=${budgetId}&version=approved`}>
              Approved against actual
            </Link>
          ) : null}
          {v.canManage ? (
            <button className="btn sm" disabled={dirty} title={dirty ? 'Save the budget first' : undefined} onClick={() => setSaving(true)}>
              Save as version
            </button>
          ) : null}
        </div>
      </div>
      <Hint>
        A version is a copy of the amounts that never changes. Submit it for approval; someone who did not make or submit it approves or rejects it. The approved version is what Budget against actual uses when you choose it there; the working amounts stay editable.
      </Hint>
      {v.versions.length ? (
        <div className="table-scroll">
          <table className="data-table responsive">
            <thead>
              <tr>
                <th>Version</th>
                <th>Status</th>
                <th className="fin-num">Income</th>
                <th className="fin-num">Expenses</th>
                <th className="fin-num">Net</th>
                <th>History</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {v.versions.map((x) => (
                <tr key={x.id}>
                  <td data-label="Version">
                    <strong>{x.number}</strong> {x.name}
                    {x.note ? <div className="muted small">{x.note}</div> : null}
                  </td>
                  <td data-label="Status">
                    <span className="badge">{VERSION_STATUS_LABELS[x.status]}</span>
                  </td>
                  <td data-label="Income" className="fin-num">
                    <Money value={x.income} />
                  </td>
                  <td data-label="Expenses" className="fin-num">
                    <Money value={x.expenses} />
                  </td>
                  <td data-label="Net" className="fin-num">
                    <Money value={x.net} tone />
                  </td>
                  <td data-label="History" className="small">
                    Saved by {x.createdBy ?? 'someone'} on {day(x.createdAt)}
                    {x.submittedAt ? `; submitted by ${x.submittedBy ?? 'someone'} on ${day(x.submittedAt)}` : ''}
                    {x.decidedAt ? `; ${x.status === 'rejected' ? 'rejected' : 'approved'} by ${x.decidedBy ?? 'someone'} on ${day(x.decidedAt)}` : ''}
                    {x.decisionNote ? <div className="muted">“{x.decisionNote}”</div> : null}
                    {x.approveRefusal ? <div className="muted">{x.approveRefusal}</div> : null}
                  </td>
                  <td className="erp-actions">
                    {x.can.submit ? (
                      <button className="btn sm" disabled={busy} onClick={() => void act(x, 'submit', `Version ${x.number} submitted for approval`)}>
                        Submit
                      </button>
                    ) : null}
                    {x.can.approve ? (
                      <button className="btn sm primary" disabled={busy} onClick={() => void act(x, 'approve', `Version ${x.number} approved`)}>
                        Approve
                      </button>
                    ) : null}
                    {x.can.reject ? (
                      <button className="btn sm ghost danger" disabled={busy} onClick={() => setRejecting(x)}>
                        Reject
                      </button>
                    ) : null}
                    {x.can.withdraw ? (
                      <button className="btn sm ghost" disabled={busy} onClick={() => void act(x, 'withdraw', `Version ${x.number} withdrawn`)}>
                        Withdraw
                      </button>
                    ) : null}
                    {x.can.restore ? (
                      <button className="btn sm ghost" disabled={busy} onClick={() => void restore(x)}>
                        Restore
                      </button>
                    ) : null}
                    {x.can.delete ? (
                      <button className="btn sm ghost danger" disabled={busy} onClick={() => void remove(x)}>
                        Delete
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted small">No version saved yet. Save one when the amounts are ready for approval.</p>
      )}
      {saving ? <SaveVersion budgetId={budgetId} next={(v.versions[0]?.number ?? 0) + 1} onClose={() => setSaving(false)} onSaved={() => qc.invalidateQueries({ queryKey: key })} /> : null}
      {rejecting ? <RejectVersion budgetId={budgetId} version={rejecting} onClose={() => setRejecting(null)} onDone={() => qc.invalidateQueries({ queryKey: key })} /> : null}
      {comparing ? <CompareVersions budgetId={budgetId} versions={v.versions} onClose={() => setComparing(false)} /> : null}
    </section>
  );
}

function SaveVersion({ budgetId, next, onClose, onSaved }: { budgetId: string; next: number; onClose: () => void; onSaved: () => void }) {
  const org = useCurrentOrg();
  const toast = useToast();
  const [name, setName] = useState(next === 1 ? 'Original budget' : `Revision ${next - 1}`);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try {
      await post(fin(org.id, `/budgets/${budgetId}/versions`), { name: name.trim(), note: note.trim() });
      toast(`Version ${next} saved`);
      onSaved();
      onClose();
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      title={`Save version ${next}`}
      onClose={onClose}
      footer={
        <>
          <button className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn primary" disabled={busy || !name.trim()} onClick={() => void go()}>
            {busy ? 'Saving…' : 'Save version'}
          </button>
        </>
      }
    >
      <div className="stack">
        <p>The budget’s saved amounts are copied into a new draft version.</p>
        <div className="field">
          <label htmlFor="bv-name">Name</label>
          <input id="bv-name" className="input" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="bv-note">Note (optional)</label>
          <textarea id="bv-note" className="textarea" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
      </div>
    </Modal>
  );
}

function RejectVersion({ budgetId, version, onClose, onDone }: { budgetId: string; version: Version; onClose: () => void; onDone: () => void }) {
  const org = useCurrentOrg();
  const toast = useToast();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try {
      await post(fin(org.id, `/budgets/${budgetId}/versions/${version.id}/reject`), { note: note.trim() });
      toast(`Version ${version.number} rejected`);
      onDone();
      onClose();
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      title={`Reject version ${version.number}`}
      onClose={onClose}
      footer={
        <>
          <button className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn danger" disabled={busy || note.trim().length < 5} onClick={() => void go()}>
            {busy ? 'Working…' : 'Reject'}
          </button>
        </>
      }
    >
      <div className="field">
        <label htmlFor="bv-reject">Why is it rejected?</label>
        <textarea id="bv-reject" className="textarea" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
        <span className="hint">At least 5 characters. The person who submitted it is told.</span>
      </div>
    </Modal>
  );
}

function CompareVersions({ budgetId, versions, onClose }: { budgetId: string; versions: Version[]; onClose: () => void }) {
  const org = useCurrentOrg();
  const [a, setA] = useState(versions.find((x) => x.status === 'approved')?.id ?? versions[versions.length - 1]?.id ?? 'working');
  const [b, setB] = useState('working');
  const q = useQuery({ queryKey: ['fin', org.id, 'budgets', budgetId, 'compare', a, b], queryFn: () => get<CompareView>(fin(org.id, `/budgets/${budgetId}/compare?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`)) });
  const options = [{ id: 'working', label: 'Working budget' }, ...versions.map((x) => ({ id: x.id, label: `Version ${x.number}: ${x.name} (${VERSION_STATUS_LABELS[x.status].toLowerCase()})` }))];
  const pick = (id: string, value: string, set: (v: string) => void, label: string) => (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="select" value={value} onChange={(e) => set(e.target.value)}>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
  const d = q.data;
  const section = (type: 'revenue' | 'expense', title: string) => {
    const rows = d?.rows.filter((r) => r.type === type) ?? [];
    if (!rows.length) return null;
    return (
      <>
        <tr className="heading">
          <td colSpan={4}>{title}</td>
        </tr>
        {rows.map((r) => (
          <tr key={r.accountId}>
            <td className="indent-1">{r.code ? `${r.code} ${r.name}` : r.name}</td>
            <td className="fin-num">
              <Money value={r.a} />
            </td>
            <td className="fin-num">
              <Money value={r.b} />
            </td>
            <td className="fin-num">
              <Money value={r.change} tone={type === 'revenue'} />
            </td>
          </tr>
        ))}
      </>
    );
  };
  return (
    <Modal title="Compare budget amounts" onClose={onClose} wide footer={<button className="btn" onClick={onClose}>Close</button>}>
      <div className="stack">
        <div className="row wrap">
          {pick('bv-a', a, setA, 'From')}
          {pick('bv-b', b, setB, 'To')}
        </div>
        {q.error ? <ErrorBox error={q.error} /> : null}
        {!d ? (
          <Loading />
        ) : (
          <div className="table-scroll">
            <table className="data-table fin-report-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th className="fin-num">From</th>
                  <th className="fin-num">To</th>
                  <th className="fin-num">Change</th>
                </tr>
              </thead>
              <tbody>
                {section('revenue', 'Income')}
                {section('expense', 'Expenses')}
                <tr className="total">
                  <td>Net</td>
                  <td className="fin-num">
                    <Money value={d.a.net} />
                  </td>
                  <td className="fin-num">
                    <Money value={d.b.net} />
                  </td>
                  <td className="fin-num">
                    <Money value={d.b.net - d.a.net} tone />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
        <Hint>Totals over the budget’s months. A change is the second set less the first.</Hint>
      </div>
    </Modal>
  );
}
