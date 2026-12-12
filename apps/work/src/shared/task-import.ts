// Tasks pasted or uploaded into a board: a list written by an AI assistant (Claude, ChatGPT) or by hand, read into tasks
// with their group, description, owner, dates, milestone mark, status and subtasks. The screen shows what was read before
// anything is made; the server makes the tasks (POST /boards/:id/import).
//
// Formats, worked out from the text:
//   - a Markdown table, or CSV / tab-separated text with a header row (Phase | Task | Description | Owner | Start | Due |
//     Milestone | Status | Subtasks; other common names for each are understood)
//   - JSON: an array of tasks, or { "groups": [{ "name", "tasks": [...] }] }
//   - an outline: headings (or a line ending in ":") for groups, bullets or numbers for tasks, indented bullets for
//     subtasks, indented text for a description; "Milestone:", "Owner: ...", "@name", "Due 2026-12-20", "Start ...",
//     "2026-12-01 to 2026-12-10" and "Status: ..." are read from a task's line.

export interface ImportTask {
  name: string;
  description: string;
  group: string | null;
  owner: string;
  start: string | null;
  due: string | null;
  milestone: boolean;
  status: string;
  subtasks: string[];
}

export interface ImportPlan {
  format: 'table' | 'csv' | 'json' | 'outline' | 'empty';
  tasks: ImportTask[];
  warnings: string[];
}

export const IMPORT_MAX_TASKS = 500;
export const IMPORT_MAX_SUBTASKS = 50;

/** What to ask an AI assistant for, so its answer pastes straight in. */
export const AI_PROMPT = `Write the tasks for this project as one Markdown table with these columns:
| Phase | Task | Description | Owner | Start | Due | Milestone | Subtasks |
Rules:
- Phase groups the tasks (for example Design, Procurement, Installation).
- Dates as YYYY-MM-DD. Leave a cell empty if you do not know it.
- Milestone is Yes for a milestone (a point in time with no duration: give its date under Due), otherwise empty.
- Owner is a person's name, as written in the project team.
- Subtasks separated by semicolons.
Answer with the table only.`;

type Field = 'name' | 'group' | 'description' | 'owner' | 'start' | 'due' | 'milestone' | 'status' | 'subtasks' | 'type';

const HEADERS: Record<Field, string[]> = {
  name: ['task', 'task name', 'name', 'title', 'activity', 'deliverable', 'item', 'work item', 'action', 'tasks', 'activity name'],
  group: ['phase', 'group', 'stage', 'workstream', 'work stream', 'section', 'category', 'epic', 'area', 'package', 'work package'],
  description: ['description', 'details', 'detail', 'notes', 'note', 'acceptance criteria', 'scope', 'comments'],
  owner: ['owner', 'assignee', 'assigned to', 'responsible', 'person', 'who', 'lead', 'resource'],
  start: ['start', 'start date', 'begin', 'from', 'planned start'],
  due: ['due', 'due date', 'end', 'end date', 'finish', 'finish date', 'deadline', 'target date', 'date', 'planned finish', 'target'],
  milestone: ['milestone', 'is milestone', 'milestone?'],
  status: ['status', 'state', 'progress'],
  subtasks: ['subtasks', 'sub-tasks', 'sub tasks', 'steps', 'checklist', 'subitems'],
  type: ['type', 'kind', 'task type'],
};

