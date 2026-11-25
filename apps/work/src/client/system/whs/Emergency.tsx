// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream C: emergency plans and drills.
// Everyone reads the plans in use (coordinator, wardens and the contacts they agreed to show, alarms, numbers, assembly
// points, procedures). WHS staff keep them; WHS managers put a plan in use (one per site and area) and retire it. A
// drill is recorded on a phone by WHS staff, the plan's coordinator or a warden, sent once; findings become actions.
import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ApiError, get, patch, post } from '../../lib/api';
import { usePageTitle } from '../../lib/hooks';
import { Icon } from '../../components/ui/Icon';
import { EmptyState, ErrorBox, Loading } from '../../components/ui/ui';
import { dateText, localToday, whsPage, whsPath, type Retention, type WhsMe } from './api';
import { History, Props, Section, StatusBadge, Warnings, WhsFiles, WhsUpload, useWhsAct } from './common';
import { CopiesPanel, QrLabel, RetentionNote, ReviewsPanel } from './registers-common';
import { DueText, W2FormDialog, apiValues, type W2Field } from './w2-forms';

interface Plan { id: string; number: string; siteId: string; siteName: string | null; area: string; title: string; docId: string | null; status: string; statusLabel: string; coordinatorId: string | null; coordinatorName: string; procedures: Record<string, string>; proceduresMissing: string[]; considered: Record<string, string>; alarms: string; numbers: string; assembly: string; displayedAt: string; testing: string; drillMonths: number | null; training: string; lastDrill: string | null; drillDue: string | null; drillOverdue: boolean; reviewDue: string | null; reviewOverdue: boolean }
interface Drill { id: string; number: string; heldOn: string; heldAt: string; kindLabel: string; peopleCount: number | null; evacMinutes: number | null; findings: string; asPlanned: boolean | null; recordedByName: string }
interface PlanView { plan: Plan; document: { id: string; number: string; title: string; status: string } | null; people: { id: string; roleLabel: string; name: string; area: string; contact: string }[]; drills: Drill[]; links: { type: string; typeLabel: string; id: string; number: string; title: string }[]; retention: Retention; files: any[]; reviews: any[]; copies: any[]; history: any[]; can: { edit: boolean; approve: boolean; recordDrill: boolean; coordinator: boolean; warden: boolean; view: boolean } }

const planFields = (me: WhsMe): W2Field[] => [
  { key: 'siteId', label: 'Site', type: 'site', required: true },
  { key: 'area', label: 'Area (leave empty for the whole site)', type: 'text' },
  { key: 'title', label: 'Title', type: 'text', required: true },
  { key: 'coordinatorId', label: 'Coordinator', type: 'person' },
  ...Object.entries(me.lists.registers.planProcedures).map(([k, label]) => ({ key: `p_${k}`, label, type: 'textarea' as const })),
  { key: 'alarms', label: 'Alarms', type: 'text', max: 2000 },
  { key: 'numbers', label: 'Emergency and after-hours numbers', type: 'text', max: 2000 },
  { key: 'assembly', label: 'Assembly points', type: 'text', max: 2000 },
  { key: 'displayedAt', label: 'Where the evacuation procedure is displayed', type: 'text', max: 500 },
  { key: 'testing', label: 'Testing', type: 'text', max: 2000 },
  { key: 'drillMonths', label: 'Drill every (months)', type: 'number', min: 1, max: 60, step: 1, hint: 'Leave empty to use the company’s interval.' },
];

function planBody(me: WhsMe, v: Record<string, string | boolean>) {
  const out = apiValues(planFields(me).filter((f) => !f.key.startsWith('p_')), v, ['coordinatorId', 'drillMonths']);
  out.procedures = Object.fromEntries(Object.keys(me.lists.registers.planProcedures).map((k) => [k, String(v[`p_${k}`] ?? '')]).filter(([, x]) => x));
  return out;
}

