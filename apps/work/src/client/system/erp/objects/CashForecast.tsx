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
  scenario: { id: string; number: string; name: string; workspace: string; currency: string; weeks: number; caseLabel: string; receiptDelayDays: number; paymentDelayDays: number; collectPct: number; includeRecurring: boolean; adjustments: { date: string; amount: number; description: string }[] };
  weeks: { label: string; base: number; scenario: number; difference: number; opening: number; moneyIn: number; moneyOut: number }[];
  lowest: { base: number; baseWeek: string; scenario: number; scenarioWeek: string };
  scenarioReport: { notes?: string[] };
}

interface Comparison {
  workspace: string;
  currency: string;
  weeks: string[];
  base: number[];
  scenarios: { id: string; number: string; name: string; caseLabel: string; closing: number[]; lowest: number; lowestWeek: string; totalIn: number; totalOut: number }[];
}

export function CashForecastTab({ companyId }: { companyId: string }) {
  usePageTitle('Cash forecast');
  const list = useQuery({ queryKey: ['erp', companyId, 'x', 'o', 'cash_scenario', 'active'], queryFn: () => get<{ records: { id: string; number: string; title: string }[] }>(xPath(companyId, '/o/cash_scenario?status=active&limit=100')), retry: false });
  const [chosen, setChosen] = useState('');
  const [mode, setMode] = useState<'one' | 'compare'>('one');
  const id = chosen || list.data?.records[0]?.id || '';
  const q = useQuery({ queryKey: ['erp', companyId, 'x', 'cash', id], queryFn: () => get<Forecast>(xPath(companyId, `/cash/${id}`)), retry: false, enabled: !!id });
  if (list.error) return <ErrorBox error={list.error} retry={() => list.refetch()} />;
  if (!list.data) return <Loading />;
  if (!list.data.records.length) return <p className="muted">No cash scenario in use yet. Add one under Cash scenarios: choose the Finance workspace and what changes.</p>;
  return (
    <div className="stack">
      <div className="card card-pad row wrap">
        <div className="field"><label htmlFor="cf-m">Show</label><select id="cf-m" className="select" value={mode} onChange={(e) => setMode(e.target.value as 'one' | 'compare')}><option value="one">One scenario, week by week</option><option value="compare">Compare scenarios</option></select></div>
        {mode === 'one' ? <><div className="field"><label htmlFor="cf-s">Scenario</label><select id="cf-s" className="select" value={id} onChange={(e) => setChosen(e.target.value)}>{list.data.records.map((r) => <option key={r.id} value={r.id}>{r.number} {r.title}</option>)}</select></div>
        {id ? <a className="btn" href={xHref(companyId, `/cash/${id}?format=csv`)}><Icon name="download" /> Export CSV</a> : null}</> : null}
      </div>
      {mode === 'compare' ? <CompareView companyId={companyId} records={list.data.records} /> : null}
      {mode === 'one' && q.error ? <ErrorBox error={q.error} retry={() => q.refetch()} /> : null}
      {mode === 'one' && !q.data && !q.error ? <Loading label="Working out the forecast…" /> : null}
      {mode === 'one' && q.data ? <ForecastView f={q.data} /> : null}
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
      <Section title={`${s.number} ${s.name} (${s.caseLabel})`}>
        <p className="small">{s.workspace}, in {s.currency}, {s.weeks} weeks from today. {changes.length ? `What changes: ${changes.join('; ')}.` : 'Nothing changes from the forecast as it stands.'}</p>
        <p className="small">Lowest cash: {m(f.lowest.base)} in the week of {f.lowest.baseWeek} as it stands; {m(f.lowest.scenario)} in the week of {f.lowest.scenarioWeek} in this scenario.</p>
      </Section>
      <Section title="Cash by week in this scenario">
        <div className="crm-table-scroll">
          <table className="data-table">
            <thead><tr><th>Week</th><th className="num">Opening</th><th className="num">Money in</th><th className="num">Money out</th><th className="num">Closing</th><th className="num">As it stands</th><th className="num">Difference</th></tr></thead>
            <tbody>
              {f.weeks.map((w) => (
                <tr key={w.label}>
                  <td>{w.label}</td>
                  <td className="num">{m(w.opening)}</td>
                  <td className="num">{m(w.moneyIn)}</td>
                  <td className="num">{m(w.moneyOut)}</td>
                  <td className={`num${w.scenario < 0 ? ' warning-text' : ''}`}>{m(w.scenario)}</td>
                  <td className="num">{m(w.base)}</td>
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

function CompareView({ companyId, records }: { companyId: string; records: { id: string; number: string; title: string }[] }) {
  const [ids, setIds] = useState<string[]>(records.slice(0, 3).map((r) => r.id));
  const toggle = (id: string) => setIds((x) => (x.includes(id) ? x.filter((y) => y !== id) : x.length < 4 ? [...x, id] : x));
  const qs = ids.join(',');
  const q = useQuery({ queryKey: ['erp', companyId, 'x', 'cash-compare', qs], queryFn: () => get<Comparison>(xPath(companyId, `/cash-compare?ids=${encodeURIComponent(qs)}`)), retry: false, enabled: ids.length > 0 });
  return (
    <div className="stack">
      <fieldset className="card card-pad">
        <legend className="small">Scenarios to compare (up to four, of one Finance workspace)</legend>
        <div className="row wrap">{records.map((r) => <label key={r.id} className="row small"><input type="checkbox" checked={ids.includes(r.id)} onChange={() => toggle(r.id)} /> {r.number} {r.title}</label>)}</div>
        {qs ? <a className="btn sm" href={xHref(companyId, `/cash-compare?ids=${encodeURIComponent(qs)}&format=csv`)}><Icon name="download" /> Export CSV</a> : null}
      </fieldset>
      {!ids.length ? <p className="muted small">Choose at least one scenario.</p> : null}
      {q.error ? <ErrorBox error={q.error} retry={() => q.refetch()} /> : null}
      {ids.length && !q.data && !q.error ? <Loading label="Working out the scenarios…" /> : null}
      {q.data ? <CompareTable c={q.data} /> : null}
    </div>
  );
}

function CompareTable({ c }: { c: Comparison }) {
  const m = (v: number) => moneyText(v, c.currency);
  return (
    <>
      <Section title={`${c.workspace}, closing cash by week`}>
        <div className="crm-table-scroll">
          <table className="data-table">
            <thead><tr><th>Week</th><th className="num">As it stands</th>{c.scenarios.map((x) => <th key={x.id} className="num">{x.number} {x.name} ({x.caseLabel})</th>)}</tr></thead>
            <tbody>
              {c.weeks.map((w, i) => (
                <tr key={w}><td>{w}</td><td className="num">{m(c.base[i])}</td>{c.scenarios.map((x) => <td key={x.id} className={`num${x.closing[i] < 0 ? ' warning-text' : ''}`}>{m(x.closing[i])}</td>)}</tr>
              ))}
              <tr><th scope="row">Money in over the period</th><td />{c.scenarios.map((x) => <td key={x.id} className="num">{m(x.totalIn)}</td>)}</tr>
              <tr><th scope="row">Money out over the period</th><td />{c.scenarios.map((x) => <td key={x.id} className="num">{m(x.totalOut)}</td>)}</tr>
              <tr><th scope="row">Lowest cash</th><td />{c.scenarios.map((x) => <td key={x.id} className="num">{m(x.lowest)}<span className="muted small"> (week of {x.lowestWeek})</span></td>)}</tr>
            </tbody>
          </table>
        </div>
      </Section>
      <p className="muted small">Each scenario is worked out over the longest horizon among those chosen, from Finance’s own records. Nothing is posted.</p>
    </>
  );
}