const fieldOf = (header: string): Field | null => {
  const h = clean(header).toLowerCase().replace(/[*_`]/g, '').trim();
  for (const [f, names] of Object.entries(HEADERS) as [Field, string[]][]) if (names.includes(h)) return f;
  return null;
};

/** Markdown emphasis and links taken off, spaces made single. */
function clean(v: string): string {
  return v
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1$2')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\((?:[^)]+)\)/g, '$1')
    .replace(/<br\s*\/?>/gi, '; ')
    .replace(/\s+/g, ' ')
    .trim();
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DATE_RE = String.raw`(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[/.]\d{1,2}[/.]\d{2,4}|\d{1,2}\s+[A-Za-z]{3,9}\.?,?\s+\d{4}|[A-Za-z]{3,9}\.?\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4})`;

/** A date in a common form as YYYY-MM-DD (day first for 12/01/2027, as written in Australia), or null. */
export function toIsoDate(raw: string): string | null {
  const v = raw.trim().replace(/(\d)(st|nd|rd|th)\b/i, '$1');
  let y: number, m: number, d: number;
  let r: RegExpExecArray | null;
  if ((r = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v))) [y, m, d] = [+r[1], +r[2], +r[3]];
  else if ((r = /^(\d{1,2})[/.](\d{1,2})[/.](\d{2,4})$/.exec(v))) [d, m, y] = [+r[1], +r[2], +r[3] < 100 ? 2000 + +r[3] : +r[3]];
  else if ((r = /^(\d{1,2})\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/.exec(v))) [d, m, y] = [+r[1], MONTHS.indexOf(r[2].slice(0, 3).toLowerCase()) + 1, +r[3]];
  else if ((r = /^([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})$/.exec(v))) [m, d, y] = [MONTHS.indexOf(r[1].slice(0, 3).toLowerCase()) + 1, +r[2], +r[3]];
  else return null;
  if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31 && y >= 1900 && y <= 2200)) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCMonth() !== m - 1) return null;
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

const truthy = (v: string) => /^(y|yes|true|x|✓|✔|1|milestone|ms)$/i.test(v.trim());

const blank = (group: string | null): ImportTask => ({ name: '', description: '', group, owner: '', start: null, due: null, milestone: false, status: '', subtasks: [] });

/** Reads pasted or uploaded text into tasks. */
export function parseTasks(text: string): ImportPlan {
  const src = (text ?? '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  if (!src.trim()) return { format: 'empty', tasks: [], warnings: [] };
  const warnings: string[] = [];
  let plan: ImportPlan;
  const trimmed = src.trim();
  const fence = /^```(?:json)?\n([\s\S]*?)\n```$/.exec(trimmed);
  const jsonText = fence ? fence[1] : trimmed;
  if (/^[[{]/.test(jsonText)) {
    try {
      plan = { format: 'json', tasks: fromJson(JSON.parse(jsonText), warnings), warnings };
      return finish(plan);
    } catch {
      // not JSON after all: read it as text
    }
  }
  const lines = src.split('\n');
  const tableStart = lines.findIndex((l, i) => /^\s*\|.*\|\s*$/.test(l) && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1] ?? ''));
  if (tableStart >= 0) {
    let group: string | null = null;
    // a heading just above the table names the group of its rows
    for (let i = tableStart - 1; i >= 0; i--) {
      const h = /^\s*#{1,6}\s+(.+)$/.exec(lines[i]);
      if (h) {
        group = clean(h[1]);
        break;
      }
      if (lines[i].trim()) break;
    }
    const tasks: ImportTask[] = [];
    let header: string[] | null = null;
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      const h = /^\s*#{1,6}\s+(.+)$/.exec(l);
      if (h) {
        group = clean(h[1]);
        header = null;
        continue;
      }
      if (!/^\s*\|.*\|\s*$/.test(l)) continue;
      const cells = splitRow(l);
      if (cells.every((c) => /^:?-{2,}:?$/.test(c.trim()) || !c.trim())) continue;
      if (!header && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1] ?? '')) {
        header = cells;
        continue;
      }
      if (header) tasks.push(...fromRow(header, cells, group, warnings, tasks.length + 1));
    }
    return finish({ format: 'table', tasks, warnings });
  }
  const first = lines.find((l) => l.trim()) ?? '';
  const delim = first.includes('\t') ? '\t' : first.includes(',') ? ',' : first.includes(';') && !first.includes(' ') ? ';' : null;
  if (delim) {
    const rows = parseDelimited(src, delim);
    const header = rows[0] ?? [];
    if (header.some((h) => fieldOf(h) === 'name')) {
      const tasks: ImportTask[] = [];
      rows.slice(1).forEach((r, i) => tasks.push(...fromRow(header, r, null, warnings, i + 2)));
      return finish({ format: 'csv', tasks, warnings });
    }
  }
  return finish({ format: 'outline', tasks: fromOutline(lines, warnings), warnings });
}

function finish(plan: ImportPlan): ImportPlan {
  let tasks = plan.tasks.filter((t) => t.name);
  if (tasks.length > IMPORT_MAX_TASKS) {
    plan.warnings.push(`Only the first ${IMPORT_MAX_TASKS} tasks are read; ${tasks.length - IMPORT_MAX_TASKS} more were left out.`);
    tasks = tasks.slice(0, IMPORT_MAX_TASKS);
  }
  for (const t of tasks) {
    t.name = t.name.slice(0, 500);
    t.owner = t.owner.slice(0, 200);
    t.status = t.status.slice(0, 100);
    t.group = t.group ? t.group.slice(0, 200) : null;
    t.description = t.description.trim().slice(0, 20000);
    t.subtasks = t.subtasks.map((s) => s.slice(0, 500)).filter(Boolean);
    if (t.subtasks.length > IMPORT_MAX_SUBTASKS) {
      plan.warnings.push(`"${t.name}" has more than ${IMPORT_MAX_SUBTASKS} subtasks: only the first ${IMPORT_MAX_SUBTASKS} are kept.`);
      t.subtasks = t.subtasks.slice(0, IMPORT_MAX_SUBTASKS);
    }
    // a milestone is a point in time: its date is the due date (or the start, if that is all there is)
    if (t.milestone) {
      t.due = t.due ?? t.start;
      t.start = null;
    }
    if (t.start && t.due && t.due < t.start) {
      plan.warnings.push(`"${t.name}" finishes before it starts: its start was left out.`);
      t.start = null;
    }
  }
  return { ...plan, tasks };
}

function splitRow(line: string): string[] {
  let l = line.trim();
  if (l.startsWith('|')) l = l.slice(1);
  if (l.endsWith('|')) l = l.slice(0, -1);
  const out: string[] = [];
  let cur = '';
  for (let i = 0; i < l.length; i++) {
    if (l[i] === '\\' && l[i + 1] === '|') {
      cur += '|';
      i++;
    } else if (l[i] === '|') {
      out.push(cur);
      cur = '';
    } else cur += l[i];
  }
  out.push(cur);
  return out.map((c) => c.trim());
}

function parseDelimited(text: string, delim: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && !cell) quoted = true;
    else if (ch === delim) {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c)) rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  row.push(cell.trim());
  if (row.some((c) => c)) rows.push(row);
  return rows;
}

function fromRow(header: string[], cells: string[], group: string | null, warnings: string[], rowNo: number): ImportTask[] {
  const t = blank(group);
  header.forEach((h, i) => {
    const f = fieldOf(h);
    const v = clean(cells[i] ?? '');
    if (!f || !v) return;
    if (f === 'name') t.name = v;
    else if (f === 'group') t.group = v;
    else if (f === 'description') t.description = t.description ? `${t.description}\n${v}` : v;
    else if (f === 'owner') t.owner = v.replace(/^@/, '');
    else if (f === 'status') t.status = v;
    else if (f === 'milestone') t.milestone = truthy(v);
    else if (f === 'type') t.milestone = t.milestone || /milestone/i.test(v);
    else if (f === 'subtasks') t.subtasks = v.split(/\s*;\s*|\s*\n\s*/).map((s) => s.replace(/^[-*•]\s*/, '').trim()).filter(Boolean);
    else if (f === 'start' || f === 'due') {
      const iso = toIsoDate(v);
      if (iso) t[f] = iso;
      else if (!/^(tbc|tbd|n\/?a|-|—)$/i.test(v)) warnings.push(`Row ${rowNo}: "${v}" is not a date this can read, so it was left out.`);
    }
  });
  if (!t.name) return [];
  const meta = extractMeta(t.name);
  t.name = meta.name;
  t.milestone ||= meta.milestone;
  return [t];
}

function fromJson(data: unknown, warnings: string[]): ImportTask[] {
  const out: ImportTask[] = [];
  const str = (v: unknown) => (typeof v === 'string' ? clean(v) : typeof v === 'number' ? String(v) : '');
  const one = (raw: unknown, group: string | null) => {
    if (typeof raw === 'string') {
      const t = blank(group);
      t.name = clean(raw);
      out.push(t);
      return;
    }
    if (!raw || typeof raw !== 'object') return;
    const o = raw as Record<string, unknown>;
    const pick = (f: Field) => {
      for (const k of Object.keys(o)) if (fieldOf(k.replace(/([a-z])([A-Z])/g, '$1 $2')) === f) return o[k];
      return undefined;
    };
    const t = blank(str(pick('group')) || group);
    t.name = str(pick('name'));
    t.description = str(pick('description'));
    const owner = pick('owner');
    t.owner = Array.isArray(owner) ? owner.map(str).filter(Boolean).join(', ') : str(owner);
    t.status = str(pick('status'));
    const ms = pick('milestone');
    t.milestone = ms === true || (typeof ms === 'string' && truthy(ms)) || /milestone/i.test(str(pick('type')));
    for (const f of ['start', 'due'] as const) {
      const v = str(pick(f));
      if (!v) continue;
      const iso = toIsoDate(v.slice(0, 10)) ?? toIsoDate(v);
      if (iso) t[f] = iso;
      else warnings.push(`"${t.name || 'A task'}": "${v}" is not a date this can read, so it was left out.`);
    }
    const subs = pick('subtasks');
    if (Array.isArray(subs)) t.subtasks = subs.map((x) => (typeof x === 'string' ? clean(x) : str((x as Record<string, unknown>)?.name ?? (x as Record<string, unknown>)?.title))).filter(Boolean);
    else if (typeof subs === 'string') t.subtasks = subs.split(/\s*;\s*/).filter(Boolean);
    if (t.name) out.push(t);
  };
  const root = data as Record<string, unknown>;
  const list = Array.isArray(data) ? data : Array.isArray(root?.tasks) ? (root.tasks as unknown[]) : null;
  if (list) list.forEach((x) => one(x, null));
  const groups = Array.isArray(root?.groups) ? root.groups : Array.isArray(root?.phases) ? root.phases : null;
  if (groups)
    for (const g of groups as Record<string, unknown>[]) {
      const name = str(g?.name ?? g?.title ?? g?.phase) || null;
      const tasks = Array.isArray(g?.tasks) ? g.tasks : Array.isArray(g?.items) ? g.items : [];
      for (const x of tasks as unknown[]) one(x, name);
    }
  if (!list && !groups) throw new Error('not a task list');
  return out;
}

const BULLET = /^(\s*)(?:[-*+•▪◦‣]|\d{1,3}[.)]|[a-z][.)]|\[[ xX]\])\s+(?:\[[ xX]\]\s+)?(.*)$/;

function fromOutline(lines: string[], warnings: string[]): ImportTask[] {
  const tasks: ImportTask[] = [];
  const hasBullets = lines.some((l) => BULLET.test(l));
  let group: string | null = null;
  let current: ImportTask | null = null;
  let taskIndent = -1;
  const width = (s: string) => s.replace(/\t/g, '    ').length;
  for (const raw of lines) {
    if (!raw.trim()) continue;
    if (/^\s*(```|---+|\*\*\*+|___+)\s*$/.test(raw)) continue;
    const heading = /^\s*#{1,6}\s+(.+)$/.exec(raw);
    if (heading) {
      group = clean(heading[1]).replace(/:$/, '');
      current = null;
      continue;
    }
    const b = BULLET.exec(raw);
    if (b) {
      const indent = width(b[1]);
      const textPart = clean(b[2]);
      if (!textPart) continue;
      if (current && indent > taskIndent) {
        current.subtasks.push(extractMeta(textPart).name);
        continue;
      }
      // a bold bullet with nothing else, followed by deeper bullets, reads as a group in many assistants' answers
      current = toTask(textPart, group);
      taskIndent = indent;
      tasks.push(current);
      continue;
    }
    const line = clean(raw);
    const indented = width(/^(\s*)/.exec(raw)![1]) > 0;
    if (hasBullets && !indented && (/:$/.test(line) || /^\*\*.+\*\*:?$/.test(raw.trim()) || /^(phase|stage|step|part|week|sprint|milestone group)\b/i.test(line))) {
      group = line.replace(/:$/, '');
      current = null;
      continue;
    }
    if (hasBullets && current) {
      current.description = current.description ? `${current.description}\n${line}` : line;
      continue;
    }
    if (!hasBullets) {
      if (/:$/.test(line)) {
        group = line.replace(/:$/, '');
        continue;
      }
      current = toTask(line, group);
      tasks.push(current);
      continue;
    }
    warnings.push(`"${line.slice(0, 60)}" is not under a task and was left out.`);
  }
  // a task whose only children are tasks of their own (bold heading bullets) stays a task with subtasks: the preview shows it
  return tasks;
}

