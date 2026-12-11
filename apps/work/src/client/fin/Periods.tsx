// Financial periods and the year-end close (batch B2, first release; src/worker/fin/routes-periods.ts). Shown on
// Accounting's "Periods and year end" tab above the lock date it moves.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, errorMessage, get, post } from '../lib/api';
import { Icon } from '../components/ui/Icon';
import { ErrorBox, Loading } from '../components/ui/ui';
import { Modal, useToast } from '../components/ui/overlays';
import { CLOSE_CHECKS, type CheckCounts, type CloseCheck } from '../../shared/fin/periods';
import { Hint, Money } from './ui';
import { fin, shortDate, useCurrentOrg, useRefresh } from './lib';

interface Month {
  month: string;
  from: string;
  to: string;
  status: 'closed' | 'partly' | 'open';
  ended: boolean;
  openItems: CheckCounts;
  openCount: number;
  closeRefusal: string | null;
  reopenRefusal: string | null;
}
interface PeriodsView {
  year: { start: string; end: string; label: string; previous: string; next: string; ended: boolean; profitCents: number; closed: { at: number; by: string | null; profitCents: number; note: string } | null };
  lockDate: string | null;
  today: string;
  canClose: boolean;
  months: Month[];
  closeYearRefusal: string | null;
  reopenYearRefusal: string | null;
  closedYears: { start: string; end: string; label: string; profitCents: number; at: number; by: string | null }[];
  history: { action: string; period: string; lockBefore: string | null; lockAfter: string | null; reason: string; openItems: Partial<CheckCounts>; at: number; by: string | null }[];
}

const STATUS_WORDS: Record<Month['status'], string> = { closed: 'Closed', partly: 'Partly locked', open: 'Open' };
const ACTION_WORDS: Record<string, string> = { month_closed: 'Closed the month', month_reopened: 'Reopened the month', year_closed: 'Closed the year', year_reopened: 'Reopened the year' };

