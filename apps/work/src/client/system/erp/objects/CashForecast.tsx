// The Forecast tab of Cash scenarios: a saved scenario beside the Finance workspace's cash forecast as it stands, week by
// week, with the lowest cash of each and the difference. Worked out on the server (src/worker/erp/objects/cash.ts) by
// Finance's own forecast; nothing is posted.
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { get } from '../../../lib/api';
import { usePageTitle } from '../../../lib/hooks';
import { Icon } from '../../../components/ui/Icon';
import { ErrorBox, Loading } from '../../../components/ui/ui';
import { Section } from '../../maintenance/common';
import { moneyText, xHref, xPath } from './api';

interface Forecast {
  scenario: { id: string; number: string; name: string; workspace: string; currency: string; weeks: number; receiptDelayDays: number; paymentDelayDays: number; collectPct: number; includeRecurring: boolean; adjustments: { date: string; amount: number; description: string }[] };
  weeks: { label: string; base: number; scenario: number; difference: number }[];
  lowest: { base: number; baseWeek: string; scenario: number; scenarioWeek: string };
  scenarioReport: { notes?: string[] };
}

export function CashForecastTab({ companyId }: { companyId: string }) {
  usePageTitle('Cash forecast');
  const list = useQuery({ queryKey: ['erp', companyId, 'x', 'o', 'cash_scenario', 'active'], queryFn: () => get<{ records: { id: string; number: string; title: string }[] }>(xPath(companyId, '/o/cash_scenario?status=active&limit=100')), retry: false });
  const [chosen, setChosen] = useState('');
  const id = chosen || list.data?.records[0]?.id || '';
  const q = useQuery({ queryKey: ['erp', companyId, 'x', 'cash', id], queryFn: () => get<Forecast>(xPath(companyId, `/cash/${id}`)), retry: false, enabled: !!id });
  if (list.error) return <ErrorBox error={list.error} retry={() => list.refetch()} />;
  if (!list.data) return <Loading />;
  if (!list.data.records.length) return <p className="muted">No cash scenario in use yet. Add one under Cash scenarios: choose the Finance workspace and what changes.</p>;
  return (
    <div className="stack">
      <div className="card card-pad row wrap">
        <div className="field"><label htmlFor="cf-s">Scenario</label><select id="cf-s" className="select" value={id} onChange={(e) => setChosen(e.target.value)}>{list.data.records.map((r) => <option key={r.id} value={r.id}>{r.number} {r.title}</option>)}</select></div>
        {id ? <a className="btn" href={xHref(companyId, `/cash/${id}?format=csv`)}><Icon name="download" /> Export CSV</a> : null}
      </div>
      {q.error ? <ErrorBox error={q.error} retry={() => q.refetch()} /> : null}
      {!q.data && !q.error ? <Loading label="Working out the forecast…" /> : null}
      {q.data ? <ForecastView f={q.data} /> : null}
    </div>
  );
}

function ForecastView({ f }: { f: Forecast }) {
  const s = f.scenario;
  const m = (v: number) => moneyText(v, s.currency);
  const changes = [
    s.receiptDelayDays ? `customers pay ${s.receiptDelayDays} days late` : '',
    s.paymentDelayDays ? `you pay suppliers ${s.paymentDelayDays} days late` : '',
    s.collectPct < 100 ? `${s.collectPct}% of what customers owe comes in` : '',
    s.includeRecurring ? '' : 'recurring items left out',
    s.adjustments.length ? `${s.adjustments.length} one-off amount${s.adjustments.length === 1 ? '' : 's'}` : '',
  ].filter(Boolean);
  return (
    <>
      <Section title={`${s.number} ${s.name}`}>
        <p className="small">{s.workspace}, in {s.currency}, {s.weeks} weeks from today. {changes.length ? `What changes: ${changes.join('; ')}.` : 'Nothing changes from the forecast as it stands.'}</p>
        <p className="small">Lowest cash: {m(f.lowest.base)} in the week of {f.lowest.baseWeek} as it stands; {m(f.lowest.scenario)} in the week of {f.lowest.scenarioWeek} in this scenario.</p>
      </Section>
      <Section title="Closing cash by week">
        <div className="crm-table-scroll">
          <table className="data-table">
            <thead><tr><th>Week</th><th className="num">As it stands</th><th className="num">Scenario</th><th className="num">Difference</th></tr></thead>
            <tbody>
              {f.weeks.map((w) => (
                <tr key={w.label}>
                  <td>{w.label}</td>
                  <td className="num">{m(w.base)}</td>
                  <td className={`num${w.scenario < 0 ? ' warning-text' : ''}`}>{m(w.scenario)}</td>
                  <td className="num">{w.difference ? m(w.difference) : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <ul className="muted small">{(f.scenarioReport.notes ?? []).map((n) => <li key={n}>{n}</li>)}</ul>
    </>
  );
}
