// The collections worklist (batch B1): customers with overdue invoices, most urgent first, and each follow-up recorded
// with a note, a promised payment date and the next follow-up date (src/worker/fin/routes-setup.ts). Nothing is sent to
// the customer from here.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage, get, post } from '../lib/api';
import { usePageTitle } from '../lib/hooks';
import { EmptyState, ErrorBox, Loading, PageHeader } from '../components/ui/ui';
import { Modal, useToast } from '../components/ui/overlays';
import { fin, shortDate, todayLocal, useCurrentOrg } from './lib';
import { Hint, Money } from './ui';

interface Row {
  contactId: string;
  name: string;
  email: string;
  phone: string;
  overdue: number;
  oldestDays: number;
  invoices: { id: string; number: string; dueDate: string; owed: number; daysOverdue: number }[];
  lastNote: { action: string; note: string; at: number; by: string | null } | null;
  nextDate: string | null;
  promisedDate: string | null;
  due: boolean;
}

const ACTIONS: Record<string, string> = { call: 'Phone call', email: 'Email', letter: 'Letter', promise: 'Promise to pay', dispute: 'Dispute', other: 'Other' };

export function Collections() {
  usePageTitle('Collections');
  const org = useCurrentOrg();
  const q = useQuery({ queryKey: ['fin', org.id, 'collections'], queryFn: () => get<{ today: string; rows: Row[]; totals: { customers: number; overdue: number; dueForFollowUp: number } }>(fin(org.id, '/collections')) });
  const [noting, setNoting] = useState<Row | null>(null);
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const d = q.data;
  return (
    <div className="stack">
      <PageHeader title="Collections" subtitle={`${d.totals.customers} customers overdue, ${d.totals.dueForFollowUp} due for follow-up`} />
      <Hint>Customers with invoices past their due date, those due for a follow-up first, then by the amount overdue. Record each call, email, letter, promise to pay or dispute; set the next follow-up date to move a customer down the list. Nothing is sent to the customer from here.</Hint>
      {d.rows.length ? (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Customer</th><th className="fin-num">Overdue</th><th className="fin-num">Oldest</th><th>Last follow-up</th><th>Next</th><th aria-label="Actions" /></tr></thead>
            <tbody>
              {d.rows.map((r) => (
                <tr key={r.contactId}>
                  <td><Link to={`/o/${org.id}/contacts/${r.contactId}`}>{r.name}</Link><div className="muted small">{r.invoices.map((i) => i.number).join(', ')}{r.phone ? ` · ${r.phone}` : ''}</div></td>
                  <td className="fin-num"><Money value={r.overdue} /></td>
                  <td className="fin-num">{r.oldestDays} days</td>
                  <td className="small">{r.lastNote ? <>{ACTIONS[r.lastNote.action] ?? r.lastNote.action}: {r.lastNote.note}{r.promisedDate ? <div className="muted">Promised {shortDate(r.promisedDate)}</div> : null}</> : <span className="muted">None yet</span>}</td>
                  <td className="small">{r.nextDate ? shortDate(r.nextDate) : null} {r.due ? <span className="badge">Due</span> : null}</td>
                  <td><button className="btn sm" onClick={() => setNoting(r)}>Record</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState icon="check" title="No overdue invoices" />}
      <p className="small"><strong>Total overdue: <Money value={d.totals.overdue} /></strong></p>
      {noting ? <NoteDialog row={noting} onClose={() => setNoting(null)} /> : null}
    </div>
  );
}

function NoteDialog({ row, onClose }: { row: Row; onClose: () => void }) {
  const org = useCurrentOrg();
  const toast = useToast();
  const qc = useQueryClient();
  const [f, setF] = useState({ action: 'call', note: '', promisedDate: '', nextDate: '', docId: '' });
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      await post(fin(org.id, '/collections/notes'), { contactId: row.contactId, docId: f.docId || null, action: f.action, note: f.note.trim(), promisedDate: f.promisedDate || null, nextDate: f.nextDate || null });
      toast('Recorded');
      await qc.invalidateQueries({ queryKey: ['fin', org.id, 'collections'] });
      onClose();
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal title={`Follow-up: ${row.name}`} onClose={onClose} footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" disabled={busy || !f.note.trim() || (f.action === 'promise' && !f.promisedDate)} onClick={() => void save()}>{busy ? 'Saving…' : 'Record'}</button></>}>
      <div className="stack">
        <div className="field"><label htmlFor="cl-action">What happened</label><select id="cl-action" className="select" value={f.action} onChange={(e) => setF({ ...f, action: e.target.value })}>{Object.entries(ACTIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div className="field"><label htmlFor="cl-doc">Invoice (optional)</label><select id="cl-doc" className="select" value={f.docId} onChange={(e) => setF({ ...f, docId: e.target.value })}><option value="">All overdue invoices</option>{row.invoices.map((i) => <option key={i.id} value={i.id}>{i.number}, {i.daysOverdue} days overdue</option>)}</select></div>
        <div className="field"><label htmlFor="cl-note">Note</label><textarea id="cl-note" className="textarea" rows={3} maxLength={1000} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></div>
        <div className="field"><label htmlFor="cl-promised">Promised to pay on{f.action === 'promise' ? '' : ' (optional)'}</label><input id="cl-promised" className="input" type="date" value={f.promisedDate} onChange={(e) => setF({ ...f, promisedDate: e.target.value })} /></div>
        <div className="field"><label htmlFor="cl-next">Next follow-up</label><input id="cl-next" className="input" type="date" min={todayLocal()} value={f.nextDate} onChange={(e) => setF({ ...f, nextDate: e.target.value })} /></div>
      </div>
    </Modal>
  );
}
