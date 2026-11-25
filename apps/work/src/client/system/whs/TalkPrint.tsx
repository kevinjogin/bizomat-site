// BIZOMAT WHS, Release W2, stream D: a safety talk's printable sign-on sheet: the recorded names and blank rows for people
// signing on paper (their names are then added by the presenter).
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { get } from '../../lib/api';
import { ErrorBox, Loading } from '../../components/ui/ui';
import { dateText, whsPage, whsPath } from './api';
import { PrintLayout } from './registers-common';
import { useWhsMe } from './print-common';

export function TalkSignOnPrint({ companyId }: { companyId: string }) {
  const { talkId = '' } = useParams();
  const me = useWhsMe(companyId);
  const q = useQuery({ queryKey: ['whs', companyId, 'talk', talkId], queryFn: () => get<any>(whsPath(companyId, `/talks/${talkId}`)) });
  if (q.error) return <ErrorBox error={q.error} />;
  if (!q.data || !me.data) return <Loading />;
  const t = q.data.talk;
  const blanks = Math.max(0, 20 - q.data.attendees.length);
  return (
    <PrintLayout title={`Safety talk ${t.number}: sign-on sheet`} companyName={me.data.company.name} backTo={whsPage(companyId, `/talks/${t.id}`)} backLabel="Back to the talk">
      <p>{t.topics}</p>
      <p className="small">{dateText(t.heldOn)}{t.heldAt ? ` at ${t.heldAt}` : ''}. Presenter: {t.presenterName}.{t.siteName ? ` ${t.siteName}.` : ''}</p>
      <table className="data-table">
        <thead><tr><th scope="col">Name</th><th scope="col">Signature</th></tr></thead>
        <tbody>
          {q.data.attendees.map((x: any) => <tr key={x.id}><td>{x.name}</td><td>Signed on in BIZOMAT</td></tr>)}
          {Array.from({ length: blanks }, (_, i) => <tr key={`b${i}`}><td aria-label={`Blank row ${i + 1}`}>&nbsp;</td><td>&nbsp;</td></tr>)}
        </tbody>
      </table>
    </PrintLayout>
  );
}
