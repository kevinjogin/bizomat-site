// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream C: asbestos registers. Every
// member reads them and their plans; WHS staff keep them. A register holds entries or a dated statement that no asbestos
// is identified, never both. BIZOMAT never decides whether material is asbestos: it records what a competent person
// identified or what the company assumes.
import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { get, patch, post } from '../../lib/api';
import { usePageTitle } from '../../lib/hooks';
import { Icon } from '../../components/ui/Icon';
import { EmptyState, ErrorBox, Loading } from '../../components/ui/ui';
import { csvHref, dateText, localToday, whsPage, whsPath, type Retention, type WhsMe } from './api';
import { History, Props, Section, StatusBadge, WhsFiles, WhsUpload, useWhsAct } from './common';
import { CopiesPanel, LabelChecksPanel, QrLabel, RetentionNote, ReviewsPanel } from './registers-common';
import { DueText, W2FormDialog, apiValues, type W2Field } from './w2-forms';

interface Register { id: string; number: string; siteId: string; siteName: string | null; building: string; heldBy: string; heldByLabel: string; holderName: string; builtBy2003Label: string; noneIdentified: boolean; statementOn: string | null; statementBasis: string; statementByName: string; status: string; statusLabel: string; handedOverOn: string | null; handedOverTo: string; present: number; reviewDue: string; reviewOverdue: boolean }
interface Item { id: string; seq: number; location: string; inaccessible: boolean; basisLabel: string; identifiedOn: string; identifiedBy: string; sampled: boolean; sampleRef: string; laboratory: string; analysisResult: string; material: string; asbestosType: string; friableLabel: string; conditionLabel: string; extent: string; status: string; statusLabel: string; removedOn: string | null; removalWorkOrderNumber: string | null; removalistName: string; clearanceOn: string | null; clearanceBy: string; notes: string; labelChecks: any[]; files: any[] }
interface RegisterView { register: Register; items: Item[]; plans: { amp: { id: string; number: string; title: string; status: string } | null; noa: { id: string; number: string; title: string; status: string } | null }; retention: Retention; files: any[]; reviews: any[]; copies: any[]; history: any[]; can: { edit: boolean; approve: boolean; view: boolean } }

const registerFields = (me: WhsMe): W2Field[] => [
  { key: 'siteId', label: 'Site', type: 'site', required: true },
  { key: 'building', label: 'Building or area', type: 'text', required: true },
  { key: 'builtBy2003', label: 'When it was built', type: 'select', options: me.lists.registers.builtBy2003, required: true },
  { key: 'heldBy', label: 'Who keeps the register', type: 'select', options: me.lists.registers.asbestosHeldBy, required: true },
  { key: 'holderName', label: 'Their name (when another person keeps it)', type: 'text' },
  { key: 'copyReceivedOn', label: 'Copy received on', type: 'date' },
];

const itemFields = (me: WhsMe): W2Field[] => [
  { key: 'location', label: 'Where it is', type: 'text', required: true, max: 300 },
  { key: 'basis', label: 'Identified or assumed', type: 'select', options: me.lists.registers.asbestosBasis, required: true },
  { key: 'identifiedOn', label: 'Date', type: 'date', required: true },
  { key: 'identifiedBy', label: 'Competent person (as written)', type: 'text' },
  { key: 'material', label: 'Material', type: 'text' },
  { key: 'asbestosType', label: 'Type of asbestos (as written)', type: 'text', max: 100 },
  { key: 'friable', label: 'Friable', type: 'select', options: me.lists.registers.asbestosFriable, required: true },
  { key: 'condition', label: 'Condition', type: 'select', options: me.lists.registers.asbestosConditions, required: true },
  { key: 'extent', label: 'Extent', type: 'text', max: 300 },
  { key: 'sampled', label: 'Sampled', type: 'checkbox' },
  { key: 'sampleRef', label: 'Sample reference', type: 'text', max: 100 },
  { key: 'laboratory', label: 'Laboratory (as written)', type: 'text' },
  { key: 'analysisResult', label: 'Result (as written)', type: 'text', max: 500 },
  { key: 'inaccessible', label: 'An inaccessible area', type: 'checkbox' },
  { key: 'notes', label: 'Notes', type: 'textarea', max: 3000 },
];

