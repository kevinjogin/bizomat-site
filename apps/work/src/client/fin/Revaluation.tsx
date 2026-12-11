// Foreign currency revaluation (batch B2; src/worker/fin/routes-revaluation.ts). Accounting's "Currency revaluation"
// tab: accounts held in another currency restated at a date and rate, the gain or loss posted as one journal, and the
// history with each revaluation's lines. The server works every figure out again before posting.
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage, get, post, put } from '../lib/api';
import { Icon } from '../components/ui/Icon';
import { EmptyState, ErrorBox, Loading } from '../components/ui/ui';
import { Modal, useToast } from '../components/ui/overlays';
import { CURRENCIES, currencyInfo } from '../../shared/money';
import { foreignText, netGain, nextDay, revalue, validRate } from '../../shared/fin/revaluation';
import { Hint, Money } from './ui';
import { fin, shortDate, todayLocal, useCurrentOrg, useRefresh } from './lib';

interface FxAccount {
  accountId: string;
  code: string;
  name: string;
  type: 'asset' | 'liability';
  archived: boolean;
  currency: string;
  bookCents: number;
  last: { foreignCents: number; rate: number; date: string } | null;
  companyRate: { rate: number; source: string } | null;
}
interface RevalSummary {
  id: string;
  number: string;
  date: string;
  netCents: number;
  journalNumber: number;
  status: 'posted' | 'reversed' | 'reversed_next_day';
  reversedBy: { journalNumber: number; date: string } | null;
  note: string;
  createdBy: string | null;
}
interface RevalView {
  currency: string;
  date: string;
  today: string;
  lockDate: string | null;
  canManage: boolean;
  canPost: boolean;
  eligible: { id: string; code: string; name: string; type: string; subtype: string; currency: string | null }[];
  accounts: FxAccount[];
  gainLossAccounts: { id: string; code: string; name: string; type: string }[];
  suggestedGainLossAccountId: string | null;
  revaluations: RevalSummary[];
}

const STATUS_WORDS: Record<RevalSummary['status'], string> = { posted: 'Posted', reversed: 'Reversed', reversed_next_day: 'Reversed next day' };
const label = (a: { code: string; name: string }) => (a.code ? `${a.code} ${a.name}` : a.name);

/** Text typed for an amount in a currency, as its minor units; null when empty, NaN when not a number. */
function parseForeign(text: string, currency: string): number | null {
  const t = text.replace(/[,\s]/g, '');
  if (!t) return null;
  const digits = currencyInfo(currency)?.minor ?? 2;
  if (!new RegExp(`^-?\\d+(\\.\\d{0,${digits}})?$`).test(t)) return Number.NaN;
  return Math.round(Number(t) * 10 ** digits);
}
const plainForeign = (minor: number, currency: string) => {
  const digits = currencyInfo(currency)?.minor ?? 2;
  return (minor / 10 ** digits).toFixed(digits);
};

