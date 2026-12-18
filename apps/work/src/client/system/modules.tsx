// KEVOS® ERP's modules and their own side menus (owner, 20 Nov 2026: "the sub components at side panel buttons are the
// same in all modules, so it needs dedicated buttons for each module"). The module rail (SuiteRail) picks the module;
// this side menu shows that module's sections only. The pages and their addresses are unchanged: Product Management is
// /c/<company>/products; Engineering groups Design (engineering changes and documents), CAD Automation, Manufacturing and
// Quality; Procurement is its own module; Warehouse groups Stock (Inventory) and Orders and dispatch (Supply Chain);
// Maintenance and Health and Safety hold only their own records. The server decides who may see what; this only links.
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Icon } from '../components/ui/Icon';
import { MODULE_DEFS } from '../../shared/erp-objects';
import { useMtMe } from './maintenance/api';
import { useWhsMe } from './whs/api';

export type ErpModule = 'dashboard' | 'product' | 'engineering' | 'procurement' | 'warehouse' | 'maintenance' | 'whs' | 'people' | 'catalogue' | 'marketplace';

// People and HR's modules (the modules framework, /c/<company>/m/<key>); every other /m/<key> is in All modules.
const PEOPLE = ['hr', 'recruitment', 'onboarding', 'training', 'performance', 'payroll'];
const LABELS: Record<string, string> = Object.fromEntries(MODULE_DEFS.map((m) => [m.key, m.label]));

/** The module of a page inside a company, from its path after /c/<company>/ (for example "products/changes/x"). */
export function moduleOf(rest: string): ErpModule {
  const r = rest.replace(/^\/+/, '');
  if (/^(products\/(changes|documents|cad)|cad|engineering|manufacturing|quality)(\/|$)/.test(r)) return 'engineering';
  if (/^(products|m\/standard_cost|erp-reports\/standard-cost-variance)(\/|$)/.test(r)) return 'product';
  if (/^(procurement|m\/(purchase_contracts|purchase_returns|landed_cost|matching))(\/|$)/.test(r)) return 'procurement';
  if (/^(inventory|supply-chain|warehouse|m\/(units|transfers))(\/|$)/.test(r)) return 'warehouse';
  if (/^maintenance(\/|$)/.test(r)) return 'maintenance';
  if (/^whs(\/|$)/.test(r)) return 'whs';
  if (/^marketplace(\/|$)/.test(r)) return 'marketplace';
  if (new RegExp(`^m/(${PEOPLE.join('|')})(/|$)`).test(r)) return 'people';
  if (/^(modules|inbox|m)(\/|$)/.test(r)) return 'catalogue';
  return 'dashboard';
}

export const MODULE_TITLES: Record<ErpModule, string> = {
  dashboard: 'Dashboard',
  product: 'Product Management',
  engineering: 'Engineering',
  procurement: 'Procurement',
  warehouse: 'Warehouse',
  maintenance: 'Maintenance',
  whs: 'Health and Safety',
  people: 'People and HR',
  catalogue: 'All modules',
  marketplace: 'Marketplace',
};

/** Each module's guide in the Knowledge Centre. */
const GUIDES: Record<ErpModule, string> = {
  dashboard: 'dashboard',
  product: 'products',
  engineering: 'products',
  procurement: 'procurement',
  warehouse: 'inventory',
  maintenance: 'maintenance',
  whs: 'whs',
  people: 'people-hr',
  catalogue: 'all-modules',
  // No Knowledge Centre guide for the Marketplace yet: the dashboard's guide.
  marketplace: 'dashboard',
};

interface Item {
  /** The page, under /c/<company>/. */
  to: string;
  label: string;
  icon: string;
  /** Which paths (under /c/<company>/) count as this item; default: the page and anything below it. */
  match?: RegExp;
  /** Not built yet: shown with its status, never as a link. */
  planned?: boolean;
}
interface Group {
  heading?: string;
  items: Item[];
}

const exact = (p: string) => new RegExp(`^${p.replace(/[/-]/g, (c) => `\\${c}`)}$`);