export function EmergencyPage({ companyId, me }: { companyId: string; me: WhsMe }) {
  usePageTitle('Emergency plans');
  const q = useQuery({ queryKey: ['whs', companyId, 'emergency'], queryFn: () => get<{ plans: Plan[] }>(whsPath(companyId, `/emergency?today=${localToday()}`)) });
  const act = useWhsAct(companyId);
  const nav = useNavigate();
  const [adding, setAdding] = useState(false);
  return (
    <div className="stack">
      <div className="row wrap">
        <p className="muted small grow">BIZOMAT records the plans and drills; it never decides whether a plan is adequate, and contacts no emergency service.</p>
        {me.can.registers ? <button type="button" className="btn primary" onClick={() => setAdding(true)}><Icon name="plus" /> New plan</button> : null}
      </div>
      {q.error ? <ErrorBox error={q.error} retry={() => q.refetch()} /> : !q.data ? <Loading /> : !q.data.plans.length ? <EmptyState icon="alert" title="No emergency plans" /> : (
        <ul className="erp-list">
          {q.data.plans.map((p) => (
            <li key={p.id} className="row wrap">
              <Link to={whsPage(companyId, `/emergency/${p.id}`)} className="grow"><span className="mt-num">{p.number}</span> {p.title}</Link>
              <span className="small muted">{p.siteName}{p.area ? `, ${p.area}` : ''}</span>
              <StatusBadge status={p.status} label={p.statusLabel} />
              {p.status === 'active' ? <span className="small">Drill: <DueText date={p.drillDue} overdue={p.drillOverdue} none="Due now (none recorded)" /></span> : null}
            </li>
          ))}
        </ul>
      )}
      {adding ? <W2FormDialog wide title="New emergency plan" me={me} submitLabel="Create the draft" fields={planFields(me)} onSubmit={async (v) => {
        const r = await act(() => post<{ id: string }>(whsPath(companyId, '/emergency'), planBody(me, v)), 'Plan drafted');
        if (r) nav(whsPage(companyId, `/emergency/${r.id}`));
        return !!r;
      }} onClose={() => setAdding(false)} /> : null}
    </div>
  );
}

