// A board as a project (docs/projects/project-overview.md): its overview and scope (one record per board,
// board_projects), its milestones (the board's tasks marked as milestones in task_schedules), and tasks imported from a
// list written by an AI assistant or by hand (parsed on the screen by shared/task-import.ts, made here through the
// normal item service, so values are validated, activity is recorded and automations run).
//
//   GET   /boards/:id/overview           overview, milestones and task counts (anyone who can open the board)
//   PATCH /boards/:id/overview           change the overview and scope {overview, version} (edit access)
//   POST  /boards/:id/milestones         add a milestone {name, date, groupId?} (create tasks)
//   POST  /items/:id/milestone           mark or unmark a task as a milestone {milestone, date?} (edit the task)
//   POST  /boards/:id/import             make tasks {tasks: ImportTask[], groupId?} (create tasks)

import { Hono, type Context } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, badRequest, body, newId, now, parseJson } from '../lib/util';
import { requireProject, requireTask } from '../services/access';
import { activityStmt } from '../services/audit';
import { svcFromContext } from '../services/context';
import { createItem, updateItem } from '../services/item-ops';
import { loadColumns } from '../services/mappers';
import type { ItemRow } from '../services/permissions';
import { broadcast } from '../realtime/board-room';
import { PALETTE, labelsOf } from '../../shared/columns';
import { emptyOverview, sanitizeOverview, type MilestoneDTO, type ProjectDTO } from '../../shared/project';
import { IMPORT_MAX_SUBTASKS, IMPORT_MAX_TASKS } from '../../shared/task-import';
import { positionBetween } from '../../shared/items';
import type { ColumnDTO } from '../../shared/types';

export const projectRoutes = new Hono<AppEnv>();

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected a date (YYYY-MM-DD)');

interface ProjectRow {
  data_json: string;
  version: number;
  updated_by: string | null;
  updated_at: number;
  updated_by_name: string | null;
}

/** The board's planned-date columns: its timeline (start and finish) and its due date, as the schedule reads them. */
export function dateColumns(columns: ColumnDTO[], settingsJson: string) {
  const settings = parseJson<{ schedule?: { timelineColumnId?: string } }>(settingsJson, {});
  const timeline = columns.find((c) => c.type === 'timeline' && c.id === settings.schedule?.timelineColumnId) ?? columns.find((c) => c.type === 'timeline') ?? null;
  const due = columns.find((c) => c.type === 'date' && /^(due|due date|deadline|finish|end date|date)$/i.test(c.title.trim())) ?? columns.find((c) => c.type === 'date') ?? null;
  return { timeline, due };
}

/** A milestone's date as the board holds it: the timeline's finish, else the due date. */
export function milestoneDate(values: Record<string, unknown>, cols: ReturnType<typeof dateColumns>): string | null {
  const tl = cols.timeline ? (values[cols.timeline.id] as { end?: string } | undefined) : undefined;
  if (tl && typeof tl.end === 'string') return tl.end;
  const d = cols.due ? values[cols.due.id] : undefined;
  return typeof d === 'string' ? d.slice(0, 10) : null;
}

/** The values that put a task on a date: a one-day timeline and the due date, where the board has them. */
function dateValues(cols: ReturnType<typeof dateColumns>, date: string | null, start: string | null = null): Record<string, unknown> {
  const v: Record<string, unknown> = {};
  if (cols.timeline && (date || start)) v[cols.timeline.id] = { start: start ?? date, end: date ?? start };
  if (cols.due && date) v[cols.due.id] = date;
  return v;
}

function milestoneStmt(db: D1Database, itemId: string, boardId: string, on: boolean, userId: string) {
  return db
    .prepare(
      `INSERT INTO task_schedules (item_id, board_id, duration_minutes, milestone, updated_by, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)
       ON CONFLICT(item_id) DO UPDATE SET milestone = ?4, duration_minutes = CASE WHEN ?4 = 1 THEN 0 ELSE duration_minutes END, updated_by = ?5, updated_at = ?6`,
    )
    .bind(itemId, boardId, on ? 0 : null, on ? 1 : 0, userId, now());
}

function rt(c: Context<AppEnv, any, any>, boardId: string, kind: string) {
  try {
    c.executionCtx.waitUntil(broadcast(c.env, boardId, { kind, actorId: c.get('user').id }));
  } catch {
    // no execution context (tests): nothing to tell
  }
}