function menu(module: ErpModule, o: { cad: boolean; admin: boolean; mtReports: boolean; whsView: boolean; mtField: boolean; mtStock: boolean }): Group[] {
  switch (module) {
    case 'product':
      return [
        {
          items: [
            { to: 'products', label: 'Products', icon: 'diamond', match: /^products(\/(?!changes|documents|cad|analysis)[^/]+)?$/ },
          ],
        },
        {
          heading: 'Analysis',
          items: [
            { to: 'products/analysis', label: 'Sales and margin analysis', icon: 'chart', match: exact('products/analysis') },
            { to: 'products/analysis/stock', label: 'Stock against sales', icon: 'archive', match: exact('products/analysis/stock') },
          ],
        },
        {
          heading: 'Costing',
          items: [
            { to: 'm/standard_cost', label: 'Standard cost', icon: 'dollar' },
            { to: 'erp-reports/standard-cost-variance', label: 'Standard cost variance', icon: 'chart', match: exact('erp-reports/standard-cost-variance') },
          ],
        },
      ];
    case 'engineering':
      return [
        { items: [{ to: 'engineering', label: 'Overview', icon: 'home', match: exact('engineering') }] },
        {
          heading: 'Design',
          items: [
            { to: 'products/changes', label: 'Engineering changes', icon: 'history' },
            { to: 'products/documents', label: 'Documents', icon: 'file' },
          ],
        },
        { heading: 'CAD Automation', items: [{ to: o.cad ? 'cad' : 'products/cad', label: 'CAD Automation', icon: 'bolt', match: /^(cad|products\/cad)(\/|$)/ }] },
        {
          heading: 'Manufacturing',
          items: [
            { to: 'manufacturing', label: 'Orders', icon: 'layers', match: /^manufacturing(\/orders(\/.*)?)?$/ },
            { to: 'manufacturing/shop-floor', label: 'Shop floor', icon: 'play' },
            { to: 'manufacturing/planning', label: 'Planning', icon: 'calendar' },
            { to: 'manufacturing/work-centres', label: 'Work centres', icon: 'settings' },
            { to: 'manufacturing/routings', label: 'Routings', icon: 'list' },
          ],
        },
        {
          heading: 'Quality',
          items: [
            { to: 'quality', label: 'Quality overview', icon: 'home', match: exact('quality') },
            { to: 'quality/inspections', label: 'Inspections', icon: 'checkSquare' },
            { to: 'quality/ncrs', label: 'Nonconformances', icon: 'alert' },
            { to: 'quality/capas', label: 'Corrective actions', icon: 'target' },
            { to: 'quality/plans', label: 'Inspection plans', icon: 'list' },
          ],
        },
      ];
    case 'procurement':
      return [
        {
          items: [
            { to: 'procurement', label: 'Suppliers', icon: 'building', match: /^procurement(\/suppliers(\/.*)?)?$/ },
            { to: 'procurement/requisitions', label: 'Requisitions', icon: 'doc' },
            { to: 'procurement/rfqs', label: 'Quotations', icon: 'message' },
            { to: 'procurement/purchase-orders', label: 'Purchase orders', icon: 'briefcase' },
            { to: 'procurement/receipts', label: 'Receipts', icon: 'inbox' },
            { to: 'm/purchase_contracts', label: 'Purchase contracts', icon: 'doc' },
            { to: 'm/purchase_returns', label: 'Purchase returns', icon: 'inbox' },
            { to: 'm/landed_cost', label: 'Landed cost', icon: 'layers' },
            { to: 'm/matching', label: 'Invoice matching', icon: 'checkSquare' },
          ],
        },
      ];
    case 'warehouse':
      return [
        { items: [{ to: 'warehouse', label: 'Overview', icon: 'home', match: exact('warehouse') }] },
        {
          heading: 'Stock',
          items: [
            { to: 'inventory', label: 'Stock', icon: 'layers', match: /^inventory(\/stock(\/.*)?)?$/ },
            { to: 'inventory/warehouses', label: 'Warehouses', icon: 'map' },
            { to: 'inventory/putaway', label: 'Putaway rules', icon: 'inbox' },
            { to: 'm/transfers', label: 'Transfer orders', icon: 'refresh' },
            { to: 'inventory/movements', label: 'Movements', icon: 'activity' },
            { to: 'inventory/adjustments', label: 'Adjustments', icon: 'edit' },
            { to: 'inventory/counts', label: 'Counts', icon: 'checkSquare' },
            { to: 'inventory/valuation', label: 'Valuation', icon: 'dollar' },
            { to: 'm/units', label: 'Units of measure', icon: 'layers' },
            { to: 'inventory/scan', label: 'Warehouse screen', icon: 'search' },
          ],
        },
        {
          heading: 'Orders and dispatch',
          items: [
            { to: 'supply-chain', label: 'Dispatch overview', icon: 'home', match: exact('supply-chain') },
            { to: 'supply-chain/orders', label: 'Sales orders', icon: 'briefcase' },
            { to: 'supply-chain/floor', label: 'Pick and dispatch', icon: 'check' },
            { to: 'supply-chain/shipments', label: 'Shipments', icon: 'globe' },
            { to: 'supply-chain/schedule', label: 'Delivery schedule', icon: 'calendar' },
            { to: 'supply-chain/returns', label: 'Returns', icon: 'refresh' },
            { to: 'supply-chain/carriers', label: 'Carriers', icon: 'map' },
          ],
        },
      ];
    case 'maintenance':
      return [
        {
          items: [
            { to: 'maintenance', label: 'Overview', icon: 'home', match: exact('maintenance') },
            { to: 'maintenance/requests', label: 'Requests', icon: 'inbox' },
            { to: 'maintenance/work-orders', label: 'Work orders', icon: 'wrench' },
            { to: 'maintenance/assets', label: 'Assets', icon: 'layers' },
            { to: 'maintenance/preventive', label: 'Preventive maintenance', icon: 'calendar' },
            { to: 'maintenance/checklists', label: 'Checklists', icon: 'list' },
            ...(o.mtField ? [{ to: 'maintenance/rounds', label: 'Inspection rounds', icon: 'target' }] : []),
            { to: 'maintenance/prestart', label: 'Prestart checks', icon: 'checkSquare' },
            { to: 'maintenance/readings', label: 'Readings', icon: 'activity' },
            { to: 'maintenance/scan', label: 'Scan an asset', icon: 'eye' },
            ...(o.mtField && o.mtStock ? [{ to: 'maintenance/stocktakes', label: 'Stocktakes', icon: 'archive' }] : []),
            ...(o.mtReports ? [{ to: 'maintenance/reports', label: 'Reports', icon: 'chart' }] : []),
            { to: 'maintenance/settings', label: 'Settings', icon: 'settings' },
          ],
        },
      ];
    case 'whs':
      // Release W2: everyone reads Safety information and the five registers (WHS staff see their edit controls there);
      // All registers and the setup are for WHS readers.
      return [
        {
          items: [
            { to: 'whs', label: 'Overview', icon: 'home', match: exact('whs') },
            { to: 'whs/safety-info', label: 'Safety information', icon: 'shield' },
            { to: 'whs/hazards', label: 'Hazards', icon: 'alert' },
            { to: 'whs/incidents', label: 'Incidents', icon: 'flag' },
            ...(o.whsView ? [{ to: 'whs/risk', label: 'Risk assessments', icon: 'target' }] : []),
            { to: 'whs/actions', label: 'Actions', icon: 'checkSquare' },
          ],
        },
        {
          heading: 'Registers',
          items: [
            { to: 'whs/chemicals', label: 'Hazardous chemicals', icon: 'droplet' },
            { to: 'whs/asbestos', label: 'Asbestos', icon: 'building' },
            { to: 'whs/emergency', label: 'Emergency plans', icon: 'bell' },
            { to: 'whs/first-aid', label: 'First aid', icon: 'plus' },
            { to: 'whs/consultation', label: 'Consultation and talks', icon: 'message', match: /^whs\/(consultation|talks)(\/|$)/ },
            ...(o.whsView ? [{ to: 'whs/registers', label: 'All registers', icon: 'list' }] : []),
          ],
        },
        ...(o.whsView ? [{ heading: 'Setup', items: [{ to: 'whs/jurisdictions', label: 'Jurisdictions', icon: 'globe' }, { to: 'whs/settings', label: 'Settings', icon: 'settings' }] }] : []),
      ];
    case 'marketplace':
      return [
        { items: [{ to: 'marketplace', label: 'Overview', icon: 'home', match: exact('marketplace') }] },
        {
          heading: 'Your supplier profile',
          items: [
            { to: 'marketplace/profile', label: 'Profile', icon: 'building' },
            { to: 'marketplace/listings', label: 'Products and services', icon: 'diamond' },
            { to: 'marketplace/documents', label: 'Documents and checks', icon: 'shield' },
          ],
        },
        {
          heading: 'Requests for quotation',
          items: [
            { to: 'marketplace/rfqs', label: 'Requests sent', icon: 'message' },
            { to: 'marketplace/invitations', label: 'Requests received', icon: 'inbox' },
          ],
        },
        { items: [{ to: 'marketplace/history', label: 'History', icon: 'history' }] },
      ];
    case 'people':
      return [{ items: PEOPLE.map((k) => ({ to: `m/${k}`, label: LABELS[k] ?? k, icon: k === 'hr' ? 'users' : k === 'payroll' ? 'dollar' : k === 'training' ? 'target' : 'user' })) }];
    case 'catalogue':
      return [
        {
          items: [
            { to: 'modules', label: 'All modules', icon: 'layers', match: /^modules(\/|$)/ },
            { to: 'inbox', label: 'Waiting for me', icon: 'inbox', match: /^inbox$/ },
          ],
        },
      ];
    default:
      return [
        {
          items: [
            { to: 'home', label: 'Dashboard', icon: 'home', match: /^(home)?$/ },
            { to: 'inbox', label: 'Waiting for me', icon: 'inbox', match: /^inbox$/ },
            { to: 'report', label: 'Company report', icon: 'chart', match: /^report$/ },
            { to: 'directory', label: 'Customers and suppliers', icon: 'users', match: /^directory$/ },
            { to: 'settings', label: 'Settings', icon: 'settings' },
            ...(o.admin ? [{ to: 'company-admin', label: 'Company Admin', icon: 'users' }] : []),
          ],
        },
      ];
  }
}

