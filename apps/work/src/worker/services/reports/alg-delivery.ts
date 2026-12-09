// Net changes to cumulative actual-cost fields during the selected period.
// Keep original precision through every addition and separate each currency.
import { toScaled, formatScaled } from '../../../shared/money';
import { resolveColumnCurrency } from '../../../shared/finance';
import { isFinancialColumn } from '../../../shared/permissions';
import type { ItemDTO, ColumnDTO } from '../../../shared/types';

type Amounts = Map<string, bigint>;
export type DeliveryRow = { name: string; group: string; groupId: string; status: string; section: 'delivery' | 'priorities' | 'upcoming'; actual: Amounts };
type Input = {
  items: ItemDTO[]; columns: ColumnDTO[]; boardCurrency: string | null; workspaceCurrency: string | null;
  start: number; end: number; completed: Set<string>; touched: Set<string>;
  groupName: Map<string, string>; issues: Map<string, string>; financeAllowed: boolean;
  statusAt: (item: ItemDTO, at: number) => import('./build').StatusClass;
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
  const actualByGroup = new Map<string, Amounts>();
  const rows: DeliveryRow[] = [];
  const columns = input.financeAllowed ? input.columns.filter(isFinancialColumn).map(col => ({
    id: col.id, role: col.settings.financeRole,
    currency: resolveColumnCurrency(col.settings, input.boardCurrency, input.workspaceCurrency).currency ?? '',
  })).filter(col => col.role === 'actual_cost' || col.role === 'estimated_cost') : [];
  for (const item of input.items) {
    if (item.createdAt > input.end || (item.archivedAt != null && item.archivedAt < input.start)) continue;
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
    if (!item.parentItemId && period.size) {
      addAmounts(actual, period);
      const categoryActual = actualByGroup.get(item.groupId) ?? new Map();
      addAmounts(categoryActual, period);
      actualByGroup.set(item.groupId, categoryActual);
    }
    const state = input.statusAt(item, end);
    const done = state === 'done';
    if (!item.parentItemId && !done && end === input.end && (item.archivedAt == null || item.archivedAt > input.end)) {
      for (const [currency, total] of estimate) {
        const remaining = total - (spent.get(currency) ?? 0n);
        forecast.set(currency, (forecast.get(currency) ?? 0n) + (remaining > 0n ? remaining : 0n));
      }
    }
    const issue = input.issues.get(item.id);
    const delivered = done && (input.completed.has(item.id) || (item.completedAt != null && item.completedAt >= input.start && item.completedAt <= end));
    const costChanged = Array.from(period.values()).some(v => v !== 0n);
    if (done && !delivered && !costChanged) continue;
    if (state === 'unknown' && !issue && !costChanged && item.createdAt < input.start && !input.touched.has(item.id)) continue;

    const section = done ? 'delivery' : state === 'not_started' ? 'upcoming' : 'priorities';
    const status = issue || ({
      done: delivered ? 'Completed' : 'Cost adjustment',
      in_progress: 'In progress',
      not_started: 'To do',
      blocked: 'Blocked',
      pending_approval: 'Pending approval',
      unknown: 'Status unavailable',
    })[state];
    rows.push({ name: item.name, group: input.groupName.get(item.groupId) || 'Other work', groupId: item.groupId, status, section, actual: period });
  }
  const groupOrder = new Map(Array.from(input.groupName.keys(), (id, position) => [id, position]));
  const positionOf = (id: string) => groupOrder.get(id) ?? groupOrder.size;
  rows.sort((a, b) => positionOf(a.groupId) - positionOf(b.groupId) || a.group.localeCompare(b.group) || a.name.localeCompare(b.name));
  return { actual, forecast, rows, actualByGroup };
}
