// BIZOMAT WHS, Release W2, stream B: the printable hazardous chemicals register of a site (browser print, no server PDF).
// No quantities on hand: the largest quantity kept at each place, as the register records it.
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { get } from '../../lib/api';
import { ErrorBox, Loading } from '../../components/ui/ui';
import { dateText, whsPage, whsPath } from './api';
import { PrintLayout, QrLabel } from './registers-common';
import { useWhsMe } from './print-common';

export function ChemicalsRegisterPrint({ companyId }: { companyId: string }) {
  const { siteId = '' } = useParams();
  const me = useWhsMe(companyId);
  const q = useQuery({ queryKey: ['whs', companyId, 'chem-print', siteId], queryFn: () => get<any>(whsPath(companyId, `/chemicals/register?siteId=${siteId}`)) });
  if (q.error) return <ErrorBox error={q.error} />;
  if (!q.data || !me.data) return <Loading />;
  const d = q.data;
  return (
    <PrintLayout title={`Hazardous chemicals register: ${d.siteName}`} companyName={me.data.company.name} backTo={whsPage(companyId, `/chemicals?siteId=${siteId}`)} backLabel="Back to the register" references={d.retention?.reference ? [d.retention.reference] : []}>
      {d.lastReview ? <p className="small">Last reviewed {dateText(d.lastReview.reviewedOn)} by {d.lastReview.by}{d.lastReview.contact ? `; contact ${d.lastReview.contact}` : ''}.</p> : <p className="small">Not reviewed yet.</p>}
      <table className="data-table">
        <thead><tr><th scope="col">Number</th><th scope="col">Name</th><th scope="col">Classification on its sheet</th><th scope="col">Sheet issued</th><th scope="col">Where, largest quantity kept</th></tr></thead>
        <tbody>
          {d.entries.map((x: any) => (
            <tr key={x.id}>
              <td>{x.number}</td>
              <td>{x.name}</td>
              <td>{x.sds ? [x.sds.signalWord, x.sds.hazardClasses.join('; '), x.sds.pictograms.join(', ')].filter(Boolean).join('. ') : 'No current safety data sheet'}</td>
              <td>{x.sds?.issueDate ? dateText(x.sds.issueDate) : '—'}</td>
              <td>{x.places.map((p: any) => `${p.locationCode ? `${p.warehouseName} ${p.locationCode}` : p.siteName}${p.area ? ` (${p.area})` : ''}${p.maxQuantity != null ? `: up to ${p.maxQuantity} ${p.unit}` : ''}`).join('; ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <QrLabel companyId={companyId} kind="chemicals-site" id={siteId} title={`Hazardous chemicals at ${d.siteName}`} />
    </PrintLayout>
  );
}