export function AsbestosPage({ companyId, me }: { companyId: string; me: WhsMe }) {
  usePageTitle('Asbestos');
  const [sp, setSp] = useSearchParams();
  const site = sp.get('siteId') ?? '';
  const [adding, setAdding] = useState(false);
  const act = useWhsAct(companyId);
  const nav = useNavigate();
  const q = useQuery({ queryKey: ['whs', companyId, 'asbestos', site], queryFn: () => get<{ registers: Register[] }>(whsPath(companyId, `/asbestos?today=${localToday()}${site ? `&siteId=${site}` : ''}`)) });
  return (
    <div className="stack">
      <div className="row wrap">
        <div className="field"><label htmlFor="asb-site">Site</label><select id="asb-site" className="select" value={site} onChange={(e) => setSp(e.target.value ? { siteId: e.target.value } : {}, { replace: true })}><option value="">Every site</option>{me.sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
        <span className="grow" />
        {me.can.registers ? <button type="button" className="btn primary" onClick={() => setAdding(true)}><Icon name="plus" /> New register</button> : null}
        {me.can.view ? <a className="btn" href={csvHref(companyId, '/asbestos')} download><Icon name="download" /> Export CSV</a> : null}
      </div>
      <p className="small muted">BIZOMAT records what a competent person identified or what the company assumes; it never decides whether material is asbestos.</p>
      {q.error ? <ErrorBox error={q.error} retry={() => q.refetch()} /> : !q.data ? <Loading /> : !q.data.registers.length ? <EmptyState icon="building" title="No asbestos registers" /> : (
        <div className="crm-table-scroll">
          <table className="data-table responsive mt-table">
            <thead><tr><th scope="col">Number</th><th scope="col">Site</th><th scope="col">Building or area</th><th scope="col">What it holds</th><th scope="col">Status</th><th scope="col">Review</th></tr></thead>
            <tbody>
              {q.data.registers.map((r) => (
                <tr key={r.id}>
                  <td data-label="Number"><Link to={whsPage(companyId, `/asbestos/${r.id}`)}>{r.number}</Link></td>
                  <td data-label="Site">{r.siteName}</td>
                  <td data-label="Building or area">{r.building}</td>
                  <td data-label="What it holds">{r.noneIdentified ? `No asbestos identified (stated ${dateText(r.statementOn)})` : `${r.present} entr${r.present === 1 ? 'y' : 'ies'} present`}</td>
                  <td data-label="Status"><StatusBadge status={r.status} label={r.statusLabel} /></td>
                  <td data-label="Review"><DueText date={r.reviewDue} overdue={r.reviewOverdue} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {adding ? (
        <W2FormDialog wide title="New asbestos register" me={me} submitLabel="Create" initial={{ siteId: site, heldBy: 'company', builtBy2003: 'unknown' }} fields={registerFields(me)} onSubmit={async (v) => {
          const r = await act(() => post<{ id: string }>(whsPath(companyId, '/asbestos'), apiValues(registerFields(me), v)), 'Register created');
          if (r) nav(whsPage(companyId, `/asbestos/${r.id}`));
          return !!r;
        }} onClose={() => setAdding(false)} />
      ) : null}
    </div>
  );
}

export function AsbestosRegisterDetail({ companyId, me }: { companyId: string; me: WhsMe }) {
  const { id = '' } = useParams();
  const q = useQuery({ queryKey: ['whs', companyId, 'asbestos-register', id], queryFn: () => get<RegisterView>(whsPath(companyId, `/asbestos/${id}?today=${localToday()}`)) });
  const act = useWhsAct(companyId);
  const [dialog, setDialog] = useState<'' | 'edit' | 'item' | 'statement' | 'withdraw' | 'plan' | 'handover'>('');
  usePageTitle(q.data ? `${q.data.register.number} asbestos register` : 'Asbestos register');
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const { register: r, can } = q.data;
  const refetch = () => void q.refetch();
  return (
    <div className="stack">
      <div className="row wrap">
        <Link to={whsPage(companyId, '/asbestos')} className="btn sm"><Icon name="chevronLeft" size={14} /> Asbestos</Link>
        <h2 className="grow" tabIndex={-1}>{r.number}: {r.building}</h2>
        <StatusBadge status={r.status} label={r.statusLabel} />
        <Link className="btn" to={`/c/${encodeURIComponent(companyId)}/whs/print/asbestos/${r.id}`}><Icon name="doc" /> Print</Link>
        {can.edit ? <button type="button" className="btn" onClick={() => setDialog('edit')}>Change</button> : null}
        {can.approve ? <button type="button" className="btn" onClick={() => setDialog('handover')}>Hand over</button> : null}
        {can.approve && r.present === 0 ? <button type="button" className="btn" onClick={() => void act(() => post(whsPath(companyId, `/asbestos/${r.id}/archive`), {}), 'Register archived')}>Archive</button> : null}
      </div>
      <Section title="The register"><Props items={[['Site', r.siteName ?? ''], ['Built', r.builtBy2003Label], ['Kept by', r.heldBy === 'other' ? `${r.holderName} (another person with management or control)` : r.heldByLabel], ['Review', <DueText key="r" date={r.reviewDue} overdue={r.reviewOverdue} />], ...(r.status === 'handed_over' ? [['Handed over', `${dateText(r.handedOverOn)} to ${r.handedOverTo}`] as [string, string]] : [])]} /></Section>
      <RetentionNote retention={q.data.retention} />
      {r.noneIdentified ? (
        <Section title="Statement" actions={can.approve ? <button type="button" className="btn sm" onClick={() => setDialog('withdraw')}>Withdraw the statement</button> : undefined}>
          <p>No asbestos is identified. Stated on {dateText(r.statementOn)} by {r.statementByName}.</p>
          <p className="small">Basis: {r.statementBasis}</p>
        </Section>
      ) : null}
      <Section title="Entries" actions={can.edit && !r.noneIdentified ? <button type="button" className="btn sm" onClick={() => setDialog('item')}><Icon name="plus" size={14} /> Add an entry</button> : can.approve && !r.noneIdentified && r.present === 0 ? <button type="button" className="btn sm" onClick={() => setDialog('statement')}>State that none is identified</button> : undefined}>
        {q.data.items.length ? (
          <ul className="erp-list">
            {q.data.items.map((i) => (
              <li key={i.id} className="row wrap">
                <Link to={whsPage(companyId, `/asbestos/${r.id}/items/${i.id}`)} className="grow">{i.seq}. {i.location}</Link>
                <span className="small muted">{i.basisLabel}; {i.friableLabel}; {i.conditionLabel}</span>
                <StatusBadge status={i.status === 'removed' ? 'closed' : 'open'} label={i.statusLabel} />
              </li>
            ))}
          </ul>
        ) : <p className="muted small">{r.noneIdentified ? 'None: the register states that no asbestos is identified.' : 'No entries yet.'}</p>}
      </Section>
      <Section title="Plans" actions={can.edit ? <button type="button" className="btn sm" onClick={() => setDialog('plan')}>Link a plan</button> : undefined}>
        <Props items={[['Asbestos management plan', q.data.plans.amp ? `${q.data.plans.amp.number} ${q.data.plans.amp.title} (${q.data.plans.amp.status})` : 'None linked'], ['Naturally occurring asbestos plan', q.data.plans.noa ? `${q.data.plans.noa.number} ${q.data.plans.noa.title}` : 'None linked']]} />
        <p className="small muted">Plans are Controlled documents that everyone in the company may read: open them in Controlled documents.</p>
      </Section>
      <Section title="Label"><QrLabel companyId={companyId} kind="asbestos" id={r.id} title={`Asbestos register ${r.number}`} caption={r.building} /></Section>
      {can.view ? <ReviewsPanel companyId={companyId} me={me} entityType="asbestos_register" entityId={r.id} siteId={r.siteId} reviews={q.data.reviews} canAdd={me.can.registers} onSaved={refetch} /> : null}
      {can.view ? <CopiesPanel companyId={companyId} me={me} entityType="asbestos_register" entityId={r.id} copies={q.data.copies} canAdd={me.can.registers} onSaved={refetch} /> : null}
      <Section title="Files" actions={can.edit ? <WhsUpload companyId={companyId} kind="asbestos_register" id={r.id} onDone={refetch} /> : undefined}><WhsFiles companyId={companyId} files={q.data.files} onRemoved={refetch} canRemove={can.edit} /></Section>
      {q.data.history.length ? <History events={q.data.history} /> : null}
      {dialog === 'edit' ? <W2FormDialog wide title={`Change ${r.number}`} me={me} submitLabel="Save" initial={{ building: r.building, heldBy: r.heldBy, holderName: r.holderName }} fields={registerFields(me).filter((f) => f.key !== 'siteId' && f.key !== 'builtBy2003')} onSubmit={async (v) => !!(await act(() => patch(whsPath(companyId, `/asbestos/${r.id}`), apiValues(registerFields(me).filter((f) => f.key !== 'siteId' && f.key !== 'builtBy2003'), v)), 'Register saved'))} onClose={() => setDialog('')} /> : null}
      {dialog === 'item' ? <W2FormDialog wide title="Add an entry" me={me} submitLabel="Add" initial={{ basis: 'identified', identifiedOn: localToday(), friable: 'unknown', condition: 'unknown' }} fields={itemFields(me)} onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, `/asbestos/${r.id}/items`), apiValues(itemFields(me), v)), 'Entry added'))} onClose={() => setDialog('')} /> : null}
      {dialog === 'statement' ? <W2FormDialog title="No asbestos is identified" me={me} submitLabel="Record the statement" intro="Only while the register has no entry that is not removed. Say what the statement relies on." initial={{ on: localToday() }} fields={[{ key: 'on', label: 'Date', type: 'date', required: true }, { key: 'basis', label: 'What it relies on', type: 'textarea', required: true, max: 2000 }]} onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, `/asbestos/${r.id}/statement`), { none: true, on: v.on, basis: v.basis }), 'Statement recorded'))} onClose={() => setDialog('')} /> : null}
      {dialog === 'withdraw' ? <W2FormDialog title="Withdraw the statement" me={me} submitLabel="Withdraw" fields={[{ key: 'reason', label: 'Why', type: 'textarea', required: true, max: 1000 }]} onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, `/asbestos/${r.id}/statement`), { none: false, reason: v.reason }), 'Statement withdrawn'))} onClose={() => setDialog('')} /> : null}
      {dialog === 'plan' ? <PlanDialog companyId={companyId} me={me} registerId={r.id} onClose={() => setDialog('')} /> : null}
      {dialog === 'handover' ? <W2FormDialog title={`Hand over ${r.number}`} me={me} submitLabel="Hand over" intro="The register is then kept as it was, and the copy given is recorded. BIZOMAT sends nothing." initial={{ on: localToday() }} fields={[{ key: 'on', label: 'Date', type: 'date', required: true }, { key: 'to', label: 'Handed over to', type: 'text', required: true }, { key: 'method', label: 'How', type: 'select', options: me.lists.registers.copyMethods }, { key: 'note', label: 'Note', type: 'textarea', max: 1000 }]} onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, `/asbestos/${r.id}/handover`), apiValues([{ key: 'on', label: '', type: 'date' }, { key: 'to', label: '', type: 'text' }, { key: 'method', label: '', type: 'text' }, { key: 'note', label: '', type: 'text' }], v)), 'Handed over'))} onClose={() => setDialog('')} /> : null}
    </div>
  );
}

