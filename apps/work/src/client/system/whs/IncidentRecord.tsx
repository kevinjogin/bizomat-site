// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, sections 3 I and 7), stream A: the incident's
// Record tab: the notice's telephone details and what followed it (how notice was given worked out from the method),
// the site preservation record, and the people of the incident with their jurisdiction fields (only where the site's
// pack adds them) and, for health officers, their health details. BIZOMAT decides nothing about notifiability and sends
// nothing to a regulator: these are records of what people did.
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ApiError, get, post, put } from '../../lib/api';
import { ErrorBox, Loading } from '../../components/ui/ui';
import { Icon } from '../../components/ui/Icon';
import { dateText, localToday, whsPath, type Retention, type WhsMe } from './api';
import { Props, Section, useWhsAct } from './common';
import { RetentionNote } from './registers-common';
import { W2FormDialog, apiValues, type W2Field } from './w2-forms';

interface Followup { id: string; kindLabel: string; onDate: string; party: string; reference: string; details: string; recordedByName: string }
interface Notice { id: string; regulator: string; status: string; decision: string | null; method: string | null; givenLabel: string | null; submittedAt: number | null; reference: string; phoneDetails: string; writtenAwaited: boolean; followups: Followup[]; retention: Retention }
interface Person { id: string; seq: number; name: string; involvementLabel: string; employerLabel: string; employerName: string; outcomeLabel: string; bodyPart: string; injuryNature: string; address?: string; ageAtInjury?: number | null; occupation?: string; industry?: string; insurerReportedOn?: string | null; removed: boolean; removedReason: string }
interface RecordView { incident: { id: string; number: string; status: string; outcome: string; outcomeLabel: string }; notices: Notice[]; preservation: Record<string, any> | null; people: Person[]; personFields: string[]; personFieldReferences: string[]; can: { followups: boolean; preservation: boolean; people: boolean; health: boolean } }

const toMs = (local: unknown) => (local ? new Date(String(local)).getTime() : null);
const fromMs = (ms: number | null | undefined) => (ms ? new Date(ms - new Date(ms).getTimezoneOffset() * 60_000).toISOString().slice(0, 16) : '');

