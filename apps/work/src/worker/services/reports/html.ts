// The report as one self-contained, print-ready HTML page (white background, navy headings, A4 print rules). The
// in-app preview shows exactly this page, so what people preview is what they export.

import { SECTION_LABELS, STATUS_LABELS, type ReportSection } from '../../../shared/reports';
import { parseGroupDescription } from '../../../shared/group-description';
import type { ReportData, RiskRow, TaskRow } from './build';
import type { CategorySection } from './categories';
import { BRIEF_EMPTY, briefNote, fmtIso, scopeBy, type ProjectBrief } from './project-brief';
import { richHtml, richOneLine } from '../../../shared/rich-text';
import { abnText } from './company-profile';
import { ROADMAP_NOTE, monthTicks, overviewDashboard, weekPos, type OverviewDashboard, type ProjectRoadmap, type Tone } from './roadmap';
import { CRITICALITY_LABELS, type Criticality } from '../../../shared/schedule';
import {
  amountText,
  dateText,
  daysText,
  evmMeasures,
  finishVarianceWords,
  indexText,
  moneyText,
  percentText,
  signedDays,
  type BaselineSection,
  type EvmSection,
  type ScheduleSection,
} from './controls';

const NAVY = '#0a1f33';
const BRAND_BLUE = '#234ed8';

export function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
}

