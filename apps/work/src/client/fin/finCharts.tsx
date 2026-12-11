// Charts for Finance that the shared ones (src/client/components/charts/Charts.tsx) do not draw: two series side by
// side (income and expenses) and a line that can go below zero (cash). Values are in dollars (major units); the
// caller formats tooltips. Colours: the CRM's categorical order, checked for colour-blind separation on each theme's
// surface (dataviz validator: blue and orange pass in light and dark); a single series is BIZOMAT teal.
// Drawn at the width they have on screen (never stretched), with four or five round gridlines, a solid zero line,
// bars no wider than 28 px with rounded tops, month labels thinned to fit, a readout for the month under the pointer
// or keyboard focus, and a plain message when every value is zero (owner, 11 Dec 2026: "look like MYOB or Xero").
import { useState } from 'react';
import { BRAND } from '../lib/brand';
import { useWidth } from '../components/charts/useWidth';

const SERIES_LIGHT = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6', '#e34948'];
const SERIES_DARK = ['#3987e5', '#d95926', '#199e70', '#c98500', '#d55181', '#008300', '#9085e9', '#e66767'];

/** The i-th categorical colour for the current theme (fixed order, never cycled: past eight, callers fold into Other). */
export function seriesColor(i: number): string {
  const dark = typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark';
  const list = dark ? SERIES_DARK : SERIES_LIGHT;
  return list[Math.min(i, list.length - 1)];
}

export const TEAL = BRAND.colors.teal;

/** Compact axis label: 1200 -> 1.2k, 2500000 -> 2.5M. */
export function compact(n: number): string {
  const a = Math.abs(n);
  const s = n < 0 ? '-' : '';
  if (a >= 1_000_000) return `${s}${+(a / 1_000_000).toFixed(1)}M`;
  if (a >= 10_000) return `${s}${(a / 1000).toFixed(0)}k`;
  if (a >= 1000) return `${s}${+(a / 1000).toFixed(1)}k`;
  return `${s}${Number.isInteger(a) ? a : a.toFixed(1)}`;
}

/** A round step for about `n` gridlines: 152,000 over 4 lines -> 50,000. */
function niceStep(range: number, n: number): number {
  if (!(range > 0)) return 1;
  const raw = range / n;
  const exp = 10 ** Math.floor(Math.log10(raw));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * exp >= raw * (1 - 1e-9)) return m * exp;
  return 10 * exp;
}

/** The axis: round ticks covering every value and zero; all zeros give a single line at the bottom. */
function domain(values: number[], lines = 4) {
  const max = Math.max(0, ...values);
  const min = Math.min(0, ...values);
  if (max === 0 && min === 0) return { top: 1, bottom: 0, span: 1, ticks: [0], empty: true };
  const step = niceStep(max - min, lines);
  const top = Math.ceil(max / step - 1e-9) * step;
  const bottom = Math.floor(min / step + 1e-9) * step;
  const ticks: number[] = [];
  for (let t = bottom; t <= top + step / 2; t += step) ticks.push(Math.round(t * 100) / 100);
  return { top, bottom, span: top - bottom || 1, ticks, empty: false };
}

/** Rounded top corners only (bottom corners on a bar below zero), as accounting charts draw them. */
function barPath(x: number, y: number, w: number, h: number, up: boolean): string {
  const r = Math.min(3, w / 2, h);
  if (h <= 0) return '';
  return up
    ? `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`
    : `M${x},${y}V${y + h - r}Q${x},${y + h} ${x + r},${y + h}H${x + w - r}Q${x + w},${y + h} ${x + w},${y + h - r}V${y}Z`;
}

/** Which labels to show so that each has about 44 px. */
function labelEvery(count: number, room: number) {
  return Math.max(1, Math.ceil(count / Math.max(1, Math.floor(room / 44))));
}

const axisWidth = (ticks: number[]) => Math.max(28, ...ticks.map((t) => compact(t).length * 7 + 10));