export function IncidentRecordTab({ companyId, me, incidentId }: { companyId: string; me: WhsMe; incidentId: string }) {
  const q = useQuery({ queryKey: ['whs', companyId, 'incident-record', incidentId], queryFn: () => get<RecordView>(whsPath(companyId, `/incidents/${incidentId}/record?today=${localToday()}`)) });
  const act = useWhsAct(companyId);
  const [dialog, setDialog] = useState<'' | { followup: string } | 'preservation' | 'person' | { health: Person }>('');
  const [warning, setWarning] = useState<{ body: Record<string, unknown>; text: string } | null>(null);
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const d = q.data;
  const R = me.lists.registers;
  const fieldsFor = (keys: string[]): W2Field[] => keys.map((k) => (k === 'age_at_injury' ? { key: 'ageAtInjury', label: R.personFields[k], type: 'number', min: 0, max: 120, step: 1 } : k === 'insurer_reported_on' ? { key: 'insurerReportedOn', label: R.personFields[k], type: 'date' } : { key: k, label: R.personFields[k] ?? k, type: 'text' })) as W2Field[];
  const personFields: W2Field[] = [
    { key: 'userId', label: 'A member', type: 'person' },
    { key: 'name', label: 'Or a name', type: 'text' },
    { key: 'involvement', label: 'Involvement', type: 'select', options: R.involvement, required: true },
    { key: 'employer', label: 'Works for', type: 'select', options: R.employerKinds, required: true },
    { key: 'employerName', label: 'Their employer’s name', type: 'text' },
    { key: 'outcome', label: 'Their outcome', type: 'select', options: me.lists.outcomes, required: true },
    { key: 'bodyPart', label: 'Body part', type: 'text' },
    { key: 'injuryNature', label: 'Nature of the injury', type: 'text', max: 300 },
    ...fieldsFor(d.personFields),
  ];
  const addPerson = async (body: Record<string, unknown>) => {
    try {
      await post(whsPath(companyId, `/incidents/${incidentId}/people`), body);
      await act(async () => null, 'Person added');
      setWarning(null);
      return true;
    } catch (e) {
      if (e instanceof ApiError && (e as any).details?.code === 'CLASSIFY_FIRST') {
        setWarning({ body, text: e.message });
        return true;
      }
      await act(async () => { throw e; }, '');
      return false;
    }
  };
  return (
    <div className="stack">
      <p className="small muted">A record of what people did. BIZOMAT does not decide whether an incident is notifiable and sends nothing to a regulator.</p>
      {d.notices.length ? d.notices.map((n) => (
        <Section key={n.id} title={`Notice to ${n.regulator}`} actions={d.can.followups && n.decision === 'notifiable' ? <button type="button" className="btn sm" onClick={() => setDialog({ followup: n.id })}><Icon name="plus" size={14} /> Record what followed</button> : undefined}>
          <Props items={[['Status', n.status === 'submitted' ? `Submission recorded${n.submittedAt ? ` ${new Date(n.submittedAt).toLocaleString()}` : ''}` : n.status], ['How notice was given', n.givenLabel ?? 'Not yet'], ['Reference', n.reference || '—'], ...(n.phoneDetails ? [['Details given by telephone', n.phoneDetails] as [string, string]] : []), ['Written notice awaited', n.writtenAwaited ? 'Yes' : 'No']]} />
          <RetentionNote retention={n.retention} />
          {n.followups.length ? <ul className="erp-list">{n.followups.map((f) => <li key={f.id} className="stack"><div className="row wrap"><strong className="grow">{f.kindLabel}</strong><span className="small muted">{dateText(f.onDate)}, recorded by {f.recordedByName}</span></div>{[f.party, f.reference, f.details].filter(Boolean).length ? <p className="small">{[f.party, f.reference && `Reference ${f.reference}`, f.details].filter(Boolean).join('. ')}</p> : null}</li>)}</ul> : <p className="muted small">Nothing recorded after the notice.</p>}
        </Section>
      )) : <p className="muted small">No notification record for this incident.</p>}
      <Section title="Site preservation" actions={d.can.preservation ? <button type="button" className="btn sm" onClick={() => setDialog('preservation')}>{d.preservation ? 'Change' : 'Record'}</button> : undefined}>
        {d.preservation ? <Props items={[['What was preserved', d.preservation.preserved || '—'], ['From', d.preservation.preservedFrom ? new Date(d.preservation.preservedFrom).toLocaleString() : '—'], ['Inspector attended', d.preservation.inspectorAttendedAt ? `${new Date(d.preservation.inspectorAttendedAt).toLocaleString()} ${d.preservation.inspectorName}` : '—'], ['Released', d.preservation.releasedAt ? `${new Date(d.preservation.releasedAt).toLocaleString()}: ${d.preservation.releasedHowLabel}` : 'Not yet'], ['Help, making safe, police', d.preservation.assistActions || '—']]} /> : <p className="muted small">No preservation record.</p>}
      </Section>
      <Section title="People of the incident" actions={d.can.people ? <button type="button" className="btn sm" onClick={() => setDialog('person')}><Icon name="plus" size={14} /> Add a person</button> : undefined}>
        {d.personFieldReferences.length ? <p className="small muted">This site’s jurisdiction adds fields: {d.personFieldReferences.join('; ')}.</p> : null}
        {warning ? (
          <div className="whs-warning small" role="alert">
            <p>{warning.text}</p>
            <p className="muted">Use Classify again at the top of the incident, then try again. The person’s details are kept here until you go back.</p>
            <div className="row"><button type="button" className="btn sm primary" onClick={() => void addPerson(warning.body)}>Try again</button><button type="button" className="btn sm" onClick={() => setWarning(null)}>Back</button></div>
          </div>
        ) : null}
        {d.people.length ? (
          <ul className="erp-list">
            {d.people.map((p) => (
              <li key={p.id} className="stack">
                <div className="row wrap"><span className="mt-num">{p.seq}</span><strong className="grow">{p.name}{p.removed ? ' (removed)' : ''}</strong><span className="small muted">{p.involvementLabel}; {p.employerName || p.employerLabel}; {p.outcomeLabel}</span>{d.can.health ? <button type="button" className="btn sm" onClick={() => setDialog({ health: p })}>Health details (confidential)</button> : null}</div>
                {p.bodyPart || p.injuryNature ? <p className="small">{[p.bodyPart, p.injuryNature].filter(Boolean).join(': ')}</p> : null}
                {p.removed ? <p className="small muted">Removed: {p.removedReason}</p> : null}
              </li>
            ))}
          </ul>
        ) : <p className="muted small">Nobody recorded.</p>}
      </Section>
      {typeof dialog === 'object' && 'followup' in dialog ? <W2FormDialog title="What followed the notice" me={me} submitLabel="Record" initial={{ onDate: localToday() }} fields={[{ key: 'kind', label: 'What happened', type: 'select', options: R.noticeFollowups, required: true }, { key: 'onDate', label: 'Date', type: 'date', required: true }, { key: 'party', label: 'Who (the business or regulator)', type: 'text' }, { key: 'reference', label: 'Reference', type: 'text' }, { key: 'details', label: 'Details', type: 'textarea', max: 3000 }]} onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, `/incidents/${incidentId}/notification/${dialog.followup}/followups?today=${localToday()}`), v), 'Recorded'))} onClose={() => setDialog('')} /> : null}
      {dialog === 'preservation' ? <W2FormDialog wide title="Site preservation" me={me} submitLabel="Save" initial={{ preserved: d.preservation?.preserved ?? '', preservedFrom: fromMs(d.preservation?.preservedFrom), inspectorAttendedAt: fromMs(d.preservation?.inspectorAttendedAt), inspectorName: d.preservation?.inspectorName ?? '', releasedAt: fromMs(d.preservation?.releasedAt), releasedHow: d.preservation?.releasedHow ?? '', assistActions: d.preservation?.assistActions ?? '' }} fields={[{ key: 'preserved', label: 'What was preserved', type: 'textarea' }, { key: 'preservedFrom', label: 'From (date and time)', type: 'text', hint: 'Like 2026-11-20T09:30' }, { key: 'inspectorName', label: 'Inspector’s name, as written', type: 'text' }, { key: 'inspectorAttendedAt', label: 'Inspector attended (date and time)', type: 'text' }, { key: 'releasedAt', label: 'Released (date and time)', type: 'text' }, { key: 'releasedHow', label: 'How it was released', type: 'select', options: R.releasedHow }, { key: 'assistActions', label: 'What was done to help the injured, make safe or for police', type: 'textarea' }]} onSubmit={async (v) => !!(await act(() => put(whsPath(companyId, `/incidents/${incidentId}/preservation`), { preserved: v.preserved ?? '', preservedFrom: toMs(v.preservedFrom), inspectorAttendedAt: toMs(v.inspectorAttendedAt), inspectorName: v.inspectorName ?? '', releasedAt: toMs(v.releasedAt), releasedHow: v.releasedHow ?? '', assistActions: v.assistActions ?? '' }), 'Saved'))} onClose={() => setDialog('')} /> : null}
      {dialog === 'person' ? <W2FormDialog wide title="Add a person of the incident" me={me} submitLabel="Add" initial={{ involvement: 'injured', employer: 'company', outcome: d.incident.outcome }} fields={personFields} ready={(v) => !!v.userId || !!String(v.name ?? '').trim()} onSubmit={async (v) => addPerson(apiValues(personFields, v))} onClose={() => setDialog('')} /> : null}
      {typeof dialog === 'object' && 'health' in dialog ? <PersonHealthDialog companyId={companyId} me={me} incidentId={incidentId} person={dialog.health} onClose={() => setDialog('')} /> : null}
    </div>
  );
}

