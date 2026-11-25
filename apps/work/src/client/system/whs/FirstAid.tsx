// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream D: first aid. Everyone sees
// the first aiders (names, areas, contacts) and kits of each site; WHS readers also see qualification dates, each site's
// arrangements and treatment counts by month (never names). A kit check is made on a phone by the kit's responsible
// person or WHS staff: one large "Everything is there and in date", or what was replaced, with the typed name and an
// optional drawn signature (never called a verified electronic signature); it is sent once. Treatment records are
// health information: only health officers, the person treated and the first aider who recorded it read them.
import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { get, patch, post, put } from '../../lib/api';
import { usePageTitle } from '../../lib/hooks';
import { Icon } from '../../components/ui/Icon';
import { EmptyState, ErrorBox, Loading } from '../../components/ui/ui';
import { dateText, localToday, whsPage, whsPath, type WhsMe } from './api';
import { History, Props, Section, StatusBadge, WhsFiles, WhsUpload, useWhsAct } from './common';
import { SignaturePad } from '../maintenance/SignaturePad';
import { QrLabel } from './registers-common';
import { DueText, W2FormDialog, apiValues, type W2Field } from './w2-forms';

interface FirstAider { id: string; siteId: string; siteName: string | null; userId: string | null; name: string; areas: string; shifts: string; contact: string; qualification?: string; attainedOn?: string | null; cprOn?: string | null; cprDue?: string | null; cprOverdue?: boolean; renewalDue?: string | null; renewalOverdue?: boolean }
interface Kit { id: string; number: string; siteId: string; siteName: string | null; location: string; kindLabel: string; modules: string; responsibleId: string | null; responsibleName: string; status: string; statusLabel: string; lastCheck: string | null; nextDue: string | null; overdue: boolean }
interface Arrangement { siteId: string; siteName: string | null; assessment: Record<string, string>; firstAidersNeeded: number | null; rooms: string; notes: string; assessedOn: string | null; nextReview: string | null; reviewOverdue: boolean }
interface Overview { firstAiders: FirstAider[]; kits: Kit[]; isFirstAider: boolean; arrangements?: Arrangement[]; treatmentCounts?: { month: string; count: number }[]; can: { edit: boolean; treat: boolean; view: boolean; health: boolean } }

const kitFields = (me: WhsMe): W2Field[] => [
  { key: 'siteId', label: 'Site', type: 'site', required: true },
  { key: 'location', label: 'Where the kit is', type: 'text', required: true },
  { key: 'kind', label: 'Kind', type: 'select', options: me.lists.registers.kitKinds, required: true },
  { key: 'modules', label: 'Modules', type: 'text', max: 1000 },
  { key: 'responsibleId', label: 'Person responsible', type: 'person', blank: 'WHS staff' },
  { key: 'checkMonths', label: 'Check every (months)', type: 'number', min: 1, max: 24, step: 1, hint: 'Leave empty to use the company’s interval.' },
];

const aiderFields: W2Field[] = [
  { key: 'siteId', label: 'Site', type: 'site', required: true },
  { key: 'userId', label: 'A member', type: 'person' },
  { key: 'name', label: 'Or a name', type: 'text' },
  { key: 'areas', label: 'Areas', type: 'text' },
  { key: 'shifts', label: 'Shifts', type: 'text' },
  { key: 'contact', label: 'Contact they agree to show', type: 'text' },
  { key: 'qualification', label: 'Qualification, as on the statement of attainment', type: 'text', max: 300 },
  { key: 'attainedOn', label: 'Attained on', type: 'date' },
  { key: 'cprOn', label: 'Last CPR', type: 'date' },
];

