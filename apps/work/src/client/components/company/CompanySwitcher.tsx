// One switcher for every tool (owner, 11 Dec 2026: "one company account and one personal account", tools not to show
// companies of their own). It lists the person's Personal space, their companies, companies that shared a tool with
// them and their example company, from the ERP's one list (/api/system/me). Choosing one opens the same tool in that
// company (its Project Management workspace, CRM or Finance books), or the company's ERP home when it has no such tool.
// Inside a company that holds more than one of the tool (a Personal space with personal and household books), they are
// listed under it. The server still decides what each person may open.
import { useQuery } from '@tanstack/react-query';
import { get } from '../../lib/api';
import { appUrl } from '../../lib/base';
import { setCurrentCompany } from '../../lib/company-context';
import { Icon } from '../ui/Icon';
import { Dropdown, MenuItem, MenuSep } from '../ui/overlays';

export type SwitchApp = 'tasks' | 'crm' | 'finance';
export interface SwitchTool {
  app: SwitchApp;
  id: string;
  name: string;
  kind: string | null;
}
export interface SwitchCompany {
  id: string;
  kind: 'registered' | 'own' | 'demo';
  name: string;
  role: string;
  logoUrl?: string | null;
  tools: SwitchTool[];
}

const ROLE: Record<string, string> = { owner: 'Owner', admin: 'Administrator', manager: 'Manager', employee: 'Employee', read_only: 'Read only', member: 'Member' };
const TOOL_HOME: Record<SwitchApp, (id: string) => string> = {
  tasks: (id) => `/erp/tasks/w/${id}/home`,
  crm: (id) => `/erp/crm/o/${id}/overview`,
  finance: (id) => `/erp/finance/o/${id}/dashboard`,
};
const FIN_KIND: Record<string, string> = { personal: 'Personal books', household: 'Household books', business: 'Business books' };

export function useCompanies() {
  return useQuery({ queryKey: ['system', 'me'], queryFn: () => get<{ companies: SwitchCompany[] }>('/system/me'), staleTime: 30_000 });
}

/** What the switcher calls a company: Personal for the person's own space. */
export function companyTag(c: SwitchCompany): { text: string; personal?: boolean } {
  if (c.kind === 'own') return c.role === 'guest' ? { text: 'Shared' } : { text: 'Personal', personal: true };
  if (c.kind === 'demo') return { text: 'Example' };
  if (c.role === 'guest') return { text: 'Shared' };
  return { text: ROLE[c.role] ?? 'Company' };
}

/** The company's tool of this app, the business books first in a company and personal books first in a Personal space. */
export function toolOf(c: SwitchCompany, app: SwitchApp): SwitchTool | undefined {
  const list = c.tools.filter((t) => t.app === app);
  if (app === 'finance' && list.length > 1) {
    const want = c.kind === 'own' ? 'personal' : 'business';
    return list.find((t) => t.kind === want) ?? list[0];
  }
  return list[0];
}

export function companyHome(c: SwitchCompany) {
  return `/erp/c/${c.id}/home`;
}

/**
 * The switcher. `app` and `toolId` say which tool is open (so the menu shows the company that holds it and moves to the
 * same tool elsewhere); without them (the ERP itself) `current` names the company and `onPick` decides where to go.
 */
export function CompanySwitcher({ app, toolId, current, onPick }: { app?: SwitchApp; toolId?: string; current?: string; onPick?: (c: SwitchCompany) => void }) {
  const q = useCompanies();
  const list = q.data?.companies ?? [];
  const active = app && toolId ? list.find((c) => c.tools.some((t) => t.app === app && t.id === toolId)) : list.find((c) => c.id === current);
  const personal = list.filter((c) => c.kind === 'own' && c.role !== 'guest');
  const companies = list.filter((c) => c.kind === 'registered' && c.role !== 'guest');
  const shared = list.filter((c) => c.role === 'guest');
  const examples = list.filter((c) => c.kind === 'demo');
  const ownsCompany = companies.some((c) => c.role === 'owner');
  const go = (c: SwitchCompany, tool?: SwitchTool) => {
    setCurrentCompany(c.id);
    if (onPick && !app) return onPick(c);
    const t = tool ?? (app ? toolOf(c, app) : undefined);
    window.location.assign(t ? TOOL_HOME[t.app](t.id) : companyHome(c));
  };
  const item = (c: SwitchCompany, close: () => void) => {
    const tag = companyTag(c);
    const several = app ? c.tools.filter((t) => t.app === app) : [];
    return (
      <div key={c.id}>
        <MenuItem active={c.id === active?.id && several.length <= 1} onClick={() => { close(); go(c); }}>
          <span className="grow">{c.name}</span>
          <span className={`menu-tag${tag.personal ? ' personal' : ''}`}>{tag.text}</span>
        </MenuItem>
        {several.length > 1
          ? several.map((t) => (
              <button key={t.id} className={`menu-item sub${t.id === toolId ? ' active' : ''}`} role="menuitem" onClick={() => { close(); go(c, t); }}>
                <span className="grow ellipsis">{t.kind && FIN_KIND[t.kind] ? FIN_KIND[t.kind] : t.name}</span>
              </button>
            ))
          : null}
      </div>
    );
  };
  const name = active?.name ?? (q.isLoading ? '' : 'Choose a company');
  const tag = active ? companyTag(active) : null;
  return (
    <Dropdown
      width={320}
      label="Personal and companies"
      trigger={(open, ref) => (
        <button ref={ref} className="btn ws-switcher crm-org-switcher company-switcher" onClick={open}>
          {active?.logoUrl ? (
            <img className="crm-org-logo company-switcher-logo" src={appUrl(active.logoUrl)} alt="" aria-hidden />
          ) : (
            <span className={`crm-org-logo crm-org-initial${tag?.personal ? ' personal' : ''}`} aria-hidden>{(name || 'C')[0]?.toUpperCase()}</span>
          )}
          <span className="ellipsis" aria-hidden="true">{name}</span>
          {tag ? <span className={`menu-tag${tag.personal ? ' personal' : ''}`} aria-hidden="true">{tag.text}</span> : null}
          <span className="sr-only">{active ? `${tag?.text === 'Personal' ? 'Personal space' : 'Company'}: ${active.name}. Switch` : 'Choose a company'}</span>
          <Icon name="chevronDown" size={14} />
        </button>
      )}
    >
      {(close) => (
        <>
          {personal.length ? <div className="menu-label">Personal</div> : null}
          {personal.map((c) => item(c, close))}
          {companies.length ? (
            <>
              <MenuSep />
              <div className="menu-label">Companies</div>
              {companies.map((c) => item(c, close))}
            </>
          ) : null}
          {shared.length ? (
            <>
              <MenuSep />
              <div className="menu-label">Shared with you</div>
              {shared.map((c) => item(c, close))}
            </>
          ) : null}
          {examples.length ? (
            <>
              <MenuSep />
              <div className="menu-label">Example company</div>
              {examples.map((c) => item(c, close))}
            </>
          ) : null}
          <MenuSep />
          {ownsCompany ? (
            <MenuItem icon="settings" onClick={() => { close(); window.location.assign('/erp/company'); }}>Manage your companies</MenuItem>
          ) : (
            <MenuItem icon="plus" onClick={() => { close(); window.location.assign('/erp/company/new'); }}>Register your company</MenuItem>
          )}
        </>
      )}
    </Dropdown>
  );
}
