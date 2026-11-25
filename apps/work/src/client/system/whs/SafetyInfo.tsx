// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, sections 3 F 4 and 7), stream A: Safety
// information by site, for every person in the company: the emergency plans in use (coordinator, wardens and the
// contacts they agreed to show, alarms, numbers, assembly points, the evacuation procedure), the first aiders and kits,
// the hazardous chemicals with their current safety data sheets, and the asbestos registers. Read only; no quantities on
// hand and no health information.
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { get } from '../../lib/api';
import { appUrl } from '../../lib/base';
import { usePageTitle } from '../../lib/hooks';
import { EmptyState, ErrorBox, Loading } from '../../components/ui/ui';
import { dateText, whsPage, whsPath, type WhsMe } from './api';
import { Section } from './common';

interface Info { sites: { id: string; name: string }[]; site?: { id: string; name: string }; plans?: { id: string; number: string; title: string; area: string; coordinatorName: string; alarms: string; numbers: string; assembly: string; displayedAt: string; evacuation: string; people: { roleLabel: string; name: string; area: string; contact: string }[] }[]; firstAiders?: { name: string; areas: string; shifts: string; contact: string }[]; kits?: { id: string; number: string; location: string }[]; chemicals?: { id: string; number: string; name: string; hasSds: boolean; signalWord: string; pictograms: string[]; sdsUrl: string | null }[]; asbestos?: { id: string; number: string; building: string; noneIdentified: boolean; statementOn: string | null; hasPlan: boolean; items: { seq: number; location: string; material: string; condition: string; inaccessible: boolean }[] }[] }

export function SafetyInfoPage({ companyId }: { companyId: string; me: WhsMe }) {
  const { siteId = '' } = useParams();
  const q = useQuery({ queryKey: ['whs', companyId, 'safety-info', siteId], queryFn: () => get<Info>(whsPath(companyId, `/safety-info${siteId ? `?siteId=${siteId}` : ''}`)) });
  usePageTitle(q.data?.site ? `Safety information: ${q.data.site.name}` : 'Safety information');
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const d = q.data;
  return (
    <div className="stack">
      <nav className="row wrap" aria-label="Sites">
        {d.sites.map((s) => <Link key={s.id} className={`btn sm${s.id === siteId ? ' primary' : ''}`} aria-current={s.id === siteId ? 'page' : undefined} to={whsPage(companyId, `/safety-info/${s.id}`)}>{s.name}</Link>)}
      </nav>
      {!siteId ? <EmptyState icon="map" title={d.sites.length ? 'Choose a site' : 'No sites yet'} /> : (
        <>
          <h2 tabIndex={-1}>{d.site?.name}</h2>
          <Section title="In an emergency">
            {d.plans?.length ? d.plans.map((p) => (
              <div key={p.id} className="stack">
                <h3>{p.title}{p.area ? `: ${p.area}` : ''}</h3>
                <dl className="whs-procedures">
                  <div><dt>Evacuation</dt><dd>{p.evacuation || '—'}</dd></div>
                  <div><dt>Assembly points</dt><dd>{p.assembly || '—'}</dd></div>
                  <div><dt>Alarms</dt><dd>{p.alarms || '—'}</dd></div>
                  <div><dt>Numbers</dt><dd>{p.numbers || '—'}</dd></div>
                  <div><dt>Coordinator</dt><dd>{p.coordinatorName || '—'}</dd></div>
                </dl>
                {p.people.length ? <ul className="small">{p.people.map((x, i) => <li key={i}>{x.roleLabel}: {x.name}{x.area ? `, ${x.area}` : ''}{x.contact ? `, ${x.contact}` : ''}</li>)}</ul> : null}
                <Link className="btn sm" to={`/c/${encodeURIComponent(companyId)}/whs/print/evacuation/${p.id}`}>Printable evacuation summary</Link>
              </div>
            )) : <p className="muted small">No emergency plan in use for this site.</p>}
          </Section>
          <Section title="First aid">
            {d.firstAiders?.length ? <ul className="small">{d.firstAiders.map((f, i) => <li key={i}>{f.name}{f.areas ? `, ${f.areas}` : ''}{f.contact ? `, ${f.contact}` : ''}</li>)}</ul> : <p className="muted small">No first aider appointed for this site.</p>}
            {d.kits?.length ? <p className="small">Kits: {d.kits.map((k) => `${k.number} ${k.location}`).join('; ')}</p> : null}
          </Section>
          <Section title="Hazardous chemicals">
            {d.chemicals?.length ? <ul className="erp-list">{d.chemicals.map((c) => <li key={c.id} className="row wrap"><span className="grow">{c.name}</span><span className="small">{c.signalWord}{c.pictograms.length ? ` (${c.pictograms.join(', ')})` : ''}</span>{c.sdsUrl ? <a className="btn sm" href={appUrl(c.sdsUrl)} target="_blank" rel="noreferrer">Safety data sheet</a> : <span className="badge warning">No current sheet</span>}</li>)}</ul> : <p className="muted small">None recorded at this site.</p>}
          </Section>
          <Section title="Asbestos">
            {d.asbestos?.length ? d.asbestos.map((r) => (
              <div key={r.id} className="stack">
                <h3>{r.building}</h3>
                {r.noneIdentified ? <p className="small">No asbestos is identified (stated {dateText(r.statementOn)}).</p> : r.items.length ? <ul className="small">{r.items.map((i) => <li key={i.seq}>{i.location}{i.material ? `: ${i.material}` : ''}{i.inaccessible ? ' (inaccessible area)' : ''}</li>)}</ul> : <p className="small muted">No entries.</p>}
                <Link className="btn sm" to={`/c/${encodeURIComponent(companyId)}/whs/print/asbestos/${r.id}`}>Printable register</Link>
              </div>
            )) : <p className="muted small">No asbestos register for this site.</p>}
          </Section>
        </>
      )}
    </div>
  );
}
