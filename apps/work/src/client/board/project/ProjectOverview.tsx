// The board as a project: its Overview tab (docs/projects/project-overview.md). A summary and a goal, the project's
// details (client, the client's coordinator, manager, health, dates, reference, location and any other details), the
// team, the scope (each item agreed or not agreed) and the milestones, with the task counts at the top. Saved with
// PATCH /boards/:id/project, which refuses a save made over someone else's (the page reloads and says so).
import { useMemo, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError, errorMessage, get, patch, post } from '../../lib/api';
import { Icon } from '../../components/ui/Icon';
import { Avatar, ErrorBox, Loading } from '../../components/ui/ui';
import { Dropdown, MenuItem, MenuSep, useConfirm, useToast } from '../../components/ui/overlays';
import { HEALTH, HEALTH_LABELS, SCOPE_LABELS, type CustomField, type MilestoneDTO, type ProjectDTO, type ProjectOverview as Overview, type ScopeItem, type ScopeStatus, type TeamMember } from '../../../shared/project';
import type { BoardBundle } from '../../../shared/types';
import { MilestoneDialog } from './MilestoneDialog';
import { ImportTasksDialog } from './ImportTasksDialog';
import { RichEditor, RichView } from '../../components/rich/RichText';
import { richOneLine, type RichDoc } from '../../../shared/rich-text';
import '../../styles/project.css';

const uid = () => Math.random().toString(36).slice(2, 12);
const todayIso = () => new Date().toISOString().slice(0, 10);
const fmtDate = (d: string | null | undefined) => (d ? new Date(`${d}T00:00:00Z`).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '');
const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

export function useProject(boardId: string) {
  return useQuery({ queryKey: ['project', boardId], queryFn: () => get<ProjectDTO>(`/boards/${boardId}/overview`) });
}

