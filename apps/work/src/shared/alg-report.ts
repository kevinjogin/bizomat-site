// The role is resolved from the authenticated session on the server.
export function canUseAlgReport(email: string, platformRole: string | null | undefined) {
  return email.trim().toLowerCase() === 'kevin@kevos.com' && (platformRole === 'admin' || platformRole === 'founder');
}

const CATEGORY_TYPES = new Set(['dropdown', 'tags', 'text', 'long_text', 'status', 'priority', 'formula']);

export function algCategoryColumns<T extends { type: string; title: string }>(columns: T[]): T[] {
  return columns.filter(column => CATEGORY_TYPES.has(column.type));
}

export function namedAlgCategoryColumns<T extends { type: string; title: string }>(columns: T[]): T[] {
  const named = algCategoryColumns(columns).map(column => ({
    column,
    title: column.title.normalize('NFKC').toLowerCase().replace(/[^a-z]+/g, ' ').trim(),
  }));
  const category = /\b(?:categor|catagor|catigor)(?:y|ies|ys|isation|ization)\b/;
  const standard = /^categor(?:y|ies)$/;
  const workType = /^(?:(?:work|task|activity|job|project) type|type of (?:work|activity))$/;
  return [
    ...named.filter(({ title }) => standard.test(title)),
    ...named.filter(({ title }) => category.test(title) && !standard.test(title)),
    ...named.filter(({ title }) => workType.test(title)),
  ].map(({ column }) => column);
}

export const ALG_SECTIONS = ['summary', 'decisions', 'completed', 'forecast', 'costs', 'next'] as const;
export type AlgSection = typeof ALG_SECTIONS[number];
export const ALG_LABELS: Record<AlgSection, string> = {
  summary: 'Executive summary', decisions: 'Decisions required',
  completed: 'Completed work', forecast: 'Forecast', costs: 'Costs, prices and totals', next: 'Next period notes',
};
