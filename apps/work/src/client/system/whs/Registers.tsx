// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, sections 3 F 1 and 7), stream A: All registers.
// For WHS readers: each register of this release with its counts, what is due by the company's own intervals and what is
// missing, its references (Not verified), and the registers of later releases labelled Planned. Never a score, a
// percentage or a compliance word.
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { get } from '../../lib/api';
import { usePageTitle } from '../../lib/hooks';
import { ErrorBox, Loading } from '../../components/ui/ui';
import { localToday, whsPage, whsPath, type WhsMe } from './api';
import { Section } from './common';

interface Overview { registers: { key: string; label: string; link: string; counts: Record<string, number>; due: { what: string; count: number }[]; missing: { what: string; count: number }[]; references: string[] }[]; sites: number; jurisdictions: { code: string; name: string }[]; planned: string[]; note: string }

const COUNT_WORDS: Record<string, string> = { entries: 'entries', registers: 'registers', entriesPresent: 'entries present', plansInUse: 'plans in use', firstAiders: 'first aiders', kits: 'kits', consultations: 'consultations', talksOpen: 'talks open', talksClosed: 'talks closed' };

export function RegistersPage({ companyId }: { companyId: string; me: WhsMe }) {
  usePageTitle('All registers');
  const q = useQuery({ queryKey: ['whs', companyId, 'registers'], queryFn: () => get<Overview>(whsPath(companyId, `/registers?today=${localToday()}`)) });
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const d = q.data;
  return (
    <div className="stack">
      <p className="small muted">{d.note}</p>
      {d.jurisdictions.length ? <p className="small">Jurisdictions of the company’s sites: {d.jurisdictions.map((j) => j.name).join(', ')}.</p> : <p className="small">No site has a jurisdiction set yet (Setup, Jurisdictions).</p>}
      <div className="whs-register-grid">
        {d.registers.map((r) => (
          <Section key={r.key} title={r.label} actions={<Link className="btn sm" to={whsPage(companyId, `/${r.link}`)}>Open</Link>}>
            <p className="small">{Object.entries(r.counts).map(([k, n]) => `${n} ${COUNT_WORDS[k] ?? k}`).join(', ')}</p>
            {r.due.length ? <ul className="small">{r.due.map((x) => <li key={x.what}>{x.what}: {x.count}{x.count ? ' (to do)' : ''}</li>)}</ul> : null}
            {r.missing.length ? <ul className="small">{r.missing.map((x) => <li key={x.what}>{x.what}: {x.count}</li>)}</ul> : null}
            {r.references.filter(Boolean).length ? <p className="small muted">References: {r.references.filter(Boolean).join('; ')}</p> : null}
          </Section>
        ))}
      </div>
      <Section title="Planned registers">
        <p className="small muted">Not built yet: {d.planned.join(', ')}.</p>
      </Section>
    </div>
  );
}