/** The side menu of the module the page belongs to. */
export function ModuleMenu({ companyId, cad, admin, footer, shortcuts }: { companyId: string; cad: boolean; admin: boolean; footer: ReactNode; shortcuts?: ReactNode }) {
  const location = useLocation();
  const prefix = `/c/${companyId}/`;
  const rest = location.pathname.startsWith(prefix) ? location.pathname.slice(prefix.length).replace(/\/+$/, '') : '';
  const module = moduleOf(rest);
  const mt = useMtMe(module === 'maintenance' ? companyId : '');
  const whs = useWhsMe(module === 'whs' ? companyId : '');
  // A new module's page (/m/<key>) shows under the person's recent and favourite modules below.
  // Inspection rounds and stocktakes are for technicians and above; Stocktakes only where the company's Warehouse: stock
  // module is on (maintenance's /me says so).
  const mtField = !!mt.data && mt.data.role !== 'requester';
  const groups = menu(module, { cad, admin, mtReports: !!mt.data?.can.reports, whsView: !!whs.data?.can.view, mtField, mtStock: mt.data?.stockModule !== false });
  return (
    <>
      <div className="nav-section erp-module-title">{MODULE_TITLES[module]}</div>
      {groups.map((g, i) => (
        <div key={g.heading ?? i} className="erp-menu-group">
          {g.heading ? <div className="nav-section">{g.heading}</div> : null}
          {g.items.map((it) => {
            if (it.planned) {
              return (
                <span key={it.label} className="nav-item erp-menu-planned" aria-disabled="true" title="Planned: not built yet">
                  <Icon name={it.icon} /> <span className="grow">{it.label}</span> <span className="badge">Planned</span>
                </span>
              );
            }
            const active = (it.match ?? new RegExp(`^${it.to.replace(/[/-]/g, (c) => `\\${c}`)}(\\/|$)`)).test(rest);
            return (
              <Link key={it.to + it.label} to={`${prefix}${it.to}`} className={`nav-item${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined}>
                <Icon name={it.icon} /> {it.label}
              </Link>
            );
          })}
        </div>
      ))}
      {/* The person's favourite modules, else the ones used last (All modules' stars). */}
      {(module === 'dashboard' || module === 'catalogue') && shortcuts ? <div className="erp-menu-group">{shortcuts}</div> : null}
      {module !== 'dashboard' ? (
        <>
          <div className="nav-section">KEVOS® ERP</div>
          <Link to={`${prefix}home`} className="nav-item"><Icon name="home" /> Dashboard</Link>
        </>
      ) : null}
      {footer}
      {/* The Knowledge Centre (owner, 20 Nov 2026): this module's guide, on the website. */}
      <div className="nav-section">Help</div>
      <a className="nav-item" href={`https://kevos.com/learn/#${GUIDES[module]}`} rel="noopener" title={`${MODULE_TITLES[module]} in the KEVOS® ERP Knowledge Centre`}>
        <Icon name="help" /> {module === 'dashboard' ? 'Knowledge Centre' : `${MODULE_TITLES[module]} guide`}
      </a>
    </>
  );
}
