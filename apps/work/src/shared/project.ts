// A board treated as a project: its overview (summary, client, the client's coordinator, team, goal, dates, health and
// any other details), its scope (each item agreed or not agreed) and its milestones (tasks marked as milestones on the
// board). Shared by the server, which keeps one record per board (board_projects), and the screens. The summary, goal,
// scope items and their notes, and the other details' values are rich text (shared/rich-text.ts); names, contacts and
// dates are plain.
import { sanitizeRich, type RichDoc } from './rich-text';

export type { RichDoc } from './rich-text';

export const HEALTH = ['not_started', 'on_track', 'at_risk', 'off_track', 'on_hold', 'completed'] as const;
export type Health = (typeof HEALTH)[number];
export const HEALTH_LABELS: Record<Health, string> = {
  not_started: 'Not started',
  on_track: 'On track',
  at_risk: 'At risk',
  off_track: 'Off track',
  on_hold: 'On hold',
  completed: 'Completed',
};

export const SCOPE_STATUS = ['agreed', 'not_agreed'] as const;
export type ScopeStatus = (typeof SCOPE_STATUS)[number];
export const SCOPE_LABELS: Record<ScopeStatus, string> = { agreed: 'Agreed', not_agreed: 'Not agreed' };

export interface Contact {
  name: string;
  role: string;
  email: string;
  phone: string;
}

export interface TeamMember {
  id: string;
  /** A member of the workspace, or null for someone outside it (a subcontractor, the client's engineer). */
  userId: string | null;
  name: string;
  role: string;
}

export interface CustomField {
  id: string;
  label: string;
  value: RichDoc | null;
}

export interface ScopeItem {
  id: string;
  text: RichDoc;
  status: ScopeStatus;
  note: RichDoc | null;
  /** Who last set the status, and when (milliseconds). */
  changedBy: string | null;
  changedAt: number | null;
}

export interface ProjectOverview {
  summary: RichDoc | null;
  goal: RichDoc | null;
  client: string;
  clientCoordinator: Contact;
  managerId: string | null;
  health: Health;
  startDate: string | null;
  targetDate: string | null;
  reference: string;
  location: string;
  team: TeamMember[];
  fields: CustomField[];
  scope: ScopeItem[];
}

export interface MilestoneDTO {
  itemId: string;
  key: string | null;
  name: string;
  groupName: string;
  date: string | null;
  done: boolean;
}

export interface ProjectDTO {
  overview: ProjectOverview;
  version: number;
  updatedAt: number | null;
  updatedBy: string | null;
  milestones: MilestoneDTO[];
  stats: { tasks: number; done: number; overdue: number };
  canEdit: boolean;
  canCreateTasks: boolean;
}

export const LIMITS = { text: 300, summary: 8000, goal: 4000, note: 1000, scope: 300, team: 100, fields: 50 } as const;

export const emptyOverview = (): ProjectOverview => ({
  summary: null,
  goal: null,
  client: '',
  clientCoordinator: { name: '', role: '', email: '', phone: '' },
  managerId: null,
  health: 'not_started',
  startDate: null,
  targetDate: null,
  reference: '',
  location: '',
  team: [],
  fields: [],
  scope: [],
});

const s = (v: unknown, max: number = LIMITS.text): string => (typeof v === 'string' ? v.replace(/\r\n/g, '\n').trim().slice(0, max) : '');
const isoDate = (v: unknown): string | null => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) ? v : null);
const id = (v: unknown): string => (typeof v === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(v) ? v : Math.random().toString(36).slice(2, 12));
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** Any stored or submitted value made into a valid overview: unknown keys dropped, text trimmed and cut to its limit. */
export function sanitizeOverview(input: unknown): ProjectOverview {
  const o = obj(input);
  const c = obj(o.clientCoordinator);
  const health = HEALTH.includes(o.health as Health) ? (o.health as Health) : 'not_started';
  const seen = new Set<string>();
  const unique = (raw: unknown) => {
    let v = id(raw);
    while (seen.has(v)) v = id(undefined);
    seen.add(v);
    return v;
  };
  return {
    summary: sanitizeRich(o.summary, LIMITS.summary),
    goal: sanitizeRich(o.goal, LIMITS.goal),
    client: s(o.client),
    clientCoordinator: { name: s(c.name), role: s(c.role), email: s(c.email, 200), phone: s(c.phone, 60) },
    managerId: typeof o.managerId === 'string' && o.managerId ? o.managerId.slice(0, 64) : null,
    health,
    startDate: isoDate(o.startDate),
    targetDate: isoDate(o.targetDate),
    reference: s(o.reference),
    location: s(o.location),
    team: arr(o.team)
      .slice(0, LIMITS.team)
      .map((t) => obj(t))
      .map((t) => ({ id: unique(t.id), userId: typeof t.userId === 'string' && t.userId ? t.userId.slice(0, 64) : null, name: s(t.name), role: s(t.role) }))
      .filter((t) => t.userId || t.name),
    fields: arr(o.fields)
      .slice(0, LIMITS.fields)
      .map((f) => obj(f))
      .map((f) => ({ id: unique(f.id), label: s(f.label, 100), value: sanitizeRich(f.value, 4000) }))
      .filter((f) => f.label),
    scope: arr(o.scope)
      .slice(0, LIMITS.scope)
      .map((x) => obj(x))
      .map((x) => ({
        id: unique(x.id),
        text: sanitizeRich(x.text, 4000),
        status: x.status === 'agreed' ? ('agreed' as const) : ('not_agreed' as const),
        note: sanitizeRich(x.note, LIMITS.note),
        changedBy: typeof x.changedBy === 'string' ? x.changedBy.slice(0, 64) : null,
        changedAt: typeof x.changedAt === 'number' && Number.isFinite(x.changedAt) ? x.changedAt : null,
      }))
      .filter((x): x is ScopeItem => !!x.text),
  };
}