async function projectDTO(db: D1Database, board: { id: string; settings_json: string }, caps: { level: string; createTasks: boolean }): Promise<ProjectDTO> {
  const row = await db
    .prepare('SELECT p.data_json, p.version, p.updated_by, p.updated_at, u.name AS updated_by_name FROM board_projects p LEFT JOIN users u ON u.id = p.updated_by WHERE p.board_id = ?')
    .bind(board.id)
    .first<ProjectRow>();
  const columns = await loadColumns(db, board.id);
  const cols = dateColumns(columns, board.settings_json);
  const ms = await db
    .prepare(
      `SELECT i.id, i.name, i.task_key, i.values_json, i.completed_at, g.name AS group_name FROM task_schedules s JOIN items i ON i.id = s.item_id JOIN groups g ON g.id = i.group_id
        WHERE s.board_id = ? AND s.milestone = 1 AND i.board_id = s.board_id AND i.archived_at IS NULL LIMIT 500`,
    )
    .bind(board.id)
    .all<{ id: string; name: string; task_key: string | null; values_json: string; completed_at: number | null; group_name: string }>();
  const milestones: MilestoneDTO[] = ms.results
    .map((r) => ({ itemId: r.id, key: r.task_key, name: r.name, groupName: r.group_name, date: milestoneDate(parseJson(r.values_json, {}), cols), done: r.completed_at != null }))
    .sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999') || a.name.localeCompare(b.name));
  const today = new Date().toISOString().slice(0, 10);
  const items = await db.prepare('SELECT values_json, completed_at FROM items WHERE board_id = ? AND archived_at IS NULL AND parent_item_id IS NULL LIMIT 20000').bind(board.id).all<{ values_json: string; completed_at: number | null }>();
  let overdue = 0;
  for (const it of items.results) {
    if (it.completed_at != null) continue;
    const d = milestoneDate(parseJson(it.values_json, {}), cols);
    if (d && d < today) overdue++;
  }
  return {
    overview: row ? sanitizeOverview(parseJson(row.data_json, {})) : emptyOverview(),
    version: row?.version ?? 0,
    updatedAt: row?.updated_at ?? null,
    updatedBy: row?.updated_by_name ?? null,
    milestones,
    stats: { tasks: items.results.length, done: items.results.filter((i) => i.completed_at != null).length, overdue },
    canEdit: caps.level !== 'view',
    canCreateTasks: caps.createTasks,
  };
}

projectRoutes.get('/boards/:id/overview', async (c) => {
  const p = await requireProject(c.env.DB, c.req.param('id'), c.get('user').id, 'view');
  return c.json(await projectDTO(c.env.DB, p.board, p.caps));
});

