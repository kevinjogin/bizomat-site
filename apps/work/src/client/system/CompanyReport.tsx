// The company report (owner, 11 Dec 2026: "one holistic report for that company"): every tool and module of one company
// on one page for a period, ready to print or save as PDF, and as a CSV. Every figure comes from the tool's or module's
// own endpoint, which decides what this person may see; a part they may not see says so instead of showing figures.
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { get } from '../lib/api';
import { usePageTitle } from '../lib/hooks';
import { Icon } from '../components/ui/Icon';
import { formatMoney } from '../../shared/crm/money';
import { localToday } from './maintenance/api';
import type { OperationsCounts } from './ModuleHome';

interface Tool { app: 'tasks' | 'crm' | 'finance'; id: string; name: string; kind?: string; numbers: Record<string, number | string | undefined> | null }
interface View { company: { id: string; name: string; kind: 'registered' | 'own' | 'demo'; role: string }; tools: Tool[]; people: number | null }
interface FinReport { title: string; columns: { label: string }[]; rows: { cells: (string | number | null)[]; style?: string; indent?: number }[]; summary?: Record<string, number | string | boolean | null> }

const enc = encodeURIComponent;
const yearAgo = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() - 1);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};
const num = (v: unknown) => (typeof v === 'number' ? v.toLocaleString() : '0');

type Line = [section: string, label: string, value: string];