export function EmergencyPlanDetail({ companyId, me }: { companyId: string; me: WhsMe }) {
  const { id = '' } = useParams();
  const q = useQuery({ queryKey: ['whs', companyId, 'plan', id], queryFn: () => get<PlanView>(whsPath(companyId, `/emergency/${id}?today=${localToday()}`)) });
  const act = useWhsAct(companyId);
  const [dialog, setDialog] = useState<'' | 'edit' | 'person' | 'activate'>('');
  const [warnings, setWarnings] = useState<string[]>([]);
  usePageTitle(q.data ? `${q.data.plan.number} emergency plan` : 'Emergency plan');
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const { plan: p, can } = q.data;
  const refetch = () => void q.refetch();
  const activate = async (acknowledgeWarnings: boolean) => {
    try {
      await post(whsPath(companyId, `/emergency/${p.id}/activate`), { acknowledgeWarnings });
      setWarnings([]);
      await act(async () => null, 'Plan in use');
    } catch (e) {
      if (e instanceof ApiError && (e as any).details?.code === 'WARNINGS') setWarnings((e as any).details.warnings ?? []);
      else await act(async () => { throw e; }, '');
    }
  };
  return (
    <div className="stack">
      <div className="row wrap">
        <Link to={whsPage(companyId, '/emergency')} className="btn sm"><Icon name="chevronLeft" size={14} /> Emergency plans</Link>
        <h2 className="grow" tabIndex={-1}>{p.number}: {p.title}</h2>
        <StatusBadge status={p.status} label={p.statusLabel} />
        {p.status === 'active' ? <Link className="btn" to={`/c/${encodeURIComponent(companyId)}/whs/print/evacuation/${p.id}`}><Icon name="doc" /> Evacuation summary</Link> : null}
        {can.recordDrill ? <Link className="btn primary" to={whsPage(companyId, `/emergency/${p.id}/drill`)}><Icon name="plus" /> Record a drill</Link> : null}
        {can.edit ? <button type="button" className="btn" onClick={() => setDialog('edit')}>Change</button> : null}
        {can.approve && p.status === 'draft' ? <button type="button" className="btn" onClick={() => void activate(false)}>Put in use</button> : null}
        {can.approve && p.status !== 'retired' ? <button type="button" className="btn" onClick={() => { if (window.confirm(`Retire ${p.number}? It is kept as it was.`)) void act(() => post(whsPath(companyId, `/emergency/${p.id}/retire`), {}), 'Plan retired'); }}>Retire</button> : null}
      </div>
      {warnings.length ? (
        <div className="stack">
          <Warnings items={warnings} />
          <div className="row"><button type="button" className="btn primary" onClick={() => void activate(true)}>I have read these: put it in use</button><button type="button" className="btn" onClick={() => setWarnings([])}>Back</button></div>
        </div>
      ) : null}
      <Section title="The plan">
        <Props items={[['Site', `${p.siteName ?? ''}${p.area ? `, ${p.area}` : ''}`], ['Coordinator', p.coordinatorName || 'Not named'], ['Plan document', q.data.document ? `${q.data.document.number} ${q.data.document.title} (${q.data.document.status})` : 'None linked'], ['Alarms', p.alarms || '—'], ['Numbers', p.numbers || '—'], ['Assembly points', p.assembly || '—'], ['Displayed at', p.displayedAt || '—'], ['Testing', p.testing || '—'], ['Next drill', <DueText key="d" date={p.drillDue} overdue={p.drillOverdue} none={p.status === 'active' ? 'Due now' : 'Not in use'} />], ['Next review', <DueText key="r" date={p.reviewDue} overdue={p.reviewOverdue} />]]} />
      </Section>
      <Section title="Procedures">
        <dl className="whs-procedures">
          {Object.entries(me.lists.registers.planProcedures).map(([k, label]) => <div key={k}><dt>{label}</dt><dd>{p.procedures[k] || <span className="muted">Nothing written</span>}</dd></div>)}
        </dl>
      </Section>
      <RetentionNote retention={q.data.retention} />
      <Section title="Wardens and contacts" actions={can.edit ? <button type="button" className="btn sm" onClick={() => setDialog('person')}><Icon name="plus" size={14} /> Add</button> : undefined}>
        {q.data.people.length ? (
          <ul className="erp-list">
            {q.data.people.map((x, i) => (
              <li key={x.id} className="row wrap">
                <strong>{x.roleLabel}</strong><span className="grow">{x.name}{x.area ? `, ${x.area}` : ''}</span><span className="small">{x.contact}</span>
                {can.edit ? <button type="button" className="btn sm" aria-label={`Remove person ${i + 1}: ${x.name}`} onClick={() => void act(() => post(whsPath(companyId, `/emergency/${p.id}/people/${x.id}/remove`), {}), 'Removed')}>Remove</button> : null}
              </li>
            ))}
          </ul>
        ) : <p className="muted small">Nobody named yet.</p>}
      </Section>
      <Section title="Drills and tests">
        {q.data.drills.length ? (
          <ul className="erp-list">
            {q.data.drills.map((d) => (
              <li key={d.id} className="stack">
                <div className="row wrap"><span className="mt-num">{d.number}</span><strong className="grow">{d.kindLabel}</strong><span className="small muted">{dateText(d.heldOn)}{d.heldAt ? ` ${d.heldAt}` : ''}, by {d.recordedByName}</span>{d.asPlanned === false ? <span className="badge warning">Not as planned</span> : null}</div>
                <p className="small">{[d.peopleCount != null ? `${d.peopleCount} people` : '', d.evacMinutes != null ? `${d.evacMinutes} minutes to evacuate` : '', d.findings].filter(Boolean).join('. ')}</p>
              </li>
            ))}
          </ul>
        ) : <p className="muted small">No drills recorded.</p>}
      </Section>
      {q.data.links.filter((l) => l.type === 'asset').length ? <Section title="Emergency equipment"><ul className="erp-list">{q.data.links.filter((l) => l.type === 'asset').map((l) => <li key={l.id}>{l.number} {l.title}</li>)}</ul></Section> : null}
      <Section title="Labels"><div className="row wrap"><QrLabel companyId={companyId} kind="plan" id={p.id} title={`Emergency plan ${p.number}`} caption={p.siteName ?? ''} /><Link className="btn sm" to={`/c/${encodeURIComponent(companyId)}/whs/print/labels/plan/${p.id}`}><Icon name="doc" size={14} /> Print labels</Link>{can.warden || me.can.health ? <Link className="btn sm" to={`/c/${encodeURIComponent(companyId)}/whs/print/help-to-evacuate/${p.siteId}`}>Help to evacuate (confidential)</Link> : null}</div></Section>
      {can.view ? <ReviewsPanel companyId={companyId} me={me} entityType="emergency_plan" entityId={p.id} siteId={p.siteId} reviews={q.data.reviews} canAdd={me.can.registers} onSaved={refetch} /> : null}
      {can.view ? <CopiesPanel companyId={companyId} me={me} entityType="emergency_plan" entityId={p.id} copies={q.data.copies} canAdd={me.can.registers} onSaved={refetch} /> : null}
      <Section title="Files" actions={can.edit ? <WhsUpload companyId={companyId} kind="emergency_plan" id={p.id} onDone={refetch} /> : undefined}><WhsFiles companyId={companyId} files={q.data.files} onRemoved={refetch} canRemove={can.edit} /></Section>
      {q.data.history.length ? <History events={q.data.history} /> : null}
      {dialog === 'edit' ? <W2FormDialog wide title={`Change ${p.number}`} me={me} submitLabel="Save" initial={{ area: p.area, title: p.title, coordinatorId: p.coordinatorId ?? '', alarms: p.alarms, numbers: p.numbers, assembly: p.assembly, displayedAt: p.displayedAt, testing: p.testing, drillMonths: p.drillMonths == null ? '' : String(p.drillMonths), ...Object.fromEntries(Object.entries(p.procedures).map(([k, v]) => [`p_${k}`, v])) }} fields={planFields(me).filter((f) => f.key !== 'siteId')} onSubmit={async (v) => { const b = planBody(me, v); delete b.siteId; return !!(await act(() => patch(whsPath(companyId, `/emergency/${p.id}`), b), 'Plan saved')); }} onClose={() => setDialog('')} /> : null}
      {dialog === 'person' ? <W2FormDialog title="Name a warden or contact" me={me} submitLabel="Add" initial={{ role: 'warden' }} fields={[{ key: 'role', label: 'Role', type: 'select', options: me.lists.registers.planRoles, required: true }, { key: 'userId', label: 'A member', type: 'person' }, { key: 'name', label: 'Or a name', type: 'text' }, { key: 'area', label: 'Area', type: 'text' }, { key: 'contact', label: 'Contact they agree to show', type: 'text' }]} ready={(v) => !!v.userId || !!String(v.name ?? '').trim()} onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, `/emergency/${p.id}/people`), apiValues([{ key: 'role', label: '', type: 'text' }, { key: 'userId', label: '', type: 'text' }, { key: 'name', label: '', type: 'text' }, { key: 'area', label: '', type: 'text' }, { key: 'contact', label: '', type: 'text' }], v)), 'Added'))} onClose={() => setDialog('')} /> : null}
    </div>
  );
}