export function fmtTime(ms: number, tz: string): string {
  try {
    return new Date(ms).toLocaleString('en-AU', { timeZone: tz, day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return new Date(ms).toISOString().replace('T', ' ').slice(0, 16);
  }
}

export function fmtDay(ms: number, tz: string): string {
  try {
    return new Date(ms).toLocaleDateString('en-AU', { timeZone: tz, day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return new Date(ms).toISOString().slice(0, 10);
  }
}

function taskTable(rows: TaskRow[], empty: string, opts: { status?: boolean; desc?: boolean } = {}): string {
  if (!rows.length) return `<p class="muted">${esc(empty)}</p>`;
  return `<table><thead><tr><th>ID</th><th>Task</th><th>Group</th>${opts.status !== false ? '<th>Status</th>' : ''}<th>Owner</th><th>Priority</th><th>Due</th></tr></thead><tbody>${rows
    .map(
      (r) =>
        `<tr><td class="nowrap">${esc(r.key ?? '-')}</td><td>${esc(r.name)}${opts.desc && r.description ? `<div class="desc">${esc(r.description)}</div>` : ''}</td><td>${esc(r.group)}</td>${opts.status !== false ? `<td><span class="pill ${r.statusClass}">${esc(r.status || '-')}</span></td>` : ''}<td>${esc(r.owners.join(', ') || 'Unassigned')}</td><td>${esc(r.priority ?? '-')}</td><td class="${r.overdue ? 'late' : ''}">${esc(r.due ?? '-')}${r.overdue ? ' (overdue)' : ''}</td></tr>`,
    )
    .join('')}</tbody></table>`;
}

function riskTable(rows: RiskRow[]): string {
  return `<table><thead><tr><th>ID</th><th>Type</th><th>Task</th><th>Detail</th><th>Impact</th><th>Responsible</th><th>Suggested action</th></tr></thead><tbody>${rows
    .map((r) => `<tr><td class="nowrap">${esc(r.taskKey ?? '-')}</td><td>${esc(r.kind)}</td><td>${esc(r.task)}</td><td>${esc(r.detail)}</td><td>${esc(r.impact)}</td><td>${esc(r.owners.join(', ') || 'Unassigned')}</td><td class="muted">${esc(r.suggestedAction)}</td></tr>`)
    .join('')}</tbody></table>`;
}

function kpi(label: string, value: string | number, tone = ''): string {
  return `<div class="kpi ${tone}"><div class="kpi-v">${esc(value)}</div><div class="kpi-l">${esc(label)}</div></div>`;
}

function bars(items: { label: string; value: number; color: string }[]): string {
  const max = Math.max(1, ...items.map((i) => i.value));
  const w = 520;
  const rowH = 26;
  return `<svg class="chart" viewBox="0 0 ${w + 160} ${items.length * rowH + 4}" role="img" aria-label="Task status breakdown">${items
    .map(
      (i, k) =>
        `<text x="0" y="${k * rowH + 17}" font-size="12" fill="#334155">${esc(i.label)}</text><rect x="130" y="${k * rowH + 5}" width="${Math.max(2, (i.value / max) * w)}" height="16" rx="3" fill="${i.color}"/><text x="${136 + (i.value / max) * w}" y="${k * rowH + 17}" font-size="12" fill="#0a1f33">${i.value}</text>`,
    )
    .join('')}</svg>`;
}

function commentaryBlock(text: string | undefined, author: string): string {
  if (!text?.trim()) return '';
  return `<div class="commentary"><div class="commentary-h">Management commentary, entered by ${esc(author)} (not derived from recorded data)</div><p>${esc(text.trim()).replace(/\n/g, '<br>')}</p></div>`;
}

/** A group description as paragraphs and bullet lists, every character escaped. */
export function descriptionHtml(text: string): string {
  return parseGroupDescription(text)
    .map((b) => (b.kind === 'list' ? `<ul>${b.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : `<p>${b.lines.map(esc).join('<br>')}</p>`))
    .join('');
}

/** Section K: one row per category, then each category's description and figures. */
function categoriesHtml(k: CategorySection): string {
  const swatch = (color: string) => `<svg class="swatch" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><rect width="10" height="10" rx="2" fill="${esc(color)}"/></svg>`;
  if (!k.rows.length) return `<section><h2>${SECTION_LABELS.categories}</h2><p class="muted">This board has no groups.</p></section>`;
  const summary = `<table><thead><tr><th>Category</th><th>Tasks</th><th>Completed</th><th>In progress</th><th>Outstanding</th><th>Overdue</th><th>Owners</th></tr></thead><tbody>${k.rows
    .map(
      (g) =>
        `<tr><td>${swatch(g.color)} ${esc(g.name)}</td><td>${g.total}</td><td>${g.completed}</td><td>${g.inProgress}</td><td>${g.outstanding}</td><td class="${g.overdue ? 'late' : ''}">${g.overdue}</td><td>${esc(g.owners.join(', ') || 'Unassigned')}</td></tr>`,
    )
    .join('')}</tbody></table>`;
  const details = k.rows
    .map((g) => {
      const money = (g.finance ?? []).filter((f) => f.count > 0);
      return `<div class="category"><h3>${swatch(g.color)} ${esc(g.name)}</h3>${g.description ? descriptionHtml(g.description) : '<p class="muted">No description.</p>'}
<p class="small muted">${g.total} task(s): ${g.completed} completed, ${g.inProgress} in progress, ${g.outstanding} outstanding${g.overdue ? `, <span class="late">${g.overdue} overdue</span>` : ''}${g.unassigned ? `, ${g.unassigned} unassigned` : ''}.</p>
${g.finance ? (money.length ? `<table><thead><tr><th>Financial column</th><th>Currency</th><th>Total</th><th>Tasks with an amount</th></tr></thead><tbody>${money.map((f) => `<tr><td>${esc(f.column)}${f.role ? ` <span class="tag">${esc(f.role)}</span>` : ''}</td><td>${esc(f.currency ?? 'Not set')}</td><td><strong>${esc(f.display)}</strong></td><td>${f.count}</td></tr>`).join('')}</tbody></table>` : '<p class="small muted">No amounts recorded in this category.</p>') : ''}</div>`;
    })
    .join('\n');
  return `<section><h2>${SECTION_LABELS.categories}</h2><p class="muted small">${esc(k.note)}</p>${summary}${details}</section>`;
}

/** A small table: `head` cells (plain text) and rows of already escaped cells. */
function grid(head: string[], rows: string[][], cls = ''): string {
  return `<table${cls ? ` class="${cls}"` : ''}><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

const idCell = (k: string | null) => `<span class="nowrap">${esc(k ?? '-')}</span>`;
const critPill = (c: Criticality | 'summary', label: string) => `<span class="pill ${c === 'summary' ? '' : esc(c)}">${esc(label)}</span>`;


/** Section L: schedule summary, critical paths, the task schedule, the dependency register, milestones and actuals. */
function scheduleHtml(s: ScheduleSection): string {
  const counts = (['critical', 'near_critical', 'non_critical', 'unscheduled', 'invalid'] as Criticality[]).filter((k) => k !== 'invalid' || s.counts.invalid);
  const taskName = (t: ScheduleSection['tasks'][number]) => (t.summary ? `<strong>${esc(t.name)}</strong>` : esc(t.name) + (t.milestone ? ' <span class="tag">milestone</span>' : ''));
  return `<section><h2>${SECTION_LABELS.schedule}</h2>
<p class="muted small">${esc(s.note)}</p>
<div class="kpis three">${kpi('Status date', s.statusDate)}${kpi('Project start', s.projectStart ?? 'Not set')}${kpi('Forecast finish', s.projectFinish ?? 'Cannot be calculated', s.projectFinish ? '' : 'red')}</div>
<div class="kpis three">${kpi('Critical path (working days)', s.criticalDurationDays ?? 'Unavailable')}${kpi('Critical tasks', s.counts.critical, s.counts.critical ? 'red' : '')}${kpi('Near-critical tasks', s.counts.near_critical, s.counts.near_critical ? 'amber' : '')}</div>
${s.valid ? '' : '<p class="late">The schedule cannot be calculated: the dependencies form a loop (see the warnings below). Dates, float and the critical path are not available until it is removed.</p>'}
<h3>Tasks by criticality</h3>${grid(['Criticality', 'Tasks'], counts.map((k) => [esc(CRITICALITY_LABELS[k]), String(s.counts[k])]))}
<h3>Critical path</h3>${s.criticalPaths.length ? `<ol>${s.criticalPaths.map((p) => `<li>${p.map(esc).join(' &rarr; ')}</li>`).join('')}</ol>` : `<p class="muted">${s.valid ? 'No critical path: no task is scheduled.' : 'Not available: the schedule cannot be calculated.'}</p>`}
<h3>Schedule: dates and float</h3>${
    s.tasks.length
      ? grid(
          ['ID', 'WBS', 'Task', 'Planned start', 'Planned finish', 'Early start', 'Early finish', 'Duration (d)', 'Total float (d)', 'Free float (d)', 'Criticality'],
          s.tasks.map((t) => [
            idCell(t.key),
            esc(t.wbs),
            taskName(t),
            esc(dateText(t.plannedStart)),
            esc(dateText(t.plannedFinish)),
            esc(dateText(t.earlyStart)),
            esc(dateText(t.earlyFinish)),
            esc(daysText(t.durationDays)),
            `<span class="${(t.totalFloatDays ?? 0) < 0 ? 'late' : ''}">${esc(daysText(t.totalFloatDays))}</span>`,
            esc(daysText(t.freeFloatDays)),
            critPill(t.summary ? 'summary' : t.criticality, t.criticalityLabel),
          ]),
          'dense',
        )
      : '<p class="muted">This project has no tasks.</p>'
  }
${s.tasks.length ? `<h3>Schedule: logic and progress</h3>${grid(['ID', 'Task', 'Predecessors', 'Successors', 'Complete'], s.tasks.map((t) => [idCell(t.key), taskName(t), esc(t.predecessors.join(', ') || '-'), esc(t.successors.join(', ') || '-'), esc(percentText(t.percentComplete))]), 'dense')}` : ''}
<h3>Dependency register</h3>${
    s.dependencies.length
      ? grid(
          ['Predecessor ID', 'Predecessor', 'Successor ID', 'Successor', 'Type', 'Lag', 'Float (d)', 'Critical'],
          s.dependencies.map((d) => [
            idCell(d.predecessorKey),
            esc(d.predecessorName),
            idCell(d.successorKey),
            esc(d.successorName),
            `${esc(d.type)} <span class="muted">${esc(d.typeLabel)}</span>${d.source === 'column' ? ' <span class="tag">Dependency column</span>' : ''}`,
            esc(d.lag),
            esc(daysText(d.floatDays)),
            d.critical ? '<strong class="late">Yes</strong>' : 'No',
          ]),
          'dense',
        )
      : '<p class="muted">No dependencies are recorded between the tasks.</p>'
  }
<h3>Near-critical activities</h3>${s.nearCritical.length ? grid(['ID', 'Task', 'Total float (d)', 'Early start', 'Early finish'], s.nearCritical.map((t) => [idCell(t.key), esc(t.name), esc(daysText(t.totalFloatDays)), esc(dateText(t.earlyStart)), esc(dateText(t.earlyFinish))])) : '<p class="muted">No task is near-critical.</p>'}
<h3>Milestones</h3>${
    s.milestones.length
      ? `${s.milestoneBaseline ? `<p class="small muted">Baseline dates from baseline ${s.milestoneBaseline.number}: ${esc(s.milestoneBaseline.name)}.</p>` : '<p class="small muted">No approved baseline: baseline dates are not available.</p>'}${grid(
          ['ID', 'Milestone', 'Baseline date', 'Forecast date', 'Actual date', 'Criticality'],
          s.milestones.map((t) => [idCell(t.key), esc(t.name), esc(dateText(t.baselineDate)), esc(dateText(t.forecastDate)), esc(dateText(t.actualDate)), esc(t.criticalityLabel)]),
        )}`
      : '<p class="muted">No milestone is scheduled (a task with no duration, or marked as a milestone).</p>'
  }
<h3>Planned against actual dates</h3>${
    s.plannedVsActual.length
      ? grid(
          ['ID', 'Task', 'Planned start', 'Actual start', 'Planned finish', 'Actual finish', 'Forecast finish', 'Complete', 'State'],
          s.plannedVsActual.map((t) => [idCell(t.key), esc(t.name), esc(dateText(t.plannedStart)), esc(dateText(t.actualStart)), esc(dateText(t.plannedFinish)), esc(dateText(t.actualFinish)), esc(dateText(t.forecastFinish)), esc(percentText(t.percentComplete)), esc(t.state)]),
          'dense',
        )
      : '<p class="muted">No task has started by the status date.</p>'
  }
<h3>Schedule warnings</h3>${s.warnings.length ? `<ul>${s.warnings.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : '<p class="muted">None: the schedule has no loops, conflicts or missing logic.</p>'}
</section>`;
}


/** Section M: the compared baseline, the project finish against it, and the variances of every task. */
function baselineHtml(b: BaselineSection): string {
  if (!b.available || !b.baseline) return `<section><h2>${SECTION_LABELS.baseline}</h2><p class="muted">${esc(b.reason ?? 'No approved baseline.')}</p></section>`;
  const bl = b.baseline;
  const later = (v: number | null) => `<span class="${(v ?? 0) > 0 ? 'late' : ''}">${esc(signedDays(v))}</span>`;
  const flag = (r: BaselineSection['rows'][number]) => (!r.inBaseline ? ' <span class="tag">added after the baseline</span>' : !r.inPlan ? ' <span class="tag">no longer in the plan</span>' : '');
  const cur = b.currency ?? 'no currency';
  return `<section><h2>${SECTION_LABELS.baseline}</h2>
<p class="muted small">${esc(b.note)}</p>
<table class="kv">
<tr><th>Baseline</th><td>Baseline ${bl.number}: ${esc(bl.name)}</td></tr>
<tr><th>Approved</th><td>By ${esc(bl.approvedBy)} on ${esc(bl.approvedOn)}</td></tr>
<tr><th>Baseline finish</th><td>${esc(dateText(bl.projectFinish))}</td></tr>
<tr><th>Forecast finish</th><td>${esc(b.forecastFinish ?? 'Cannot be calculated')}</td></tr>
<tr><th>Finish variance</th><td class="${(b.projectFinishVarianceDays ?? 0) > 0 ? 'late' : ''}"><strong>${esc(finishVarianceWords(b.projectFinishVarianceDays))}</strong></td></tr>
${b.original ? `<tr><th>Original baseline (0) finish</th><td>${esc(dateText(b.original.projectFinish))} (${esc(b.original.name)}); forecast variance against it: ${esc(signedDays(b.original.finishVarianceDays))} working days</td></tr>` : ''}
${b.costIncluded ? `<tr><th>Budget at completion</th><td>${esc(moneyText(b.bac, b.currency))}</td></tr>` : ''}
</table>
<h3>Dates</h3>${grid(
    ['ID', 'WBS', 'Task', 'Baseline start', 'Current start', 'Start var. (d)', 'Baseline finish', 'Current finish', 'Finish var. (d)'],
    b.rows.map((r) => [idCell(r.key), esc(r.wbs), esc(r.name) + flag(r), esc(dateText(r.baselineStart)), esc(dateText(r.currentStart)), later(r.startVarianceDays), esc(dateText(r.baselineFinish)), esc(dateText(r.currentFinish)), later(r.finishVarianceDays)]),
    'dense',
  )}
<h3>Duration, progress${b.costIncluded ? ' and cost' : ''}</h3>${grid(
    ['ID', 'Task', 'Baseline duration (d)', 'Current duration (d)', 'Duration var. (d)', 'Planned by status date', 'Complete', 'Progress var. (points)', ...(b.costIncluded ? [`Baseline budget (${cur})`, `Current budget (${cur})`, `Cost variance (${cur})`] : [])],
    b.rows.map((r) => [
      idCell(r.key),
      esc(r.name),
      esc(daysText(r.baselineDurationDays)),
      esc(daysText(r.currentDurationDays)),
      later(r.durationVarianceDays),
      esc(percentText(r.plannedPercent)),
      esc(percentText(r.percentComplete)),
      `<span class="${(r.progressVariance ?? 0) < 0 ? 'late' : ''}">${esc(signedDays(r.progressVariance))}</span>`,
      ...(b.costIncluded ? [esc(amountText(r.baselineCost, b.currency)), esc(amountText(r.currentCost, b.currency)), esc(amountText(r.costVariance, b.currency))] : []),
    ]),
    'dense',
  )}
</section>`;
}


/** Section N: earned value at the status date against the baseline, every forecast labelled, and the definitions. */
function evmHtml(e: EvmSection): string {
  if (!e.financeAllowed || !e.available || !e.metrics || !e.baseline) return `<section><h2>${SECTION_LABELS.evm}</h2><p class="muted">${esc(e.reason ?? 'Earned value is not available.')}</p></section>`;
  const m = e.metrics;
  const cur = e.currency;
  const money = (v: string | null) => esc(moneyText(v, cur));
  const tone = (s: string) => (s === 'below' ? 'red' : s === 'unavailable' ? '' : 'green');
  return `<section><h2>${SECTION_LABELS.evm}</h2>
<table class="kv">
<tr><th>Baseline</th><td>Baseline ${e.baseline.number}: ${esc(e.baseline.name)}, approved by ${esc(e.baseline.approvedBy)} on ${esc(e.baseline.approvedOn)}</td></tr>
<tr><th>Status date</th><td>${esc(e.statusDate)}</td></tr>
<tr><th>Currency</th><td>${esc(cur ?? 'Not set')}</td></tr>
</table>
<div class="kpis three">${kpi('BAC', moneyText(m.bac, cur))}${kpi('PV', moneyText(m.pv, cur))}${kpi('EV', moneyText(m.ev, cur))}</div>
<div class="kpis three">${kpi('AC', moneyText(m.ac, cur))}${kpi('CPI', indexText(m.cpi), tone(m.cpiStatus))}${kpi('SPI', indexText(m.spi), tone(m.spiStatus))}</div>
<ul><li>${esc(e.cpiText)}</li><li>${esc(e.spiText)}</li></ul>
${e.caution ? `<div class="caution">${esc(e.caution)}</div>` : ''}
<h3>Measures at the status date</h3>${grid(['Measure', 'Value'], evmMeasures(e).map(([a, b]) => [esc(a), esc(b)]))}
<h3>Forecasts at completion</h3>${grid(['Method', 'How it is calculated', 'Estimate at completion (EAC)', 'Estimate to complete (ETC)', 'Variance at completion (VAC)'], e.forecasts.map((f) => [`<strong>${esc(f.label)}</strong>`, `<span class="small">${esc(f.formula)}</span>`, money(f.eac), money(f.etc), money(f.vac)]))}
<h3>By task</h3>${
    e.tasks.length
      ? `<p class="small muted">Amounts in ${esc(cur ?? 'no currency')}. n/a: not available (for example, no actual cost is recorded for the task).</p>${grid(
          ['ID', 'Task', 'Earning method', 'BAC', 'PV', 'EV', 'AC', 'CV', 'SV'],
          e.tasks.map((t) => [idCell(t.key), esc(t.name), esc(t.methodLabel), esc(amountText(t.bac, cur)), esc(amountText(t.pv, cur)), esc(amountText(t.ev, cur)), esc(amountText(t.ac, cur)), esc(amountText(t.cv, cur)), esc(amountText(t.sv, cur))]),
          'dense',
        )}`
      : '<p class="muted">No task in the baseline has a budget.</p>'
  }
<h3>Trend</h3>${
    e.trend.length
      ? `<p class="small muted">${e.trend.length < e.trendPoints ? `The latest ${e.trend.length} of ${e.trendPoints} points. ` : ''}Cumulative values at each date, in ${esc(cur ?? 'no currency')}.</p>${grid(['Date', 'PV', 'EV', 'AC', 'CPI', 'SPI'], e.trend.map((p) => [esc(p.date), esc(amountText(p.pv, cur)), esc(amountText(p.ev, cur)), esc(amountText(p.ac, cur)), esc(indexText(p.cpi, 'n/a')), esc(indexText(p.spi, 'n/a'))]))}`
      : '<p class="muted">No trend yet: the status date is before the baseline start.</p>'
  }
<h3>Warnings</h3>${e.warnings.length ? `<ul>${e.warnings.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : '<p class="muted">None.</p>'}
<h3>Definitions</h3>${grid(['Term', 'Definition'], Object.entries(e.definitions).map(([k, v]) => [`<strong>${esc(k)}</strong>`, esc(v)]), 'defs')}
</section>`;
}

const TONE: Record<Tone, string> = { navy: NAVY, green: '#15803d', amber: '#d97706', red: '#b91c1c' };

/** Shortens text to fit a width in an SVG (about 0.55 em a character). */
function fit(s: string, px: number, size: number): string {
  const n = Math.max(4, Math.floor(px / (size * 0.55)));
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}

/** Section C's opening graphic: the project overview dashboard (scope, milestones, tasks, duration, progress). */
export function dashboardSvg(d: OverviewDashboard, statusDate: string): string {
  const W = 860;
  const pad = 20;
  const gap = 12;
  const tw = (W - pad * 2 - gap * 3) / 4;
  const th = 84;
  const out: string[] = [];
  out.push(`<rect x="0.5" y="0.5" width="${W - 1}" height="HEIGHT" rx="10" fill="#fff" stroke="#e2e8f0"/>`);
  out.push(`<path d="M0.5 10.5 a10 10 0 0 1 10 -10 h${W - 21} a10 10 0 0 1 10 10 v31 h${-(W - 1)} z" fill="${NAVY}"/>`);
  out.push(`<text x="${pad}" y="27" font-size="14" font-weight="700" fill="#fff" letter-spacing=".04em">PROJECT OVERVIEW</text>`);
  out.push(`<text x="${W - pad}" y="27" font-size="11.5" fill="#cbd5e1" text-anchor="end">Status date ${esc(statusDate)}</text>`);
  d.tiles.forEach((t, i) => {
    const x = pad + (i % 4) * (tw + gap);
    const y = 58 + Math.floor(i / 4) * (th + gap);
    const c = TONE[t.tone];
    out.push(`<rect x="${x}" y="${y}" width="${tw}" height="${th}" rx="6" fill="#f4f6f9"/><rect x="${x}" y="${y}" width="${tw}" height="4" fill="${t.tone === 'navy' ? BRAND_BLUE : c}"/>`);
    out.push(`<text x="${x + 12}" y="${y + 22}" font-size="10" font-weight="600" fill="#64748b" letter-spacing=".04em">${esc(t.label.toUpperCase())}</text>`);
    out.push(`<text x="${x + 12}" y="${y + 52}" font-size="25" font-weight="700" fill="${c}">${esc(fit(t.value, tw - 24, 25))}</text>`);
    out.push(`<text x="${x + 12}" y="${y + 72}" font-size="11" fill="#64748b">${esc(fit(t.sub, tw - 24, 11))}</text>`);
  });
  let y = 58 + 2 * (th + gap) + 14;
  const bar = (title: string, right: string, part: number, total: number, left: string, rightSub: string, a: string, b: string) => {
    out.push(`<text x="${pad}" y="${y}" font-size="13" font-weight="700" fill="${NAVY}">${esc(title)}</text><text x="${W - pad}" y="${y}" font-size="13" font-weight="700" fill="${NAVY}" text-anchor="end">${esc(right)}</text>`);
    const bw = W - pad * 2;
    const pw = total ? (part / total) * bw : 0;
    out.push(`<rect x="${pad}" y="${y + 10}" width="${bw}" height="14" rx="7" fill="${b}"/>`);
    if (pw > 0) out.push(`<rect x="${pad}" y="${y + 10}" width="${Math.max(14, pw)}" height="14" rx="7" fill="${a}"/>${pw < bw - 7 ? `<rect x="${pad + Math.max(7, pw - 7)}" y="${y + 10}" width="${Math.min(7, pw)}" height="14" fill="${a}"/>` : ''}`);
    out.push(`<text x="${pad}" y="${y + 40}" font-size="11" fill="#64748b">${esc(left)}</text><text x="${W - pad}" y="${y + 40}" font-size="11" fill="#64748b" text-anchor="end">${esc(rightSub)}</text>`);
    y += 62;
  };
  if (d.scope) bar('Scope agreement', `${d.scope.percent}% agreed in principle`, d.scope.agreed, d.scope.agreed + d.scope.notAgreed, `${d.scope.agreed} agreed in principle`, `${d.scope.notAgreed} pending agreement`, '#15803d', '#ea8a0c');
  else {
    out.push(`<text x="${pad}" y="${y}" font-size="13" font-weight="700" fill="${NAVY}">Scope agreement</text><text x="${pad}" y="${y + 20}" font-size="11.5" fill="#64748b">No scope is recorded on the project Overview yet.</text>`);
    y += 40;
  }
  bar('Implementation progress', `${d.progress.percent}%`, d.progress.done, d.progress.total, `${d.progress.done} of ${d.progress.total} tasks completed`, `${d.progress.total - d.progress.done} open`, BRAND_BLUE, '#e2e8f0');
  const fw = (W - pad * 2 - gap * 3) / 4;
  d.facts.forEach((f, i) => {
    const x = pad + i * (fw + gap);
    out.push(`<rect x="${x}" y="${y - 6}" width="${fw}" height="46" rx="4" fill="#fff" stroke="#e2e8f0"/><text x="${x + 10}" y="${y + 10}" font-size="9.5" font-weight="600" fill="#64748b" letter-spacing=".04em">${esc(f.label.toUpperCase())}</text><text x="${x + 10}" y="${y + 29}" font-size="13" font-weight="700" fill="${NAVY}">${esc(fit(f.value, fw - 20, 13))}</text>`);
  });
  const H = y + 56;
  return `<svg class="dash" viewBox="0 0 ${W} ${H}" role="img" aria-label="Project overview">${out.join('').replace('HEIGHT', String(H - 1))}</svg>`;
}

/** Section C's roadmap: one bar per group of the board, then the milestones on their dates. */
export function roadmapSvg(rm: ProjectRoadmap): string {
  if (!rm.start || !rm.end) return '<p class="muted">No task on this board has a date yet, so there is no roadmap to draw. Add a timeline or due date to the tasks.</p>';
  const W = 860;
  const L = 250;
  const R = 70;
  const cw = W - L - R;
  const ppw = cw / rm.weeks;
  const X = (pos: number) => L + pos * ppw;
  const rowH = 24;
  const top = 46;
  const rows = rm.bars.length + (rm.milestones.length ? rm.milestones.length + 1 : 0);
  const bottom = top + rows * rowH;
  const out: string[] = [];
  const every = rm.weeks <= 26 ? 1 : rm.weeks <= 52 ? 2 : rm.weeks <= 104 ? 4 : 8;
  out.push(`<text x="0" y="16" font-size="14" font-weight="700" fill="${NAVY}" letter-spacing=".04em">HIGH-LEVEL PROJECT ROADMAP</text><text x="${W}" y="16" font-size="11" fill="#64748b" text-anchor="end">${esc(rm.start)} – ${esc(rm.end)}</text>`);
  for (let i = 0; i < rows; i++) if (i % 2 === 0) out.push(`<rect x="0" y="${top + i * rowH}" width="${L + cw}" height="${rowH}" fill="#f4f6f9"/>`);
  for (let w = 0; w <= rm.weeks; w++) {
    out.push(`<line x1="${X(w)}" y1="${top}" x2="${X(w)}" y2="${bottom}" stroke="#e2e8f0" stroke-width="${w % every === 0 ? 0.8 : 0.4}"/>`);
    if (w < rm.weeks && w % every === 0) out.push(`<text x="${X(w + 0.5)}" y="${top - 8}" font-size="10" fill="#64748b" text-anchor="middle">${w + 1}</text>`);
  }
  rm.bars.forEach((b, i) => {
    const y = top + i * rowH;
    const x1 = X(Math.max(0, weekPos(rm, b.start)));
    const x2 = X(weekPos(rm, b.end, true));
    out.push(`<text x="${L - 10}" y="${y + 16}" font-size="11.5" fill="#1e293b" text-anchor="end">${esc(fit(b.group, L - 14, 11.5))}</text>`);
    out.push(`<rect x="${x1}" y="${y + 5}" width="${Math.max(4, x2 - x1)}" height="${rowH - 10}" rx="3" fill="${b.color}"/>`);
    out.push(`<text x="${Math.min(x2 + 5, W - 2)}" y="${y + 16}" font-size="9.5" fill="#64748b">${b.done}/${b.tasks}</text>`);
  });
  if (rm.milestones.length) {
    const y0 = top + rm.bars.length * rowH;
    out.push(`<text x="${L - 10}" y="${y0 + 16}" font-size="11" font-weight="700" fill="${NAVY}" text-anchor="end">MILESTONES</text>`);
    rm.milestones.forEach((m, i) => {
      const y = y0 + (i + 1) * rowH;
      const x = X(weekPos(rm, m.date, true));
      const cy = y + rowH / 2;
      out.push(`<text x="${L - 10}" y="${y + 16}" font-size="11.5" fill="#1e293b" text-anchor="end">${esc(fit(`${m.key ? `${m.key} ` : ''}${m.name}`, L - 14, 11.5))}</text>`);
      out.push(`<line x1="${L}" y1="${cy}" x2="${x}" y2="${cy}" stroke="#cbd5e1" stroke-width="0.8" stroke-dasharray="2 3"/>`);
      out.push(`<path d="M${x} ${cy - 7} L${x + 7} ${cy} L${x} ${cy + 7} L${x - 7} ${cy} Z" fill="${m.done ? '#15803d' : '#fff'}" stroke="${NAVY}" stroke-width="1.3"/>`);
      out.push(`<text x="${Math.min(x + 11, W - 2)}" y="${y + 16}" font-size="9.5" fill="${NAVY}">${esc(m.date.slice(8, 10) + '/' + m.date.slice(5, 7))}</text>`);
    });
  }
  const ticks = monthTicks(rm);
  ticks.forEach((t, i) => {
    const next = i + 1 < ticks.length ? ticks[i + 1].pos : rm.weeks;
    out.push(`<line x1="${X(t.pos)}" y1="${bottom + 4}" x2="${X(t.pos)}" y2="${bottom + 22}" stroke="#cbd5e1"/>`);
    if ((next - t.pos) * ppw > 26) out.push(`<text x="${X((t.pos + next) / 2)}" y="${bottom + 17}" font-size="10.5" font-weight="600" fill="${NAVY}" text-anchor="middle">${esc(t.label)}</text>`);
  });
  const ly = bottom + 40;
  out.push(`<path d="M6 ${ly - 4} L12 ${ly + 2} L6 ${ly + 8} L0 ${ly + 2} Z" fill="#fff" stroke="${NAVY}"/><text x="18" y="${ly + 6}" font-size="10.5" fill="#334155">Milestone (filled when done)</text>`);
  out.push(`<rect x="200" y="${ly - 3}" width="22" height="10" rx="2" fill="${BRAND_BLUE}"/><text x="228" y="${ly + 6}" font-size="10.5" fill="#334155">Group of tasks (colour of the group), done/total</text>`);
  return `<svg class="roadmap" viewBox="0 0 ${W} ${ly + 16}" role="img" aria-label="Project roadmap">${out.join('')}</svg>`;
}

function roadmapHtml(rm: ProjectRoadmap): string {
  const notes = [
    rm.unscheduledGroups.length ? `Not scheduled (no dates on their tasks): ${rm.unscheduledGroups.join(', ')}.` : '',
    rm.undatedMilestones ? `${rm.undatedMilestones} milestone(s) have no date and are not drawn.` : '',
    rm.truncated ? 'The roadmap shows the first 40 groups and 40 milestones.' : '',
  ].filter(Boolean);
  return `<h3>Project roadmap</h3>${roadmapSvg(rm)}<p class="muted small">${esc(ROADMAP_NOTE)}</p>${notes.map((n) => `<p class="muted small">${esc(n)}</p>`).join('')}`;
}

export const EMPLOYEE_LABELS: Record<string, string> = { '1-4': '1 to 4 people', '5-19': '5 to 19 people', '20-199': '20 to 199 people', '200+': '200 or more people' };

/** Section O: the company presented to the project's client, from what the company and the project have recorded. */
function profileHtml(r: ReportData): string {
  const c = r.companyProfile!;
  const b = r.project;
  const tz = r.meta.period.timezone;
  const rich = (d: Parameters<typeof richHtml>[0]) => `<div class="rich">${richHtml(d)}</div>`;
  const client = b?.client || 'the client';
  const details: [string, string][] = (
    [
      ['Company', c.name],
      ['Legal name', c.legalName && c.legalName !== c.name ? c.legalName : ''],
      ['ABN', abnText(c.abn)],
      ['Address', c.address],
      ['Email', c.email],
      ['Phone', c.phone],
      ['Website', c.website],
      ['Established', c.about?.yearEstablished ? String(c.about.yearEstablished) : ''],
      ['Size', c.about?.employees ? (EMPLOYEE_LABELS[c.about.employees] ?? c.about.employees) : ''],
    ] as [string, string][]
  ).filter(([, v]) => v);
  const parts: string[] = [];
  parts.push(`<div class="profile-band"><div class="profile-for">Prepared for ${esc(client)}</div><div class="profile-name">${esc(c.name)}</div><div class="profile-project">${esc(r.meta.projectName)}</div></div>`);
  parts.push(`<h3>About us</h3>${details.length ? `<table class="kv">${details.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>` : ''}`);
  if (c.about?.summary) parts.push(`<p class="lead">${esc(c.about.summary)}</p>`);
  if (c.about?.description) parts.push(c.about.description.split(/\n{2,}/).map((p) => `<p>${esc(p)}</p>`).join(''));
  if (c.about?.capabilities.length) {
    parts.push(`<h3>What we do</h3>${grid(['Capability', 'Description', 'Materials', 'Standards'], c.about.capabilities.map((x) => [`<strong>${esc(x.title)}</strong>`, esc(x.description), esc(x.materials), esc(x.standards)]))}`);
  }
  if (b?.summary || b?.goal) {
    parts.push(`<h3>Our understanding of your project</h3>${b.summary ? rich(b.summary) : ''}${b.goal ? `<p class="small muted">Goal</p>${rich(b.goal)}` : ''}`);
  }
  if (b && (b.scope.agreed.length || b.scope.notAgreed.length)) {
    parts.push(`<h3>Scope we will deliver (${b.scope.agreed.length} agreed)</h3>${b.scope.agreed.length ? `<ul>${b.scope.agreed.map((s) => `<li>${esc(richOneLine(s.text))}</li>`).join('')}</ul>` : '<p class="muted">Nothing is agreed yet.</p>'}`);
    if (b.scope.notAgreed.length) parts.push(`<h3>Still to agree with you (${b.scope.notAgreed.length})</h3><ul>${b.scope.notAgreed.map((s) => `<li>${esc(richOneLine(s.text))}</li>`).join('')}</ul>`);
  }
  if (b && (b.manager || b.team.length)) {
    const team = [...(b.manager && !b.team.some((t) => t.name === b.manager) ? [{ name: b.manager, role: 'Project manager' }] : []), ...b.team.map((t) => ({ name: t.name, role: t.role }))];
    parts.push(`<h3>Your project team</h3>${grid(['Name', 'Role'], team.map((t) => [esc(t.name), esc(t.role)]))}`);
  }
  if (r.meta.sections.includes('roadmap') && r.roadmap?.start) {
    parts.push(`<h3>How we will deliver</h3>${roadmapSvg(r.roadmap)}`);
    if (r.meta.sections.includes('milestones') && r.roadmap.milestones.length) parts.push(grid(['Date', 'Milestone'], r.roadmap.milestones.map((m) => [esc(fmtIso(m.date)), esc(`${m.key ? `${m.key} ` : ''}${m.name}`)])));
  }
  const contact = [b?.manager ? `${b.manager}, project manager` : '', c.email, c.phone, c.website].filter(Boolean);
  if (contact.length) parts.push(`<h3>How to reach us</h3><p>${contact.map(esc).join(' · ')}</p>`);
  parts.push(`<p class="muted small">${esc(c.note)}${b?.updatedAt ? ` Overview last changed ${esc(fmtTime(b.updatedAt, tz))}.` : ''}</p>`);
  if (!c.registered) parts.unshift(`<p class="muted">${esc(c.note)}</p>`);
  return `<section><h2>${SECTION_LABELS.profile}</h2>${parts.join('\n')}</section>`;
}

/** Section C's opening: the board's Overview. */
function briefHtml(b: ProjectBrief, tz: string): string {
  if (!b.recorded) return `<p class="muted">${esc(BRIEF_EMPTY)}</p>`;
  // rich text is escaped by richHtml (every text, links http(s) or mailto only)
  const rich = (d: Parameters<typeof richHtml>[0]) => `<div class="rich">${richHtml(d)}</div>`;
  const c = b.clientCoordinator;
  const details: [string, string][] = (
    [
      ['Client', esc(b.client)],
      ['Client coordinator', [c.name && esc(`${c.name}${c.role ? `, ${c.role}` : ''}`), c.email && esc(c.email), c.phone && esc(c.phone)].filter(Boolean).join(' · ')],
      ['Project manager', esc(b.manager ?? '')],
      ['Health (team’s assessment)', esc(b.healthLabel)],
      ['Start', b.startDate ? esc(fmtIso(b.startDate)) : ''],
      ['Target finish', b.targetDate ? esc(fmtIso(b.targetDate)) : ''],
      ['Reference', esc(b.reference)],
      ['Location', esc(b.location)],
      ...b.fields.map((f): [string, string] => [f.label, f.value ? rich(f.value) : '']),
    ] as [string, string][]
  ).filter(([, v]) => v);
  const scope = (rows: ProjectBrief['scope']['agreed'], who: string) => grid(['Item', 'Note', who], rows.map((s) => [rich(s.text), s.note ? rich(s.note) : '', esc(scopeBy(s, tz))]));
  return [
    b.summary ? `<h3>Project summary</h3>${rich(b.summary)}` : '',
    b.goal ? `<h3>Goal</h3>${rich(b.goal)}` : '',
    details.length ? `<h3>Project details</h3><table class="kv">${details.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${v}</td></tr>`).join('')}</table>` : '',
    b.team.length ? `<h3>Team</h3>${grid(['Name', 'Role', 'In the workspace'], b.team.map((t) => [esc(t.name), esc(t.role), t.inWorkspace ? 'Yes' : 'No']))}` : '',
    b.scope.agreed.length || b.scope.notAgreed.length
      ? `<h3>Scope agreed (${b.scope.agreed.length})</h3>${b.scope.agreed.length ? scope(b.scope.agreed, 'Agreed by') : '<p class="muted">Nothing is agreed yet.</p>'}<h3>Scope not agreed (${b.scope.notAgreed.length})</h3>${b.scope.notAgreed.length ? scope(b.scope.notAgreed, 'Recorded by') : '<p class="muted">Nothing is waiting for agreement.</p>'}`
      : '',
    `<p class="muted small">${esc(briefNote(b, (ms) => fmtTime(ms, tz)))}</p>`,
  ].join('\n');
}

export function renderReportHtml(r: ReportData): string {
  const tz = r.meta.period.timezone;
  const has = (s: ReportSection) => r.meta.sections.includes(s);
  const c = r.summary.commentary;
  const parts: string[] = [];
  const statusTone = r.summary.status.calculated === 'off_track' ? 'red' : r.summary.status.calculated === 'at_risk' ? 'amber' : r.summary.status.calculated === 'complete' || r.summary.status.calculated === 'on_track' ? 'green' : '';
  if (has('cover')) {
    parts.push(`<section class="cover">
<div class="brand">KEVOS®<span class="dot"></span><span class="sub">Project Management</span></div>
<div class="cover-body">
<div class="eyebrow">${esc(r.meta.typeLabel)}</div>
<h1>${esc(r.meta.projectName)}</h1>
<p class="lead">${esc(r.meta.organisation)}</p>
<table class="kv">
<tr><th>Organisation</th><td>${esc(r.meta.organisation)}</td></tr>
<tr><th>Project</th><td>${esc(r.meta.projectName)}</td></tr>
${r.project?.client ? `<tr><th>Client</th><td>${esc(r.project.client)}</td></tr>` : ''}
<tr><th>Project manager</th><td>${esc(r.meta.projectManager ?? 'Not recorded')}</td></tr>
<tr><th>Project start date</th><td>${esc(r.meta.projectStart)}</td></tr>
${r.project?.targetDate ? `<tr><th>Target finish</th><td>${esc(fmtIso(r.project.targetDate))}</td></tr>` : ''}
<tr><th>Reporting period</th><td>${esc(r.meta.period.label)} (${esc(tz)})</td></tr>
<tr><th>Report generated</th><td>${esc(fmtTime(r.meta.generatedAt, tz))} by ${esc(r.meta.generatedBy)}</td></tr>
<tr><th>Report version</th><td>${r.meta.reportVersion ? `Version ${r.meta.reportVersion}` : 'Draft preview (not saved)'}</td></tr>
${r.meta.confidentiality ? `<tr><th>Classification</th><td>${esc(r.meta.confidentiality)}</td></tr>` : ''}
</table>
</div></section>`);
  }
  if (has('profile') && r.companyProfile) parts.push(profileHtml(r));
  if (has('summary')) {
    parts.push(`<section><h2>${SECTION_LABELS.summary}</h2>
<div class="kpis">${kpi('Overall status (calculated)', r.summary.status.label, statusTone)}${kpi('Completion', `${r.summary.completion.percent}%`)}${kpi('Tasks done', `${r.summary.completion.done} of ${r.summary.completion.total}`)}${kpi('Overdue', r.overview.overdue, r.overview.overdue ? 'red' : '')}</div>
<p class="muted small">${esc(r.summary.status.rule)}</p>
${c.statusAssessment ? `<div class="commentary"><div class="commentary-h">Status assessment by ${esc(c.author)} (management judgement)</div><p><strong>${esc(STATUS_LABELS[c.statusAssessment])}</strong></p></div>` : ''}
${commentaryBlock(c.summary, c.author)}
<h3>Key achievements</h3>${r.summary.achievements.length ? `<ul>${r.summary.achievements.map((a) => `<li>${esc(a)} (completed)</li>`).join('')}</ul>` : '<p class="muted">No task was recorded as completed in this period.</p>'}
${commentaryBlock(c.achievements, c.author)}
<h3>Important developments</h3>${r.summary.developments.length ? `<ul>${r.summary.developments.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : '<p class="muted">No new, started, reassigned or reopened tasks were recorded.</p>'}
<h3>Current problems</h3>${r.summary.problems.length ? `<ul>${r.summary.problems.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : '<p class="muted">No overdue, blocked or waiting tasks were recorded at the end of the period.</p>'}
${commentaryBlock(c.problems, c.author)}
<h3>Decisions required from management</h3>${r.summary.decisions.length ? `<ul>${r.summary.decisions.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : '<p class="muted">No task was waiting for an approval or review.</p>'}
${commentaryBlock(c.decisions, c.author)}
</section>`);
  }
  if (has('approach') && r.summary.commentary.approach?.trim()) {
    parts.push(`<section><h2>Our approach</h2><p style="white-space:pre-wrap">${esc(r.summary.commentary.approach)}</p></section>`);
  }
  if (has('workflow')) {
    parts.push(`<section><h2>Project workflow</h2><p>${esc(r.meta.projectName)}</p>${grid(['Stage', 'Work', 'Start', 'Finish'], (r.workflow ?? []).map(t => [esc(t.stage), esc(t.task), esc(t.start), esc(t.finish)]))}</section>`);
  }
  if (has('dashboard')) parts.push(`<section>${dashboardSvg(overviewDashboard(r), r.meta.period.end)}</section>`);
  if (has('overview')) {
    const o = r.overview;
    parts.push(`<section><h2>${SECTION_LABELS.overview}</h2>

${r.project ? briefHtml(r.project, tz) : ''}${r.project?.recorded ? '<h3>Task progress</h3>' : ''}
<div class="kpis">${kpi('Total tasks', o.total)}${kpi('Completed', o.completed, 'green')}${kpi('In progress', o.inProgress)}${kpi('Not started', o.notStarted)}${kpi('Blocked', o.blocked, o.blocked ? 'red' : '')}${kpi('Overdue', o.overdue, o.overdue ? 'red' : '')}</div>
${o.hasStatusColumn ? bars([
      { label: 'Completed', value: o.completed, color: '#15803d' },
      { label: 'In progress', value: o.inProgress, color: BRAND_BLUE },
      { label: 'Pending approval', value: o.pendingApproval, color: '#7c3aed' },
      { label: 'Blocked', value: o.blocked, color: '#b91c1c' },
      { label: 'Not started', value: o.notStarted, color: '#94a3b8' },
    ]) : ''}
<p>Completion: <strong>${o.percent}%</strong> of ${o.total} top-level tasks${o.subitems.total ? `; subitems: ${o.subitems.done} of ${o.subitems.total} done` : ''}.</p>
</section>`);
  }
  if (has('roadmap') && !has('profile') && r.roadmap?.start) parts.push(`<section>${roadmapHtml(r.roadmap)}</section>`);
  if (has('milestones')) parts.push(`<section><h3>Milestones</h3>${taskTable(r.overview.milestones, 'No milestones recorded.')}</section>`);
  if (has('documents') && r.project?.documents.length) parts.push(`<section><h3>Project documents</h3>${grid(['Document', 'Author', 'Last changed'], r.project.documents.map(d => [esc(d.title), esc(d.author), fmtTime(d.updatedAt, tz)]))}</section>`);
  if (has('previous')) {
    const p = r.previous;
    parts.push(`<section><h2>${SECTION_LABELS.previous}</h2>
<p class="muted">${esc(r.meta.period.label)}. ${p.updatedCount} task(s) had recorded changes in this period.</p>
<h3>Tasks completed</h3>${taskTable(p.completed, 'None recorded.')}
<h3>Tasks started</h3>${taskTable(p.started, 'None recorded.')}
<h3>New tasks</h3>${taskTable(p.created, 'None recorded.')}
<h3>Tasks reassigned</h3>${taskTable(p.reassigned, 'None recorded.')}
${p.reopened.length ? `<h3>Tasks reopened</h3>${taskTable(p.reopened, '')}` : ''}
<h3>Milestones achieved</h3>${taskTable(p.milestones, 'None recorded.')}
<h3>Important comments and decisions</h3>${p.comments.length ? `<table><thead><tr><th>Date</th><th>Author</th><th>Task</th><th>Comment</th></tr></thead><tbody>${p.comments.map((x) => `<tr><td>${esc(fmtDay(x.at, tz))}</td><td>${esc(x.author)}</td><td>${esc(x.task)}</td><td>${esc(x.text)}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">No comments were posted in this period.</p>'}
</section>`);
  }
  if (has('current')) {
    parts.push(`<section><h2>${SECTION_LABELS.current}</h2><p class="muted">Tasks in progress, blocked or awaiting approval at the end of the period.</p>${taskTable(r.current.active, 'No task was in progress at the end of the period.', { desc: true })}</section>`);
  }
  if (has('remaining')) {
    const m = r.remaining;
    parts.push(`<section><h2>${SECTION_LABELS.remaining}</h2>
<div class="kpis">${kpi('Outstanding', m.outstanding.length)}${kpi('Overdue', m.overdue.length, m.overdue.length ? 'red' : '')}${kpi('Blocked', m.blocked.length, m.blocked.length ? 'red' : '')}${kpi('Carried forward', m.carriedForward.length)}${kpi('Unassigned', m.unassigned, m.unassigned ? 'amber' : '')}</div>
<h3>Overdue tasks</h3>${taskTable(m.overdue, 'No open task is overdue.')}
<h3>Blockers</h3>${taskTable(m.blocked, 'No task is blocked.')}
<h3>Pending approvals</h3>${taskTable(m.pendingApprovals, 'No task is awaiting approval.')}
<h3>Carried forward from before the period</h3>${taskTable(m.carriedForward, 'None.')}
<h3>All outstanding tasks</h3>${taskTable(m.outstanding, 'Every task is complete.')}
</section>`);
  }
  if (has('risks')) {
    parts.push(`<section><h2>${SECTION_LABELS.risks}</h2><p class="muted small">${esc(r.risks.note)}</p>
${r.risks.recorded.length ? `<h3>Recorded risks and issues</h3>${riskTable(r.risks.recorded)}` : ''}
<h3>Issues derived from task states</h3>${r.risks.derived.length ? riskTable(r.risks.derived) : '<p class="muted">None: no open task is blocked, overdue, waiting on another task or awaiting approval.</p>'}
</section>`);
  }
  if (has('finance') && r.finance) {
    const f = r.finance;
    const fig = (x: { display: string } | null) => (x ? esc(x.display) : '-');
    parts.push(`<section><h2>${SECTION_LABELS.finance}</h2>
<p class="muted small">${esc(f.note)} As recorded on ${esc(f.asOf)}.</p>
${f.byRole.length ? `<table><thead><tr><th>Currency</th><th>Approved budget</th><th>Estimated cost</th><th>Actual cost</th><th>Committed</th><th>Remaining budget</th><th>Variance</th><th>Utilisation</th></tr></thead><tbody>${f.byRole
      .map((b) => `<tr><td><strong>${esc(b.currency ?? 'Not set')}</strong></td><td>${fig(b.approvedBudget)}</td><td>${fig(b.estimatedCost)} <span class="tag">estimate</span></td><td>${fig(b.actualCost)} <span class="tag">actual</span></td><td>${fig(b.committed)}</td><td>${fig(b.remaining)}</td><td>${fig(b.variance)}</td><td>${b.utilisation ? `${esc(b.utilisation)}%` : '-'}</td></tr>`)
      .join('')}</tbody></table>` : '<p class="muted">No column has a finance role (approved budget, estimated or actual cost, committed), so remaining budget and variance cannot be calculated. Column totals follow.</p>'}
<h3>By column</h3><table><thead><tr><th>Column</th><th>Finance role</th><th>Currency</th><th>Total</th><th>Tasks with an amount</th></tr></thead><tbody>${f.columns
      .map((col) => `<tr><td>${esc(col.title)}</td><td>${esc(col.roleLabel ?? 'Not set')}</td><td>${esc(col.currency ?? 'Not set')}${col.currencyConfirmed ? '' : ' <span class="tag">unconfirmed</span>'}</td><td><strong>${esc(col.total.display)}</strong></td><td>${col.count}</td></tr>`)
      .join('')}</tbody></table>
${f.mixedCurrencies ? '<p class="small">This project uses more than one currency. Totals are shown per currency and are not added together.</p>' : ''}
<h3>By group</h3><table><thead><tr><th>Group</th>${f.columns.map((col) => `<th>${esc(col.title)}</th>`).join('')}</tr></thead><tbody>${f.groups
      .map((g) => `<tr><td>${esc(g.name)}</td>${g.totals.map((t) => `<td>${t.count ? esc(t.total.display) : '-'}</td>`).join('')}</tr>`)
      .join('')}</tbody></table>
<h3>By task</h3>${f.tasks.length ? `<table><thead><tr><th>ID</th><th>Task</th>${f.columns.map((col) => `<th>${esc(col.title)}</th>`).join('')}</tr></thead><tbody>${f.tasks
      .slice(0, 300)
      .map((t) => `<tr><td class="nowrap">${esc(t.key ?? '-')}</td><td>${esc(t.name)}</td>${f.columns.map((col) => `<td>${esc(t.amounts.find((a) => a.columnId === col.columnId)?.amount.display ?? '-')}</td>`).join('')}</tr>`)
      .join('')}</tbody></table>` : '<p class="muted">No task has an amount.</p>'}
${f.changes.length ? `<h3>Financial changes recorded in the period</h3><table><thead><tr><th>Date</th><th>Task</th><th>Column</th><th>Before</th><th>After</th><th>By</th></tr></thead><tbody>${f.changes.map((x) => `<tr><td>${esc(fmtDay(x.at, tz))}</td><td>${esc(x.task)}</td><td>${esc(x.column)}</td><td>${esc(x.before)}</td><td>${esc(x.after)}</td><td>${esc(x.actor ?? '-')}</td></tr>`).join('')}</tbody></table>` : ''}
</section>`);
  }
  if (has('next')) {
    const n = r.next;
    parts.push(`<section><h2>${SECTION_LABELS.next}</h2><p class="muted">${esc(n.start)} to ${esc(n.end)}: open tasks due or starting in this window.</p>
<h3>Planned tasks</h3>${taskTable(n.planned, 'No open task is due or starts in the next period.')}
<h3>Upcoming milestones</h3>${taskTable(n.milestones, 'None.')}
<h3>Key priorities (critical and high priority open tasks)</h3>${taskTable(n.priorities, 'None.')}
${commentaryBlock(c.nextPriorities, c.author)}
<h3>Resource requirements (open tasks per person)</h3>${n.workload.length ? `<table><thead><tr><th>Person</th><th>Open tasks</th><th>Of which overdue</th></tr></thead><tbody>${n.workload.map((w) => `<tr><td>${esc(w.owner)}</td><td>${w.open}</td><td>${w.overdue}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">No open tasks.</p>'}
${n.unscheduled ? `<p class="small">${n.unscheduled} open task(s) have no date.</p>` : ''}
${commentaryBlock(c.resources, c.author)}
</section>`);
  }
  if (has('timeline')) {
    parts.push(`<section><h2>${SECTION_LABELS.timeline}</h2>${r.timeline.events.length ? `<table><thead><tr><th>Date and time</th><th>Event</th><th>By</th></tr></thead><tbody>${r.timeline.events.map((e) => `<tr><td class="nowrap">${esc(fmtTime(e.at, tz))}</td><td>${esc(e.text)}</td><td>${esc(e.actor ?? '-')}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">No significant events were recorded in this period.</p>'}${r.timeline.truncated ? '<p class="small">Only the latest 1,000 events are listed.</p>' : ''}</section>`);
  }
  if (has('categories') && r.categories) parts.push(categoriesHtml(r.categories));
  if (has('schedule') && r.schedule) parts.push(scheduleHtml(r.schedule));
  if (has('baseline') && r.baseline) parts.push(baselineHtml(r.baseline));
  if (has('evm') && r.evm) parts.push(evmHtml(r.evm));
  const notes = [...r.history.notes, ...r.truncated];
  // A company profile on its own is about the company, not the board's history: it carries its own source note.
  if (has('notes')) parts.push(`<section class="notes"><h2>About this report</h2>
<p>Every figure, task and date comes from the activity recorded in KEVOS® Project Management. Past statuses are taken from the recorded history of changes, not inferred from today's values. ${r.history.reliableFrom ? `Reliable activity history for this board is available from ${esc(fmtDay(r.history.reliableFrom, tz))}.` : 'No activity has been recorded on this board.'}</p>
${notes.length ? `<ul>${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
${r.meta.filters.statuses.length || r.meta.filters.owners.length ? `<p class="small">Task lists are filtered${r.meta.filters.statuses.length ? ` to statuses: ${esc(r.meta.filters.statuses.join(', '))}` : ''}${r.meta.filters.owners.length ? ` and owners: ${esc(r.meta.filters.owners.join(', '))}` : ''}. Totals count every task.</p>` : ''}
</section>`);

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(r.meta.title)}</title>
<style>
@page{size:A4;margin:16mm 14mm 18mm}
*{box-sizing:border-box}
body{margin:0;background:#fff;color:#1e293b;font:13px/1.5 "Inter Tight",Inter,"Segoe UI",Helvetica,Arial,sans-serif}
.page{max-width:900px;margin:0 auto;padding:28px}
h1,h2,h3{font-family:Oxanium,"Inter Tight",Helvetica,Arial,sans-serif;color:${NAVY};margin:0}
h1{font-size:30px;margin:6px 0 4px}
h2{font-size:19px;padding-bottom:6px;border-bottom:2px solid ${NAVY};margin:28px 0 12px}
h3{font-size:14px;margin:18px 0 8px}
p{margin:0 0 8px}
.muted{color:#64748b}.small{font-size:11.5px}
table{width:100%;border-collapse:collapse;margin:6px 0 12px;font-size:12px}
th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #e2e8f0;vertical-align:top}
thead th{background:#f1f5f9;color:${NAVY};font-weight:600}
tr{page-break-inside:avoid}
.kv th{width:200px;background:none;color:#475569;font-weight:500}
.rich p{margin:0 0 6px}.rich p:last-child{margin-bottom:0}.rich ul,.rich ol{margin:4px 0 6px;padding-left:20px}.rich ul.checklist{list-style:none;padding-left:2px}.rich blockquote{border-left:3px solid #cbd5e1;margin:4px 0;padding-left:10px;color:#475569}.rich h4{font-size:13px;margin:10px 0 4px;color:#0a1f33}.rich h5{font-size:12px;margin:8px 0 4px;color:#0a1f33}.rich a{color:#234ed8}
.cover{border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;page-break-after:always}
.brand{background:${NAVY};color:#fff;padding:18px 24px;font:700 20px/1 Oxanium,Helvetica,Arial,sans-serif;letter-spacing:.06em}
.brand .dot{display:inline-block;width:8px;height:8px;background:#3162ff;border-radius:2px;margin-left:6px}
.brand .sub{display:block;font:400 12px/1.6 "Inter Tight",Helvetica,Arial,sans-serif;color:#cbd5e1;letter-spacing:0;margin-top:4px}
.cover-body{padding:28px 24px}
.eyebrow{color:${BRAND_BLUE};font-weight:600;text-transform:uppercase;letter-spacing:.06em;font-size:12px}
.lead{font-size:16px;color:#334155}
.kpis{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0 12px}
.kpi{flex:1 1 120px;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px}
.kpi-v{font:700 20px/1.2 Oxanium,Helvetica,Arial,sans-serif;color:${NAVY}}
.kpi-l{font-size:11px;color:#64748b}
.kpis.three .kpi{flex:1 1 30%}
.kpi.green{border-color:#86efac}.kpi.amber{border-color:#fcd34d}.kpi.red{border-color:#fca5a5}
.pill{display:inline-block;padding:1px 8px;border-radius:10px;background:#f1f5f9;font-size:11px}
.pill.done{background:#dcfce7}.pill.blocked{background:#fee2e2}.pill.in_progress{background:#ccfbf1}.pill.pending_approval{background:#ede9fe}
.late{color:#b91c1c}
.desc{color:#64748b;font-size:11px;margin-top:2px}
.tag{display:inline-block;font-size:10px;color:#475569;border:1px solid #cbd5e1;border-radius:4px;padding:0 4px;margin-left:4px}
.commentary{border-left:3px solid ${BRAND_BLUE};background:#f0fdfa;padding:8px 12px;margin:8px 0 12px}
.commentary-h{font-size:11px;color:${BRAND_BLUE};font-weight:600;margin-bottom:2px}
.chart{width:100%;max-width:680px;height:auto;margin:4px 0 8px}
.dash,.roadmap{display:block;width:100%;height:auto;margin:6px 0 12px;font-family:"Inter Tight",Inter,"Segoe UI",Helvetica,Arial,sans-serif;page-break-inside:avoid}
.notes{border-top:1px solid #e2e8f0;margin-top:24px}
.nowrap{white-space:nowrap}
.footer{margin-top:28px;padding-top:10px;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;display:flex;justify-content:space-between;gap:10px}
section{page-break-inside:auto}
.swatch{display:inline-block;vertical-align:baseline;margin-right:2px}
.category{border-top:1px solid #e2e8f0;padding-top:4px;margin-top:10px;page-break-inside:avoid}
.category ul{margin:4px 0 8px;padding-left:20px}
table.dense{font-size:10.5px}
table.dense th,table.dense td{padding:4px 5px}
.pill.critical{background:#fee2e2}.pill.near_critical{background:#fef3c7}.pill.invalid{background:#fee2e2}
.caution{border-left:3px solid #d97706;background:#fffbeb;padding:8px 12px;margin:8px 0 12px;font-size:12px}
table.defs td:first-child{width:70px}
.profile-band{background:${NAVY};color:#fff;border-radius:10px;padding:18px 22px;margin:4px 0 14px}
.profile-for{color:#5eead4;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.06em}
.profile-name{font:700 24px/1.2 Oxanium,Helvetica,Arial,sans-serif;margin-top:4px}
.profile-project{color:#cbd5e1;font-size:13px;margin-top:2px}
@media print{.page{padding:0}h2{page-break-after:avoid}h3{page-break-after:avoid}}
</style></head><body><main class="page">
${parts.join('\n')}
<div class="footer"><span>KEVOS® · ${esc(r.meta.organisation)} - ${esc(r.meta.projectName)} - ${esc(r.meta.period.label)}</span><span>${r.meta.confidentiality ? `${esc(r.meta.confidentiality)} - ` : ''}Generated ${esc(fmtTime(r.meta.generatedAt, tz))} - KEVOS® Project Management</span></div>
</main></body></html>`;
}