export function Revaluation() {
  const org = useCurrentOrg();
  const [date, setDate] = useState(todayLocal());
  const q = useQuery({ queryKey: ['fin', org.id, 'revaluation', date], queryFn: () => get<RevalView>(fin(org.id, `/revaluation?date=${date}`)) });
  const [choosing, setChoosing] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  if (q.error) return <ErrorBox error={q.error} />;
  if (!q.data) return <Loading />;
  const v = q.data;
  return (
    <div className="stack">
      <section className="card card-pad stack">
        <div className="row wrap between">
          <h2 className="crm-subhead">Currency revaluation</h2>
          {v.canManage ? (
            <button className="btn ghost sm" onClick={() => setChoosing(true)}>
              <Icon name="settings" /> Accounts in other currencies
            </button>
          ) : null}
        </div>
        <Hint>
          The books are kept in {v.currency}. For an account that holds or owes money in another currency, enter what it holds on the statement and the rate: the account is restated in {v.currency} and the difference is posted as an unrealised exchange gain or loss. Rates are yours, or your company’s own exchange rates; nothing is fetched from a market.
        </Hint>
        {v.accounts.length ? (
          <RevalueForm key={`${v.date}:${v.accounts.map((a) => a.accountId).join(',')}`} v={v} date={date} setDate={setDate} />
        ) : (
          <EmptyState
            icon="globe"
            title="No account is held in another currency"
            action={
              v.canManage ? (
                <button className="btn primary" onClick={() => setChoosing(true)}>
                  Choose accounts
                </button>
              ) : undefined
            }
          >
            Mark a bank account, card or loan that is kept in another currency, such as a US dollar account, to revalue it at the end of a month.
          </EmptyState>
        )}
      </section>

      <section className="card card-pad stack">
        <h2 className="crm-subhead">Revaluations</h2>
        {v.revaluations.length ? (
          <table className="data-table responsive">
            <thead>
              <tr>
                <th>Number</th>
                <th>Date</th>
                <th>Journal</th>
                <th>Status</th>
                <th className="fin-num">Gain or loss</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {v.revaluations.map((r) => (
                <tr key={r.id}>
                  <td data-label="Number">{r.number}</td>
                  <td data-label="Date">{shortDate(r.date)}</td>
                  <td data-label="Journal">{r.journalNumber}</td>
                  <td data-label="Status">
                    <span className="badge">{STATUS_WORDS[r.status]}</span>
                  </td>
                  <td data-label="Gain or loss" className="fin-num">
                    <Money value={r.netCents} tone />
                  </td>
                  <td className="erp-actions">
                    <button className="btn ghost sm" onClick={() => setOpen(r.id)}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="muted small">No revaluation has been posted yet.</p>
        )}
      </section>

      {choosing ? <ChooseAccounts v={v} onClose={() => setChoosing(false)} /> : null}
      {open ? <RevaluationDetail id={open} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}

function RevalueForm({ v, date, setDate }: { v: RevalView; date: string; setDate: (d: string) => void }) {
  const org = useCurrentOrg();
  const toast = useToast();
  const refresh = useRefresh();
  const qc = useQueryClient();
  // the rate for each currency: the company's rate on the date, else the last one used, else empty
  const [rates, setRates] = useState<Record<string, string>>(() => {
    const out: Record<string, string> = {};
    for (const a of v.accounts) if (!out[a.currency]) out[a.currency] = a.companyRate ? String(a.companyRate.rate) : a.last ? String(a.last.rate) : '';
    return out;
  });
  const [amounts, setAmounts] = useState<Record<string, string>>(() => Object.fromEntries(v.accounts.map((a) => [a.accountId, a.last ? plainForeign(a.last.foreignCents, a.currency) : ''])));
  const [gl, setGl] = useState<string>(v.suggestedGainLossAccountId ?? '');
  const [reverse, setReverse] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const active = v.accounts.filter((a) => !a.archived || a.bookCents !== 0);
  const rows = active.map((a) => {
    const foreign = parseForeign(amounts[a.accountId] ?? '', a.currency);
    const rate = Number(rates[a.currency]);
    const ok = foreign !== null && !Number.isNaN(foreign) && validRate(rate);
    const line = ok ? revalue([{ accountId: a.accountId, liability: a.type === 'liability', currency: a.currency, foreignBalance: foreign, rate, bookBalance: a.bookCents }], v.currency)[0] : null;
    return { a, foreign, rate, line, bad: foreign !== null && Number.isNaN(foreign) };
  });
  const lines = rows.filter((r) => r.line).map((r) => r.line!);
  const net = netGain(lines);
  const sign = (a: FxAccount) => (a.type === 'liability' ? -1 : 1);
  const currencies = [...new Set(active.map((a) => a.currency))];
  const locked = !!v.lockDate && date <= v.lockDate;
  const nothing = lines.length > 0 && lines.every((l) => l.difference === 0);
  const ready = v.canPost && !!gl && lines.length > 0 && !nothing && !locked && date <= v.today && !rows.some((r) => r.bad);

  const go = async () => {
    setBusy(true);
    try {
      const r = await post<{ netCents: number }>(fin(org.id, '/revaluations'), {
        date,
        gainLossAccountId: gl,
        reverseNextDay: reverse,
        note: note.trim(),
        lines: rows.filter((x) => x.line).map((x) => ({ accountId: x.a.accountId, foreignCents: x.foreign, rate: x.rate })),
      });
      toast(r.netCents >= 0 ? 'Revaluation posted: an exchange gain' : 'Revaluation posted: an exchange loss');
      await qc.invalidateQueries({ queryKey: ['fin', org.id, 'revaluation'] });
      await refresh('journals', 'accounts', 'reports');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      <div className="row wrap fin-toolbar">
        <div className="field">
          <label htmlFor="reval-date">Revalue at</label>
          <input id="reval-date" type="date" className="input" value={date} max={v.today} onChange={(e) => e.target.value && setDate(e.target.value)} />
        </div>
        {currencies.map((cur) => {
          const co = active.find((a) => a.currency === cur)?.companyRate;
          return (
            <div className="field" key={cur}>
              <label htmlFor={`reval-rate-${cur}`}>
                {v.currency} for 1 {cur}
              </label>
              <input id={`reval-rate-${cur}`} className="input erp-money-input" inputMode="decimal" value={rates[cur] ?? ''} onChange={(e) => setRates({ ...rates, [cur]: e.target.value.trim() })} />
              {co ? <span className="hint">{co.source}</span> : <span className="hint">Your rate, up to six decimal places</span>}
            </div>
          );
        })}
      </div>
      {locked ? <div className="info-box">The books are locked up to {shortDate(v.lockDate)}. Choose a later date to post a revaluation.</div> : null}
      <div className="table-scroll">
        <table className="data-table responsive">
          <thead>
            <tr>
              <th>Account</th>
              <th>Currency</th>
              <th className="fin-num">Held or owed in currency</th>
              <th className="fin-num">Book balance ({v.currency})</th>
              <th className="fin-num">Revalued ({v.currency})</th>
              <th className="fin-num">Gain or loss</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ a, line, bad }) => (
              <tr key={a.accountId}>
                <td data-label="Account">
                  {label(a)}
                  <span className="muted small"> {a.type === 'liability' ? 'owed' : 'held'}</span>
                  {a.last ? <div className="muted small">Last revalued {shortDate(a.last.date)}: {foreignText(a.last.foreignCents, a.currency)}</div> : null}
                </td>
                <td data-label="Currency">{a.currency}</td>
                <td data-label="Held or owed in currency" className="fin-num">
                  <input
                    className="input erp-money-input"
                    inputMode="decimal"
                    aria-label={`${label(a)}: amount in ${a.currency}`}
                    aria-invalid={bad || undefined}
                    value={amounts[a.accountId] ?? ''}
                    onChange={(e) => setAmounts({ ...amounts, [a.accountId]: e.target.value })}
                  />
                </td>
                <td data-label={`Book balance (${v.currency})`} className="fin-num">
                  <Money value={sign(a) * a.bookCents} />
                </td>
                <td data-label={`Revalued (${v.currency})`} className="fin-num">
                  {line ? <Money value={sign(a) * line.revalued} /> : <span className="muted">Enter the amount</span>}
                </td>
                <td data-label="Gain or loss" className="fin-num">
                  {line ? <Money value={line.difference} tone /> : null}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th colSpan={5}>Net {net >= 0 ? 'gain' : 'loss'}</th>
              <td className="fin-num">
                <Money value={net} tone strong />
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      {v.canPost ? (
        <div className="stack">
          <div className="row wrap">
            <div className="field">
              <label htmlFor="reval-gl">Post gains and losses to</label>
              <select id="reval-gl" className="select" value={gl} onChange={(e) => setGl(e.target.value)}>
                <option value="">Choose an income or expense account…</option>
                {v.gainLossAccounts.map((x) => (
                  <option key={x.id} value={x.id}>
                    {label(x)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="reval-note">Note (optional)</label>
              <input id="reval-note" className="input" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
          </div>
          <label className="checkbox small">
            <input type="checkbox" checked={reverse} onChange={(e) => setReverse(e.target.checked)} /> Reverse it on {shortDate(nextDay(date))}, so the next revaluation starts from the original amounts
          </label>
          <div className="row wrap">
            <button className="btn primary" disabled={!ready || busy} onClick={() => void go()}>
              {busy ? 'Posting…' : 'Post revaluation'}
            </button>
            {nothing ? <span className="muted small">Every account is already at these rates: there is nothing to post.</span> : null}
            {!gl ? <span className="muted small">Choose where gains and losses go. An account such as “Foreign exchange gains and losses” under Other income or Other expense is usual.</span> : null}
          </div>
        </div>
      ) : (
        <p className="muted small">Only people who may post journals post a revaluation.</p>
      )}
    </div>
  );
}

function ChooseAccounts({ v, onClose }: { v: RevalView; onClose: () => void }) {
  const org = useCurrentOrg();
  const toast = useToast();
  const qc = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const set = async (id: string, currency: string | null) => {
    setBusy(id);
    try {
      await put(fin(org.id, `/fx-accounts/${id}`), { currency });
      await qc.invalidateQueries({ queryKey: ['fin', org.id, 'revaluation'] });
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(null);
    }
  };
  const others = CURRENCIES.filter((c) => c.code !== v.currency);
  return (
    <Modal title="Accounts in other currencies" onClose={onClose} wide footer={<button className="btn" onClick={onClose}>Done</button>}>
      <div className="stack">
        <Hint>Bank, cash, card, loan and other asset or liability accounts can be held in another currency. Receivables, payables and GST stay in {v.currency}. An account’s currency is fixed once it has been revalued.</Hint>
        {v.eligible.length ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Account</th>
                <th>Held in</th>
              </tr>
            </thead>
            <tbody>
              {v.eligible.map((e) => (
                <tr key={e.id}>
                  <td>{label(e)}</td>
                  <td>
                    <select className="select" aria-label={`${label(e)}: currency`} disabled={busy === e.id} value={e.currency ?? ''} onChange={(ev) => void set(e.id, ev.target.value || null)}>
                      <option value="">{v.currency} (the books’ currency)</option>
                      {others.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code}: {c.name}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="muted small">Add a bank or loan account to the chart of accounts first.</p>
        )}
      </div>
    </Modal>
  );
}

interface RevalDetail extends RevalSummary {
  gainLossAccount: string;
  currency: string;
  canReverse: boolean;
  lines: { accountId: string; account: string; liability: boolean; currency: string; foreignCents: number; rate: number; rateSource: string; bookCents: number; revaluedCents: number; differenceCents: number }[];
}

function RevaluationDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const org = useCurrentOrg();
  const toast = useToast();
  const refresh = useRefresh();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['fin', org.id, 'revaluation', 'detail', id], queryFn: () => get<RevalDetail>(fin(org.id, `/revaluations/${id}`)) });
  const [busy, setBusy] = useState(false);
  const reverse = async () => {
    setBusy(true);
    try {
      const r = await post<{ date: string }>(fin(org.id, `/revaluations/${id}/reverse`), {});
      toast(`Reversed on ${shortDate(r.date)}`);
      await qc.invalidateQueries({ queryKey: ['fin', org.id, 'revaluation'] });
      await refresh('journals', 'accounts', 'reports');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  const d = q.data;
  return (
    <Modal
      title={d ? `${d.number}, ${shortDate(d.date)}` : 'Revaluation'}
      onClose={onClose}
      wide
      footer={
        <>
          <button className="btn" onClick={onClose}>
            Close
          </button>
          {d?.canReverse ? (
            <button className="btn danger" disabled={busy} onClick={() => void reverse()}>
              {busy ? 'Reversing…' : 'Reverse'}
            </button>
          ) : null}
        </>
      }
    >
      {q.error ? <ErrorBox error={q.error} /> : null}
      {!d ? (
        <Loading />
      ) : (
        <div className="stack">
          <p className="small">
            Journal {d.journalNumber}, posted by {d.createdBy ?? 'someone'}. Gains and losses to {d.gainLossAccount}.
            {d.reversedBy ? ` Reversed by journal ${d.reversedBy.journalNumber} on ${shortDate(d.reversedBy.date)}.` : ''}
            {d.note ? ` Note: ${d.note}` : ''}
          </p>
          <div className="table-scroll">
            <table className="data-table responsive">
              <thead>
                <tr>
                  <th>Account</th>
                  <th className="fin-num">In currency</th>
                  <th className="fin-num">Rate</th>
                  <th className="fin-num">Book ({d.currency})</th>
                  <th className="fin-num">Revalued ({d.currency})</th>
                  <th className="fin-num">Gain or loss</th>
                </tr>
              </thead>
              <tbody>
                {d.lines.map((l) => (
                  <tr key={l.accountId}>
                    <td data-label="Account">
                      {l.account}
                      <div className="muted small">{l.rateSource}</div>
                    </td>
                    <td data-label="In currency" className="fin-num">
                      {foreignText(l.foreignCents, l.currency)}
                    </td>
                    <td data-label="Rate" className="fin-num">
                      {l.rate}
                    </td>
                    <td data-label={`Book (${d.currency})`} className="fin-num">
                      <Money value={(l.liability ? -1 : 1) * l.bookCents} />
                    </td>
                    <td data-label={`Revalued (${d.currency})`} className="fin-num">
                      <Money value={(l.liability ? -1 : 1) * l.revaluedCents} />
                    </td>
                    <td data-label="Gain or loss" className="fin-num">
                      <Money value={l.differenceCents} tone />
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan={5}>Net {d.netCents >= 0 ? 'gain' : 'loss'}</th>
                  <td className="fin-num">
                    <Money value={d.netCents} tone strong />
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
          <Hint>A loan or card shows what is owed. A gain is the accounts gaining value in {d.currency}: more held, or less owed.</Hint>
        </div>
      )}
    </Modal>
  );
}