/** A drill on a phone: the date and time filled, kind, people, minutes, findings, and actions for WHS staff. Sent once. */
export function DrillPage({ companyId, me }: { companyId: string; me: WhsMe }) {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const act = useWhsAct(companyId);
  const key = useRef(`drill-${id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  const now = new Date();
  const [v, setV] = useState({ heldOn: localToday(), heldAt: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`, kind: 'evacuation', scenario: '', peopleCount: '', evacMinutes: '', findings: '', asPlanned: 'yes', action: '' });
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value }));
  usePageTitle('Record a drill');
  const send = async () => {
    const r = await act(() => post(whsPath(companyId, `/emergency/${id}/drills?today=${localToday()}`), { heldOn: v.heldOn, heldAt: v.heldAt, kind: v.kind, scenario: v.scenario, peopleCount: v.peopleCount === '' ? null : Number(v.peopleCount), evacMinutes: v.evacMinutes === '' ? null : Number(v.evacMinutes), findings: v.findings, asPlanned: v.asPlanned === '' ? null : v.asPlanned === 'yes', actions: v.action.trim() && me.can.assess ? [{ title: v.action.trim() }] : undefined, clientKey: key.current }), 'Drill recorded');
    if (r) nav(whsPage(companyId, `/emergency/${id}`));
  };
  return (
    <div className="stack whs-phone">
      <h2 tabIndex={-1}>Record a drill or test</h2>
      <div className="form-grid">
        <div className="field"><label htmlFor="dr-on">Date (required)</label><input id="dr-on" type="date" className="input" value={v.heldOn} max={localToday()} onChange={set('heldOn')} /></div>
        <div className="field"><label htmlFor="dr-at">Time</label><input id="dr-at" type="time" className="input" value={v.heldAt} onChange={set('heldAt')} /></div>
        <div className="field"><label htmlFor="dr-kind">Kind</label><select id="dr-kind" className="select" value={v.kind} onChange={set('kind')}>{Object.entries(me.lists.registers.drillKinds).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <div className="field"><label htmlFor="dr-people">People taking part</label><input id="dr-people" type="number" min={0} className="input" value={v.peopleCount} onChange={set('peopleCount')} /></div>
        <div className="field"><label htmlFor="dr-min">Minutes to evacuate</label><input id="dr-min" type="number" min={0} step="0.5" className="input" value={v.evacMinutes} onChange={set('evacMinutes')} /></div>
        <div className="field"><label htmlFor="dr-plan">Did it go as planned?</label><select id="dr-plan" className="select" value={v.asPlanned} onChange={set('asPlanned')}><option value="yes">Yes</option><option value="no">No</option><option value="">Not said</option></select></div>
        <div className="field span-2"><label htmlFor="dr-sc">What was tested</label><textarea id="dr-sc" className="textarea" rows={2} value={v.scenario} onChange={set('scenario')} /></div>
        <div className="field span-2"><label htmlFor="dr-f">Findings</label><textarea id="dr-f" className="textarea" rows={3} value={v.findings} onChange={set('findings')} /></div>
        {me.can.assess ? <div className="field span-2"><label htmlFor="dr-a">An action from the findings (optional)</label><input id="dr-a" className="input" maxLength={200} value={v.action} onChange={set('action')} /></div> : null}
      </div>
      <button type="button" className="btn primary whs-big" disabled={!v.heldOn} onClick={() => void send()}>Save the drill</button>
    </div>
  );
}

