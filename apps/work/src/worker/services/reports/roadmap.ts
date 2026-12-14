// Section C's graphics (owner, 13 Dec 2026: "this style in boards ... to generate with the data it got"): the project
// overview dashboard and the high-level roadmap, drawn in every format from the board's own records.
//
// The roadmap has one bar per group of the board, from the earliest start to the latest finish of its tasks (the
// timeline column's start and end, or the due date), and one diamond per milestone on its date. Nothing is estimated:
// a group or milestone without dates is counted as not scheduled. The dashboard's figures are the Overview's scope
// (agreed and not agreed), the milestones, the task counts and completion, and the roadmap's span.

import { diffDays, isIsoDate } from '../../../shared/dates';
import { isHexColor } from '../../../shared/workspace-colors';
import type { ReportData, TaskRow } from './build';

export const ROADMAP_LIMIT = 40;

export interface RoadmapBar {
  group: string;
  color: string;
  start: string;
  end: string;
  assignedStart?: string | null;
  assignedFinish?: string | null;
  tasks: number;
  done: number;
}

export interface RoadmapMilestone {
  key: string | null;
  name: string;
  group: string;
  date: string;
  done: boolean;
}

export interface ProjectRoadmap {
  /** Exact earliest and latest assigned dates. Null when nothing on the board has a date. */
  start: string | null;
  end: string | null;
  weeks: number;
  /** The report's status date, marked on the chart when it falls inside it. */
  statusDate: string;
  bars: RoadmapBar[];
  milestones: RoadmapMilestone[];
  /** Groups with tasks but no dates, and milestones without a date: listed under the chart, never drawn. */
  unscheduledGroups: string[];
  undatedMilestones: number;
  truncated: boolean;
}

interface RoadmapTask {
  groupId: string;
  row: TaskRow;
  start: string | null;
}

/** Builds the roadmap from the report's top-level tasks at the end of the period. */
export function buildRoadmap(input: {
  groups: { id: string; name: string; color: string | null; archived_at: number | null }[];
  tasks: RoadmapTask[];
  statusDate: string;
  projectStart: string | null;
  targetFinish: string | null;
}): ProjectRoadmap {
  const active = new Set(input.groups.filter(g => !g.archived_at).map(g => g.id));
  const valid = (date: string | null) => date && isIsoDate(date) && new Date(date.slice(0, 10) + 'T00:00:00Z').toISOString().slice(0, 10) === date.slice(0, 10) ? date.slice(0, 10) : null;
  const tasks = input.tasks.filter(t => active.has(t.groupId)).map(t => {
    const start = valid(t.start);
    const due = valid(t.row.due);
    const reversed = start && due && due < start;
    return { ...t, start: reversed ? null : start, row: { ...t.row, due: reversed ? null : due } };
  });
  const bars: RoadmapBar[] = [];
  const unscheduledGroups: string[] = [];
  for (const g of input.groups) {
    if (g.archived_at) continue;
    const ts = tasks.filter((t) => t.groupId === g.id);
    if (!ts.length) continue;
    let start: string | null = null;
    let end: string | null = null;
    for (const t of ts) {
      const s = t.start ?? t.row.due;
      const e = t.row.due ?? t.start;
      if (s && (!start || s < start)) start = s;
      if (e && (!end || e > end)) end = e;
    }
    if (!start || !end) {
      unscheduledGroups.push(g.name);
      continue;
    }
    const starts = ts.flatMap(t => t.start ? [t.start] : []).sort();
    const finishes = ts.flatMap(t => t.row.due ? [t.row.due] : []).sort();
    bars.push({ assignedStart: starts[0] ?? null, assignedFinish: finishes[finishes.length - 1] ?? null, group: g.name, color: isHexColor(g.color) ? g.color : '#234ed8', start, end: end < start ? start : end, tasks: ts.length, done: ts.filter((t) => t.row.statusClass === 'done').length });
  }
  const dated = tasks.filter((t) => t.row.milestone && t.row.due);
  const milestones: RoadmapMilestone[] = dated
    .map((t) => ({ key: t.row.key, name: t.row.name, group: t.row.group, date: t.row.due!, done: t.row.statusClass === 'done' }))
    .sort((a, b) => (a.date === b.date ? (a.key ?? a.name).localeCompare(b.key ?? b.name) : a.date < b.date ? -1 : 1));
  const undatedMilestones = tasks.filter((t) => t.row.milestone && !t.row.due).length;

  const dates = [...bars.flatMap((b) => [b.start, b.end]), ...milestones.map((m) => m.date)].filter((d): d is string => !!d && /^\d{4}-\d{2}-\d{2}$/.test(d));
  const truncated = bars.length > ROADMAP_LIMIT || milestones.length > ROADMAP_LIMIT;
  if (!bars.length && !milestones.length) {
    return { start: null, end: null, weeks: 0, statusDate: input.statusDate, bars: [], milestones: [], unscheduledGroups, undatedMilestones, truncated: false };
  }
  const min = dates.reduce((a, b) => (b < a ? b : a));
  const max = dates.reduce((a, b) => (b > a ? b : a));
  const start = min;
  const weeks = Math.max(1, Math.ceil((diffDays(start, max) + 1) / 7));
  return {
    start,
    end: max,
    weeks,
    statusDate: input.statusDate,
    bars: bars.slice(0, ROADMAP_LIMIT),
    milestones: milestones.slice(0, ROADMAP_LIMIT),
    unscheduledGroups,
    undatedMilestones,
    truncated,
  };
}