export default function ProjectOverview({ bundle, onOpenItem }: { bundle: BoardBundle; onOpenItem: (id: string) => void }) {
  const boardId = bundle.board.id;
  const q = useProject(boardId);
  const qc = useQueryClient();
  const toast = useToast();
  const [dialog, setDialog] = useState<null | 'milestone' | 'import'>(null);
  const [saving, setSaving] = useState(false);
  const members = bundle.members;
  const nameOf = (id: string | null) => members.find((m) => m.id === id)?.name ?? '';

  if (q.isLoading) return <Loading label="Loading the project…" />;
  if (q.error || !q.data) return <div className="po-page"><ErrorBox error={q.error} retry={() => q.refetch()} /></div>;
  const d = q.data;
  const o = d.overview;
  const canEdit = d.canEdit && !bundle.board.archivedAt;

  /** Saves the whole overview with the version it was read at; a clash reloads it and says so. */
  const save = async (next: Overview, done?: string) => {
    setSaving(true);
    try {
      const res = await patch<ProjectDTO>(`/boards/${boardId}/overview`, { overview: next, version: d.version });
      qc.setQueryData(['project', boardId], res);
      if (done) toast(done);
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) await q.refetch();
      toast(errorMessage(e), 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="po-page">
      <Summary data={d} bundle={bundle} canEdit={canEdit} saving={saving} onAddMilestone={() => setDialog('milestone')} onImport={() => setDialog('import')} />
      <div className="po-grid">
        <div className="po-main">
          <TextCard title="Project summary" icon="doc" value={o.summary} placeholder="What the project is, why it is being done and what it delivers." empty="No summary yet." canEdit={canEdit} rows={6} onSave={(v) => save({ ...o, summary: v }, 'Summary saved')} />
          <TextCard title="Goal" icon="target" value={o.goal} placeholder="What success looks like: the outcome, measures and the date it is due." empty="No goal yet." canEdit={canEdit} rows={4} onSave={(v) => save({ ...o, goal: v }, 'Goal saved')} />
          <ScopeCard overview={o} canEdit={canEdit} nameOf={nameOf} save={save} />
          <MilestonesCard milestones={d.milestones} canAdd={d.canCreateTasks && !bundle.board.archivedAt} onAdd={() => setDialog('milestone')} onOpenItem={onOpenItem} />
          <DocumentsCard bundle={bundle} canCreate={!bundle.board.archivedAt} />
        </div>
        <aside className="po-side">
          <DetailsCard overview={o} canEdit={canEdit} members={members} nameOf={nameOf} save={save} />
          <TeamCard overview={o} canEdit={canEdit} bundle={bundle} save={save} />
          {d.updatedAt ? <p className="po-updated">Overview last changed {new Date(d.updatedAt).toLocaleString('en-AU', { dateStyle: 'medium', timeStyle: 'short' })}{d.updatedBy ? ` by ${d.updatedBy}` : ''}.</p> : null}
        </aside>
      </div>
      {dialog === 'milestone' ? <MilestoneDialog bundle={bundle} onClose={() => setDialog(null)} onDone={() => { void q.refetch(); void qc.invalidateQueries({ queryKey: ['board', boardId] }); }} /> : null}
      {dialog === 'import' ? <ImportTasksDialog bundle={bundle} onClose={() => setDialog(null)} onDone={() => { void q.refetch(); void qc.invalidateQueries({ queryKey: ['board', boardId] }); }} /> : null}
    </div>
  );
}

// ------------------------------------------------------------------ the summary strip

function Summary({ data, bundle, canEdit, saving, onAddMilestone, onImport }: { data: ProjectDTO; bundle: BoardBundle; canEdit: boolean; saving: boolean; onAddMilestone: () => void; onImport: () => void }) {
  const o = data.overview;
  const pct = data.stats.tasks ? Math.round((data.stats.done / data.stats.tasks) * 100) : 0;
  const msDone = data.milestones.filter((m) => m.done).length;
  const next = data.milestones.find((m) => !m.done && m.date);
  const today = todayIso();
  const canAdd = data.canCreateTasks && !bundle.board.archivedAt;
  return (
    <section className="po-hero" aria-label="Project at a glance">
      <div className="po-hero-head">
        <div className="po-hero-title">
          <span className={`po-health h-${o.health}`}>{HEALTH_LABELS[o.health]}</span>
          {o.client ? <span className="po-client"><Icon name="building" size={14} /> {o.client}</span> : null}
          {o.startDate || o.targetDate ? <span className="po-dates"><Icon name="calendar" size={14} /> {fmtDate(o.startDate) || 'Start not set'} to {fmtDate(o.targetDate) || 'finish not set'}</span> : null}
          {saving ? <span className="muted small">Saving…</span> : null}
        </div>
        {canAdd || canEdit ? (
          <div className="po-hero-actions">
            {canAdd ? <button type="button" className="btn sm" onClick={onImport}><Icon name="upload" size={14} /> Import tasks</button> : null}
            {canAdd ? <button type="button" className="btn primary sm" onClick={onAddMilestone}><Icon name="diamond" size={14} /> Add milestone</button> : null}
          </div>
        ) : null}
      </div>
      <div className="po-tiles">
        <div className="po-tile">
          <div className="lbl">Tasks done</div>
          <div className="val">{data.stats.done} <span className="of">of {data.stats.tasks}</span></div>
          <div className="po-bar" role="img" aria-label={`${pct}% of tasks done`}><span className={`w-${Math.round(pct / 5) * 5}`} /></div>
        </div>
        <div className={`po-tile${data.stats.overdue ? ' bad' : ''}`}>
          <div className="lbl">Overdue tasks</div>
          <div className="val">{data.stats.overdue}</div>
          <div className="sub">{data.stats.overdue ? 'Past their due date, not done' : 'Nothing overdue'}</div>
        </div>
        <div className="po-tile">
          <div className="lbl">Milestones</div>
          <div className="val">{msDone} <span className="of">of {data.milestones.length} done</span></div>
          <div className="sub">{data.milestones.length ? `${data.milestones.length - msDone} to go` : 'None yet'}</div>
        </div>
        <div className={`po-tile${next && next.date! < today ? ' bad' : ''}`}>
          <div className="lbl">Next milestone</div>
          <div className="val val-text">{next ? next.name : 'None scheduled'}</div>
          <div className="sub">{next ? dueText(next.date!, today) : canAdd ? 'Add one with Add milestone' : ''}</div>
        </div>
      </div>
    </section>
  );
}

function dueText(date: string, today: string) {
  const n = daysBetween(today, date);
  if (n === 0) return `Due today, ${fmtDate(date)}`;
  if (n < 0) return `${-n} day${n === -1 ? '' : 's'} overdue (${fmtDate(date)})`;
  return `In ${n} day${n === 1 ? '' : 's'}, ${fmtDate(date)}`;
}

// ------------------------------------------------------------------ cards

function Card({ title, icon, actions, children, count }: { title: string; icon: string; actions?: ReactNode; children: ReactNode; count?: ReactNode }) {
  return (
    <section className="po-card" aria-label={title}>
      <header className="po-card-head">
        <h2><Icon name={icon} size={16} /> {title}{count !== undefined ? <span className="po-count">{count}</span> : null}</h2>
        {actions ? <div className="po-card-actions">{actions}</div> : null}
      </header>
      <div className="po-card-body">{children}</div>
    </section>
  );
}

function TextCard({ title, icon, value, placeholder, empty, canEdit, onSave }: { title: string; icon: string; value: RichDoc | null; placeholder: string; empty: string; canEdit: boolean; rows?: number; onSave: (v: RichDoc | null) => Promise<boolean> }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState<RichDoc | null>(value);
  const start = () => {
    setText(value);
    setEditing(true);
  };
  return (
    <Card title={title} icon={icon} actions={canEdit && !editing ? <button type="button" className="btn ghost sm" onClick={start}><Icon name="edit" size={14} /> {value ? 'Edit' : 'Add'}</button> : null}>
      {editing ? (
        <form onSubmit={async (e) => { e.preventDefault(); if (await onSave(text)) setEditing(false); }}>
          <RichEditor value={value} onChange={setText} placeholder={placeholder} label={title} autoFocus onSubmit={async () => { if (await onSave(text)) setEditing(false); }} />
          <div className="po-form-actions">
            <span className="po-hint">Ctrl+Enter saves</span>
            <button type="button" className="btn sm" onClick={() => setEditing(false)}>Cancel</button>
            <button type="submit" className="btn primary sm">Save</button>
          </div>
        </form>
      ) : value ? (
        <RichView doc={value} className="po-prose" />
      ) : (
        <p className="po-empty">{empty}{canEdit ? ' ' : ''}{canEdit ? <button type="button" className="po-link" onClick={start}>{placeholder.split(':')[0]}</button> : null}</p>
      )}
    </Card>
  );
}

// ------------------------------------------------------------------ scope

function ScopeCard({ overview, canEdit, nameOf, save }: { overview: Overview; canEdit: boolean; nameOf: (id: string | null) => string; save: (o: Overview, done?: string) => Promise<boolean> }) {
  const [text, setText] = useState<RichDoc | null>(null);
  const [round, setRound] = useState(0);
  const [status, setStatus] = useState<ScopeStatus>('agreed');
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ text: RichDoc | null; note: RichDoc | null }>({ text: null, note: null });
  const confirm = useConfirm();
  const scope = overview.scope;
  const put = (next: ScopeItem[], done?: string) => save({ ...overview, scope: next }, done);
  const add = async () => {
    if (!text) return;
    // a list on its own adds one item for each point, and so do several plain lines; anything else is one item
    const only = text.content.length === 1 ? text.content[0] : null;
    const docs: RichDoc[] =
      only && (only.type === 'bulletList' || only.type === 'orderedList')
        ? (only.content ?? []).map((li) => ({ type: 'doc' as const, content: li.content ?? [] })).filter((d) => richOneLine(d))
        : text.content.length > 1 && text.content.every((n) => n.type === 'paragraph')
          ? text.content.map((n) => ({ type: 'doc' as const, content: [n] })).filter((d) => richOneLine(d))
          : [text];
    if (!docs.length) return;
    if (await put([...scope, ...docs.map((d) => ({ id: uid(), text: d, status, note: null, changedBy: null, changedAt: null }))], docs.length > 1 ? `${docs.length} scope items added` : 'Scope item added')) {
      setText(null);
      setRound((r) => r + 1);
    }
  };
  const column = (st: ScopeStatus) => {
    const list = scope.filter((s) => s.status === st);
    return (
      <div className={`po-scope-col s-${st}`}>
        <h3><span className="dot" aria-hidden="true" /> {SCOPE_LABELS[st]} <span className="po-count">{list.length}</span></h3>
        {list.length ? (
          <ul className="po-scope-list">
            {list.map((s) => (
              <li key={s.id} className="po-scope-item">
                {editing === s.id ? (
                  <form className="po-scope-edit" onSubmit={async (e) => { e.preventDefault(); if (draft.text && (await put(scope.map((x) => (x.id === s.id ? { ...x, text: draft.text!, note: draft.note } : x))))) setEditing(null); }}>
                    <RichEditor value={s.text} onChange={(d) => setDraft((x) => ({ ...x, text: d }))} label="Scope item" autoFocus compact />
                    <span className="po-sub-label">Note</span>
                    <RichEditor value={s.note} onChange={(d) => setDraft((x) => ({ ...x, note: d }))} label="Note" placeholder="For example who agreed it, or why it is not agreed" compact />
                    <div className="po-form-actions">
                      <button type="button" className="btn sm" onClick={() => setEditing(null)}>Cancel</button>
                      <button type="submit" className="btn primary sm">Save</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="po-scope-text">
                      <RichView doc={s.text} />
                      {s.note ? <RichView doc={s.note} className="po-scope-note" /> : null}
                      {s.changedAt ? <span className="po-scope-meta">{SCOPE_LABELS[s.status]}{s.changedBy && nameOf(s.changedBy) ? ` by ${nameOf(s.changedBy)}` : ''}, {new Date(s.changedAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })}</span> : null}
                    </div>
                    {canEdit ? (
                      <div className="po-scope-actions">
                        <button type="button" className={`btn sm po-move to-${st === 'agreed' ? 'not_agreed' : 'agreed'}`} onClick={() => void put(scope.map((x) => (x.id === s.id ? { ...x, status: st === 'agreed' ? 'not_agreed' : 'agreed' } : x)), st === 'agreed' ? 'Moved to Not agreed' : 'Marked as agreed')}>
                          {st === 'agreed' ? 'Not agreed' : <><Icon name="check" size={13} /> Agree</>}
                        </button>
                        <Dropdown label={`More for ${richOneLine(s.text)}`} align="end" trigger={(open, ref) => <button ref={ref} type="button" className="btn ghost icon sm" aria-label={`More for ${richOneLine(s.text)}`} onClick={open}><Icon name="more" size={14} /></button>}>
                          {(close) => (
                            <>
                              <MenuItem icon="edit" onClick={() => { close(); setDraft({ text: s.text, note: s.note }); setEditing(s.id); }}>Edit</MenuItem>
                              <MenuSep />
                              <MenuItem icon="trash" danger onClick={async () => { close(); if (await confirm({ title: 'Remove this scope item?', message: richOneLine(s.text), danger: true, confirmLabel: 'Remove' })) void put(scope.filter((x) => x.id !== s.id), 'Scope item removed'); }}>Remove</MenuItem>
                            </>
                          )}
                        </Dropdown>
                      </div>
                    ) : null}
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="po-empty">{st === 'agreed' ? 'Nothing agreed yet.' : 'Nothing waiting for agreement.'}</p>
        )}
      </div>
    );
  };
  return (
    <Card title="Scope" icon="checkSquare" count={scope.length || undefined}>
      {canEdit ? (
        <form className="po-scope-add" onSubmit={(e) => { e.preventDefault(); void add(); }}>
          <RichEditor key={round} value={null} onChange={setText} label="New scope item" placeholder="Add a scope item. A list or several lines adds one item for each. Ctrl+Enter adds." compact onSubmit={() => void add()} />
          <div className="po-seg" role="radiogroup" aria-label="Status of the new item">
            {(['agreed', 'not_agreed'] as const).map((st) => (
              <button key={st} type="button" role="radio" aria-checked={status === st} className={status === st ? 'on' : ''} onClick={() => setStatus(st)}>{SCOPE_LABELS[st]}</button>
            ))}
          </div>
          <button type="submit" className="btn primary sm" disabled={!text}>Add</button>
        </form>
      ) : null}
      <div className="po-scope">{column('agreed')}{column('not_agreed')}</div>
    </Card>
  );
}

// ------------------------------------------------------------------ milestones

function MilestonesCard({ milestones, canAdd, onAdd, onOpenItem }: { milestones: MilestoneDTO[]; canAdd: boolean; onAdd: () => void; onOpenItem: (id: string) => void }) {
  const today = todayIso();
  return (
    <Card title="Milestones" icon="diamond" count={milestones.length || undefined} actions={canAdd ? <button type="button" className="btn ghost sm" onClick={onAdd}><Icon name="plus" size={14} /> Add milestone</button> : null}>
      {milestones.length ? (
        <ol className="po-ms">
          {milestones.map((m) => {
            const state = m.done ? 'done' : !m.date ? 'nodate' : m.date < today ? 'late' : daysBetween(today, m.date) <= 14 ? 'soon' : 'later';
            return (
              <li key={m.itemId} className={`po-ms-row st-${state}`}>
                <span className="po-ms-mark" aria-hidden="true" />
                <span className="po-ms-date">{m.date ? fmtDate(m.date) : 'No date'}</span>
                <button type="button" className="po-ms-name" onClick={() => onOpenItem(m.itemId)}>
                  {m.key ? <span className="task-key">{m.key}</span> : null} {m.name}
                  <span className="po-ms-group">{m.groupName}</span>
                </button>
                <span className={`badge ${state === 'done' ? 'success' : state === 'late' ? 'danger' : state === 'soon' ? 'warning' : ''}`}>
                  {state === 'done' ? 'Done' : state === 'late' ? 'Overdue' : state === 'nodate' ? 'No date' : state === 'soon' ? `In ${daysBetween(today, m.date!)} days` : 'Upcoming'}
                </span>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="po-empty">No milestones yet. A milestone is a task with a date and no duration, such as design approval or handover.{canAdd ? ' ' : ''}{canAdd ? <button type="button" className="po-link" onClick={onAdd}>Add the first one</button> : null}</p>
      )}
    </Card>
  );
}

// ------------------------------------------------------------------ details

function DetailsCard({ overview, canEdit, members, nameOf, save }: { overview: Overview; canEdit: boolean; members: BoardBundle['members']; nameOf: (id: string | null) => string; save: (o: Overview, done?: string) => Promise<boolean> }) {
  const [editing, setEditing] = useState(false);
  const [f, setF] = useState(overview);
  const start = () => {
    setF(overview);
    setEditing(true);
  };
  const c = overview.clientCoordinator;
  const rows: [string, ReactNode][] = [
    ['Client', overview.client],
    ['Client coordinator', c.name ? (
      <span className="po-contact">
        <span>{c.name}{c.role ? <span className="muted">, {c.role}</span> : null}</span>
        {c.email ? <a href={`mailto:${c.email}`}><Icon name="mail" size={12} /> {c.email}</a> : null}
        {c.phone ? <a href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}><Icon name="phone" size={12} /> {c.phone}</a> : null}
      </span>
    ) : ''],
    ['Project manager', nameOf(overview.managerId)],
    ['Health', <span key="h" className={`po-health sm h-${overview.health}`}>{HEALTH_LABELS[overview.health]}</span>],
    ['Start', fmtDate(overview.startDate)],
    ['Target finish', fmtDate(overview.targetDate)],
    ['Reference', overview.reference],
    ['Location', overview.location],
    ...overview.fields.map((x): [string, ReactNode] => [x.label, x.value ? <RichView key={x.id} doc={x.value} className="po-dd-rich" /> : '']),
  ];
  const setC = (k: keyof Overview['clientCoordinator'], v: string) => setF({ ...f, clientCoordinator: { ...f.clientCoordinator, [k]: v } });
  const setField = (id: string, patchF: Partial<CustomField>) => setF({ ...f, fields: f.fields.map((x) => (x.id === id ? { ...x, ...patchF } : x)) });
  return (
    <Card title="Project details" icon="info" actions={canEdit && !editing ? <button type="button" className="btn ghost sm" onClick={start}><Icon name="edit" size={14} /> Edit</button> : null}>
      {editing ? (
        <form
          className="po-details-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (f.startDate && f.targetDate && f.targetDate < f.startDate) return;
            if (await save({ ...f, fields: f.fields.filter((x) => x.label.trim()) }, 'Project details saved')) setEditing(false);
          }}
        >
          <Input id="pd-client" label="Client" value={f.client} onChange={(v) => setF({ ...f, client: v })} placeholder="The client's company or organisation" />
          <fieldset className="po-fieldset">
            <legend>Client coordinator</legend>
            <Input id="pd-cc-name" label="Name" value={f.clientCoordinator.name} onChange={(v) => setC('name', v)} />
            <Input id="pd-cc-role" label="Role" value={f.clientCoordinator.role} onChange={(v) => setC('role', v)} placeholder="For example site manager" />
            <Input id="pd-cc-email" label="Email" type="email" value={f.clientCoordinator.email} onChange={(v) => setC('email', v)} />
            <Input id="pd-cc-phone" label="Phone" type="tel" value={f.clientCoordinator.phone} onChange={(v) => setC('phone', v)} />
          </fieldset>
          <div className="field">
            <label htmlFor="pd-pm">Project manager</label>
            <select id="pd-pm" className="select" value={f.managerId ?? ''} onChange={(e) => setF({ ...f, managerId: e.target.value || null })}>
              <option value="">Not set</option>
              {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="pd-health">Health</label>
            <select id="pd-health" className="select" value={f.health} onChange={(e) => setF({ ...f, health: e.target.value as Overview['health'] })}>
              {HEALTH.map((h) => <option key={h} value={h}>{HEALTH_LABELS[h]}</option>)}
            </select>
          </div>
          <div className="po-two">
            <Input id="pd-start" label="Start" type="date" value={f.startDate ?? ''} onChange={(v) => setF({ ...f, startDate: v || null })} />
            <Input id="pd-target" label="Target finish" type="date" value={f.targetDate ?? ''} onChange={(v) => setF({ ...f, targetDate: v || null })} />
          </div>
          {f.startDate && f.targetDate && f.targetDate < f.startDate ? <p className="po-error" role="alert">The target finish is before the start.</p> : null}
          <Input id="pd-ref" label="Reference" value={f.reference} onChange={(v) => setF({ ...f, reference: v })} placeholder="Purchase order, contract or job number" />
          <Input id="pd-loc" label="Location" value={f.location} onChange={(v) => setF({ ...f, location: v })} placeholder="Site or address" />
          <fieldset className="po-fieldset">
            <legend>Other details</legend>
            {f.fields.map((x) => (
              <div key={x.id} className="po-custom">
                <label className="sr-only" htmlFor={`cf-l-${x.id}`}>Detail name</label>
                <input id={`cf-l-${x.id}`} className="input sm" value={x.label} placeholder="Name, for example Budget" maxLength={100} onChange={(e) => setField(x.id, { label: e.target.value })} />
                <RichEditor value={x.value} onChange={(d) => setField(x.id, { value: d })} label={`${x.label || 'Detail'}: value`} placeholder="Value" compact />
                <button type="button" className="btn ghost icon sm" aria-label={`Remove ${x.label || 'this detail'}`} onClick={() => setF({ ...f, fields: f.fields.filter((y) => y.id !== x.id) })}><Icon name="x" size={14} /></button>
              </div>
            ))}
            <button type="button" className="btn ghost sm" onClick={() => setF({ ...f, fields: [...f.fields, { id: uid(), label: '', value: null }] })}><Icon name="plus" size={14} /> Add a detail</button>
          </fieldset>
          <div className="po-form-actions">
            <button type="button" className="btn sm" onClick={() => setEditing(false)}>Cancel</button>
            <button type="submit" className="btn primary sm">Save</button>
          </div>
        </form>
      ) : (
        <dl className="po-dl">
          {rows.map(([k, v]) => (
            <div key={k} className="po-dl-row">
              <dt>{k}</dt>
              <dd>{v || <span className="po-unset">Not set</span>}</dd>
            </div>
          ))}
        </dl>
      )}
    </Card>
  );
}

function Input({ id, label, value, onChange, type = 'text', placeholder }: { id: string; label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="input" type={type} value={value} placeholder={placeholder} maxLength={type === 'email' ? 200 : 300} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

// ------------------------------------------------------------------ team

function TeamCard({ overview, canEdit, bundle, save }: { overview: Overview; canEdit: boolean; bundle: BoardBundle; save: (o: Overview, done?: string) => Promise<boolean> }) {
  const [adding, setAdding] = useState(false);
  const [who, setWho] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const team = overview.team;
  const members = bundle.members;
  const memberById = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
  const put = (next: TeamMember[], done?: string) => save({ ...overview, team: next }, done);
  const boardPeople = bundle.boardMembers.map((b) => b.userId).filter((id) => !team.some((t) => t.userId === id) && memberById.has(id));
  const add = async () => {
    const m = who && who !== 'other' ? memberById.get(who) : null;
    const entry: TeamMember = m ? { id: uid(), userId: m.id, name: m.name, role: role.trim() } : { id: uid(), userId: null, name: name.trim(), role: role.trim() };
    if (!entry.name) return;
    if (await put([...team, entry], `${entry.name} added to the team`)) {
      setWho('');
      setName('');
      setRole('');
      setAdding(false);
    }
  };
  return (
    <Card title="Team" icon="users" count={team.length || undefined} actions={canEdit && !adding ? <button type="button" className="btn ghost sm" onClick={() => setAdding(true)}><Icon name="plus" size={14} /> Add</button> : null}>
      {team.length ? (
        <ul className="po-team">
          {team.map((t) => {
            const m = t.userId ? memberById.get(t.userId) : null;
            return (
              <li key={t.id}>
                {m ? <Avatar id={m.id} name={m.name} url={m.avatarUrl} size="sm" /> : <span className="po-ext" aria-hidden="true"><Icon name="user" size={12} /></span>}
                <span className="po-team-who">
                  <span className="po-team-name">{m?.name ?? t.name}</span>
                  <span className="po-team-role">{t.role || (m ? 'Workspace member' : 'Outside the workspace')}</span>
                </span>
                {canEdit ? <button type="button" className="btn ghost icon sm" aria-label={`Remove ${m?.name ?? t.name} from the team`} onClick={() => void put(team.filter((x) => x.id !== t.id))}><Icon name="x" size={14} /></button> : null}
              </li>
            );
          })}
        </ul>
      ) : !adding ? (
        <p className="po-empty">No one on the team yet.</p>
      ) : null}
      {canEdit && boardPeople.length && !adding ? (
        <button type="button" className="btn sm po-add-all" onClick={() => void put([...team, ...boardPeople.map((id) => ({ id: uid(), userId: id, name: memberById.get(id)!.name, role: '' }))], 'Board members added to the team')}>
          <Icon name="users" size={14} /> Add the board's {boardPeople.length} member{boardPeople.length === 1 ? '' : 's'}
        </button>
      ) : null}
      {adding ? (
        <form className="po-team-add" onSubmit={(e) => { e.preventDefault(); void add(); }}>
          <div className="field">
            <label htmlFor="tm-who">Person</label>
            <select id="tm-who" className="select" value={who} onChange={(e) => setWho(e.target.value)} autoFocus>
              <option value="">Choose…</option>
              {members.filter((m) => !team.some((t) => t.userId === m.id)).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              <option value="other">Someone outside the workspace…</option>
            </select>
          </div>
          {who === 'other' ? <Input id="tm-name" label="Name" value={name} onChange={setName} placeholder="For example the client's engineer" /> : null}
          <Input id="tm-role" label="Role" value={role} onChange={setRole} placeholder="For example design lead" />
          <div className="po-form-actions">
            <button type="button" className="btn sm" onClick={() => setAdding(false)}>Cancel</button>
            <button type="submit" className="btn primary sm" disabled={!who || (who === 'other' && !name.trim())}>Add to team</button>
          </div>
        </form>
      ) : null}
    </Card>
  );
}

/** Marks or unmarks a task as a milestone (task menus). */
export async function setMilestone(itemId: string, on: boolean) {
  await post(`/items/${itemId}/milestone`, { milestone: on });
}

// ------------------------------------------------------------------ documents

interface DocRow {
  id: string;
  title: string;
  excerpt: string | null;
  createdByName: string;
  updatedAt: number;
  itemId: string | null;
}

const p = (text: string) => ({ type: 'paragraph', content: [{ type: 'text', text }] });
const h = (text: string, level = 2) => ({ type: 'heading', attrs: { level }, content: [{ type: 'text', text }] });
const bullets = (...items: string[]) => ({ type: 'bulletList', content: items.map((t) => ({ type: 'listItem', content: [p(t)] })) });

/** Starting points for a project's documents: headings only, written over by the team. */
const DOC_TEMPLATES: { key: string; label: string; icon: string; title: string; content: () => object[] }[] = [
  { key: 'blank', label: 'Blank document', icon: 'doc', title: 'Untitled', content: () => [{ type: 'paragraph' }] },
  { key: 'meeting', label: 'Meeting notes', icon: 'users', title: 'Meeting notes', content: () => [h('Attendees'), bullets(''), h('Agenda'), bullets(''), h('Decisions'), bullets(''), h('Actions'), { type: 'taskList', content: [{ type: 'taskItem', attrs: { checked: false }, content: [p('Action, owner, due date')] }] }] },
  { key: 'requirements', label: 'Requirements', icon: 'checkSquare', title: 'Requirements', content: () => [h('Background'), p(''), h('Requirements'), bullets(''), h('Assumptions'), bullets(''), h('Acceptance criteria'), bullets('')] },
  { key: 'decisions', label: 'Decision log', icon: 'flag', title: 'Decision log', content: () => [p('One entry per decision: the date, what was decided, who decided and why.'), h('Decisions'), bullets('')] },
  { key: 'risks', label: 'Risks and issues', icon: 'alert', title: 'Risks and issues', content: () => [h('Risks'), bullets('Risk, likelihood, impact, owner, response'), h('Issues'), bullets('Issue, owner, action, due date')] },
];

function DocumentsCard({ bundle, canCreate }: { bundle: BoardBundle; canCreate: boolean }) {
  const wsId = bundle.board.workspaceId;
  const boardId = bundle.board.id;
  const navigate = useNavigate();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const q = useQuery({ queryKey: ['project-docs', boardId], queryFn: () => get<DocRow[]>(`/workspaces/${wsId}/documents?boardId=${encodeURIComponent(boardId)}`) });
  const docs = (q.data ?? []).filter((x) => !x.itemId);
  const taskDocs = (q.data ?? []).length - docs.length;
  const create = async (t: (typeof DOC_TEMPLATES)[number]) => {
    setBusy(true);
    try {
      const doc = await post<{ id: string }>(`/workspaces/${wsId}/documents`, { title: t.key === 'blank' ? 'Untitled' : `${bundle.board.name}: ${t.title}`.slice(0, 300), boardId, content: { type: 'doc', content: t.content() } });
      navigate(`/w/${wsId}/docs/${doc.id}`);
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card
      title="Documents"
      icon="file"
      count={docs.length || undefined}
      actions={canCreate ? (
        <Dropdown label="New document" width={220} align="end" trigger={(open, ref) => <button ref={ref} type="button" className="btn ghost sm" disabled={busy} onClick={open}><Icon name="plus" size={14} /> New document</button>}>
          {(close) => <>{DOC_TEMPLATES.map((t) => <MenuItem key={t.key} icon={t.icon} onClick={() => { close(); void create(t); }}>{t.label}</MenuItem>)}</>}
        </Dropdown>
      ) : null}
    >
      {q.isLoading ? <p className="po-empty">Loading…</p> : q.error ? <p className="po-error">{errorMessage(q.error)}</p> : docs.length ? (
        <ul className="po-docs">
          {docs.map((x) => (
            <li key={x.id}>
              <Link to={`/w/${wsId}/docs/${x.id}`}>
                <span className="po-doc-icon" aria-hidden="true"><Icon name="doc" size={16} /></span>
                <span className="po-doc-main">
                  <span className="po-doc-title">{x.title}</span>
                  <span className="po-doc-excerpt">By {x.createdByName}</span>
                </span>
                <span className="po-doc-meta">{new Date(x.updatedAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="po-empty">No documents for this project yet: meeting notes, requirements, decisions and risks can live here, beside the tasks.{canCreate ? ' Use New document to start one.' : ''}</p>
      )}
      {taskDocs ? <p className="po-updated">{taskDocs} more document{taskDocs === 1 ? ' is' : 's are'} linked to tasks of this board: open them from their task.</p> : null}
    </Card>
  );
}