export function FirstAidPage({ companyId, me }: { companyId: string; me: WhsMe }) {
  usePageTitle('First aid');
  const q = useQuery({ queryKey: ['whs', companyId, 'first-aid'], queryFn: () => get<Overview>(whsPath(companyId, `/first-aid?today=${localToday()}`)) });
  const act = useWhsAct(companyId);
  const [dialog, setDialog] = useState<'' | 'kit' | 'aider' | { arrangement: string }>('');
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const d = q.data;
  return (
    <div className="stack">
      <div className="row wrap">
        <p className="muted small grow">First aiders and kits of every site. BIZOMAT does not decide whether first aid is adequate.</p>
        <Link className="btn" to={whsPage(companyId, '/first-aid/mine')}><Icon name="user" /> Your information for emergencies</Link>
        {d.can.treat ? <Link className="btn" to={whsPage(companyId, '/first-aid/treatments')}><Icon name="doc" /> Treatment records</Link> : null}
      </div>
      <Section title="First aiders" actions={d.can.edit ? <button type="button" className="btn sm" onClick={() => setDialog('aider')}><Icon name="plus" size={14} /> Appoint</button> : undefined}>
        {d.firstAiders.length ? (
          <div className="crm-table-scroll">
            <table className="data-table responsive">
              <thead><tr><th scope="col">Name</th><th scope="col">Site</th><th scope="col">Areas</th><th scope="col">Contact</th>{d.can.view ? <><th scope="col">CPR due</th><th scope="col">Renewal due</th></> : null}{d.can.edit ? <th scope="col"><span className="sr-only">Actions</span></th> : null}</tr></thead>
              <tbody>
                {d.firstAiders.map((f) => (
                  <tr key={f.id}>
                    <td data-label="Name">{f.name}</td>
                    <td data-label="Site">{f.siteName}</td>
                    <td data-label="Areas">{[f.areas, f.shifts].filter(Boolean).join('; ') || '—'}</td>
                    <td data-label="Contact">{f.contact || '—'}</td>
                    {d.can.view ? <><td data-label="CPR due"><DueText date={f.cprDue} overdue={f.cprOverdue} /></td><td data-label="Renewal due"><DueText date={f.renewalDue} overdue={f.renewalOverdue} /></td></> : null}
                    {d.can.edit ? <td><button type="button" className="btn sm" aria-label={`End the appointment of ${f.name}`} onClick={() => void act(() => post(whsPath(companyId, `/first-aid/first-aiders/${f.id}/end`), {}), 'Appointment ended')}>End</button></td> : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon="user" title="No first aiders appointed" />}
      </Section>
      <Section title="Kits" actions={d.can.edit ? <button type="button" className="btn sm" onClick={() => setDialog('kit')}><Icon name="plus" size={14} /> Add a kit</button> : undefined}>
        {d.kits.length ? (
          <ul className="erp-list">
            {d.kits.map((k) => (
              <li key={k.id} className="row wrap">
                <Link to={whsPage(companyId, `/first-aid/kits/${k.id}`)} className="grow"><span className="mt-num">{k.number}</span> {k.location}</Link>
                <span className="small muted">{k.siteName}, {k.kindLabel}</span>
                <span className="small">Next check: <DueText date={k.nextDue} overdue={k.overdue} none="Due now (never checked)" /></span>
              </li>
            ))}
          </ul>
        ) : <EmptyState icon="briefcase" title="No kits recorded" />}
      </Section>
      {d.arrangements ? (
        <Section title="Arrangements by site">
          <ul className="erp-list">
            {me.sites.map((s) => {
              const a = d.arrangements!.find((x) => x.siteId === s.id);
              return (
                <li key={s.id} className="row wrap">
                  <span className="grow">{s.name}</span>
                  <span className="small muted">{a ? `Assessed ${dateText(a.assessedOn)}; ${a.firstAidersNeeded ?? '?'} first aiders needed` : 'No needs assessment yet'}</span>
                  {a?.nextReview ? <span className="small">Review: <DueText date={a.nextReview} overdue={a.reviewOverdue} /></span> : null}
                  <Link className="btn sm" to={`/c/${encodeURIComponent(companyId)}/whs/print/first-aid/${s.id}`}><Icon name="doc" size={14} /> Print</Link>
                  {d.can.edit ? <button type="button" className="btn sm" onClick={() => setDialog({ arrangement: s.id })}>{a ? 'Change' : 'Assess'}</button> : null}
                </li>
              );
            })}
          </ul>
        </Section>
      ) : null}
      {d.treatmentCounts ? (
        <Section title="Treatments by month">
          {d.treatmentCounts.length ? <p className="small">{d.treatmentCounts.map((c) => `${c.month}: ${c.count}`).join(' · ')}</p> : <p className="muted small">None recorded.</p>}
          <p className="small muted">Counts only. Treatment records are health information, read by health officers, the person treated and the first aider who recorded them.</p>
        </Section>
      ) : null}
      {dialog === 'kit' ? <W2FormDialog title="Add a first aid kit" me={me} submitLabel="Add" initial={{ kind: 'workplace' }} fields={kitFields(me)} onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, '/first-aid/kits'), apiValues(kitFields(me), v, ['responsibleId', 'checkMonths'])), 'Kit added'))} onClose={() => setDialog('')} /> : null}
      {dialog === 'aider' ? <W2FormDialog wide title="Appoint a first aider" me={me} submitLabel="Appoint" fields={aiderFields} ready={(v) => !!v.userId || !!String(v.name ?? '').trim()} onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, '/first-aid/first-aiders'), apiValues(aiderFields, v)), 'First aider appointed'))} onClose={() => setDialog('')} /> : null}
      {typeof dialog === 'object' ? <ArrangementDialog companyId={companyId} me={me} siteId={dialog.arrangement} current={d.arrangements?.find((x) => x.siteId === dialog.arrangement) ?? null} onClose={() => setDialog('')} /> : null}
    </div>
  );
}

