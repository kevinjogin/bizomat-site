// Net changes to cumulative actual-cost fields during the selected period.
// Keep original precision through every addition and separate each currency.
import { toScaled, formatScaled } from '../../../shared/money';
import { resolveColumnCurrency } from '../../../shared/finance';
import { isFinancialColumn } from '../../../shared/permissions';
import type { ItemDTO, ColumnDTO } from '../../../shared/types';

type Amounts = Map<string, bigint>;
export type DeliveryRow = { name: string; group: string; status: string; milestone: boolean; actual: Amounts };
type Input = {
  items: ItemDTO[]; columns: ColumnDTO[]; boardCurrency: string | null; workspaceCurrency: string | null;
  start: number; end: number; completed: Set<string>; touched: Set<string>;
  groupName: Map<string, string>; issues: Map<string, string>; financeAllowed: boolean;
  isDone: (item: ItemDTO) => boolean; milestone: (item: ItemDTO) => boolean;
  valueAt: (item: ItemDTO, column: string, at: number) => unknown;
};

export function addAmounts(target: Amounts, source: Amounts) {
  for (const [currency, value] of source) target.set(currency, (target.get(currency) ?? 0n) + value);
}

export function displayAmounts(values: Amounts) {
  return Array.from(values, ([currency, value]) => formatScaled(value, currency) + (currency ? '' : ' (currency unset)')).join(' / ');
}

export function buildAlgDelivery(input: Input) {
  const actual = new Map<string, bigint>();
  const forecast = new Map<string, bigint>();
  const rows: DeliveryRow[] = [];
  const columns = input.financeAllowed ? input.columns.filter(isFinancialColumn).map(col => ({
    id: col.id, role: col.settings.financeRole,
    currency: resolveColumnCurrency(col.settings, input.boardCurrency, input.workspaceCurrency).currency ?? '',
  })).filter(col => col.role === 'actual_cost' || col.role === 'estimated_cost') : [];
  for (const item of input.items) {
    if (item.parentItemId || item.createdAt > input.end || (item.archivedAt != null && item.archivedAt < input.start)) continue;
    const end = Math.min(item.archivedAt ?? input.end, input.end);
    const spent = new Map<string, bigint>();
    const estimate = new Map<string, bigint>();
    const period = new Map<string, bigint>();
    for (const col of columns) {
      const close = toScaled(input.valueAt(item, col.id, end));
      if (col.role === 'estimated_cost') {
        if (close != null) estimate.set(col.currency, (estimate.get(col.currency) ?? 0n) + close);
        continue;
      }
      const open = item.createdAt < input.start ? toScaled(input.valueAt(item, col.id, input.start - 1)) : null;
      if (close == null && open == null) continue;
      spent.set(col.currency, (spent.get(col.currency) ?? 0n) + (close ?? 0n));
      period.set(col.currency, (period.get(col.currency) ?? 0n) + (close ?? 0n) - (open ?? 0n));
    }
    addAmounts(actual, period);
    const done = input.isDone(item);
    if (!done && end === input.end && (item.archivedAt == null || item.archivedAt > input.end)) {
      for (const [currency, total] of estimate) {
        const remaining = total - (spent.get(currency) ?? 0n);
        forecast.set(currency, (forecast.get(currency) ?? 0n) + (remaining > 0n ? remaining : 0n));
      }
    }
    const issue = input.issues.get(item.id);
    const delivered = input.completed.has(item.id) || (done && item.completedAt != null && item.completedAt >= input.start && item.completedAt <= input.end);
    const active = input.touched.has(item.id) || item.createdAt >= input.start;
    const costChanged = Array.from(period.values()).some(v => v !== 0n);
    if (!delivered && !issue && !active && !costChanged) continue;
    const status = delivered && done ? 'Delivered' : delivered ? 'Reopened' : issue || (active ? 'Updated' : 'Cost adjustment');
    rows.push({ name: item.name, group: input.groupName.get(item.groupId) || 'Other work', status, milestone: input.milestone(item), actual: period });
  }
  rows.sort((a,b) => Number(b.status === 'Delivered') - Number(a.status === 'Delivered') || Number(b.milestone) - Number(a.milestone) || a.name.localeCompare(b.name));
  return { actual, forecast, rows };
}