function toTask(text: string, group: string | null): ImportTask {
  const t = blank(group);
  const m = extractMeta(text);
  const nd = splitNameDescription(m.name);
  return { ...t, ...m, name: nd.name, description: nd.description };
}

/** "Name — what it is" or "**Name**: what it is" as a name and a description. */
function splitNameDescription(v: string): { name: string; description: string } {
  const m = /^(.{3,120}?)\s+(?:—|–|--|-)\s+(.{3,})$/.exec(v);
  if (m) return { name: m[1].trim(), description: m[2].trim() };
  return { name: v.trim(), description: '' };
}

/** Owner, dates, status and the milestone mark read from a task's line, and taken off its name. */
export function extractMeta(text: string): Pick<ImportTask, 'name' | 'owner' | 'start' | 'due' | 'milestone' | 'status'> {
  let s = ` ${text} `;
  let milestone = false;
  let owner = '';
  let start: string | null = null;
  let due: string | null = null;
  let status = '';
  const take = (re: RegExp, fn: (m: RegExpExecArray) => void) => {
    const m = re.exec(s);
    if (m) {
      fn(m);
      s = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length);
    }
  };
  take(/^\s*(?:[◆♦⬥]\s*)?(?:milestone|ms)\s*[:\-–—]\s*/i, () => (milestone = true));
  take(/^\s*[◆♦⬥]\s*/, () => (milestone = true));
  take(/[[(]\s*milestone\s*[\])]/i, () => (milestone = true));
  take(new RegExp(String.raw`[[(]?\s*(?:(?:from|between|dates?:?)\s+)?${DATE_RE}\s*(?:→|->|to|and|–|—|until)\s*${DATE_RE}\s*[\])]?`, 'i'), (m) => {
    start = toIsoDate(m[1]);
    due = toIsoDate(m[2]);
  });
  take(new RegExp(String.raw`[[(,;|]?\s*(?:start(?:s|ing)?|from|begin(?:s)?)\s*(?:on|:|=)?\s*${DATE_RE}\s*[\]),;]?`, 'i'), (m) => (start = toIsoDate(m[1])));
  take(new RegExp(String.raw`[[(,;|]?\s*(?:due|by|deadline|finish(?:es)?|end(?:s)?|target)\s*(?:on|:|=)?\s*${DATE_RE}\s*[\]),;]?`, 'i'), (m) => (due = toIsoDate(m[1])));
  take(/[[(,;|]?\s*(?:owner|assignee|assigned to|responsible|lead)\s*[:=]\s*([^,;|()[\]\n]+?)\s*(?=[,;|)\]]|$|\s{2})[\]),;]?/i, (m) => (owner = m[1].trim()));
  take(/(?:^|\s)@([A-Za-z][\w.'-]*(?:\s[A-Z][\w'-]*)?)/, (m) => (owner = owner || m[1].trim()));
  take(/[[(,;|]?\s*status\s*[:=]\s*([A-Za-z][A-Za-z ]{1,30}?)\s*(?=[,;|)\]]|$)[\]),;]?/i, (m) => (status = m[1].trim()));
  take(new RegExp(String.raw`[[(]\s*${DATE_RE}\s*[\])]`), (m) => (due = due ?? toIsoDate(m[1])));
  const name = s
    .replace(/\(\s*\)|\[\s*\]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s,;:|–—-]+|[\s,;:|–—-]+$/g, '')
    .trim();
  return { name, owner, start, due, milestone, status };
}

/** Tasks counted by group, in the order they appear, for the preview. */
export function groupsOf(tasks: ImportTask[]): { name: string | null; tasks: ImportTask[] }[] {
  const out: { name: string | null; tasks: ImportTask[] }[] = [];
  for (const t of tasks) {
    const key = (t.group ?? '').toLowerCase();
    let g = out.find((x) => (x.name ?? '').toLowerCase() === key);
    if (!g) out.push((g = { name: t.group, tasks: [] }));
    g.tasks.push(t);
  }
  return out;
}