function ArrangementDialog({ companyId, me, siteId, current, onClose }: { companyId: string; me: WhsMe; siteId: string; current: Arrangement | null; onClose: () => void }) {
  const act = useWhsAct(companyId);
  const heads = me.lists.registers.faAssessment;
  const fields: W2Field[] = [...Object.entries(heads).map(([k, label]) => ({ key: `a_${k}`, label, type: 'textarea' as const, max: 3000 })), { key: 'firstAidersNeeded', label: 'First aiders needed', type: 'number', min: 0, max: 1000, step: 1 }, { key: 'rooms', label: 'First aid rooms', type: 'text' }, { key: 'assessedOn', label: 'Assessed on', type: 'date' }];
  const initial: Record<string, string> = { assessedOn: current?.assessedOn ?? localToday(), firstAidersNeeded: current?.firstAidersNeeded == null ? '' : String(current.firstAidersNeeded), rooms: current?.rooms ?? '' };
  for (const k of Object.keys(heads)) initial[`a_${k}`] = current?.assessment[k] ?? '';
  return (
    <W2FormDialog
      wide
      title={`First aid arrangements: ${me.sites.find((s) => s.id === siteId)?.name ?? ''}`}
      me={me}
      submitLabel="Save"
      intro="Injuries in the last 12 months are counted from the incident register when you save."
      initial={initial}
      fields={fields}
      onSubmit={async (v) => {
        const assessment = Object.fromEntries(Object.keys(heads).map((k) => [k, String(v[`a_${k}`] ?? '')]).filter(([, x]) => x));
        return !!(await act(() => put(whsPath(companyId, `/first-aid/sites/${siteId}`), { assessment, firstAidersNeeded: v.firstAidersNeeded === '' ? null : Number(v.firstAidersNeeded), rooms: v.rooms ?? '', assessedOn: v.assessedOn || null }), 'Arrangements saved'));
      }}
      onClose={onClose}
    />
  );
}

interface KitView { kit: Kit; checks: { id: string; checkedOn: string; reasonLabel: string; complete: boolean; items: { item: string; replaced?: boolean; expires?: string | null }[]; note: string; checkedByName: string; signed: boolean; signatureUrl: string | null }[]; files: any[]; history: any[]; can: { responsible: boolean; check: boolean; edit: boolean } }