projectRoutes.patch('/boards/:id/overview', async (c) => {
  const user = c.get('user');
  const p = await requireProject(c.env.DB, c.req.param('id'), user.id, 'edit');
  const input = await body(c, z.object({ overview: z.record(z.string(), z.unknown()), version: z.number().int().min(0) }));
  if (JSON.stringify(input.overview).length > 400_000) throw badRequest('The overview is too long');
  const db = c.env.DB;
  const cur = await db.prepare('SELECT data_json, version FROM board_projects WHERE board_id = ?').bind(p.board.id).first<{ data_json: string; version: number }>();
  if ((cur?.version ?? 0) !== input.version) throw new HttpError(409, 'Someone else changed this overview at the same time: it has been reloaded, so make your change again');
  const before = cur ? sanitizeOverview(parseJson(cur.data_json, {})) : emptyOverview();
  const next = sanitizeOverview(input.overview);
  // the project manager and the team's people must be members of the workspace
  const ids = [next.managerId, ...next.team.map((t) => t.userId)].filter((x): x is string => !!x);
  if (ids.length) {
    const found = await db
      .prepare(`SELECT user_id FROM workspace_members WHERE workspace_id = ? AND status = 'active' AND user_id IN (${ids.map(() => '?').join(',')})`)
      .bind(p.board.workspace_id, ...ids)
      .all<{ user_id: string }>();
    const ok = new Set(found.results.map((r) => r.user_id));
    if (next.managerId && !ok.has(next.managerId)) throw badRequest('The project manager must be a member of this workspace');
    for (const t of next.team) if (t.userId && !ok.has(t.userId)) throw badRequest(`${t.name || 'A team member'} is not a member of this workspace: add them by name instead`);
  }
  // who changed a scope item's status, and when, is set here, never taken from the request
  const was = new Map(before.scope.map((s) => [s.id, s]));
  const t = now();
  for (const s of next.scope) {
    const old = was.get(s.id);
    if (!old || old.status !== s.status) {
      s.changedBy = user.id;
      s.changedAt = t;
    } else {
      s.changedBy = old.changedBy;
      s.changedAt = old.changedAt;
    }
  }
  const changed = (Object.keys(next) as (keyof typeof next)[]).filter((k) => JSON.stringify(next[k]) !== JSON.stringify(before[k]));
  const version = (cur?.version ?? 0) + 1;
  const res = await db.batch([
    cur
      ? db.prepare('UPDATE board_projects SET data_json = ?, version = ?, updated_by = ?, updated_at = ? WHERE board_id = ? AND version = ?').bind(JSON.stringify(next), version, user.id, t, p.board.id, input.version)
      : db.prepare('INSERT INTO board_projects (board_id, workspace_id, data_json, version, updated_by, updated_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(board_id) DO NOTHING').bind(p.board.id, p.board.workspace_id, JSON.stringify(next), version, user.id, t),
    activityStmt(db, { workspaceId: p.board.workspace_id, boardId: p.board.id, actorId: user.id, action: 'project_overview_changed', newValue: { fields: changed } }),
  ]);
  if (!res[0].meta.changes) throw new HttpError(409, 'Someone else changed this overview at the same time: it has been reloaded, so make your change again');
  rt(c, p.board.id, 'project_changed');
  return c.json(await projectDTO(db, p.board, p.caps));
});

projectRoutes.post('/boards/:id/milestones', async (c) => {
  const user = c.get('user');
  const p = await requireProject(c.env.DB, c.req.param('id'), user.id, 'createTasks');
  if (p.board.archived_at) throw new HttpError(409, 'Board is archived. Restore it before editing.');
  const input = await body(c, z.object({ name: z.string().trim().min(1).max(500), date: isoDate.nullable().optional(), groupId: z.string().max(64).optional(), description: z.string().max(20000).optional() }));
  const db = c.env.DB;
  let columns = await loadColumns(db, p.board.id);
  let cols = dateColumns(columns, p.board.settings_json);
  if (input.date && !cols.timeline && !cols.due) {
    // somewhere to hold the date: a Timeline column, added by someone who manages the project
    if (p.caps.level !== 'manage') throw new HttpError(409, 'This board has no date or timeline column for the milestone’s date: ask someone who manages the project to add one, or add the milestone without a date');
    await addTimelineColumn(db, p.board, user.id);
    columns = await loadColumns(db, p.board.id);
    cols = dateColumns(columns, p.board.settings_json);
  }
  const svc = svcFromContext(c);
  const item = await createItem(svc, p.board, { name: input.name, groupId: input.groupId, description: input.description, values: dateValues(cols, input.date ?? null), position: 'bottom' }, columns);
  await db.batch([milestoneStmt(db, item.id, p.board.id, true, user.id), activityStmt(db, { workspaceId: p.board.workspace_id, boardId: p.board.id, itemId: item.id, actorId: user.id, action: 'milestone_added', newValue: { name: input.name, date: input.date ?? null } })]);
  rt(c, p.board.id, 'items_changed');
  return c.json({ id: item.id, name: item.name, date: input.date ?? null }, 201);
});

projectRoutes.post('/items/:id/milestone', async (c) => {
  const user = c.get('user');
  const t = await requireTask(c.env.DB, c.req.param('id'), user.id, 'edit');
  const input = await body(c, z.object({ milestone: z.boolean(), date: isoDate.nullable().optional() }));
  const db = c.env.DB;
  await db.batch([milestoneStmt(db, t.item.id, t.board.id, input.milestone, user.id), activityStmt(db, { workspaceId: t.board.workspace_id, boardId: t.board.id, itemId: t.item.id, actorId: user.id, action: input.milestone ? 'milestone_set' : 'milestone_cleared' })]);
  if (input.milestone && input.date) {
    const columns = await loadColumns(db, t.board.id);
    const values = dateValues(dateColumns(columns, t.board.settings_json), input.date);
    if (Object.keys(values).length) await updateItem(svcFromContext(c), t.board, t.item as ItemRow, { values }, columns);
  }
  rt(c, t.board.id, 'items_changed');
  return c.json({ ok: true });
});

