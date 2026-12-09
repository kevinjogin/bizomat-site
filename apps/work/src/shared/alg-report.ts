// The role is resolved from the authenticated session on the server.
export function canUseAlgReport(email: string, platformRole: string | null | undefined) {
  return email.trim().toLowerCase() === 'kevin@kevos.com' && (platformRole === 'admin' || platformRole === 'founder');
}

const CATEGORY_TYPES = new Set(['dropdown', 'tags', 'text', 'long_text', 'status']);

export function algCategoryColumns<T extends { type: string; title: string }>(columns: T[]): T[] {
  return columns.filter(column => CATEGORY_TYPES.has(column.type));
}

export function defaultAlgCategoryColumn<T extends { type: string; title: string }>(columns: T[]): T | undefined {
  return algCategoryColumns(columns).find(column => /^(?:(?:work|task|project|job)\s+)?categor(?:y|ies)$/i.test(column.title.trim()));
}
