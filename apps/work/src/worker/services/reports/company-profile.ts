// Section O of a project report (owner, 13 Dec 2026: "Report about our company tailored for that client and the
// project"): the company that runs the project's workspace, presented to the project's client. Everything comes from
// what the company has recorded: its details on the Company page (co_companies), its own Marketplace supplier profile
// where it has written one (mkt_suppliers and mkt_capabilities, as the company wrote them; never another company's),
// and the project's Overview (client, summary, goal, agreed scope, team, manager). Nothing is written for the company:
// a part with nothing recorded says where to add it.

import { oneLineAddress } from '../../company/managed';

export interface CompanyProfile {
  /** False when the workspace is not run by a registered company (a Personal space): only its name is known. */
  registered: boolean;
  name: string;
  legalName: string;
  abn: string | null;
  address: string;
  email: string;
  phone: string;
  website: string;
  /** From the company's own Marketplace supplier profile, as it wrote it; null when it has none. */
  about: {
    summary: string;
    description: string;
    yearEstablished: number | null;
    employees: string;
    capabilities: { title: string; description: string; materials: string; standards: string }[];
    status: string;
  } | null;
  note: string;
}

/** 61175561227 as 61 175 561 227. */
export function abnText(abn: string | null): string {
  return abn && /^\d{11}$/.test(abn) ? `${abn.slice(0, 2)} ${abn.slice(2, 5)} ${abn.slice(5, 8)} ${abn.slice(8)}` : '';
}

export async function loadCompanyProfile(db: D1Database, board: { workspace_id: string }): Promise<CompanyProfile> {
  const co = await db
    .prepare(
      `SELECT co.id, co.name, co.legal_name, co.abn, co.email, co.phone, co.website, co.address_line1, co.address_line2, co.suburb, co.state, co.postcode
       FROM co_tools t JOIN co_companies co ON co.id = t.company_id AND co.deleted_at IS NULL WHERE t.app = 'tasks' AND t.ref_id = ?`,
    )
    .bind(board.workspace_id)
    .first<{ id: string; name: string; legal_name: string; abn: string | null; email: string; phone: string; website: string; address_line1: string; address_line2: string; suburb: string; state: string; postcode: string }>();
  if (!co) {
    const ws = await db.prepare('SELECT name FROM workspaces WHERE id = ?').bind(board.workspace_id).first<{ name: string }>();
    return {
      registered: false,
      name: ws?.name ?? '',
      legalName: '',
      abn: null,
      address: '',
      email: '',
      phone: '',
      website: '',
      about: null,
      note: 'This project’s workspace is not run by a registered company, so only its name is shown. Register the company in KEVOS® ERP to add its details.',
    };
  }
  const [s, caps] = await Promise.all([
    db
      .prepare("SELECT status, summary, description, year_established, employees, website, public_email, public_phone FROM mkt_suppliers WHERE company_id = ? AND status NOT IN ('withdrawn')")
      .bind(co.id)
      .first<{ status: string; summary: string; description: string; year_established: number | null; employees: string; website: string; public_email: string; public_phone: string }>()
      .catch(() => null),
    db
      .prepare('SELECT title, description, materials, standards FROM mkt_capabilities WHERE company_id = ? ORDER BY position, created_at LIMIT 30')
      .bind(co.id)
      .all<{ title: string; description: string; materials: string; standards: string }>()
      .catch(() => ({ results: [] as { title: string; description: string; materials: string; standards: string }[] })),
  ]);
  const about = s && (s.summary || s.description || caps.results.length)
    ? { summary: s.summary, description: s.description, yearEstablished: s.year_established, employees: s.employees, capabilities: caps.results, status: s.status }
    : null;
  // Use the published operator details only for boards of this registered business.
  const operator = co.abn?.replace(/\s/g, '') === '61175561227';
  return {
    registered: true,
    name: operator ? 'KEVOS & COMPANY' : co.name,
    legalName: co.legal_name,
    abn: co.abn,
    address: operator ? '6/2–4 George Street, Warwick Farm, NSW 2170, Australia' : oneLineAddress({ addressLine1: co.address_line1, addressLine2: co.address_line2, suburb: co.suburb, state: co.state, postcode: co.postcode }),
    email: operator ? 'info@kevos.com' : co.email,
    phone: operator ? '' : co.phone,
    website: operator ? 'https://kevos.com' : co.website || s?.website || '',
    about,
    note: about
      ? 'Company details from the Company page; who we are and our capabilities from the company’s own Marketplace supplier profile; the project from its Overview, as they stand when this report was generated.'
      : 'Company details from the Company page and the project from its Overview, as they stand when this report was generated. To add who you are and what you do, fill in the company’s Marketplace supplier profile.',
  };
}