const zImportTask = z.object({
  name: z.string().trim().min(1).max(500),
  description: z.string().max(20000).optional().default(''),
  group: z.string().trim().max(200).nullable().optional(),
  owner: z.string().trim().max(200).optional().default(''),
  start: isoDate.nullable().optional(),
  due: isoDate.nullable().optional(),
  milestone: z.boolean().optional().default(false),
  status: z.string().trim().max(100).optional().default(''),
  subtasks: z.array(z.string().trim().min(1).max(500)).max(IMPORT_MAX_SUBTASKS).optional().default([]),
});

projectRoutes.post('/boards/:id/import', async (c) => {
  const user = c.get('user');
  const p = await requireProject(c.env.DB, c.req.param('id'), user.id, 'createTasks');
  if (p.board.archived_at) throw new HttpError(409, 'Board is archived. Restore it before editing.');
  const input = await body(c, z.object({ tasks: z.array(zImportTask).min(1).max(IMPORT_MAX_TASKS), groupId: z.string().max(64).optional(), newGroups: z.boolean().optional().default(true) }));
  const db = c.env.DB;
  const count = await db.prepare('SELECT COUNT(*) AS n FROM items WHERE board_id = ?').bind(p.board.id).first<{ n: number }>();
  const adding = input.tasks.reduce((n, t) => n + 1 + t.subtasks.length, 0);
  if ((count?.n ?? 0) + adding > 20000) throw badRequest('This would take the board over its limit of 20,000 tasks');
  const columns = await loadColumns(db, p.board.id);
  const cols = dateColumns(columns, p.board.settings_json);
  const status = columns.find((col) => col.type === 'status') ?? null;
  const person = p.caps.assignTasks ? (columns.find((col) => col.type === 'person' || col.type === 'people') ?? null) : null;
  const members = await db
    .prepare("SELECT u.id, u.name, u.email FROM workspace_members m JOIN users u ON u.id = m.user_id WHERE m.workspace_id = ? AND m.status = 'active' LIMIT 5000")
    .bind(p.board.workspace_id)
    .all<{ id: string; name: string; email: string }>();
  const findPerson = (who: string): string | null => {
    const w = who.trim().toLowerCase().replace(/^@/, '');
    if (!w) return null;
    const exact = members.results.filter((m) => m.name.toLowerCase() === w || m.email.toLowerCase() === w);
    if (exact.length === 1) return exact[0].id;
    const first = members.results.filter((m) => m.name.toLowerCase().split(/\s+/)[0] === w);
    return first.length === 1 ? first[0].id : null;
  };
  const statusId = (text: string): string | null => {
    if (!status || !text) return null;
    const w = text.trim().toLowerCase();
    const labels = labelsOf(status);
    return labels.find((l) => l.label.toLowerCase() === w)?.id ?? labels.find((l) => (w === 'done' || w === 'complete' || w === 'completed') && l.done)?.id ?? null;
  };

  // groups by name: the board's own (any case), else new ones, in the order they appear; tasks with no group go to the
  // group chosen on the screen, else the board's first
  const groups = await db.prepare('SELECT id, name, position FROM groups WHERE board_id = ? ORDER BY position').bind(p.board.id).all<{ id: string; name: string; position: number }>();
  if (input.groupId && !groups.results.some((g) => g.id === input.groupId)) throw badRequest('Choose a group of this board');
  const byName = new Map(groups.results.map((g) => [g.name.trim().toLowerCase(), g.id]));
  const fallback = input.groupId ?? groups.results[0]?.id;
  let last = groups.results.at(-1)?.position ?? null;
  const svc = svcFromContext(c);
  const made = { tasks: 0, subtasks: 0, milestones: 0, groups: [] as string[] };
  const notes: string[] = [];
  const unmatchedOwners = new Set<string>();
  const unmatchedStatus = new Set<string>();
  for (const t of input.tasks) {
    let groupId: string | undefined = fallback;
    const gname = (t.group ?? '').trim();
    if (gname && input.newGroups) {
      const key = gname.toLowerCase();
      if (!byName.has(key)) {
        if (byName.size >= 200) throw badRequest('Group limit reached');
        const id = newId();
        last = positionBetween(last, null);
        await db.batch([
          db.prepare('INSERT INTO groups (id, workspace_id, board_id, name, color, position, description, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(id, p.board.workspace_id, p.board.id, gname.slice(0, 200), PALETTE[byName.size % PALETTE.length], last, '', now()),
          activityStmt(db, { workspaceId: p.board.workspace_id, boardId: p.board.id, actorId: user.id, action: 'group_created', newValue: gname }),
        ]);
        byName.set(key, id);
        made.groups.push(gname);
      }
      groupId = byName.get(key);
    }
    if (!groupId) {
      const id = newId();
      await db.prepare('INSERT INTO groups (id, workspace_id, board_id, name, color, position, description, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(id, p.board.workspace_id, p.board.id, 'Imported tasks', PALETTE[0], positionBetween(last, null), '', now()).run();
      byName.set('imported tasks', id);
      groupId = id;
    }
    const values: Record<string, unknown> = dateValues(cols, t.due ?? null, t.milestone ? null : (t.start ?? null));
    if (person && t.owner) {
      const owners = t.owner.split(/\s*(?:,|&|\band\b)\s*/).map(findPerson);
      const ids = owners.filter((x): x is string => !!x);
      if (ids.length) values[person.id] = person.type === 'people' ? [...new Set(ids)] : ids[0];
      if (owners.some((x) => !x)) unmatchedOwners.add(t.owner);
    }
    if (t.status) {
      const sid = statusId(t.status);
      if (sid) values[status!.id] = sid;
      else unmatchedStatus.add(t.status);
    }
    const item = await createItem(svc, p.board, { name: t.name, groupId, description: t.description, values, position: 'bottom' }, columns);
    made.tasks++;
    if (t.milestone) {
      await milestoneStmt(db, item.id, p.board.id, true, user.id).run();
      made.milestones++;
    }
    for (const s of t.subtasks) {
      await createItem(svc, p.board, { name: s, parentItemId: item.id, position: 'bottom' }, columns);
      made.subtasks++;
    }
  }
  if (unmatchedOwners.size) notes.push(`Not assigned (no one in the workspace by that name): ${[...unmatchedOwners].slice(0, 10).join(', ')}${unmatchedOwners.size > 10 ? '…' : ''}.`);
  if (input.tasks.some((t) => t.owner) && !person) notes.push(p.caps.assignTasks ? 'Owners were not set: this board has no person column.' : 'Owners were not set: your access does not include assigning tasks.');
  if (unmatchedStatus.size) notes.push(`Statuses not on this board were left empty: ${[...unmatchedStatus].slice(0, 10).join(', ')}.`);
  if (input.tasks.some((t) => t.start || t.due) && !cols.timeline && !cols.due) notes.push('Dates were not set: this board has no date or timeline column.');
  await activityStmt(db, { workspaceId: p.board.workspace_id, boardId: p.board.id, actorId: user.id, action: 'tasks_imported', newValue: { tasks: made.tasks, subtasks: made.subtasks, milestones: made.milestones } }).run();
  rt(c, p.board.id, 'items_changed');
  rt(c, p.board.id, 'groups_changed');
  return c.json({ ...made, notes }, 201);
});

async function addTimelineColumn(db: D1Database, board: { id: string; workspace_id: string }, userId: string) {
  const last = await db.prepare('SELECT MAX(position) AS hi, COUNT(*) AS n FROM columns WHERE board_id = ?').bind(board.id).first<{ hi: number | null; n: number }>();
  if ((last?.n ?? 0) >= 100) throw badRequest('Column limit reached');
  await db.batch([
    db.prepare("INSERT INTO columns (id, workspace_id, board_id, title, type, settings_json, position, width, hidden, required, description, created_at) VALUES (?, ?, ?, 'Timeline', 'timeline', '{}', ?, 180, 0, 0, '', ?)").bind(newId(), board.workspace_id, board.id, positionBetween(last?.hi ?? null, null), now()),
    activityStmt(db, { workspaceId: board.workspace_id, boardId: board.id, actorId: userId, action: 'column_created', newValue: { title: 'Timeline', type: 'timeline' } }),
  ]);
}