export function KitDetail({ companyId, me }: { companyId: string; me: WhsMe }) {
  const { id = '' } = useParams();
  const q = useQuery({ queryKey: ['whs', companyId, 'kit', id], queryFn: () => get<KitView>(whsPath(companyId, `/first-aid/kits/${id}?today=${localToday()}`)) });
  const act = useWhsAct(companyId);
  const [editing, setEditing] = useState(false);
  usePageTitle(q.data ? `${q.data.kit.number} first aid kit` : 'First aid kit');
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const k = q.data.kit;
  return (
    <div className="stack">
      <div className="row wrap">
        <Link to={whsPage(companyId, '/first-aid')} className="btn sm"><Icon name="chevronLeft" size={14} /> First aid</Link>
        <h2 className="grow" tabIndex={-1}>{k.number}: {k.location}</h2>
        <StatusBadge status={k.status} label={k.statusLabel} />
        {q.data.can.check ? <Link className="btn primary" to={whsPage(companyId, `/first-aid/kits/${k.id}/check`)}><Icon name="checkSquare" /> Check this kit</Link> : null}
        {q.data.can.edit && k.status === 'active' ? <button type="button" className="btn" onClick={() => setEditing(true)}>Change</button> : null}
        {q.data.can.edit && k.status === 'active' ? <button type="button" className="btn" onClick={() => void act(() => post(whsPath(companyId, `/first-aid/kits/${k.id}/retire`), {}), 'Kit retired')}>Retire</button> : null}
      </div>
      <Section title="The kit"><Props items={[['Site', k.siteName ?? ''], ['Kind', k.kindLabel], ['Modules', k.modules || '—'], ['Person responsible', k.responsibleName || 'WHS staff'], ['Last check', k.lastCheck ? dateText(k.lastCheck) : 'Never'], ['Next check', <DueText key="d" date={k.nextDue} overdue={k.overdue} none="Due now" />]]} /></Section>
      <Section title="Checks">
        {q.data.checks.length ? (
          <ul className="erp-list">
            {q.data.checks.map((x) => (
              <li key={x.id} className="stack">
                <div className="row wrap"><strong>{dateText(x.checkedOn)}</strong><span className="grow">{x.complete ? 'Everything there and in date' : 'Items missing, out of date or replaced'}</span><span className="small muted">{x.reasonLabel}, by {x.checkedByName}{x.signed ? ' (signed)' : ' (typed name)'}</span></div>
                {x.items.length ? <ul className="small">{x.items.map((it, i) => <li key={i}>{it.item}{it.replaced ? ': replaced' : ''}{it.expires ? `, expires ${dateText(it.expires)}` : ''}</li>)}</ul> : null}
                {x.note ? <p className="small">{x.note}</p> : null}
              </li>
            ))}
          </ul>
        ) : <p className="muted small">Not checked yet.</p>}
      </Section>
      <Section title="Label"><QrLabel companyId={companyId} kind="kit" id={k.id} title={`First aid kit ${k.number}`} caption={k.location} /></Section>
      <Section title="Files" actions={q.data.can.edit ? <WhsUpload companyId={companyId} kind="fa_kit" id={k.id} onDone={() => void q.refetch()} /> : undefined}><WhsFiles companyId={companyId} files={q.data.files} onRemoved={() => void q.refetch()} canRemove={q.data.can.edit} /></Section>
      {q.data.history.length ? <History events={q.data.history} /> : null}
      {editing ? <W2FormDialog title={`Change ${k.number}`} me={me} submitLabel="Save" initial={{ location: k.location, modules: k.modules, responsibleId: k.responsibleId ?? '' }} fields={kitFields(me).filter((f) => f.key !== 'siteId' && f.key !== 'kind')} onSubmit={async (v) => !!(await act(() => patch(whsPath(companyId, `/first-aid/kits/${k.id}`), apiValues(kitFields(me).filter((f) => f.key !== 'siteId' && f.key !== 'kind'), v, ['responsibleId', 'checkMonths'])), 'Kit saved'))} onClose={() => setEditing(false)} /> : null}
    </div>
  );
}

