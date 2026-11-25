// The Finance postings tab of Fixed assets, Payroll and Revenue recognition: the accounts each part of a journal posts to
// in the company's Finance workspace (suggested from its chart until someone chooses), one section for each kind of
// posting the module makes (Fixed assets: depreciation and disposals), and, for depreciation and earned revenue, posting
// every record up to a date at once. The server (src/worker/erp/objects/postings.ts, disposals.ts) checks every account,
// role and Finance permission again.
import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage, get, post, put } from '../../../lib/api';
import { appUrl } from '../../../lib/base';
import { usePageTitle } from '../../../lib/hooks';
import { Icon } from '../../../components/ui/Icon';
import { ErrorBox, Loading } from '../../../components/ui/ui';
import { useToast } from '../../../components/ui/overlays';
import { Section } from '../../maintenance/common';
import { moneyText, xPath } from './api';

type Kind = 'depreciation' | 'payroll' | 'revenue' | 'disposal';

interface Account {
  id: string;
  code: string;
  name: string;
  type: string;
}

interface Settings {
  workspace: { id: string; name: string; currency: string; lockDate: string | null };
  canEdit: boolean;
  canPost: boolean;
  kinds: { kind: string; label: string }[];
  roles: { role: string; kind: Kind; label: string; help: string; types: string[]; ifUsed: boolean; account: Account | null; suggested: Account | null }[];
  accounts: Account[];
}

interface RunResult {
  label: string;
  upTo: string;
  checked: number;
  records: number;
  journals: number;
  problems: { number: string; title: string; message: string }[];
  more: boolean;
  next: string | null;
}

/** The kinds of posting each module makes, the first one the module's own run. */
export const POSTING_KINDS_OF_MODULE: Record<string, Kind[]> = { fixed_assets: ['depreciation', 'disposal'], payroll: ['payroll'], revenue: ['revenue'] };

/** What each kind's accounts are for, above its section. */
const KIND_HELP: Partial<Record<Kind, string>> = {
  disposal:
    'Each account is needed only when a disposal uses it. The starter chart has no clearing, gain or loss account: add them in Finance (for example Disposal proceeds clearing, a current asset; Gain on disposal, other income; Loss on disposal, other expense), then choose them here. Tax is never in this journal: it is on the buyer’s draft invoice.',
};

