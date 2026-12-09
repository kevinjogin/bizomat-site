import { isCancelledLabel, labelsOf } from '../../shared/columns';
import { todayIn } from '../../shared/dates';
import type { ColumnDTO, ItemDTO } from '../../shared/types';

export const COMPLETED_DATE_ID = 'system:completed-date';

export function completionColumn(boardId: string): ColumnDTO {
  return {
    id: COMPLETED_DATE_ID, boardId, title: 'Completed date', type: 'date', settings: {},
    position: 0, width: 145, hidden: false, required: false, description: 'Recorded when a task is marked done.',
  };
}

export function completedDay(item: ItemDTO, timezone?: string): string | null {
  return item.completedAt == null ? null : todayIn(timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone, item.completedAt);
}

const childIndex = new WeakMap<ItemDTO[], Map<string, ItemDTO[]>>();

function childrenOf(items: ItemDTO[], parentId: string): ItemDTO[] {
  let index = childIndex.get(items);
  if (!index) {
    index = new Map();
    for (const item of items) {
      if (!item.parentItemId) continue;
      const siblings = index.get(item.parentItemId);
      if (siblings) siblings.push(item);
      else index.set(item.parentItemId, [item]);
    }
    childIndex.set(items, index);
  }
  return index.get(parentId) ?? [];
}

export function taskStatusBackground(item: ItemDTO, column: ColumnDTO, items: ItemDTO[]): string | undefined {
  const labels = labelsOf(column);
  const own = labels.find(label => label.id === item.values[column.id]);
  if (column.type !== 'status' || item.parentItemId || (own && isCancelledLabel(own))) return own?.color;

  const colours = new Map<string, number>();
  for (const child of childrenOf(items, item.id)) {
    const label = labels.find(option => option.id === child.values[column.id]);
    if (label && isCancelledLabel(label)) continue;
    const colour = label?.color ?? '#94a3b8';
    colours.set(colour, (colours.get(colour) ?? 0) + 1);
  }
  if (!colours.size) return own?.color;
  if (colours.size === 1) return colours.keys().next().value;
  const total = Array.from(colours.values()).reduce((sum, count) => sum + count, 0);
  let offset = 0;
  const stops = Array.from(colours, ([colour, count]) => {
    const centre = (offset + count / 2) * 100 / total;
    offset += count;
    return colour + ' ' + centre + '%';
  });
  return 'linear-gradient(90deg, ' + stops.join(', ') + ')';
}
