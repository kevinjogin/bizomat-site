// Period changes to actual costs and task prices recorded when the report is generated.
// Keep original precision through every addition and separate each currency.
import { getColumnType } from '../../../shared/columns';
import { toScaled, formatScaled } from '../../../shared/money';
import { resolveColumnCurrency } from '../../../shared/finance';
import { isFinancialColumn } from '../../../shared/permissions';
import type { ItemDTO, ColumnDTO } from '../../../shared/types';

type Amounts = Map<string, bigint>;
export type DeliveryRow = { name: string; category: string; status: string; actual: Amounts; actualToDate: Amounts; price: Amounts };
type Input = {
  items: ItemDTO[]; columns: ColumnDTO[]; boardCurrency: string | null; workspaceCurrency: string | null;
  start: number; end: number; completed: Set<string>; touched: Set<string>;
  categoryColumn?: ColumnDTO; issues: Map<string, string>; financeAllowed: boolean;
  statusAt: (item: ItemDTO, at: number) => import('./build').StatusClass;
  valueAt: (item: ItemDTO, column: string, at: number) => unknown;
};

export function addAmounts(target: Amounts, source: Amounts) {
  for (const [currency, value] of source) target.set(currency, (target.get(currency) ?? 0n) + value);
}

export function displayAmounts(values: Amounts) {
  return Array.from(values, ([currency, value]) => formatScaled(value, currency) + (currency ? '' : ' (currency unset)')).join(' / ');
}

function canUseAsPrice(column: ColumnDTO): boolean {
  const role = column.settings.financeRole;
  return (!role || role === 'other')
    && !/\b(?:budget|forecast|estimate[ds]?|expected|commit(?:ted|ment)|variance|savings?|remaining)\b/i.test(column.title);
}

function categoryOf(item: ItemDTO, column: ColumnDTO): string {
  const value = item.values[column.id];
  const type = getColumnType(column.type);
  if (Array.isArray(value)) {
    const names = value.map(part => type.toText([part], column.settings).trim()).filter(Boolean);
    return Array.from(new Set(names)).sort((a, b) => a.localeCompare(b)).join(', ');
  }
  return type.toText(value, column.settings).trim();
}

export function buildAlgDelivery(input: Input) {
  const actual = new Map<string, bigint>();
  const forecast = new Map<string, bigint>();
  const actualByCategory = new Map<string, Amounts>();
  const priceByCategory = new Map<string, Amounts>();
  const completedPrices = new Map<string, bigint>();
  const openPrices = new Map<string, bigint>();
  const itemsById = new Map(input.items.map(item => [item.id, item]));
  const categoryColumn = input.categoryColumn;
  const rows: DeliveryRow[] = [];
  const financeColumns = input.financeAllowed ? input.columns.filter(isFinancialColumn) : [];
  const unclassified = financeColumns.filter(canUseAsPrice);
  const prices = unclassified.filter(col => /\b(?:price|cost|finance|amount|paid|spend)\b/i.test(col.title));
  const priceIds = new Set((prices.length ? prices : unclassified.length === 1 ? unclassified : []).map(column => column.id));
  const columns = financeColumns.map(col => ({
    id: col.id, role: priceIds.has(col.id) ? 'price' : col.settings.financeRole,
    currency: resolveColumnCurrency(col.settings, input.boardCurrency, input.workspaceCurrency).currency ?? '',
  })).filter(col => col.role === 'actual_cost' || col.role === 'estimated_cost' || col.role === 'price');
  for (const item of input.items) {
    if (item.createdAt > input.end || (item.archivedAt != null && item.archivedAt < input.start)) continue;
    const end = Math.min(item.archivedAt ?? input.end, input.end);
    const parent = item.parentItemId ? itemsById.get(item.parentItemId) : undefined;
    const category = (categoryColumn && (categoryOf(item, categoryColumn) || (parent && categoryOf(parent, categoryColumn)))) || 'Uncategorised';
    const spent = new Map<string, bigint>();
    const price = new Map<string, bigint>();
    const countedPrice = new Map<string, bigint>();
    const estimate = new Map<string, bigint>();
    const period = new Map<string, bigint>();
    for (const col of columns) {
      const close = toScaled(col.role === 'price' ? item.values[col.id] : input.valueAt(item, col.id, end));
      if (col.role === 'price') {
        if (close != null) {
          price.set(col.currency, (price.get(col.currency) ?? 0n) + close);
          // The parent and subtask may both record the same cost in the same column.
          if (!parent || toScaled(parent.values[col.id]) == null) {
            countedPrice.set(col.currency, (countedPrice.get(col.currency) ?? 0n) + close);
          }
        }
        continue;
      }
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
      const categoryActual = actualByCategory.get(category) ?? new Map();
      addAmounts(categoryActual, period);
      actualByCategory.set(category, categoryActual);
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
    if (state === 'unknown' && !issue && !costChanged && !price.size && item.createdAt < input.start && !input.touched.has(item.id)) continue;

    const status = issue || ({
      done: delivered ? 'Completed' : 'Cost adjustment',
      in_progress: 'In progress',
      not_started: 'To do',
      blocked: 'Blocked',
      pending_approval: 'Pending approval',
      unknown: 'Status unavailable',
    })[state];
    if (countedPrice.size) {
      const categoryPrices = priceByCategory.get(category) ?? new Map();
      addAmounts(categoryPrices, countedPrice);
      priceByCategory.set(category, categoryPrices);
      addAmounts(done ? completedPrices : openPrices, countedPrice);
    }
    rows.push({ name: item.name, category, status, actual: period, actualToDate: spent, price });
  }
  rows.sort((a, b) => Number(a.category === 'Uncategorised') - Number(b.category === 'Uncategorised')
    || a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
  return { actual, forecast, rows, actualByCategory, priceByCategory, completedPrices, openPrices };
}
