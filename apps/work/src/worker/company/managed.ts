// One place to edit an organisation (owner, 11 Dec 2026: "one place to edit organisations instead of allowing them to
// edit within settings of each tool"). A tool that a registered company runs (co_tools) takes its organisation details
// from the company: its name, legal name, ABN, address, email, phone and website are changed on the company's Company
// page and written into each tool from there (detailsToToolsStmts). The tools refuse changes to those details
// (assertNotCompanyManaged, 409 COMPANY_MANAGED); their own settings (currency, accounting, CRM lists, colours) stay in
// the tool. Tools in a Personal space keep their own names, since a Personal space can hold several.
import { HttpError } from '../lib/util';
import type { ToolApp } from './access';

export interface ManagingCompany {
  id: string;
  name: string;
}

/** The registered company that runs this tool, or null. */
export async function companyOfTool(db: D1Database, app: ToolApp, toolId: string): Promise<ManagingCompany | null> {
  return (
    (await db
      .prepare('SELECT co.id, co.name FROM co_tools t JOIN co_companies co ON co.id = t.company_id AND co.deleted_at IS NULL WHERE t.app = ? AND t.ref_id = ?')
      .bind(app, toolId)
      .first<ManagingCompany>()) ?? null
  );
}

/** The organisation details each tool keeps, by the names its own API uses. */
export const MANAGED_FIELDS: Record<ToolApp, string[]> = {
  tasks: ['name'],
  crm: ['name', 'website', 'phone', 'email', 'address'],
  finance: ['name', 'legalName', 'abn', 'address', 'email', 'phone'],
};

/**
 * Refuses a change to organisation details in a tool that a registered company runs. A field sent back unchanged (a
 * form that posts every field) is not a change: `current` holds the tool's values by the same names.
 */
export async function assertNotCompanyManaged(db: D1Database, app: ToolApp, toolId: string, input: Record<string, unknown>, current: Record<string, unknown> = {}) {
  const same = (k: string) => k in current && String(input[k] ?? '').trim() === String(current[k] ?? '').trim();
  const touched = MANAGED_FIELDS[app].filter((k) => input[k] !== undefined && !same(k));
  if (!touched.length) return;
  const co = await companyOfTool(db, app, toolId);
  if (!co) return;
  throw new HttpError(409, `These details belong to ${co.name} and are changed in one place: its Company page.`, { code: 'COMPANY_MANAGED', companyId: co.id, fields: touched });
}

export interface CompanyDetails {
  name: string;
  legalName: string;
  abn: string | null;
  email: string;
  phone: string;
  website: string;
  addressLine1: string;
  addressLine2: string;
  suburb: string;
  state: string;
  postcode: string;
}

export function oneLineAddress(d: Pick<CompanyDetails, 'addressLine1' | 'addressLine2' | 'suburb' | 'state' | 'postcode'>): string {
  return [d.addressLine1, d.addressLine2, `${d.suburb} ${d.state} ${d.postcode}`.trim()].filter((x) => x && x.trim()).join(', ').slice(0, 300);
}

/** The statements that write a company's details (and its logo, when it has one) into each tool it runs. */
export function detailsToToolsStmts(db: D1Database, tools: Partial<Record<ToolApp, string>>, d: CompanyDetails, at: number, logoKey?: string | null): D1PreparedStatement[] {
  const out: D1PreparedStatement[] = [];
  if (logoKey) out.push(...logoToToolsStmts(db, tools, logoKey, at));
  const name = d.name.slice(0, 100);
  const address = oneLineAddress(d);
  if (tools.tasks) out.push(db.prepare('UPDATE workspaces SET name = ?, updated_at = ? WHERE id = ?').bind(name, at, tools.tasks));
  if (tools.crm) out.push(db.prepare('UPDATE crm_orgs SET name = ?, website = ?, phone = ?, email = ?, address = ?, updated_at = ? WHERE id = ?').bind(d.name.slice(0, 120), d.website.slice(0, 300), d.phone.slice(0, 60), d.email.slice(0, 320), address, at, tools.crm));
  if (tools.finance) out.push(db.prepare('UPDATE fin_orgs SET name = ?, legal_name = ?, abn = ?, address = ?, email = ?, phone = ?, updated_at = ? WHERE id = ?').bind(d.name.slice(0, 120), d.legalName.slice(0, 160), (d.abn ?? '').replace(/\s+/g, ''), address, d.email.slice(0, 320), d.phone.slice(0, 60), at, tools.finance));
  return out;
}

/**
 * Refuses adding, changing or removing people inside a tool that a registered company runs (owner, 11 Dec 2026:
 * "everyone joins through the company's Members page"). The company's own code writes tool roles directly
 * (syncCompanyStatements), so it is not affected. Cancelling an invitation sent earlier stays allowed.
 */
export async function assertPeopleNotCompanyManaged(db: D1Database, app: ToolApp, toolId: string) {
  const co = await companyOfTool(db, app, toolId);
  if (!co) return;
  throw new HttpError(409, `People in ${co.name}'s tools are added, changed and removed in one place: the company's Members page.`, { code: 'COMPANY_MANAGED_PEOPLE', companyId: co.id });
}

const LOGO_TABLE: Record<ToolApp, string> = { tasks: 'workspaces', crm: 'crm_orgs', finance: 'fin_orgs' };

/** The statements that point every tool's logo at the company's one stored logo (or clear it, with null). */
export function logoToToolsStmts(db: D1Database, tools: Partial<Record<ToolApp, string>>, logoKey: string | null, at: number): D1PreparedStatement[] {
  return (Object.keys(tools) as ToolApp[]).filter((app) => tools[app]).map((app) => db.prepare(`UPDATE ${LOGO_TABLE[app]} SET logo_key = ?, updated_at = ? WHERE id = ?`).bind(logoKey, at, tools[app]!));
}

/** Refuses a tool's own logo upload while a registered company runs the tool: the company's logo is used. */
export async function assertLogoNotCompanyManaged(db: D1Database, app: ToolApp, toolId: string) {
  const co = await companyOfTool(db, app, toolId);
  if (!co) return;
  throw new HttpError(409, `${co.name}'s tools use the company's one logo. Change it on the company's Company page.`, { code: 'COMPANY_MANAGED', companyId: co.id, fields: ['logo'] });
}

/** A stored logo file belongs to a tool only when its key has the tool's own prefix; a company's is shared. */
export const ownsLogo = (key: string | null | undefined, prefix: string) => !!key && key.startsWith(prefix);