export function PostingsTab({ companyId, kinds }: { companyId: string; kinds: Kind[] }) {
  usePageTitle('Finance postings');
  const toast = useToast();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['erp', companyId, 'x', 'postings'], queryFn: () => get<Settings>(xPath(companyId, '/postings')), retry: false });
  const [pick, setPick] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [upTo, setUpTo] = useState(() => {
    const d = new Date();
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 0)).toISOString().slice(0, 10);
  });
  const [run, setRun] = useState<RunResult | null>(null);
  const kindKey = kinds.join(',');
  // each choice follows what the server says (saved, else suggested), except one the person changed and has not saved
  // yet: saving one section takes the server's answer for it and keeps the other section's changes as they are
  const resetKind = useRef<Kind | null>(null);
  const shownFrom = useRef<Settings | null>(null);
  useEffect(() => {
    if (!q.data) return;
    const data = q.data;
    const was = shownFrom.current;
    const reset = resetKind.current;
    shownFrom.current = data;
    resetKind.current = null;
    const fromServer = (s: Settings | null, role: string) => {
      const r = s?.roles.find((x) => x.role === role);
      return r ? (r.account?.id ?? r.suggested?.id ?? '') : undefined;
    };
    setPick((prev) => {
      const next: Record<string, string> = {};
      for (const r of data.roles) {
        if (!kinds.includes(r.kind)) continue;
        const changed = r.role in prev && prev[r.role] !== fromServer(was, r.role);
        next[r.role] = changed && r.kind !== reset ? prev[r.role] : (fromServer(data, r.role) ?? '');
      }
      return next;
    });
  }, [q.data, kindKey]);
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading label="Reading the Finance workspace…" />;
  const s = q.data;
  const kind = kinds[0];
  const rolesOf = (k: Kind) => s.roles.filter((r) => r.kind === k);
  const unsavedOf = (k: Kind) => rolesOf(k).some((r) => (pick[r.role] ?? '') !== (r.account?.id ?? ''));
  const missingOf = (k: Kind) => rolesOf(k).filter((r) => !r.ifUsed && !r.account);
  const save = async (k: Kind) => {
    setBusy(true);
    try {
      const next = await put<Settings>(xPath(companyId, '/postings'), { accounts: Object.fromEntries(rolesOf(k).map((r) => [r.role, pick[r.role] || null])) });
      resetKind.current = k;
      qc.setQueryData(['erp', companyId, 'x', 'postings'], next);
      toast(`${labelOf(s, k)}: posting accounts saved`);
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  const postAll = async (after?: string) => {
    setBusy(true);
    try {
      const r = await post<RunResult>(xPath(companyId, '/postings/run'), { kind, upTo, ...(after ? { after } : {}) });
      setRun(r);
      toast(r.journals ? `${r.journals} journals posted` : 'Nothing new to post');
      await qc.invalidateQueries({ queryKey: ['erp', companyId, 'x'] });
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  const journals = appUrl(`/finance/o/${s.workspace.id}/accounting/journals`);
  return (
    <div className="stack">
      <p className="info-box small">
        Journals post to {s.workspace.name}, in {s.workspace.currency}, through Finance’s own ledger: they balance, never go into a locked period
        {s.workspace.lockDate ? ` (the books are locked up to ${s.workspace.lockDate}: earlier months post together on the first open day)` : ''}, and are corrected by reversing them. Ask your accountant which accounts to use. <a href={journals}>Open the journals in Finance</a>
      </p>
      {kinds.map((k) => {
        const roles = rolesOf(k);
        const unsaved = unsavedOf(k);
        const missing = missingOf(k);
        return (
          <Section
            key={k}
            title={kinds.length > 1 ? `Posting accounts: ${labelOf(s, k).toLowerCase()}` : 'Posting accounts'}
            actions={s.canEdit ? <button className="btn sm primary" disabled={busy || !unsaved} onClick={() => void save(k)} aria-label={`Save the accounts for ${labelOf(s, k).toLowerCase()}`}><Icon name="check" /> Save</button> : undefined}
          >
            {KIND_HELP[k] ? <p className="muted small">{KIND_HELP[k]}</p> : null}
            <div className="crm-form-grid">
              {roles.map((r) => {
                const options = s.accounts.filter((acc) => r.types.includes(acc.type));
                const id = `pa-${r.role}`;
                return (
                  <div key={r.role} className="field">
                    <label htmlFor={id}>{r.label}{r.ifUsed ? ' (when used)' : ''}</label>
                    <select id={id} className="select" disabled={!s.canEdit} value={pick[r.role] ?? ''} onChange={(e) => setPick((x) => ({ ...x, [r.role]: e.target.value }))}>
                      <option value="">Not chosen</option>
                      {options.map((acc) => <option key={acc.id} value={acc.id}>{acc.code} {acc.name}</option>)}
                    </select>
                    <span className="muted small">
                      {r.help}
                      {!r.account && r.suggested ? ` Suggested from your chart: ${r.suggested.code} ${r.suggested.name} (not saved yet).` : ''}
                      {!r.account && !r.suggested && !r.ifUsed ? ' Nothing in your chart fits: add the account in Finance, then choose it.' : ''}
                      {!r.account && !r.suggested && r.ifUsed && k === 'disposal' ? ' Nothing in your chart fits yet: add the account in Finance when a disposal needs it.' : ''}
                    </span>
                  </div>
                );
              })}
            </div>
            {!s.canEdit ? <p className="muted small">An ERP administrator or a finance controller chooses these accounts.</p> : null}
            {missing.length && !unsaved ? <p className="warning-text small">Nothing posts until these are saved: {missing.map((r) => r.label).join(', ')}.</p> : null}
            {unsaved && s.canEdit ? <p className="muted small">Not saved yet: Save keeps these choices.</p> : null}
          </Section>
        );
      })}
      {kind !== 'payroll' ? (
        <Section title={kind === 'depreciation' ? 'Post every asset’s depreciation' : 'Post every schedule’s earned revenue'}>
          {s.canPost ? (
            <div className="row wrap">
              <div className="field">
                <label htmlFor="pa-upto">Months that end on or before</label>
                <input id="pa-upto" className="input" type="date" value={upTo} onChange={(e) => setUpTo(e.target.value)} />
              </div>
              <button className="btn primary" disabled={busy || !upTo || missingOf(kind).length > 0 || unsavedOf(kind)} onClick={() => void postAll()}><Icon name="bolt" /> Post to Finance</button>
            </div>
          ) : <p className="muted small">Your Finance role cannot post journals. A Finance owner, administrator or accountant can.</p>}
          {run ? (
            <div className="stack">
              <p className="small">{run.checked} checked; {run.journals} journals posted for {run.records} records, up to {run.upTo}.</p>
              {run.more && run.next ? <button className="btn" disabled={busy} onClick={() => void postAll(run.next!)}>Post the next records</button> : null}
              {run.problems.length ? <ul className="erp-list small">{run.problems.slice(0, 50).map((p) => <li key={p.number}><span className="mt-num">{p.number}</span> {p.title}: <span className="warning-text">{p.message}</span></li>)}</ul> : null}
            </div>
          ) : null}
          {kinds.includes('disposal') ? <p className="muted small">A disposal is posted from its own page (Disposals tab) with Post the disposal to Finance, after someone who neither started nor changed it approves it. Post the asset’s depreciation up to the month before the disposal first.</p> : null}
        </Section>
      ) : <p className="muted small">Each approved pay run is posted from its own page with Post to Finance.</p>}
    </div>
  );
}

const labelOf = (s: Settings, k: Kind) => s.kinds?.find((x) => x.kind === k)?.label ?? k;

export function RecordPostings({ postings, currency }: { currency: string; postings: { journals: { number: number | null; date: string | null; amount: number; covers: string; reversed: boolean; reversalNumber: number | null }[]; url: string | null } }) {
  if (!postings.journals.length) return <p className="muted small">Nothing of this record is posted to Finance yet.</p>;
  return (
    <div className="stack">
      <div className="crm-table-scroll">
        <table className="data-table responsive">
          <thead><tr><th>Journal</th><th>Date</th><th>Covers</th><th className="num">Amount</th><th>State</th></tr></thead>
          <tbody>
            {postings.journals.map((j, i) => (
              <tr key={i}>
                <td data-label="Journal">{j.number ?? ''}</td>
                <td data-label="Date">{j.date ?? ''}</td>
                <td data-label="Covers">{j.covers}</td>
                <td className="num" data-label="Amount">{moneyText(j.amount, currency)}</td>
                <td data-label="State">{j.reversed ? `Reversed${j.reversalNumber ? ` by journal ${j.reversalNumber}` : ''}` : 'Posted'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {postings.url ? <p className="small"><a href={appUrl(postings.url.replace(/^\/erp/, ''))}>Open these journals in Finance</a></p> : null}
    </div>
  );
}
