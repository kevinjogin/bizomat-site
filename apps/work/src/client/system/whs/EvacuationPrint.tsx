// BIZOMAT WHS, Release W2, stream C: the printable evacuation summary of a plan (never health information), the plan's QR
// labels, and, for wardens and health officers only, the confidential "help to evacuate" sheet of a site (the people who
// shared that they need help, with their consent; never part of the evacuation summary).
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { get } from '../../lib/api';
import { ErrorBox, Loading } from '../../components/ui/ui';
import { whsPage, whsPath } from './api';
import { PrintLayout, QrLabel } from './registers-common';
import { useWhsMe } from './print-common';

export function EvacuationSummaryPrint({ companyId }: { companyId: string }) {
  const { planId = '' } = useParams();
  const me = useWhsMe(companyId);
  const q = useQuery({ queryKey: ['whs', companyId, 'plan', planId], queryFn: () => get<any>(whsPath(companyId, `/emergency/${planId}`)) });
  if (q.error) return <ErrorBox error={q.error} />;
  if (!q.data || !me.data) return <Loading />;
  const { plan: p, people, retention } = q.data;
  return (
    <PrintLayout title={`Evacuation: ${p.siteName}${p.area ? `, ${p.area}` : ''}`} companyName={me.data.company.name} backTo={whsPage(companyId, `/emergency/${p.id}`)} backLabel="Back to the plan" references={retention?.reference ? [retention.reference] : []}>
      <dl className="whs-procedures">
        <div><dt>Evacuation</dt><dd>{p.procedures.evacuation || '—'}</dd></div>
        <div><dt>Assembly points</dt><dd>{p.assembly || '—'}</dd></div>
        <div><dt>Alarms</dt><dd>{p.alarms || '—'}</dd></div>
        <div><dt>Emergency numbers</dt><dd>{p.numbers || '—'}</dd></div>
        <div><dt>Coordinator</dt><dd>{p.coordinatorName || '—'}</dd></div>
      </dl>
      {people.length ? <table className="data-table"><thead><tr><th scope="col">Role</th><th scope="col">Name</th><th scope="col">Area</th><th scope="col">Contact</th></tr></thead><tbody>{people.map((x: any) => <tr key={x.id}><td>{x.roleLabel}</td><td>{x.name}</td><td>{x.area}</td><td>{x.contact}</td></tr>)}</tbody></table> : null}
      <QrLabel companyId={companyId} kind="plan" id={p.id} title={`Emergency plan ${p.number}`} />
    </PrintLayout>
  );
}

export function PlanLabelsPrint({ companyId }: { companyId: string }) {
  const { planId = '' } = useParams();
  const me = useWhsMe(companyId);
  const q = useQuery({ queryKey: ['whs', companyId, 'plan', planId], queryFn: () => get<any>(whsPath(companyId, `/emergency/${planId}`)) });
  if (q.error) return <ErrorBox error={q.error} />;
  if (!q.data || !me.data) return <Loading />;
  const p = q.data.plan;
  return (
    <PrintLayout title={`Labels: emergency plan ${p.number}`} companyName={me.data.company.name} backTo={whsPage(companyId, `/emergency/${p.id}`)} backLabel="Back to the plan">
      <div className="mt-labels">{[0, 1, 2, 3].map((i) => <QrLabel key={i} companyId={companyId} kind="plan" id={p.id} title={`Emergency plan ${p.number}`} caption={`${p.siteName ?? ''}${p.area ? `, ${p.area}` : ''}`} />)}</div>
    </PrintLayout>
  );
}

export function HelpToEvacuatePrint({ companyId }: { companyId: string }) {
  const { siteId = '' } = useParams();
  const me = useWhsMe(companyId);
  const q = useQuery({ queryKey: ['whs', companyId, 'help-to-evacuate', siteId], queryFn: () => get<any>(whsPath(companyId, `/health-needs?siteId=${siteId}&kind=evacuation`)) });
  if (q.error) return <ErrorBox error={q.error} />;
  if (!q.data || !me.data) return <Loading />;
  return (
    <PrintLayout title="Help to evacuate" companyName={me.data.company.name} backTo={whsPage(companyId, '/emergency')} backLabel="Back to emergency plans" confidential="Confidential: health information shared with consent. Do not display.">
      {q.data.needs.length ? <table className="data-table"><thead><tr><th scope="col">Name</th><th scope="col">Help needed</th></tr></thead><tbody>{q.data.needs.map((n: any) => <tr key={n.id}><td>{n.personName}</td><td>{n.details}</td></tr>)}</tbody></table> : <p>Nobody has shared that they need help to evacuate at this site.</p>}
    </PrintLayout>
  );
}
