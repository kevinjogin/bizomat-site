// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream D: a safety talk. Members sign
// themselves on from a phone with one button (or by scanning the QR code the presenter shows); the presenter adds the
// names of people without an account and closes the talk; a closed talk is kept as it is. The sign-on result is
// announced from a live region that exists before its text.
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { get, patch, post } from '../../lib/api';
import { usePageTitle } from '../../lib/hooks';
import { Icon } from '../../components/ui/Icon';
import { ErrorBox, Loading } from '../../components/ui/ui';
import { dateText, whsPage, whsPath, type WhsMe } from './api';
import { Comments, History, Props, Section, StatusBadge, WhsFiles, WhsUpload, useWhsAct } from './common';
import { QrLabel } from './registers-common';
import { W2FormDialog } from './w2-forms';

interface Attendee { id: string; userId: string | null; name: string; signedAt: number; howLabel: string }
interface TalkView {
  talk: { id: string; number: string; siteName: string | null; heldOn: string; heldAt: string; presenterName: string; topics: string; notes: string; feedback: string; status: string; statusLabel: string; attendeeCount: number };
  attendees: Attendee[];
  attendeesAll: boolean;
  signedOn: boolean;
  files: any[];
  comments: any[];
  history: any[];
  can: { presenter: boolean; edit: boolean; attendees: boolean; close: boolean; signOn: boolean };
}

export function TalkDetail({ companyId, me }: { companyId: string; me: WhsMe }) {
  const { id = '' } = useParams();
  const q = useQuery({ queryKey: ['whs', companyId, 'talk', id], queryFn: () => get<TalkView>(whsPath(companyId, `/talks/${id}`)) });
  const act = useWhsAct(companyId);
  const [said, setSaid] = useState('');
  const [dialog, setDialog] = useState<'' | 'edit' | 'name' | 'close'>('');
  usePageTitle(q.data ? `${q.data.talk.number} safety talk` : 'Safety talk');
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const { talk: t, can } = q.data;
  const signOn = async () => {
    const r = await act(() => post<{ message: string }>(whsPath(companyId, `/talks/${t.id}/sign-on`), {}), '');
    if (r) setSaid(r.message);
  };
  return (
    <div className="stack">
      <div className="row wrap">
        <Link to={whsPage(companyId, '/consultation?tab=talks')} className="btn sm"><Icon name="chevronLeft" size={14} /> Consultation and talks</Link>
        <h2 className="grow" tabIndex={-1}>{t.number}: {t.topics}</h2>
        <StatusBadge status={t.status} label={t.statusLabel} />
      </div>
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
      {t.status === 'open' ? (
        <div className="row wrap">
          {q.data.signedOn ? <p className="badge success">You are signed on</p> : can.signOn ? <button type="button" className="btn primary whs-big" onClick={() => void signOn()}><Icon name="check" /> Sign on to this talk</button> : null}
          {said ? <span className="small">{said}</span> : null}
        </div>
      ) : <p className="muted small">This talk is closed: it is kept as it is.</p>}
      <Section title="The talk" actions={can.edit ? <button type="button" className="btn sm" onClick={() => setDialog('edit')}>Change</button> : undefined}>
        <Props items={[['Held', `${dateText(t.heldOn)}${t.heldAt ? ` at ${t.heldAt}` : ''}`], ['Where', t.siteName ?? 'Not at a site'], ['Presenter', t.presenterName], ['Topics', t.topics], ['Notes', t.notes || 'None'], ['Feedback', t.feedback || 'None']]} />
      </Section>
      <Section
        title={`Signed on (${t.attendeeCount})`}
        actions={
          <div className="row wrap">
            {can.attendees ? <button type="button" className="btn sm" onClick={() => setDialog('name')}><Icon name="plus" size={14} /> Add a name</button> : null}
            <Link className="btn sm" to={`/c/${encodeURIComponent(companyId)}/whs/print/talk/${t.id}`}><Icon name="doc" size={14} /> Sign-on sheet</Link>
            {can.close ? <button type="button" className="btn sm" onClick={() => setDialog('close')}>Close the talk</button> : null}
          </div>
        }
      >
        {!q.data.attendeesAll ? <p className="small muted">You see your own sign-on. The presenter and WHS staff see everyone.</p> : null}
        {q.data.attendees.length ? (
          <ul className="erp-list">
            {q.data.attendees.map((x, i) => (
              <li key={x.id} className="row wrap">
                <span className="grow">{x.name}</span>
                <span className="small muted">{x.howLabel}</span>
                {can.attendees ? <button type="button" className="btn sm" aria-label={`Remove name ${i + 1}: ${x.name}`} onClick={() => void act(() => post(whsPath(companyId, `/talks/${t.id}/attendees/${x.id}/remove`), {}), 'Name removed')}>Remove</button> : null}
              </li>
            ))}
          </ul>
        ) : <p className="muted small">Nobody yet.</p>}
      </Section>
      {t.status === 'open' && (can.presenter || can.edit) ? (
        <Section title="Show this to sign on">
          <QrLabel companyId={companyId} kind="talk" id={t.id} title={`Sign on to ${t.number}`} large />
        </Section>
      ) : null}
      <Section title="Files" actions={can.edit ? <WhsUpload companyId={companyId} kind="talk" id={t.id} onDone={() => void q.refetch()} /> : undefined}>
        <WhsFiles companyId={companyId} files={q.data.files} onRemoved={() => void q.refetch()} canRemove={can.edit} />
      </Section>
      <Comments companyId={companyId} entityType="talk" entityId={t.id} comments={q.data.comments} canNote={me.can.registers} canConsult={me.can.consult} />
      {q.data.history.length ? <History events={q.data.history} /> : null}
      {dialog === 'edit' ? (
        <W2FormDialog
          title={`Change ${t.number}`}
          me={me}
          submitLabel="Save"
          initial={{ topics: t.topics, notes: t.notes, feedback: t.feedback, heldOn: t.heldOn, heldAt: t.heldAt }}
          fields={[
            { key: 'topics', label: 'Topics', type: 'textarea', required: true, max: 2000 },
            { key: 'heldOn', label: 'Date', type: 'date', required: true },
            { key: 'heldAt', label: 'Time', type: 'time' },
            { key: 'notes', label: 'Notes', type: 'textarea' },
            { key: 'feedback', label: 'Feedback and questions raised', type: 'textarea' },
          ]}
          onSubmit={async (v) => !!(await act(() => patch(whsPath(companyId, `/talks/${t.id}`), v), 'Talk saved'))}
          onClose={() => setDialog('')}
        />
      ) : null}
      {dialog === 'name' ? (
        <W2FormDialog title="Add a name" me={me} submitLabel="Add" intro="For someone without a BIZOMAT account, type their name. Or choose a member who could not sign on themself." fields={[{ key: 'userId', label: 'A member', type: 'person' }, { key: 'name', label: 'Or a name', type: 'text' }]} ready={(v) => !!v.userId || !!String(v.name ?? '').trim()} onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, `/talks/${t.id}/attendees`), v.userId ? { userId: v.userId } : { name: v.name }), 'Name added'))} onClose={() => setDialog('')} />
      ) : null}
      {dialog === 'close' ? (
        <W2FormDialog title={`Close ${t.number}`} me={me} submitLabel="Close the talk" intro="Once closed, nobody can sign on and the talk is kept as it is." fields={[]} onSubmit={async () => !!(await act(() => post(whsPath(companyId, `/talks/${t.id}/close`), {}), 'Talk closed'))} onClose={() => setDialog('')} />
      ) : null}
    </div>
  );
}