function monthName(m: string) {
  const [y, mo] = m.split('-').map(Number);
  return new Date(Date.UTC(y, mo - 1, 1)).toLocaleDateString(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function OpenItemList({ items }: { items: Partial<CheckCounts> }) {
  const rows = (Object.keys(CLOSE_CHECKS) as CloseCheck[]).filter((k) => (items[k] ?? 0) > 0);
  if (!rows.length) return <p className="small">Nothing is left open.</p>;
  return (
    <ul className="small">
      {rows.map((k) => (
        <li key={k}>
          {CLOSE_CHECKS[k]}: <strong>{items[k]}</strong>
        </li>
      ))}
    </ul>
  );
}

type Action = { kind: 'close-month'; month: Month } | { kind: 'reopen-month'; month: Month } | { kind: 'close-year' } | { kind: 'reopen-year' };

export function Periods() {
  const org = useCurrentOrg();
  const [fy, setFy] = useState<string | null>(null);
  const key = ['fin', org.id, 'periods', fy ?? 'current'];
  const q = useQuery({ queryKey: key, queryFn: () => get<PeriodsView>(fin(org.id, `/periods${fy ? `?fy=${fy}` : ''}`)) });
  const [action, setAction] = useState<Action | null>(null);
  if (q.error) return <ErrorBox error={q.error} />;
  if (!q.data) return <Loading />;
  const v = q.data;
  return (
    <div className="stack">
      <section className="card card-pad stack">
        <div className="row wrap between">
          <h2 className="crm-subhead">Periods of {v.year.label}</h2>
          <div className="row">
            <button className="btn ghost sm" onClick={() => setFy(v.year.previous)} aria-label="Previous financial year">
              Earlier year
            </button>
            <button className="btn ghost sm" onClick={() => setFy(v.year.next)} aria-label="Next financial year">
              Later year
            </button>
          </div>
        </div>
        <Hint>
          Closing a month locks it and every month before it: nothing can be posted, changed or voided in a closed month. Reopening a month opens it and every month after it, with a reason that is kept. Months close in order on the workspace’s one lock date.
        </Hint>
        <table className="data-table responsive">
          <thead>
            <tr>
              <th>Month</th>
              <th>Status</th>
              <th>Open items</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {v.months.map((m) => (
              <tr key={m.month}>
                <td data-label="Month">{monthName(m.month)}</td>
                <td data-label="Status">
                  <span className="badge">{STATUS_WORDS[m.status]}</span>
                  {!m.ended && m.status === 'open' ? <span className="muted small"> not ended</span> : null}
                </td>
                <td data-label="Open items">{m.openCount ? <span title={(Object.keys(CLOSE_CHECKS) as CloseCheck[]).filter((k) => m.openItems[k]).map((k) => `${CLOSE_CHECKS[k]}: ${m.openItems[k]}`).join('\n')}>{m.openCount}</span> : <span className="muted">None</span>}</td>
                <td className="num">
                  {v.canClose && !m.closeRefusal ? (
                    <button className="btn sm" onClick={() => setAction({ kind: 'close-month', month: m })}>
                      <Icon name="lock" /> Close
                    </button>
                  ) : null}
                  {v.canClose && !m.reopenRefusal ? (
                    <button className="btn sm ghost" onClick={() => setAction({ kind: 'reopen-month', month: m })}>
                      Reopen
                    </button>
                  ) : null}
                  {v.canClose && m.status !== 'open' && m.reopenRefusal && m.reopenRefusal !== 'This month is open.' ? <span className="muted small">Year closed</span> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card card-pad stack">
        <h2 className="crm-subhead">Year end</h2>
        <p>
          Profit of {v.year.label}
          {v.year.ended ? '' : ' so far'}: <Money value={v.year.profitCents} strong tone />
        </p>
        {v.year.closed ? (
          <p>
            <strong>Closed</strong> on {new Date(v.year.closed.at).toLocaleDateString()}
            {v.year.closed.by ? ` by ${v.year.closed.by}` : ''}, with a profit of <Money value={v.year.closed.profitCents} /> at the time.
            {v.year.closed.note ? ` Note: ${v.year.closed.note}` : ''}
          </p>
        ) : null}
        <Hint>
          Closing the year closes all its months and records its profit. The balance sheet carries each earlier year’s profit into retained earnings by itself, so no closing journal is posted. A closed year can be reopened only with a reason, latest year first.
        </Hint>
        {v.canClose ? (
          <div className="row wrap">
            {!v.year.closed && !v.closeYearRefusal ? (
              <button className="btn primary" onClick={() => setAction({ kind: 'close-year' })}>
                <Icon name="lock" /> Close {v.year.label}
              </button>
            ) : null}
            {!v.year.closed && v.closeYearRefusal ? <span className="muted small">{v.closeYearRefusal}</span> : null}
            {v.year.closed && !v.reopenYearRefusal ? (
              <button className="btn" onClick={() => setAction({ kind: 'reopen-year' })}>
                Reopen {v.year.label}
              </button>
            ) : null}
            {v.year.closed && v.reopenYearRefusal ? <span className="muted small">{v.reopenYearRefusal}</span> : null}
          </div>
        ) : (
          <p className="muted small">Only people with the "Lock periods" permission close and reopen periods.</p>
        )}
        {v.closedYears.length ? (
          <p className="small">
            Closed years: {v.closedYears.map((y) => y.label).join(', ')}. <Link to={`/o/${org.id}/reports`}>Reports</Link> show each year’s profit and loss and balance sheet.
          </p>
        ) : null}
      </section>

      {v.history.length ? (
        <section className="card card-pad stack">
          <h2 className="crm-subhead">History</h2>
          <ul className="small">
            {v.history.map((h, i) => (
              <li key={i}>
                {new Date(h.at).toLocaleString()}: {h.by ?? 'Someone'} {(ACTION_WORDS[h.action] ?? h.action).toLowerCase()} {h.period.length === 7 ? monthName(h.period) : `starting ${shortDate(h.period)}`}
                {h.lockAfter !== h.lockBefore ? ` (locked up to ${h.lockAfter ? shortDate(h.lockAfter) : 'nothing'})` : ''}
                {h.reason ? `. ${h.reason}` : ''}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {action ? <PeriodAction v={v} action={action} onClose={() => setAction(null)} /> : null}
    </div>
  );
}

function PeriodAction({ v, action, onClose }: { v: PeriodsView; action: Action; onClose: () => void }) {
  const org = useCurrentOrg();
  const toast = useToast();
  const refresh = useRefresh();
  const qc = useQueryClient();
  const [text, setText] = useState('');
  const [open, setOpen] = useState<CheckCounts | null>(null);
  const [busy, setBusy] = useState(false);
  const reopening = action.kind === 'reopen-month' || action.kind === 'reopen-year';
  const title =
    action.kind === 'close-month' ? `Close ${monthName(action.month.month)}` : action.kind === 'reopen-month' ? `Reopen ${monthName(action.month.month)}` : action.kind === 'close-year' ? `Close ${v.year.label}` : `Reopen ${v.year.label}`;
  const path =
    action.kind === 'close-month' || action.kind === 'reopen-month'
      ? `/periods/${action.month.month}/${action.kind === 'close-month' ? 'close' : 'reopen'}`
      : `/years/${v.year.start}/${action.kind === 'close-year' ? 'close' : 'reopen'}`;
  const go = async () => {
    setBusy(true);
    try {
      await post(fin(org.id, path), reopening ? { reason: text.trim() } : { note: text.trim() || undefined, confirm: !!open });
      toast(`${title}: done`);
      await qc.invalidateQueries({ queryKey: ['fin', org.id, 'periods'] });
      await refresh('org');
      onClose();
    } catch (e) {
      const d = e instanceof ApiError ? (e.details as { code?: string; openItems?: CheckCounts } | undefined) : undefined;
      if (d?.code === 'OPEN_ITEMS' && d.openItems) setOpen(d.openItems);
      else toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  const later = action.kind === 'reopen-month' ? 'It and every later month open again.' : action.kind === 'close-month' ? 'Every earlier open month closes with it.' : '';
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className={`btn ${reopening ? 'danger' : 'primary'}`} disabled={busy || (reopening && text.trim().length < 10)} onClick={() => void go()}>
            {busy ? 'Working…' : open ? 'Close anyway' : reopening ? 'Reopen' : 'Close'}
          </button>
        </>
      }
    >
      <div className="stack">
        {later ? <p>{later}</p> : null}
        {action.kind === 'close-year' ? <p>Every month up to {shortDate(v.year.end)} is closed, and the year’s profit is recorded. No journal is posted.</p> : null}
        {action.kind === 'reopen-year' ? <p>The year’s last month opens again; earlier months stay closed until you reopen them.</p> : null}
        {open ? (
          <div className="info-box">
            <p>These are still open in the period:</p>
            <OpenItemList items={open} />
            <p className="small">Finish them first, or close anyway: they then need a date in an open month.</p>
          </div>
        ) : null}
        <div className="field">
          <label htmlFor="period-text">{reopening ? 'Why is it reopened?' : 'Note (optional)'}</label>
          <textarea id="period-text" className="textarea" rows={3} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
          {reopening ? <span className="hint">At least 10 characters. Kept in the history and the audit trail.</span> : null}
        </div>
      </div>
    </Modal>
  );
}
