// One place to edit an organisation (owner, 11 Dec 2026). In a tool that a registered company runs, its organisation
// details (name, legal name, ABN, address, email, phone, website) are shown read-only with a link to the company's
// Company page, where they are changed once for every tool; the server refuses them in the tool too
// (src/worker/company/managed.ts).
import { PLATFORM_URLS } from '../../lib/brand';
import { useCompanies, type SwitchApp } from './CompanySwitcher';

export interface ManagingCompany {
  id: string;
  name: string;
}

/** The registered company that runs this tool, or null (also while the list loads). */
export function useManagingCompany(app: SwitchApp, toolId: string | undefined): ManagingCompany | null {
  const q = useCompanies();
  if (!toolId) return null;
  const c = (q.data?.companies ?? []).find((x) => x.kind === 'registered' && x.tools.some((t) => t.app === app && t.id === toolId));
  return c ? { id: c.id, name: c.name } : null;
}

export const companyDetailsUrl = (id: string) => `${PLATFORM_URLS.company}c/${id}/settings`;
export const companyMembersUrl = (id: string) => `${PLATFORM_URLS.company}c/${id}/members`;

/** The note above a tool's organisation details when a company holds them. */
export function CompanyManagedNote({ company, what = 'name, legal details and contact details' }: { company: ManagingCompany; what?: string }) {
  return (
    <div className="info-box company-managed" role="note">
      <strong>Managed by {company.name}</strong>
      <p className="small">
        Set once for every tool, on the company’s Company page: {what}.{' '}
        <a href={companyDetailsUrl(company.id)}>Edit them there</a>, or see <a href={`/erp/c/${encodeURIComponent(company.id)}/settings`}>all settings</a>.
      </p>
    </div>
  );
}

/** The note on a tool's people page when a company runs it. */
export function CompanyPeopleNote({ company }: { company: ManagingCompany }) {
  return (
    <div className="info-box company-managed" role="note">
      <strong>People are managed by {company.name}</strong>
      <p className="small">
        Invite people and set their role in each tool once, on the company’s <a href={companyMembersUrl(company.id)}>Members page</a>. Their roles here follow from there.
      </p>
    </div>
  );
}