export function CompanyReport({ view }: { view: View }) {
  usePageTitle(`Company report: ${view.company.name}`);
  const today = localToday();
  const [from, setFrom] = useState(yearAgo(today));
  const [to, setTo] = useState(today);
  const id = view.company.id;
  const books = view.tools.find((t) => t.app === 'finance' && (view.company.kind === 'own' ? t.kind === 'personal' : t.kind === 'business')) ?? view.tools.find((t) => t.app === 'finance');
  const currency = (books?.numbers?.currency as string | undefined) ?? 'AUD';
  const money = (cents: unknown) => formatMoney(typeof cents === 'number' ? cents : 0, currency);
  const pl = useQuery({ queryKey: ['report', id, 'pl', books?.id, from, to], queryFn: () => get<FinReport>(`/fin/orgs/${enc(books!.id)}/reports/profit_loss?from=${from}&to=${to}`), enabled: !!books, retry: false });
  const bs = useQuery({ queryKey: ['report', id, 'bs', books?.id, to], queryFn: () => get<FinReport>(`/fin/orgs/${enc(books!.id)}/reports/balance_sheet?date=${to}`), enabled: !!books, retry: false });
  const ops = useQuery({ queryKey: ['erp', id, 'operations'], queryFn: () => get<OperationsCounts>(`/erp/c/${enc(id)}/operations`), retry: false, staleTime: 60_000 });
  const products = useQuery({ queryKey: ['erp', id, 'overview'], queryFn: () => get<any>(`/erp/c/${enc(id)}/overview`), retry: false, staleTime: 60_000 });
  const mt = useQuery({ queryKey: ['mt', id, 'overview', today], queryFn: () => get<any>(`/maintenance/c/${enc(id)}/overview?today=${today}`), retry: false, staleTime: 60_000 });

  const tasks = view.tools.filter((t) => t.app === 'tasks');
  const crm = view.tools.filter((t) => t.app === 'crm');

  // Every figure shown, in order, for the CSV.
  const lines = useMemo(() => {
    const out: Line[] = [];
    const s = pl.data?.summary;
    if (s) out.push(['Finance', 'Income', money(s.income)], ['Finance', 'Expenses', money(s.expenses)], ['Finance', 'Net profit', money(s.net)]);
    const b = bs.data?.summary;
    if (b) out.push(['Finance', 'Assets', money(b.assets)], ['Finance', 'Liabilities', money(b.liabilities)], ['Finance', 'Net assets', money(b.netAssets)]);
    if (books?.numbers) out.push(['Finance', 'Owed to the company', money(books.numbers.receivable)], ['Finance', 'Owed by the company', money(books.numbers.payable)]);
    for (const t of tasks) if (t.numbers) out.push([`Projects: ${t.name}`, 'Open tasks', num(t.numbers.open)], [`Projects: ${t.name}`, 'Overdue', num(t.numbers.overdue)], [`Projects: ${t.name}`, 'Due in 7 days', num(t.numbers.dueSoon)], [`Projects: ${t.name}`, 'Projects', num(t.numbers.projects)]);
    for (const t of crm) if (t.numbers) out.push(['Sales and CRM', 'Open deals', num(t.numbers.openDeals)], ['Sales and CRM', 'Pipeline', formatMoney(Number(t.numbers.openValue ?? 0), String(t.numbers.currency ?? currency))], ['Sales and CRM', 'Won in 30 days', formatMoney(Number(t.numbers.wonValue30d ?? 0), String(t.numbers.currency ?? currency))], ['Sales and CRM', 'Follow-ups due', num(t.numbers.followUpsDue)]);
    const p = products.data;
    if (p) out.push(['Products', 'Products', num(p.products?.total)], ['Products', 'Active', num(p.products?.active)], ['Products', 'Change requests open', num(p.changeRequests?.open)]);
    const o = ops.data;
    if (o) {
      out.push(['Procurement', 'Requisitions to approve', num(o.requisitions.submitted)], ['Procurement', 'Purchase orders to approve', num(o.purchaseOrders.awaitingApproval)], ['Procurement', 'Purchase orders to receive', num(o.purchaseOrders.toReceive)], ['Procurement', 'Receipts in 30 days', num(o.receipts.last30Days)]);
      out.push(['Warehouse', 'Stock value', money(o.stock.valueCents)], ['Warehouse', 'Products to reorder', num(o.stock.belowReorder)], ['Warehouse', 'Warehouses', num(o.stock.warehouses)]);
      if (o.manufacturing) out.push(['Manufacturing', 'Orders in production', num(o.manufacturing.inProgress)], ['Manufacturing', 'Orders late', num(o.manufacturing.late)]);
      if (o.quality) out.push(['Quality', 'Open nonconformances', num(o.quality.openNcrs)], ['Quality', 'Waiting for inspection', num(o.quality.toInspect)], ['Quality', 'Overdue corrective actions', num(o.quality.overdueCapas)]);
      if (o.supplyChain) out.push(['Sales orders and dispatch', 'Orders to allocate', num(o.supplyChain.ordersToAllocate)], ['Sales orders and dispatch', 'Orders late', num(o.supplyChain.ordersLate)], ['Sales orders and dispatch', 'To dispatch', num(o.supplyChain.toDispatch)], ['Sales orders and dispatch', 'To invoice', num(o.supplyChain.toInvoice)]);
    }
    const m = mt.data;
    if (m) out.push(['Maintenance', 'Open work orders', num(m.openWorkOrders)], ['Maintenance', 'Overdue', num(m.overdue)], ['Maintenance', 'Assets', num(m.assets)], ['Maintenance', 'Assets down', num(m.assetsDown)]);
    return out;
  }, [pl.data, bs.data, books, tasks, crm, products.data, ops.data, mt.data]);

  const csv = () => {
    const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const text = [['Section', 'Figure', 'Value'], [view.company.name, `From ${from} to ${to}`, ''], ...lines].map((r) => r.map(esc).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([`${String.fromCharCode(0xfeff)}${text}\r\n`], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${view.company.name.replace(/[^A-Za-z0-9 _.-]/g, '')} company report ${from} to ${to}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const sections = [...new Set(lines.map((l) => l[0]))];
  const plRows = (pl.data?.rows ?? []).filter((r) => r.style === 'heading' || r.style === 'total' || r.style === 'subtotal' || (r.indent ?? 0) <= 1);
  return (
    <div className="page report-page">
      <div className="report-head">
        <div>
          <p className="report-kicker">{view.company.kind === 'own' ? 'Personal' : 'Company'} report</p>
          <h1 className="report-title">{view.company.name}</h1>
          <p className="muted">From {from} to {to} · prepared {new Date().toLocaleDateString()}</p>
        </div>
        <div className="row wrap no-print">
          <label className="field-inline">From <input className="input" type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="field-inline">To <input className="input" type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></label>
          <button className="btn" onClick={csv}><Icon name="download" /> CSV</button>
          <button className="btn primary" onClick={() => window.print()}><Icon name="file" /> Print or save as PDF</button>
        </div>
      </div>

      <section className="report-section">
        <h2>Finance</h2>
        {!books ? <p className="muted">This {view.company.kind === 'own' ? 'Personal space' : 'company'} has no Finance books.</p> : pl.error ? <p className="muted">Your Finance role does not include reports.</p> : (
          <>
            <div className="report-kpis">
              <Kpi label="Income" value={money(pl.data?.summary?.income)} />
              <Kpi label="Expenses" value={money(pl.data?.summary?.expenses)} />
              <Kpi label="Net profit" value={money(pl.data?.summary?.net)} tone={Number(pl.data?.summary?.net ?? 0) < 0 ? 'neg' : 'pos'} />
              <Kpi label={`Net assets at ${to}`} value={money(bs.data?.summary?.netAssets)} />
            </div>
            {plRows.length ? (
              <table className="report-table">
                <thead><tr><th>Profit and loss</th><th className="num">{pl.data?.columns[1]?.label ?? 'Amount'}</th></tr></thead>
                <tbody>
                  {plRows.map((r, i) => (
                    <tr key={i} className={r.style ? `r-${r.style}` : ''}>
                      <td className={r.indent ? `ind-${Math.min(3, r.indent)}` : ''}>{r.cells[0]}</td>
                      <td className="num">{typeof r.cells[1] === 'number' ? money(r.cells[1]) : r.cells[1] ?? ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
          </>
        )}
      </section>

      {sections.filter((s) => s !== 'Finance').map((s) => (
        <section className="report-section" key={s}>
          <h2>{s}</h2>
          <div className="report-kpis">
            {lines.filter((l) => l[0] === s).map((l) => <Kpi key={l[1]} label={l[1]} value={l[2]} />)}
          </div>
        </section>
      ))}

      <p className="muted small report-foot">
        Figures come from each tool and module as they stand now, except Finance, which covers the period chosen. A part this report leaves out is one your roles do not show you, or one the {view.company.kind === 'own' ? 'space' : 'company'} does not use.
        {view.people != null ? ` ${view.people} ${view.people === 1 ? 'person' : 'people'} in the company.` : ''}
      </p>
    </div>
  );
}

function Kpi({ label, value, tone }: { label: string; value: string; tone?: 'neg' | 'pos' }) {
  return (
    <div className="report-kpi">
      <span className="report-kpi-label">{label}</span>
      <strong className={`report-kpi-value${tone ? ` ${tone}` : ''}`}>{value}</strong>
    </div>
  );
}
