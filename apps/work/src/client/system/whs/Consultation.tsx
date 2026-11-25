// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream D: consultation records and
// safety talks. Everyone sees displayed consultations and open talks (to sign on); WHS readers see every record that is
// not confidential; confidential ones only their readers and the people who took part. Consultation is good practice the
// code describes: BIZOMAT records it and decides nothing.
import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { get, patch, post } from '../../lib/api';
import { usePageTitle } from '../../lib/hooks';
import { Icon } from '../../components/ui/Icon';
import { EmptyState, ErrorBox, Loading } from '../../components/ui/ui';
import { csvHref, dateText, localToday, whsPage, whsPath, type WhsMe } from './api';
import { ActionRows, RaiseActionDialog } from './Actions';
import { Comments, ConfidentialBadge, History, Props, Section, StatusBadge, WhsFiles, WhsUpload, useWhsAct } from './common';
import { W2FormDialog, apiValues, type W2Field } from './w2-forms';

interface Consultation { id: string; number: string; siteName: string | null; heldOn: string; location: string; method: string; methodLabel: string; ledByName: string; matter: string; affected: string; issues: string; decision: string; reasons: string; displayed: boolean; displayedWhere: string; confidential: boolean }
interface Talk { id: string; number: string; siteName: string | null; heldOn: string; heldAt: string; presenterName: string; topics: string; status: string; statusLabel: string; attendeeCount: number; signedOn: boolean }

const consultFields = (me: WhsMe, confidentialOk: boolean): W2Field[] => [
  { key: 'matter', label: 'Safety matter', type: 'textarea', required: true, max: 2000 },
  { key: 'heldOn', label: 'Held on', type: 'date', required: true },
  { key: 'siteId', label: 'Site', type: 'site', blank: 'Not at one site' },
  { key: 'method', label: 'How', type: 'select', options: me.lists.registers.consultMethods, required: true },
  { key: 'location', label: 'Where', type: 'text' },
  { key: 'ledById', label: 'Led by', type: 'person', blank: 'You' },
  { key: 'affected', label: 'Who was affected', type: 'textarea' },
  { key: 'issues', label: 'Key issues raised', type: 'textarea' },
  { key: 'decision', label: 'Decision', type: 'textarea' },
  { key: 'reasons', label: 'Why', type: 'textarea' },
  { key: 'displayed', label: 'Displayed for workers', type: 'checkbox' },
  { key: 'displayedWhere', label: 'Where it is displayed', type: 'text' },
  ...(confidentialOk ? [{ key: 'confidential', label: 'Confidential (never displayed)', type: 'checkbox' } as W2Field] : []),
];

