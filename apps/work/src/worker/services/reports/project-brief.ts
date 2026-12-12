// The board's Overview (docs/projects/project-overview.md) in a project report: summary, goal, client and the client's
// coordinator, manager, health, dates, reference, location, other details, team, scope agreed and not agreed, and the
// project's documents. Read as it stands when the report is generated (the Overview keeps no history), and said so.
// Documents are listed by title only, and only those everyone in the workspace may open.

import { HEALTH_LABELS, sanitizeOverview, type Health } from '../../../shared/project';
import { parseJson } from '../../lib/util';
import { richOneLine, type RichDoc } from '../../../shared/rich-text';

export interface BriefScopeItem {
  text: RichDoc;
  note: RichDoc | null;
  /** Who last set its status and when (milliseconds), where recorded. */
  by: string | null;
  at: number | null;
}

export interface ProjectBrief {
  /** False when nobody has filled in the Overview yet. */
  recorded: boolean;
  summary: RichDoc | null;
  goal: RichDoc | null;
  client: string;
  clientCoordinator: { name: string; role: string; email: string; phone: string };
  manager: string | null;
  health: Health;
  healthLabel: string;
  startDate: string | null;
  targetDate: string | null;
  reference: string;
  location: string;
  fields: { label: string; value: RichDoc | null }[];
  team: { name: string; role: string; inWorkspace: boolean }[];
  scope: { agreed: BriefScopeItem[]; notAgreed: BriefScopeItem[] };
  documents: { title: string; author: string; updatedAt: number }[];
  updatedAt: number | null;
  updatedBy: string | null;
  note: string;
}

export async function loadProjectBrief(db: D1Database, board: { id: string; workspace_id: string }): Promise<ProjectBrief> {
  const [row, docs] = await Promise.all([
    db.prepare('SELECT p.data_json, p.updated_at, u.name AS updated_by FROM board_projects p LEFT JOIN users u ON u.id = p.updated_by WHERE p.board_id = ?').bind(board.id).first<{ data_json: string; updated_at: number; updated_by: string | null }>(),
    db
      .prepare("SELECT d.title, d.updated_at, u.name AS author FROM documents d JOIN users u ON u.id = d.created_by WHERE d.workspace_id = ? AND d.board_id = ? AND d.item_id IS NULL AND d.archived_at IS NULL AND d.visibility = 'workspace' ORDER BY d.updated_at DESC LIMIT 100")
      .bind(board.workspace_id, board.id)
      .all<{ title: string; updated_at: number; author: string }>(),
  ]);
  const o = sanitizeOverview(row ? parseJson(row.data_json, {}) : {});
  const ids = [o.managerId, ...o.team.map((t) => t.userId), ...o.scope.map((s) => s.changedBy)].filter((x): x is string => !!x);
  const names = new Map<string, string>();
  if (ids.length) {
    const uniq = [...new Set(ids)];
    const users = await db.prepare(`SELECT id, name FROM users WHERE id IN (${uniq.map(() => '?').join(',')})`).bind(...uniq).all<{ id: string; name: string }>();
    for (const u of users.results) names.set(u.id, u.name);
  }
  const item = (s: (typeof o.scope)[number]): BriefScopeItem => ({ text: s.text, note: s.note, by: s.changedBy ? (names.get(s.changedBy) ?? 'Former member') : null, at: s.changedAt });
  const recorded = !!row && !!(o.summary || o.goal || o.client || o.clientCoordinator.name || o.managerId || o.startDate || o.targetDate || o.reference || o.location || o.fields.length || o.team.length || o.scope.length || o.health !== 'not_started');
  return {
    recorded,
    summary: o.summary,
    goal: o.goal,
    client: o.client,
    clientCoordinator: o.clientCoordinator,
    manager: o.managerId ? (names.get(o.managerId) ?? 'Former member') : null,
    health: o.health,
    healthLabel: HEALTH_LABELS[o.health],
    startDate: o.startDate,
    targetDate: o.targetDate,
    reference: o.reference,
    location: o.location,
    fields: o.fields.map((f) => ({ label: f.label, value: f.value })),
    team: o.team.map((t) => ({ name: t.userId ? (names.get(t.userId) ?? t.name) : t.name, role: t.role, inWorkspace: !!t.userId })),
    scope: { agreed: o.scope.filter((s) => s.status === 'agreed').map(item), notAgreed: o.scope.filter((s) => s.status === 'not_agreed').map(item) },
    documents: docs.results.map((d) => ({ title: d.title, author: d.author, updatedAt: d.updated_at })),
    updatedAt: row?.updated_at ?? null,
    updatedBy: row?.updated_by ?? null,
    note: 'From the project’s Overview as it stands when this report was generated; the health is the project team’s own assessment.',
  };
}

/** The project details as label and value pairs, for every format. */
export function briefDetails(b: ProjectBrief, fmtDate: (d: string) => string): [string, string][] {
  const c = b.clientCoordinator;
  const coordinator = [c.name && `${c.name}${c.role ? `, ${c.role}` : ''}`, c.email, c.phone].filter(Boolean).join(' · ');
  return [
    ['Client', b.client],
    ['Client coordinator', coordinator],
    ['Project manager', b.manager ?? ''],
    ['Health (team’s assessment)', b.healthLabel],
    ['Start', b.startDate ? fmtDate(b.startDate) : ''],
    ['Target finish', b.targetDate ? fmtDate(b.targetDate) : ''],
    ['Reference', b.reference],
    ['Location', b.location],
    ...b.fields.map((f): [string, string] => [f.label, richOneLine(f.value)]),
  ].filter(([, v]) => v) as [string, string][];
}

/** 2026-12-12 as 12 Dec 2026. */
export function fmtIso(d: string): string {
  return new Date(`${d}T00:00:00Z`).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** Who set a scope item's status and when, as one line. */
export function scopeBy(s: BriefScopeItem, tz: string): string {
  if (!s.at) return '';
  const day = new Date(s.at).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: tz });
  return s.by ? `${s.by}, ${day}` : day;
}

/** The note under the brief: where it comes from and when it last changed. */
export function briefNote(b: ProjectBrief, fmtTime: (ms: number) => string): string {
  return `${b.note}${b.updatedAt ? ` Last changed ${fmtTime(b.updatedAt)}${b.updatedBy ? ` by ${b.updatedBy}` : ''}.` : ''}`;
}

export const BRIEF_EMPTY = 'The project’s Overview (summary, client, team, goal and scope) has not been filled in yet: open the board’s Overview tab to add it.';