/** Position of a date on the roadmap, in weeks from its start (a date covers its whole day). */
export function weekPos(rm: ProjectRoadmap, date: string, endOfDay = false): number {
  if (!rm.start) return 0;
  return (diffDays(rm.start, date) + (endOfDay ? 1 : 0)) / 7;
}

/** Month boundaries inside the roadmap, as week positions and labels (Jan 2027, then Feb, Mar...). */
export function monthTicks(rm: ProjectRoadmap): { pos: number; label: string }[] {
  if (!rm.start || !rm.end) return [];
  const out: { pos: number; label: string }[] = [];
  let d = rm.start.slice(0, 8) + '01';
  let first = true;
  while (d <= rm.end) {
    const pos = Math.max(0, weekPos(rm, d));
    const [y, m] = d.split('-').map(Number);
    const name = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-AU', { month: 'short', timeZone: 'UTC' });
    out.push({ pos, label: first || m === 1 ? `${name} ${y}` : name });
    first = false;
    d = `${m === 12 ? y + 1 : y}-${String(m === 12 ? 1 : m + 1).padStart(2, '0')}-01`;
  }
  return out;
}

export type Tone = 'navy' | 'green' | 'amber' | 'red';

export interface DashboardTile {
  label: string;
  value: string;
  sub: string;
  tone: Tone;
}

export interface OverviewDashboard {
  tiles: DashboardTile[];
  scope: { agreed: number; notAgreed: number; percent: number } | null;
  progress: { done: number; total: number; percent: number };
  facts: { label: string; value: string }[];
}

function day(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function month(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-AU', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** The dashboard's figures, all from the report's own data. */
export function overviewDashboard(r: ReportData): OverviewDashboard {
  const o = r.overview;
  const rm = r.roadmap;
  const scopeAgreed = r.project?.scope.agreed.length ?? 0;
  const scopeOpen = r.project?.scope.notAgreed.length ?? 0;
  const scopeTotal = scopeAgreed + scopeOpen;
  const ms = rm?.milestones ?? [];
  const msDone = o.milestones.filter((m) => m.statusClass === 'done').length;
  const next = ms.find((m) => !m.done && m.date >= r.meta.period.end) ?? ms.find((m) => !m.done);
  const last = ms.length ? ms[ms.length - 1] : null;
  const span = rm?.start && rm.end;
  const tiles: DashboardTile[] = [
    { label: 'Scope items', value: String(scopeTotal), sub: scopeTotal ? 'on the project Overview' : 'none recorded yet', tone: 'navy' },
    { label: 'Agreed in principle', value: String(scopeAgreed), sub: 'agreed scope', tone: 'green' },
    { label: 'Pending agreement', value: String(scopeOpen), sub: 'not agreed yet', tone: scopeOpen ? 'amber' : 'navy' },
    { label: 'Milestones', value: String(o.milestones.length), sub: `${msDone} done`, tone: 'navy' },
    { label: 'Tasks', value: String(o.total), sub: `${o.completed} completed`, tone: 'navy' },
    { label: 'Scheduled span', value: span ? `${rm!.weeks} wks` : 'Not set', sub: span ? `${month(rm!.start!)} to ${month(rm!.end!)}` : 'no dated tasks', tone: 'navy' },
    { label: 'Next milestone', value: next ? day(next.date).replace(/ \d{4}$/, '') : 'None', sub: next ? `${next.key ? `${next.key} ` : ''}${next.name}` : 'none scheduled', tone: next ? 'navy' : 'amber' },
    { label: 'Final milestone', value: last ? day(last.date).replace(/ \d{4}$/, '') : 'None', sub: last ? last.name : 'none scheduled', tone: 'navy' },
  ];
  const facts: { label: string; value: string }[] = [
    { label: 'Client', value: r.project?.client || 'Not recorded' },
    { label: 'Status (calculated)', value: r.summary.status.label },
    { label: 'Health (team’s assessment)', value: r.project?.healthLabel ?? 'Not recorded' },
    { label: 'Target finish', value: r.project?.targetDate ? day(r.project.targetDate) : 'Not set' },
  ];
  return {
    tiles,
    scope: scopeTotal ? { agreed: scopeAgreed, notAgreed: scopeOpen, percent: Math.round((scopeAgreed / scopeTotal) * 1000) / 10 } : null,
    progress: { done: o.completed, total: o.total, percent: o.percent },
    facts,
  };
}

export const ROADMAP_NOTE =
  'Each bar runs from the earliest start to the latest finish recorded on its group’s tasks (timeline or due date); diamonds are milestones on their dates, filled when done. A single recorded date is a point in time. Undated work has no bar.';