/** A small box with the hovered group's figures, kept inside the chart. */
function Readout({ x, W, title, rows }: { x: number; W: number; title: string; rows: { label: string; value: string; color: string }[] }) {
  const bw = Math.max(120, Math.max(title.length, ...rows.map((r) => r.label.length + r.value.length + 2)) * 6.6 + 24);
  const bh = 22 + rows.length * 17;
  const bx = Math.min(Math.max(4, x - bw / 2), W - bw - 4);
  return (
    <g className="chart-readout" pointerEvents="none">
      <rect x={bx} y={4} width={bw} height={bh} rx={6} fill="var(--surface)" stroke="var(--border)" />
      <text x={bx + 10} y={20} className="chart-readout-title">{title}</text>
      {rows.map((r, i) => (
        <g key={r.label}>
          <rect x={bx + 10} y={28 + i * 17} width={8} height={8} rx={2} fill={r.color} />
          <text x={bx + 24} y={36 + i * 17}>{r.label}</text>
          <text x={bx + bw - 10} y={36 + i * 17} textAnchor="end" className="chart-readout-value">{r.value}</text>
        </g>
      ))}
    </g>
  );
}

export interface GroupDatum {
  key: string;
  label: string;
  values: number[];
}

/** Bars of two (or more) series side by side per group, anchored at zero, with a legend. */
export function GroupedBars({ groups, series, height = 240, format, emptyText = 'Nothing recorded in this period yet' }: { groups: GroupDatum[]; series: { label: string; color: string }[]; height?: number; format: (v: number) => string; emptyText?: string }) {
  const [ref, W] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  if (!groups.length) return <div className="muted small chart-empty">No data to display</div>;
  const d = domain(groups.flatMap((g) => g.values));
  const pad = { l: axisWidth(d.ticks), b: 28, t: 12, r: 8 };
  const inner = W - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const y = (v: number) => pad.t + ((d.top - v) / d.span) * ih;
  const gw = inner / groups.length;
  const gap = 3;
  const bw = Math.max(3, Math.min(28, (gw * 0.7 - gap * (series.length - 1)) / series.length));
  const cluster = bw * series.length + gap * (series.length - 1);
  const every = labelEvery(groups.length, inner);
  const summary = groups.map((g) => `${g.label}: ${g.values.map((v, i) => `${series[i]?.label} ${format(v)}`).join(', ')}`).join('; ');
  return (
    <div className="chart fin-chart" ref={ref}>
      {series.length > 1 ? (
        <div className="legend" aria-hidden>
          {series.map((s) => (
            <span key={s.label}>
              <svg width="10" height="10" aria-hidden><rect width="10" height="10" rx="2" fill={s.color} /></svg> {s.label}
            </span>
          ))}
        </div>
      ) : null}
      <svg className="chart-svg" role="img" aria-label={summary} width={W} height={height} viewBox={`0 0 ${W} ${height}`} onMouseLeave={() => setHover(null)}>
        {d.ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke={t === 0 ? 'var(--text-3)' : 'var(--border)'} strokeDasharray={t === 0 ? undefined : '3 4'} />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end">{compact(t)}</text>
          </g>
        ))}
        {groups.map((g, gi) => {
          const gx = pad.l + gi * gw;
          const x0 = gx + (gw - cluster) / 2;
          return (
            <g key={g.key} onMouseEnter={() => setHover(gi)} onFocus={() => setHover(gi)} onBlur={() => setHover(null)} tabIndex={d.empty ? undefined : 0} aria-label={`${g.label}: ${g.values.map((v, i) => `${series[i]?.label} ${format(v)}`).join(', ')}`}>
              <rect x={gx} y={pad.t} width={gw} height={ih} fill={hover === gi ? 'var(--surface-2)' : 'transparent'} />
              {g.values.map((v, si) => {
                const h = Math.abs(y(v) - y(0));
                return h > 0 ? <path key={si} d={barPath(x0 + si * (bw + gap), v >= 0 ? y(v) : y(0), bw, h, v >= 0)} fill={series[si]?.color ?? TEAL} /> : null;
              })}
              {gi % every === 0 ? <text x={gx + gw / 2} y={height - 8} textAnchor="middle">{g.label}</text> : null}
            </g>
          );
        })}
        {d.empty ? <text x={pad.l + inner / 2} y={pad.t + ih / 2} textAnchor="middle" className="chart-empty-text">{emptyText}</text> : null}
        {hover !== null && !d.empty ? <Readout x={pad.l + hover * gw + gw / 2} W={W} title={groups[hover].label} rows={groups[hover].values.map((v, i) => ({ label: series[i]?.label ?? '', value: format(v), color: series[i]?.color ?? TEAL }))} /> : null}
      </svg>
    </div>
  );
}

