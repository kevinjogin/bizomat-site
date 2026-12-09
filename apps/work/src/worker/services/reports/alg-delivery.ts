// Period changes to actual costs and task prices recorded when the report is generated.
// Keep original precision through every addition and separate each currency.
import { getColumnType } from '../../../shared/columns';
import { toScaled, formatScaled } from '../../../shared/money';
import { resolveColumnCurrency, subtaskPriceTotals, taskPriceColumns } from '../../../shared/finance';
import { isFinancialColumn } from '../../../shared/permissions';
import type { ItemDTO, ColumnDTO } from '../../../shared/types';

type Amounts = Map<string, bigint>;
type Bucket = 'completed' | 'forecast';
export const DEFAULT_ALG_CATEGORY = 'Activities';
export type DeliveryRow = { name: string; category: string; bucket: Bucket; actual: Amounts; actualToDate: Amounts; price: Amounts };
type Input = {
  items: ItemDTO[]; columns: ColumnDTO[]; boardCurrency: string | null; workspaceCurrency: string | null;
  start: number; end: number; generatedAt: number; completed: Set<string>;
  categoryColumn?: ColumnDTO; financeAllowed: boolean;
  statusAt: (item: ItemDTO, at: number) => import('./build').StatusClass;
  valueAt: (item: ItemDTO, column: string, at: number) => unknown;
};

export function addAmounts(target: Amounts, source: Amounts) {
  for (const [currency, value] of source) target.set(currency, (target.get(currency) ?? 0n) + value);
}

export function displayAmounts(values: Amounts) {
  return Array.from(values, ([currency, value]) => formatScaled(value, currency) + (currency ? '' : ' (currency unset)')).join(' / ');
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
  const categoryTotals = {
    completed: new Map<string, { actual: Amounts; prices: Amounts }>(),
    forecast: new Map<string, { actual: Amounts; prices: Amounts }>(),
  };
  const completedPrices = new Map<string, bigint>();
  const openPrices = new Map<string, bigint>();
  const itemsById = new Map(input.items.map(item => [item.id, item]));
  const categoryColumn = input.categoryColumn;
  const rows: DeliveryRow[] = [];
  const financeColumns = input.financeAllowed ? input.columns.filter(isFinancialColumn) : [];
  const prices = taskPriceColumns(financeColumns);
  const priceIds = new Set(prices.map(column => column.id));
  const childPrices = subtaskPriceTotals(prices, input.items.filter(item => item.archivedAt == null));
  const columns = financeColumns.map(col => ({
    id: col.id, role: priceIds.has(col.id) ? 'price' : col.settings.financeRole,
    currency: resolveColumnCurrency(col.settings, input.boardCurrency, input.workspaceCurrency).currency ?? '',
  })).filter(col => col.role === 'actual_cost' || col.role === 'estimated_cost' || col.role === 'price');
  for (const item of input.items) {
    if (item.archivedAt != null && item.archivedAt < input.start) continue;
    const end = Math.min(item.archivedAt ?? input.end, input.end);
    const delivered = item.createdAt <= end && input.statusAt(item, end) === 'done'
      && (input.completed.has(item.id) || (item.completedAt != null && item.completedAt >= input.start && item.completedAt <= end));
    const currentStatus = input.statusAt(item, input.generatedAt);
    const upcoming = item.archivedAt == null && (currentStatus === 'in_progress' || currentStatus === 'not_started');
    const bucket = delivered ? 'completed' : upcoming ? 'forecast' : null;
    const parent = item.parentItemId ? itemsById.get(item.parentItemId) : undefined;
    const category = (categoryColumn && (categoryOf(item, categoryColumn) || (parent && categoryOf(parent, categoryColumn)))) || DEFAULT_ALG_CATEGORY;
    const spent = new Map<string, bigint>();
    const price = new Map<string, bigint>();
    const estimate = new Map<string, bigint>();
    const spentNow = new Map<string, bigint>();
    const period = new Map<string, bigint>();
    for (const col of columns) {
      const currentValue = toScaled(item.values[col.id]);
      if (col.role === 'price') {
        // Assign entered prices to their task's category and period, without also counting a parent override.
        if (currentValue != null && !childPrices.get(item.id)?.has(col.id)) {
          price.set(col.currency, (price.get(col.currency) ?? 0n) + currentValue);
        }
        continue;
      }
      if (col.role === 'estimated_cost') {
        if (currentValue != null) estimate.set(col.currency, (estimate.get(col.currency) ?? 0n) + currentValue);
        continue;
      }
      if (currentValue != null) spentNow.set(col.currency, (spentNow.get(col.currency) ?? 0n) + currentValue);
      if (item.createdAt > end) continue;
      const close = toScaled(input.valueAt(item, col.id, end));
      const open = item.createdAt < input.start ? toScaled(input.valueAt(item, col.id, input.start - 1)) : null;
      if (close == null && open == null) continue;
      spent.set(col.currency, (spent.get(col.currency) ?? 0n) + (close ?? 0n));
      period.set(col.currency, (period.get(col.currency) ?? 0n) + (close ?? 0n) - (open ?? 0n));
    }
    if (!item.parentItemId) addAmounts(actual, period);
    if (bucket === 'forecast' && !item.parentItemId) {
      for (const [currency, total] of estimate) {
        const remaining = total - (spentNow.get(currency) ?? 0n);
        forecast.set(currency, (forecast.get(currency) ?? 0n) + (remaining > 0n ? remaining : 0n));
      }
    }
    if (!bucket) continue;
    const totals = categoryTotals[bucket];
    const categoryAmounts = totals.get(category) ?? { actual: new Map(), prices: new Map() };
    if (!item.parentItemId) addAmounts(categoryAmounts.actual, period);
    addAmounts(categoryAmounts.prices, price);
    totals.set(category, categoryAmounts);
    addAmounts(bucket === 'completed' ? completedPrices : openPrices, price);
    rows.push({ name: item.name, category, bucket, actual: period, actualToDate: bucket === 'forecast' ? spentNow : spent, price });
  }
  rows.sort((a, b) => a.bucket.localeCompare(b.bucket)
    || Number(a.category === DEFAULT_ALG_CATEGORY) - Number(b.category === DEFAULT_ALG_CATEGORY)
    || a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
  return { actual, forecast, rows, categoryTotals, completedPrices, openPrices };
}