export function ConsultationsPage({ companyId, me }: { companyId: string; me: WhsMe }) {
  usePageTitle('Consultation and talks');
  const [sp, setSp] = useSearchParams();
  const tab = sp.get('tab') === 'talks' ? 'talks' : 'consultations';
  const [adding, setAdding] = useState<'' | 'consultation' | 'talk'>('');
  const act = useWhsAct(companyId);
  const nav = useNavigate();
  const consults = useQuery({ queryKey: ['whs', companyId, 'consultations'], queryFn: () => get<{ consultations: Consultation[]; can: { add: boolean } }>(whsPath(companyId, '/consultations')), enabled: tab === 'consultations' });
  const talks = useQuery({ queryKey: ['whs', companyId, 'talks'], queryFn: () => get<{ talks: Talk[]; can: { add: boolean } }>(whsPath(companyId, '/talks')), enabled: tab === 'talks' });
  return (
    <div className="stack">
      <div className="row wrap" role="tablist" aria-label="Consultation and talks">
        <button type="button" role="tab" aria-selected={tab === 'consultations'} className={`btn sm${tab === 'consultations' ? ' primary' : ''}`} onClick={() => setSp({}, { replace: true })}>Consultations</button>
        <button type="button" role="tab" aria-selected={tab === 'talks'} className={`btn sm${tab === 'talks' ? ' primary' : ''}`} onClick={() => setSp({ tab: 'talks' }, { replace: true })}>Safety talks</button>
        <span className="grow" />
        {me.can.registers ? <button type="button" className="btn primary" onClick={() => setAdding(tab === 'talks' ? 'talk' : 'consultation')}><Icon name="plus" /> {tab === 'talks' ? 'New safety talk' : 'Record a consultation'}</button> : null}
        {tab === 'consultations' && me.can.view ? <a className="btn" href={csvHref(companyId, '/consultations')} download><Icon name="download" /> Export CSV</a> : null}
      </div>
      {tab === 'consultations' ? (
        consults.error ? <ErrorBox error={consults.error} retry={() => consults.refetch()} /> : !consults.data ? <Loading /> : !consults.data.consultations.length ? <EmptyState icon="message" title="No consultation records you can see" /> : (
          <div className="crm-table-scroll">
            <table className="data-table responsive mt-table">
              <thead><tr><th scope="col">Number</th><th scope="col">Held</th><th scope="col">Safety matter</th><th scope="col">How</th><th scope="col">Site</th><th scope="col">Shown</th></tr></thead>
              <tbody>
                {consults.data.consultations.map((k) => (
                  <tr key={k.id}>
                    <td data-label="Number"><Link to={whsPage(companyId, `/consultation/${k.id}`)}>{k.number}</Link></td>
                    <td data-label="Held">{dateText(k.heldOn)}</td>
                    <td data-label="Safety matter">{k.matter} {k.confidential ? <ConfidentialBadge /> : null}</td>
                    <td data-label="How">{k.methodLabel}</td>
                    <td data-label="Site">{k.siteName ?? 'Not at one site'}</td>
                    <td data-label="Shown">{k.displayed ? `Yes${k.displayedWhere ? `: ${k.displayedWhere}` : ''}` : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : talks.error ? <ErrorBox error={talks.error} retry={() => talks.refetch()} /> : !talks.data ? <Loading /> : !talks.data.talks.length ? <EmptyState icon="users" title="No safety talks you can see" /> : (
        <ul className="erp-list">
          {talks.data.talks.map((t) => (
            <li key={t.id} className="row wrap">
              <Link to={whsPage(companyId, `/talks/${t.id}`)} className="grow"><span className="mt-num">{t.number}</span> {t.topics}</Link>
              <span className="small muted">{dateText(t.heldOn)}{t.heldAt ? ` ${t.heldAt}` : ''}, {t.presenterName}</span>
              <StatusBadge status={t.status} label={t.statusLabel} />
              {t.signedOn ? <span className="badge success">Signed on</span> : null}
            </li>
          ))}
        </ul>
      )}
      {adding === 'consultation' ? (
        <W2FormDialog
          wide
          title="Record a consultation"
          me={me}
          submitLabel="Save"
          initial={{ heldOn: localToday(), method: 'meeting' }}
          fields={consultFields(me, me.can.confidential)}
          onSubmit={async (v) => {
            const r = await act(() => post<{ id: string }>(whsPath(companyId, '/consultations'), apiValues(consultFields(me, me.can.confidential), v)), 'Consultation recorded');
            if (r) nav(whsPage(companyId, `/consultation/${r.id}`));
            return !!r;
          }}
          onClose={() => setAdding('')}
        />
      ) : null}
      {adding === 'talk' ? (
        <W2FormDialog
          title="New safety talk"
          me={me}
          submitLabel="Set it up"
          initial={{ heldOn: localToday() }}
          fields={[
            { key: 'topics', label: 'Topics', type: 'textarea', required: true, max: 2000 },
            { key: 'heldOn', label: 'Date', type: 'date', required: true },
            { key: 'heldAt', label: 'Time', type: 'time' },
            { key: 'siteId', label: 'Site', type: 'site', blank: 'Not at one site' },
            { key: 'presenterId', label: 'Presenter', type: 'person', blank: 'You' },
          ]}
          onSubmit={async (v) => {
            const r = await act(() => post<{ id: string }>(whsPath(companyId, '/talks'), { topics: v.topics, heldOn: v.heldOn, heldAt: v.heldAt || '', siteId: v.siteId || null, presenterId: v.presenterId || null }), 'Talk set up');
            if (r) nav(whsPage(companyId, `/talks/${r.id}`));
            return !!r;
          }}
          onClose={() => setAdding('')}
        />
      ) : null}
    </div>
  );
}

interface ConsultationView { consultation: Consultation; people: { id: string; name: string; partLabel: string }[]; actions: any[]; files: any[]; comments: any[]; history: any[]; can: { edit: boolean } }

export function ConsultationDetail({ companyId, me }: { companyId: string; me: WhsMe }) {
  const { id = '' } = useParams();
  const q = useQuery({ queryKey: ['whs', companyId, 'consultation', id], queryFn: () => get<ConsultationView>(whsPath(companyId, `/consultations/${id}?today=${localToday()}`)) });
  const act = useWhsAct(companyId);
  const [dialog, setDialog] = useState<'' | 'edit' | 'person' | 'action'>('');
  usePageTitle(q.data ? `${q.data.consultation.number} consultation` : 'Consultation');
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const k = q.data.consultation;
  const fields = consultFields(me, me.can.confidential);
  return (
    <div className="stack">
      <div className="row wrap">
        <Link to={whsPage(companyId, '/consultation')} className="btn sm"><Icon name="chevronLeft" size={14} /> Consultation and talks</Link>
        <h2 className="grow" tabIndex={-1}>{k.number}: {k.matter}</h2>
        {k.confidential ? <ConfidentialBadge /> : null}
        {q.data.can.edit ? <button type="button" className="btn" onClick={() => setDialog('edit')}>Change</button> : null}
      </div>
      <Section title="The consultation">
        <Props items={[['Held', dateText(k.heldOn)], ['How', k.methodLabel], ['Where', [k.siteName, k.location].filter(Boolean).join(', ') || 'Not recorded'], ['Led by', k.ledByName], ['Who was affected', k.affected || 'Not recorded'], ['Key issues', k.issues || 'Not recorded'], ['Decision', k.decision || 'Not recorded'], ['Why', k.reasons || 'Not recorded'], ['Displayed', k.displayed ? `Yes${k.displayedWhere ? `: ${k.displayedWhere}` : ''}` : 'No']]} />
      </Section>
      <Section title="Who took part" actions={q.data.can.edit ? <button type="button" className="btn sm" onClick={() => setDialog('person')}><Icon name="plus" size={14} /> Add</button> : undefined}>
        {q.data.people.length ? (
          <ul className="erp-list">
            {q.data.people.map((p, i) => (
              <li key={p.id} className="row wrap">
                <span className="grow">{p.name}</span><span className="small muted">{p.partLabel}</span>
                {q.data!.can.edit ? <button type="button" className="btn sm" aria-label={`Remove person ${i + 1}: ${p.name}`} onClick={() => void act(() => post(whsPath(companyId, `/consultations/${k.id}/people/${p.id}/remove`), {}), 'Removed from the list')}>Remove</button> : null}
              </li>
            ))}
          </ul>
        ) : <p className="muted small">Nobody listed yet.</p>}
      </Section>
      <Section title="Actions" actions={me.can.assess ? <button type="button" className="btn sm" onClick={() => setDialog('action')}><Icon name="plus" size={14} /> Raise an action</button> : undefined}>
        {q.data.actions.length ? <ActionRows companyId={companyId} actions={q.data.actions} /> : <p className="muted small">No actions.</p>}
      </Section>
      <Section title="Files" actions={q.data.can.edit ? <WhsUpload companyId={companyId} kind="consultation" id={k.id} onDone={() => void q.refetch()} /> : undefined}>
        <WhsFiles companyId={companyId} files={q.data.files} onRemoved={() => void q.refetch()} canRemove={q.data.can.edit} />
      </Section>
      <Comments companyId={companyId} entityType="consultation" entityId={k.id} comments={q.data.comments} canNote={me.can.registers} canConsult={me.can.consult} />
      {q.data.history.length ? <History events={q.data.history} /> : null}
      {dialog === 'edit' ? <W2FormDialog wide title={`Change ${k.number}`} me={me} submitLabel="Save" initial={{ ...k, siteId: '', ledById: '' } as any} fields={fields.filter((f) => f.key !== 'siteId' && f.key !== 'ledById')} onSubmit={async (v) => !!(await act(() => patch(whsPath(companyId, `/consultations/${k.id}`), apiValues(fields.filter((f) => f.key !== 'siteId' && f.key !== 'ledById'), v)), 'Consultation saved'))} onClose={() => setDialog('')} /> : null}
      {dialog === 'person' ? <W2FormDialog title="Who took part" me={me} submitLabel="Add" fields={[{ key: 'userId', label: 'A member', type: 'person' }, { key: 'name', label: 'Or a name', type: 'text' }, { key: 'part', label: 'Part they took', type: 'select', options: me.lists.registers.consultParts, required: true }]} initial={{ part: 'worker' }} ready={(v) => !!v.userId || !!String(v.name ?? '').trim()} onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, `/consultations/${k.id}/people`), v.userId ? { userId: v.userId, part: v.part } : { name: v.name, part: v.part }), 'Added'))} onClose={() => setDialog('')} /> : null}
      {dialog === 'action' ? <RaiseActionDialog companyId={companyId} me={me} source={{ type: 'consultation', id: k.id, label: k.number }} onClose={() => setDialog('')} /> : null}
    </div>
  );
}
