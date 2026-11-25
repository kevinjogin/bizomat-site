// BIZOMAT WHS, Release W2, stream C: the printable asbestos register (browser print, no server PDF).
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { get } from '../../lib/api';
import { ErrorBox, Loading } from '../../components/ui/ui';
import { dateText, whsPage, whsPath } from './api';
import { PrintLayout, QrLabel } from './registers-common';
import { useWhsMe } from './print-common';

export function AsbestosRegisterPrint({ companyId }: { companyId: string }) {
  const { registerId = '' } = useParams();
  const me = useWhsMe(companyId);
  const q = useQuery({ queryKey: ['whs', companyId, 'asbestos-register', registerId], queryFn: () => get<any>(whsPath(companyId, `/asbestos/${registerId}`)) });
  if (q.error) return <ErrorBox error={q.error} />;
  if (!q.data || !me.data) return <Loading />;
  const { register: r, items, plans, retention } = q.data;
  return (
    <PrintLayout title={`Asbestos register ${r.number}: ${r.building}`} companyName={me.data.company.name} backTo={whsPage(companyId, `/asbestos/${r.id}`)} backLabel="Back to the register" references={retention?.reference ? [retention.reference] : []}>
      <p className="small">{r.siteName}. {r.builtBy2003Label}. Kept by {r.heldBy === 'other' ? r.holderName : r.heldByLabel}.</p>
      {r.noneIdentified ? <p><strong>No asbestos is identified.</strong> Stated {dateText(r.statementOn)} by {r.statementByName}. Basis: {r.statementBasis}</p> : (
        <table className="data-table">
          <thead><tr><th scope="col">Entry</th><th scope="col">Where</th><th scope="col">Identified or assumed</th><th scope="col">Material</th><th scope="col">Friable</th><th scope="col">Condition</th><th scope="col">Status</th></tr></thead>
          <tbody>{items.map((i: any) => <tr key={i.id}><td>{i.seq}</td><td>{i.location}{i.inaccessible ? ' (inaccessible area)' : ''}</td><td>{i.basisLabel}, {dateText(i.identifiedOn)}</td><td>{i.material}</td><td>{i.friableLabel}</td><td>{i.conditionLabel}</td><td>{i.statusLabel}{i.removedOn ? ` ${dateText(i.removedOn)}` : ''}</td></tr>)}</tbody>
        </table>
      )}
      <p className="small">Management plan: {plans.amp ? `${plans.amp.number} ${plans.amp.title}` : 'none linked'}.</p>
      <QrLabel companyId={companyId} kind="asbestos" id={r.id} title={`Asbestos register ${r.number}`} />
    </PrintLayout>
  );
}