/** The kit check on a phone: one large button when everything is there, else what was replaced; typed name; optional signature. */
export function KitCheckPage({ companyId, me }: { companyId: string; me: WhsMe }) {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const q = useQuery({ queryKey: ['whs', companyId, 'kit', id], queryFn: () => get<KitView>(whsPath(companyId, `/first-aid/kits/${id}?today=${localToday()}`)) });
  const act = useWhsAct(companyId);
  const key = useRef(`kit-${id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  const [name, setName] = useState(me.user.name);
  const [signature, setSignature] = useState<string | null>(null);
  const [typed, setTyped] = useState(false);
  const [items, setItems] = useState<{ item: string; replaced: boolean; expires: string }[]>([]);
  const [note, setNote] = useState('');
  const [said, setSaid] = useState('');
  usePageTitle('Check a first aid kit');
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const k = q.data.kit;
  if (!q.data.can.check) return <EmptyState icon="lock" title="Only the person responsible for this kit and WHS staff record its checks" />;
  const send = async (complete: boolean) => {
    const r = await act(() => post<{ repeated: boolean }>(whsPath(companyId, `/first-aid/kits/${k.id}/checks?today=${localToday()}`), { complete, items: complete ? [] : items.filter((x) => x.item.trim()).map((x) => ({ item: x.item.trim(), replaced: x.replaced, expires: x.expires || null })), note, signedName: name.trim(), signature: typed ? undefined : (signature ?? undefined), clientKey: key.current }), '');
    if (r) {
      setSaid(r.repeated ? 'This check was already recorded.' : 'Kit check saved.');
      nav(whsPage(companyId, `/first-aid/kits/${k.id}`));
    }
  };
  return (
    <div className="stack whs-phone">
      <h2 tabIndex={-1}>Check {k.number}: {k.location}</h2>
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
      <div className="field"><label htmlFor="kc-name">Your name (required)</label><input id="kc-name" className="input" value={name} maxLength={200} onChange={(e) => setName(e.target.value)} /></div>
      <label className="checkbox"><input type="checkbox" checked={typed} onChange={(e) => setTyped(e.target.checked)} /> Sign with my typed name only</label>
      {!typed ? <SignaturePad id="kc-sig" label="Signature (optional)" onChange={setSignature} /> : null}
      <p className="small muted">A drawn signature is a picture kept with the check. It is not a verified electronic signature.</p>
      <button type="button" className="btn primary whs-big" disabled={!name.trim()} onClick={() => void send(true)}><Icon name="check" /> Everything is there and in date</button>
      <fieldset className="stack">
        <legend>Or record what was missing, out of date or replaced</legend>
        {items.map((x, i) => (
          <div key={i} className="form-grid">
            <div className="field"><label htmlFor={`kc-i${i}`}>Item {i + 1}</label><input id={`kc-i${i}`} className="input" value={x.item} maxLength={200} onChange={(e) => setItems((a) => a.map((y, j) => (j === i ? { ...y, item: e.target.value } : y)))} /></div>
            <div className="field"><label htmlFor={`kc-e${i}`}>Expires (item {i + 1})</label><input id={`kc-e${i}`} type="date" className="input" value={x.expires} onChange={(e) => setItems((a) => a.map((y, j) => (j === i ? { ...y, expires: e.target.value } : y)))} /></div>
            <label className="checkbox mt-field-end"><input type="checkbox" checked={x.replaced} onChange={(e) => setItems((a) => a.map((y, j) => (j === i ? { ...y, replaced: e.target.checked } : y)))} /> Replaced (item {i + 1})</label>
          </div>
        ))}
        <button type="button" className="btn" onClick={() => setItems((a) => [...a, { item: '', replaced: true, expires: '' }])}><Icon name="plus" /> Add an item</button>
        <div className="field"><label htmlFor="kc-note">Note</label><textarea id="kc-note" className="textarea" rows={2} value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} /></div>
        <button type="button" className="btn whs-big" disabled={!name.trim() || (!items.some((x) => x.item.trim()) && !note.trim())} onClick={() => void send(false)}>Save the check</button>
      </fieldset>
    </div>
  );
}

interface Treatment { id: string; number: string; siteName: string | null; treatedOn: string; treatedAt: string; personName: string; firstAiderName: string; whatHappened: string; treatment: string; referredLabel: string; workRelatedLabel: string; incidentId: string | null; incidentNumber: string | null }

export function TreatmentsPage({ companyId, me }: { companyId: string; me: WhsMe }) {
  usePageTitle('First aid treatment records');
  const q = useQuery({ queryKey: ['whs', companyId, 'treatments'], queryFn: () => get<{ treatments: Treatment[]; can: { add: boolean } }>(whsPath(companyId, '/first-aid/treatments')) });
  const act = useWhsAct(companyId);
  const nav = useNavigate();
  const [adding, setAdding] = useState(false);
  const fields: W2Field[] = [
    { key: 'treatedOn', label: 'Date', type: 'date', required: true },
    { key: 'treatedAt', label: 'Time', type: 'time' },
    { key: 'siteId', label: 'Site', type: 'site', blank: 'Not at a site' },
    { key: 'personId', label: 'Person treated (a member)', type: 'person' },
    { key: 'personName', label: 'Or their name', type: 'text' },
    { key: 'whatHappened', label: 'What happened', type: 'textarea', max: 3000 },
    { key: 'treatment', label: 'First aid given', type: 'textarea', required: true },
    { key: 'referred', label: 'Afterwards', type: 'select', options: me.lists.registers.referrals, required: true },
    { key: 'workRelated', label: 'Caused by work', type: 'select', options: me.lists.registers.workRelated, required: true },
  ];
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  return (
    <div className="stack">
      <div className="row wrap">
        <Link to={whsPage(companyId, '/first-aid')} className="btn sm"><Icon name="chevronLeft" size={14} /> First aid</Link>
        <p className="small muted grow">Health information: read by health officers, the person treated and the first aider who recorded it, while they are a first aider.</p>
        {q.data.can.add ? <button type="button" className="btn primary" onClick={() => setAdding(true)}><Icon name="plus" /> Record treatment</button> : null}
      </div>
      {!q.data.treatments.length ? <EmptyState icon="doc" title="No treatment records you can read" /> : (
        <ul className="erp-list">
          {q.data.treatments.map((t) => (
            <li key={t.id} className="stack">
              <div className="row wrap"><span className="mt-num">{t.number}</span><strong className="grow">{t.personName}</strong><span className="small muted">{dateText(t.treatedOn)}{t.treatedAt ? ` ${t.treatedAt}` : ''}, by {t.firstAiderName}</span></div>
              <p className="small">{t.treatment}</p>
              <p className="small muted">{t.referredLabel}. {t.workRelatedLabel}.{t.incidentId ? <> Incident <Link to={whsPage(companyId, `/incidents/${t.incidentId}`)}>{t.incidentNumber}</Link>.</> : null}</p>
            </li>
          ))}
        </ul>
      )}
      {adding ? (
        <W2FormDialog
          wide
          title="Record first aid treatment"
          me={me}
          submitLabel="Save"
          initial={{ treatedOn: localToday(), referred: 'none', workRelated: 'unknown' }}
          fields={fields}
          ready={(v) => !!v.personId || !!String(v.personName ?? '').trim()}
          onSubmit={async (v) => {
            const r = await act(() => post<{ reportIncident: boolean }>(whsPath(companyId, '/first-aid/treatments'), apiValues(fields, v, ['siteId'])), 'Treatment recorded');
            if (r?.reportIncident && window.confirm('This injury was caused by work. Report the incident now? (Its details are kept in the incident, not twice.)')) nav(whsPage(companyId, '/incidents/new'));
            return !!r;
          }}
          onClose={() => setAdding(false)}
        />
      ) : null}
    </div>
  );
}