function PlanDialog({ companyId, me, registerId, onClose }: { companyId: string; me: WhsMe; registerId: string; onClose: () => void }) {
  const act = useWhsAct(companyId);
  const docs = useQuery({ queryKey: ['whs', companyId, 'docs'], queryFn: () => get<{ records: { id: string; number: string; title: string; status: string }[] }>(`/erp/c/${encodeURIComponent(companyId)}/x/o/doc_controlled?limit=200`).catch(() => ({ records: [] })) });
  const opts = Object.fromEntries((docs.data?.records ?? []).map((d) => [d.id, `${d.number} ${d.title} (${d.status})`]));
  return (
    <W2FormDialog title="Link a plan" me={me} submitLabel="Link" intro="A Controlled document whose “Who may read it” is Everyone in the company or Anyone." initial={{ kind: 'amp' }} fields={[{ key: 'kind', label: 'Plan', type: 'select', options: me.lists.registers.asbestosPlans, required: true }, { key: 'docId', label: 'Controlled document', type: 'select', options: opts, blank: 'None (unlink)' }]} onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, `/asbestos/${registerId}/plan`), { kind: v.kind, docId: v.docId || null }), 'Plan linked'))} onClose={onClose} />
  );
}

export function AsbestosItemDetail({ companyId, me }: { companyId: string; me: WhsMe }) {
  const { id = '', itemId = '' } = useParams();
  const q = useQuery({ queryKey: ['whs', companyId, 'asbestos-register', id], queryFn: () => get<RegisterView>(whsPath(companyId, `/asbestos/${id}?today=${localToday()}`)) });
  const act = useWhsAct(companyId);
  const [dialog, setDialog] = useState<'' | 'edit' | 'status'>('');
  usePageTitle('Asbestos register entry');
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const i = q.data.items.find((x) => x.id === itemId);
  if (!i) return <EmptyState icon="building" title="Entry not found" />;
  const can = q.data.can;
  const removed = i.status === 'removed';
  return (
    <div className="stack">
      <div className="row wrap">
        <Link to={whsPage(companyId, `/asbestos/${id}`)} className="btn sm"><Icon name="chevronLeft" size={14} /> {q.data.register.number}</Link>
        <h2 className="grow" tabIndex={-1}>Entry {i.seq}: {i.location}</h2>
        <StatusBadge status={removed ? 'closed' : 'open'} label={i.statusLabel} />
        {can.edit ? <button type="button" className="btn" onClick={() => setDialog('edit')}>{removed ? 'Notes' : 'Change'}</button> : null}
        {can.edit && !removed ? <button type="button" className="btn" onClick={() => setDialog('status')}>Change status</button> : null}
      </div>
      <Section title="The entry"><Props items={[['Basis', i.basisLabel], ['Date', dateText(i.identifiedOn)], ['Competent person', i.identifiedBy || '—'], ['Material', i.material || '—'], ['Type', i.asbestosType || '—'], ['Friable', i.friableLabel], ['Condition', i.conditionLabel], ['Extent', i.extent || '—'], ['Sample', i.sampled ? `${i.sampleRef} ${i.laboratory} ${i.analysisResult}`.trim() : 'Not sampled'], ['Inaccessible area', i.inaccessible ? 'Yes' : 'No'], ['Notes', i.notes || '—']]} /></Section>
      {removed ? <Section title="Removal"><Props items={[['Removed on', dateText(i.removedOn)], ['Work order', i.removalWorkOrderNumber ?? '—'], ['Removalist', i.removalistName || '—'], ['Clearance inspection', i.clearanceOn ? `${dateText(i.clearanceOn)}, ${i.clearanceBy}` : 'Not recorded']]} /></Section> : null}
      <LabelChecksPanel companyId={companyId} me={me} entityType="asbestos_item" entityId={i.id} checks={i.labelChecks} canAdd={me.can.registers} onSaved={() => void q.refetch()} />
      <Section title="Photos and documents" actions={can.edit ? <WhsUpload companyId={companyId} kind="asbestos_item" id={i.id} camera onDone={() => void q.refetch()} /> : undefined}><WhsFiles companyId={companyId} files={i.files} onRemoved={() => void q.refetch()} canRemove={can.edit} /></Section>
      {dialog === 'edit' ? <W2FormDialog wide title={`Entry ${i.seq}`} me={me} submitLabel="Save" initial={{ ...(i as any) }} fields={removed ? [{ key: 'notes', label: 'Notes', type: 'textarea', max: 3000 }] : itemFields(me).filter((f) => f.key !== 'basis' && f.key !== 'friable' && f.key !== 'condition')} onSubmit={async (v) => !!(await act(() => patch(whsPath(companyId, `/asbestos/${id}/items/${i.id}`), apiValues(removed ? [{ key: 'notes', label: '', type: 'textarea' }] : itemFields(me).filter((f) => f.key !== 'basis' && f.key !== 'friable' && f.key !== 'condition'), v)), 'Entry saved'))} onClose={() => setDialog('')} /> : null}
      {dialog === 'status' ? (
        <W2FormDialog wide title="Change status" me={me} submitLabel="Save" intro="Removed is final: a new identification is a new entry." initial={{ status: i.status }} fields={[{ key: 'status', label: 'Status', type: 'select', options: me.lists.registers.asbestosStatus, required: true }, { key: 'removedOn', label: 'Removed on (when removed)', type: 'date' }, { key: 'removalistName', label: 'Removalist', type: 'text' }, { key: 'clearanceOn', label: 'Clearance inspection on', type: 'date' }, { key: 'clearanceBy', label: 'Clearance inspection by', type: 'text' }]} onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, `/asbestos/${id}/items/${i.id}/status`), apiValues([{ key: 'status', label: '', type: 'text' }, { key: 'removedOn', label: '', type: 'date' }, { key: 'removalistName', label: '', type: 'text' }, { key: 'clearanceOn', label: '', type: 'date' }, { key: 'clearanceBy', label: '', type: 'text' }], v)), 'Status changed'))} onClose={() => setDialog('')} />
      ) : null}
    </div>
  );
}
