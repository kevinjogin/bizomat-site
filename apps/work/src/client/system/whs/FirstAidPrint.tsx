// BIZOMAT WHS, Release W2, stream D: the printable first aiders and kits of a site, and the kits' QR labels (opening one
// needs sign-in). No qualification dates and no health information.
import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { get } from '../../lib/api';
import { ErrorBox, Loading } from '../../components/ui/ui';
import { whsPage, whsPath } from './api';
import { PrintLayout, QrLabel } from './registers-common';
import { useWhsMe } from './print-common';

export function FirstAidSitePrint({ companyId }: { companyId: string }) {
  const { siteId = '' } = useParams();
  const me = useWhsMe(companyId);
  const q = useQuery({ queryKey: ['whs', companyId, 'first-aid', siteId], queryFn: () => get<any>(whsPath(companyId, `/first-aid?siteId=${siteId}`)) });
  if (q.error) return <ErrorBox error={q.error} />;
  if (!q.data || !me.data) return <Loading />;
  const site = me.data.sites.find((s) => s.id === siteId)?.name ?? '';
  return (
    <PrintLayout title={`First aid: ${site}`} companyName={me.data.company.name} backTo={whsPage(companyId, '/first-aid')} backLabel="Back to first aid">
      <h2>First aiders</h2>
      {q.data.firstAiders.length ? <table className="data-table"><thead><tr><th scope="col">Name</th><th scope="col">Areas</th><th scope="col">Contact</th></tr></thead><tbody>{q.data.firstAiders.map((f: any) => <tr key={f.id}><td>{f.name}</td><td>{[f.areas, f.shifts].filter(Boolean).join('; ')}</td><td>{f.contact}</td></tr>)}</tbody></table> : <p>No first aider appointed.</p>}
      <h2>Kits</h2>
      {q.data.kits.length ? <ul>{q.data.kits.map((k: any) => <li key={k.id}>{k.number}: {k.location}</li>)}</ul> : <p>No kits recorded.</p>}
    </PrintLayout>
  );
}

export function KitLabelsPrint({ companyId }: { companyId: string }) {
  const [sp] = useSearchParams();
  const siteId = sp.get('siteId') ?? '';
  const me = useWhsMe(companyId);
  const q = useQuery({ queryKey: ['whs', companyId, 'first-aid', siteId], queryFn: () => get<any>(whsPath(companyId, `/first-aid${siteId ? `?siteId=${siteId}` : ''}`)) });
  if (q.error) return <ErrorBox error={q.error} />;
  if (!q.data || !me.data) return <Loading />;
  return (
    <PrintLayout title="First aid kit labels" companyName={me.data.company.name} backTo={whsPage(companyId, '/first-aid')} backLabel="Back to first aid">
      <div className="mt-labels">{q.data.kits.map((k: any) => <QrLabel key={k.id} companyId={companyId} kind="kit" id={k.id} title={`First aid kit ${k.number}`} caption={k.location} />)}</div>
    </PrintLayout>
  );
}