/** One series as a line that may cross zero (a zero line is drawn when it does). */
export function SignedLine({ data, height = 220, format, color = TEAL, seriesLabel = 'Value', emptyText = 'Nothing recorded in this period yet' }: { data: { key: string; label: string; value: number }[]; height?: number; format: (v: number) => string; color?: string; seriesLabel?: string; emptyText?: string }) {
  const [ref, W] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  if (!data.length) return <div className="muted small chart-empty">No data to display</div>;
  const d = domain(data.map((p) => p.value));
  const pad = { l: axisWidth(d.ticks), b: 28, t: 12, r: 16 };
  const inner = W - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const y = (v: number) => pad.t + ((d.top - v) / d.span) * ih;
  // Inset so the first and last points (and their labels) sit inside the chart, not on its edges.
  const inset = data.length > 1 ? Math.min(24, inner / (data.length - 1) / 2) : 0;
  const step = data.length > 1 ? (inner - 2 * inset) / (data.length - 1) : 0;
  const x0 = data.length > 1 ? pad.l + inset : pad.l + inner / 2;
  const pts = data.map((p, i) => [x0 + i * step, y(p.value)] as const);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
  const area = `${path} L${pts[pts.length - 1][0]},${y(0)} L${pts[0][0]},${y(0)} Z`;
  const every = labelEvery(data.length, inner);
  const zone = data.length > 1 ? step : inner;
  return (
    <div className="chart fin-chart" ref={ref}>
      <svg className="chart-svg" role="img" aria-label={data.map((p) => `${p.label} ${format(p.value)}`).join(', ')} width={W} height={height} viewBox={`0 0 ${W} ${height}`} onMouseLeave={() => setHover(null)}>
        {d.ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke={t === 0 ? 'var(--text-3)' : 'var(--border)'} strokeDasharray={t === 0 ? undefined : '3 4'} />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end">{compact(t)}</text>
          </g>
        ))}
        {!d.empty ? <path d={area} fill={color} opacity={0.1} /> : null}
        {!d.empty ? <path d={path} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" /> : null}
        {pts.map((p, i) => (
          <g key={data[i].key} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={d.empty ? undefined : 0} aria-label={`${data[i].label}: ${format(data[i].value)}`}>
            <rect x={p[0] - zone / 2} y={pad.t} width={zone} height={ih} fill="transparent" />
            {hover === i ? <line x1={p[0]} x2={p[0]} y1={pad.t} y2={pad.t + ih} stroke="var(--border-strong, var(--border))" /> : null}
            {!d.empty ? <circle cx={p[0]} cy={p[1]} r={hover === i ? 5 : 3.5} fill={data[i].value < 0 ? 'var(--danger)' : color} stroke="var(--surface)" strokeWidth={1.5} /> : null}
            {i % every === 0 ? <text x={p[0]} y={height - 8} textAnchor="middle">{data[i].label.slice(0, 10)}</text> : null}
          </g>
        ))}
        {d.empty ? <text x={pad.l + inner / 2} y={pad.t + ih / 2} textAnchor="middle" className="chart-empty-text">{emptyText}</text> : null}
        {hover !== null && !d.empty ? <Readout x={pts[hover][0]} W={W} title={data[hover].label} rows={[{ label: seriesLabel, value: format(data[hover].value), color: data[hover].value < 0 ? 'var(--danger)' : color }]} /> : null}
      </svg>
    </div>
  );
}