function PersonHealthDialog({ companyId, me, incidentId, person, onClose }: { companyId: string; me: WhsMe; incidentId: string; person: Person; onClose: () => void }) {
  const act = useWhsAct(companyId);
  const q = useQuery({ queryKey: ['whs', companyId, 'person-health', person.id], queryFn: () => get<{ health: Record<string, any> | null }>(whsPath(companyId, `/incidents/${incidentId}/people/${person.id}/health`)) });
  if (!q.data) return null;
  const h = q.data.health ?? {};
  const fields: W2Field[] = [{ key: 'treatment', label: 'Treatment', type: 'textarea' }, { key: 'provider', label: 'Provider', type: 'text', max: 300 }, { key: 'referredTo', label: 'Referred to', type: 'text', max: 300 }, { key: 'medicalDocument', label: 'Medical document received', type: 'checkbox' }, { key: 'medicalDocumentOn', label: 'Received on', type: 'date' }, { key: 'injuryManagement', label: 'Injury management in place', type: 'checkbox' }, { key: 'rtwCoordinator', label: 'Return to work coordinator', type: 'text' }, { key: 'daysLost', label: 'Days lost', type: 'number', min: 0, max: 3650, step: 1 }, { key: 'restrictions', label: 'Restrictions', type: 'textarea' }, { key: 'notes', label: 'Notes', type: 'textarea' }];
  return <W2FormDialog wide title={`Health details of ${person.name} (confidential)`} me={me} submitLabel="Save" intro="Health officers only. The history names the fields changed, never their values." initial={{ ...h, daysLost: h.daysLost == null ? '' : String(h.daysLost) }} fields={fields} onSubmit={async (v) => !!(await act(() => put(whsPath(companyId, `/incidents/${incidentId}/people/${person.id}/health?today=${localToday()}`), apiValues(fields, v, ['daysLost', 'medicalDocumentOn'])), 'Saved'))} onClose={onClose} />;
}
