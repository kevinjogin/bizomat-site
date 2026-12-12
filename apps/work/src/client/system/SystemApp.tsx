// BIZOMAT System, served under /system by the same SPA and API as the tools, on the same sign-in: every tool a person
// uses, in one place, organised by company, with CAD Automation as its own section and, for the super admin, every
// account and company with their activity. The server (src/worker/system) decides what each person may see; this
// screen only shows it. Routes (inside the /system base): /, /c/:companyId/<home|cad|settings>, /admin/<section>.
import { CompanySwitcher as SharedCompanySwitcher } from '../components/company/CompanySwitcher';
import { lazy, Suspense, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, errorMessage, get, patch, post } from '../lib/api';
import { lastWorkspace, useSession } from '../lib/session';
import { currentCompany, setCurrentCompany, useCompanyToolPaths } from '../lib/company-context';
import { SUITE, appUrl, toolUrl } from '../lib/base';
import { applyTheme, storedTheme, usePageTitle, type ThemePref } from '../lib/hooks';
import { focusFromScript } from '../lib/focus';
import { BRAND, PLATFORM_URLS } from '../lib/brand';
import { timeAgo } from '../lib/format';
import { formatMoney } from '../../shared/crm/money';
import { BrandMark, Icon, ProductLockup } from '../components/ui/Icon';
import { Avatar, EmptyState, ErrorBox, Loading, PageHeader } from '../components/ui/ui';
import { Dropdown, MenuItem, MenuSep, useConfirm, useToast } from '../components/ui/overlays';
import { PlatformFooter } from '../components/layout/PlatformLinks';
import { toolRoleLabel } from '../company/lib';
import '../styles/crm.css';
import '../styles/fin.css';
import '../styles/company.css';
import '../styles/system.css';
import { SUITE_SHELL, SuiteRail } from '../components/layout/SuiteRail';
import { MODULE_DEFS } from '../../shared/erp-objects';
import { ModuleMenu } from './modules';
import { EngineeringHome, ModuleProgress, WarehouseHome } from './ModuleHome';
import { AlertsBell } from './AlertsBell';

// Asset Management and Maintenance (stages M1 to M3), inside a company at /c/<company>/maintenance; loaded when it is opened.
const MaintenanceArea = lazy(() => import('./maintenance/Maintenance').then((m) => ({ default: m.MaintenanceArea })));
// A work order's printable job card, outside the shell (no rail or side menu on paper).
const WorkOrderPrintPage = lazy(() => import('./maintenance/WorkOrderPrint').then((m) => ({ default: m.WorkOrderPrintPage })));
// Health and Safety's printable register pages (Release W2), outside the shell as the job card is.
const WhsPrintPage = lazy(() => import('./whs/Print').then((m) => ({ default: m.WhsPrintPage })));
// ERP Release 1 (src/client/system/erp): Product Management at /c/<company>/products, Procurement (suppliers) at
// /c/<company>/procurement, ERP roles and the products, engineering and supplier reports; loaded when opened.
const ProductsArea = lazy(() => import('./erp/Products').then((m) => ({ default: m.ProductsArea })));
const ProcurementArea = lazy(() => import('./erp/Suppliers').then((m) => ({ default: m.ProcurementArea })));
const ErpRolesPage = lazy(() => import('./erp/Roles').then((m) => ({ default: m.ErpRolesPage })));
const ErpReportsArea = lazy(() => import('./erp/Reports').then((m) => ({ default: m.ErpReportsArea })));
const CompanyReport = lazy(() => import('./CompanyReport').then((m) => ({ default: m.CompanyReport })));
const Directory = lazy(() => import('./Directory').then((m) => ({ default: m.Directory })));
const SupplierPortalArea = lazy(() => import('./erp/SupplierPortal').then((m) => ({ default: m.SupplierPortalArea })));
const CustomerPortalArea = lazy(() => import('./erp/CustomerPortal').then((m) => ({ default: m.CustomerPortalArea })));
const MarketplaceArea = lazy(() => import('./marketplace/MarketplaceArea').then((m) => ({ default: m.MarketplaceArea })));
const StaffConsole = lazy(() => import('./marketplace/StaffConsole').then((m) => ({ default: m.StaffConsole })));
const SurveysArea = lazy(() => import('./marketplace/Surveys').then((m) => ({ default: m.SurveysArea })));
// ERP Release 2: /c/<company>/inventory and the purchasing and inventory settings.
const InventoryArea = lazy(() => import('./erp/Inventory').then((m) => ({ default: m.InventoryArea })));
const ErpSettingsPage = lazy(() => import('./erp/ErpSettings').then((m) => ({ default: m.ErpSettingsPage })));
// ERP Release 3: /c/<company>/manufacturing (orders, the shop floor, planning, work centres and routings).
const ManufacturingArea = lazy(() => import('./erp/Manufacturing').then((m) => ({ default: m.ManufacturingArea })));
// ERP Release 4 part A: /c/<company>/quality (inspections, nonconformances, corrective actions, inspection plans).
const QualityArea = lazy(() => import('./erp/Quality').then((m) => ({ default: m.QualityArea })));
// ERP Release 5 part A: /c/<company>/supply-chain (sales orders, pick and dispatch, shipments, schedule, returns, carriers).
const SupplyChainArea = lazy(() => import('./erp/SupplyChain').then((m) => ({ default: m.SupplyChainArea })));
// BIZOMAT WHS, Release 1: /c/<company>/whs (hazards, risk assessments, incidents, notification records, actions), and the
// jurisdiction packs for platform administrators in the console.
const WhsArea = lazy(() => import('./whs/Whs').then((m) => ({ default: m.WhsArea })));
// CAD Automation inside the ERP (flag cad_in_erp): /c/<company>/cad and /cad/pair?code=... (src/client/system/cad).
const CadArea = lazy(() => import('./cad/Cad').then((m) => ({ default: m.CadArea })));
// The Company Admin console (flag company_admin_console): /c/<company>/company-admin for the owner and administrators.
const CompanyAdminArea = lazy(() => import('./companyadmin/CompanyAdmin').then((m) => ({ default: m.CompanyAdminArea })));
const WhsLegalAdmin = lazy(() => import('./whs/LegalAdmin').then((m) => ({ default: m.LegalAdmin })));
// The modules framework (owner's brief "97-module enterprise expansion", 20 Nov 2026): All modules (the 97-module
// catalogue) at /c/<company>/modules, what waits for the person at /c/<company>/inbox, and each module at
// /c/<company>/m/<module> (src/client/system/erp/objects).
const ModuleArea = lazy(() => import('./erp/objects/ModuleArea').then((m) => ({ default: m.ModuleArea })));
const ModulesHome = lazy(() => import('./erp/objects/ModulesHome').then((m) => ({ default: m.ModulesHome })));
const InboxPage = lazy(() => import('./erp/objects/ModulesHome').then((m) => ({ default: m.InboxPage })));
const BillingPage = lazy(() => import('./billing/Billing').then((m) => ({ default: m.BillingPage })));
const BillingAdmin = lazy(() => import('./billing/BillingAdmin').then((m) => ({ default: m.BillingAdmin })));
// The Admin Control Centre and two-factor sign-in (Stage 1, R2; src/client/admin/pages).
const ControlCentre = lazy(() => import('../admin/pages/Controls'));
const SecurityPage = lazy(() => import('../admin/pages/Security'));
const UiKit = lazy(() => import('../admin/pages/UiKit'));
const CadAdmin = lazy(() => import('../admin/pages/CadAdmin'));
const MfaGate = lazy(() => import('../admin/pages/Security').then((m) => ({ default: m.MfaGate })));
const ReauthHost = lazy(() => import('../admin/reauth').then((m) => ({ default: m.ReauthHost })));

/** The ERP's products, engineering and supplier reports (src/client/system/erp/Reports.tsx keeps the same list). */
const ERP_REPORT_LINKS: { key: string; label: string; what: string }[] = [
  { key: 'catalogue', label: 'Product catalogue', what: 'Products by type and category, with released revisions, costs and suppliers.' },
  { key: 'lifecycle', label: 'Product lifecycle', what: 'Products by lifecycle stage, and effective end dates near or past.' },
  { key: 'bom-cost', label: 'Bill of materials cost', what: 'Rolled-up material cost of each released product; missing costs flagged.' },
  { key: 'where-used', label: 'Where used', what: 'Each component and the products that use it.' },
  { key: 'changes', label: 'Revisions and changes', what: 'Change orders, who approved and released them, and revisions by status.' },
  { key: 'suppliers', label: 'Supplier list', what: 'Suppliers by status and category, products supplied and the Finance link.' },
  { key: 'purchase-commitments', label: 'Purchase commitments', what: 'What open purchase orders still owe.' },
  { key: 'supplier-spend', label: 'Supplier spend', what: 'Orders placed and goods accepted per supplier.' },
  { key: 'price-variance', label: 'Purchase price variance', what: 'Prices paid against standard costs.' },
  { key: 'supplier-delivery', label: 'Supplier delivery', what: 'On time, in full and lead time from goods receipts.' },
  { key: 'stock-on-hand', label: 'Stock on hand', what: 'Each product per warehouse, with its value.' },
  { key: 'stock-valuation', label: 'Stock valuation', what: 'Quantity, unit cost and value per product.' },
  { key: 'stock-movements', label: 'Stock movements', what: 'The movement ledger with its documents.' },
  { key: 'stock-ageing', label: 'Stock ageing', what: 'How long stock has been held; lots expiring soon.' },
  { key: 'slow-moving', label: 'Slow-moving stock', what: 'Stock with no issue for a while.' },
  { key: 'shortages', label: 'Shortages', what: 'Below the reorder point or minimum.' },
  { key: 'production-output', label: 'Production output', what: 'Finished goods received from manufacturing orders.' },
  { key: 'work-order-progress', label: 'Work order progress', what: 'Open manufacturing orders, their operations and dates.' },
  { key: 'material-consumption', label: 'Material consumption', what: 'Materials issued to, returned from and scrapped against orders.' },
  { key: 'labour-utilisation', label: 'Labour utilisation', what: 'Hours recorded against available hours.' },
  { key: 'production-variance', label: 'Production variance', what: 'Estimated against actual cost of closed orders.' },
  { key: 'standard-cost-variance', label: 'Standard cost variance', what: 'Actual cost of closed orders against their standard cost.' },
  { key: 'machine-downtime', label: 'Machine downtime', what: 'Downtime by machine and reason.' },
  { key: 'oee', label: 'Overall equipment effectiveness (OEE)', what: 'Availability, performance and quality by work centre and machine.' },
  { key: 'mrp-suggestions', label: 'MRP suggestions', what: 'What to make, buy or expedite.' },
  { key: 'capacity-load', label: 'Capacity load', what: 'Load per work centre per week.' },
  // Release 4 part A: quality
  { key: 'inspection-results', label: 'Inspection results', what: 'Completed inspections by result and kind.' },
  { key: 'rejection-rates', label: 'Rejection rates', what: 'Failed inspections by product and by supplier.' },
  { key: 'supplier-defects', label: 'Supplier defects', what: 'Refused, failed, NCRs and returns per supplier.' },
  { key: 'ncr-register', label: 'NCR register', what: 'Nonconformances with their age and disposition.' },
  { key: 'capa-status', label: 'Corrective actions', what: 'Actions by status, and the overdue ones.' },
  { key: 'rework', label: 'Rework', what: 'Rework on the shop floor and from nonconformances.' },
  { key: 'cost-of-poor-quality', label: 'Cost of poor quality', what: 'Scrap value and rework cost.' },
  // Release 5 part A: supply chain
  { key: 'open-orders', label: 'Open orders', what: 'What confirmed sales orders still have to ship, and what is late.' },
  { key: 'customer-delivery', label: 'Delivery to customers', what: 'Orders delivered on time and in full.' },
  { key: 'shipments-by-carrier', label: 'Shipments by carrier', what: 'Shipments, packages, weight and transit time per carrier.' },
  { key: 'freight', label: 'Freight cost and charge', what: 'What carriers charge against what customers are charged.' },
  { key: 'returns', label: 'Returns', what: 'Returns rate by product, and returns by reason.' },
  { key: 'sales', label: 'Sales by product and customer', what: 'What was dispatched, at its value before tax.' },
  { key: 'job-profitability', label: 'Job profitability', what: 'Orders made to order: revenue against actual cost.' },
];

/** BIZOMAT WHS's registers and reports (each opens in the Health and Safety module, with its permissions). */
const WHS_REPORT_LINKS: { path: string; label: string; what: string }[] = [
  { path: '', label: 'WHS dashboard', what: 'Hazards, incidents, near misses, actions and injury rates by site, department and month.' },
  { path: '/hazards', label: 'Hazard register', what: 'Every hazard with its risk, controls and status; CSV.' },
  { path: '/incidents', label: 'Incident register', what: 'Incidents and near misses, their classification and notification status; CSV.' },
  { path: '/risk/register', label: 'Risk register and heat map', what: 'Initial and residual risk of the approved assessments and the hazards.' },
  { path: '/actions', label: 'Actions register', what: 'Corrective and preventive actions, overdue ones first; CSV.' },
];

/** The ERP dashboard's Health and Safety card: real counts of what this person may see, or their own reports. */
function WhsCard({ companyId, demo }: { companyId: string; demo: boolean }) {
  const q = useQuery({ queryKey: ['whs', companyId, 'summary'], queryFn: () => get<{ scope: 'register' | 'own'; activeHazards: number; highRisks: number; openIncidents: number; notifications: number; openActions: number; overdueActions: number; myActions: number; unreadAlerts: number }>(`/whs/c/${encodeURIComponent(companyId)}/summary`), retry: false });
  const x = q.data;
  return (
    <Link to={`/c/${companyId}/whs`} className="card card-pad co-tool-card sys-tool-card">
      <div className="row"><Icon name="shield" /> <strong>Health and Safety</strong></div>
      <p className="muted small">BIZOMAT WHS: hazards, risk assessments, incidents, investigations, regulator notification records and actions.</p>
      {x ? (
        x.scope === 'register' ? (
          <dl className="co-figures">
            <div><dt>Active hazards</dt><dd>{n(x.activeHazards)}</dd></div>
            <div><dt>High risks</dt><dd className={x.highRisks ? 'warning-text' : ''}>{n(x.highRisks)}</dd></div>
            <div><dt>Open incidents</dt><dd>{n(x.openIncidents)}</dd></div>
            <div><dt>Overdue actions</dt><dd className={x.overdueActions ? 'warning-text' : ''}>{n(x.overdueActions)}</dd></div>
          </dl>
        ) : (
          <dl className="co-figures">
            <div><dt>Your open reports</dt><dd>{n(x.activeHazards + x.openIncidents)}</dd></div>
            <div><dt>Actions for you</dt><dd>{n(x.myActions)}</dd></div>
          </dl>
        )
      ) : null}
      <p className="small">{x?.notifications ? `${x.notifications} notification decision${x.notifications === 1 ? '' : 's'} or submission${x.notifications === 1 ? '' : 's'} to record. ` : ''}{demo ? 'A hazard being controlled, an approved JSA, a near miss and an injury with its investigation.' : 'Report a hazard or an incident from a phone.'}</p>
    </Link>
  );
}

// ------------------------------------------------------------------ data

type SysApp = 'tasks' | 'crm' | 'finance';
type SysRole = 'owner' | 'admin' | 'manager' | 'employee' | 'read_only' | 'member' | 'guest';
interface CompanyLite {
  id: string;
  /** demo: the person's example company (invented data, only for them). */
  kind: 'registered' | 'own' | 'demo';
  name: string;
  role: SysRole;
  registration?: { abnStatus: string; emailConfirmed: boolean; suspended: boolean };
  toolCount: number;
  apps: SysApp[];
}
interface Me {
  user: { id: string; name: string; email: string };
  platformRole: 'founder' | 'admin' | null;
  companies: CompanyLite[];
  cadConnected: boolean;
  example: { status: 'none' | 'building' | 'ready' | 'failed' | 'removed'; companyId?: string; failed?: string };
}
interface Tool {
  app: SysApp;
  id: string;
  name: string;
  role: string;
  kind?: string;
  url: string;
  numbers: Record<string, number | string | undefined> | null;
}
interface CompanyView {
  company: Omit<CompanyLite, 'toolCount' | 'apps'>;
  tools: Tool[];
  people: number | null;
}
interface CadPerson {
  userId: string;
  name: string;
  email: string;
  emailConfirmed: boolean;
  status: {
    computers: { name: string; online: boolean; solidworks?: string; addin?: string; lastSeen?: number | null; open?: string }[];
    jobs: { id: string; tool: string; status: string; at: number }[];
    assistants: { app: string; connectedAt?: number | null; lastUsed?: number | null }[];
    reportedAt: number;
  } | null;
}

// The ERP's module names (the tools underneath keep their own names).
const APP_NAMES: Record<SysApp, string> = { tasks: 'Project Management', crm: 'Sales and CRM', finance: 'Finance and Accounting' };
const APP_ICONS: Record<SysApp, string> = { tasks: 'grid', crm: 'briefcase', finance: 'dollar' };
const ROLE_LABELS: Record<SysRole, string> = { owner: 'Owner', admin: 'Administrator', manager: 'Manager', employee: 'Employee', read_only: 'Read-only', member: 'Employee', guest: 'Shared with you' };
// CAD Automation's own pages, linked only while the ERP's CAD Automation module (flag cad_in_erp) is off for a company:
// once it is on, everything is inside the ERP (/erp/c/<company>/cad) and these never show. The sign-in page, not the
// application's root, so a visitor sent from bizomat.ai/cad to the ERP never comes back here in a loop.
const CAD = {
  app: 'https://bizomat.ai/cad/login',
  assistant: 'https://bizomat.ai/cad/assistant',
  computers: 'https://bizomat.ai/cad/solidworks',
  download: 'https://bizomat.ai/cad/download/solidworks',
  docs: 'https://bizomat.ai/learn/#cad-automation',
};

const useMe = () => useQuery({ queryKey: ['system', 'me'], queryFn: () => get<Me>('/system/me') });
const useCompanyView = (id: string) => useQuery({ queryKey: ['system', 'company', id], queryFn: () => get<CompanyView>(`/system/companies/${encodeURIComponent(id)}`), retry: false });
const n = (v: unknown) => (typeof v === 'number' ? v.toLocaleString() : '0');
const money = (v: unknown, cur: unknown) => formatMoney(typeof v === 'number' ? v : 0, typeof cur === 'string' ? cur : 'AUD', { compact: true });
const when = (t: number | null | undefined) => (t ? timeAgo(t) : 'never');

// The company being worked in, shared with every tool's module rail (lib/company-context.ts).
// (The rail's query is keyed by the company, so it follows a change at the next render.)
const lastCompany = currentCompany;
const rememberCompany = setCurrentCompany;

function kindLine(c: Pick<CompanyLite, 'kind' | 'role'>): string {
  if (c.role === 'guest') return 'Shared with you: only the tools you were added to';
  if (c.kind === 'demo') return 'Example company: invented data to learn BIZOMAT, only for you';
  if (c.kind === 'own') return 'Your Personal space (not registered)';
  return `Registered company · ${ROLE_LABELS[c.role]}`;
}

// ------------------------------------------------------------------ routes

/** BIZOMAT ERP's routes for signed-in people (App.tsx gives the sign-in pages and the session gate). */
export function SystemRoutes() {
  return (
    <Routes>
      <Route path="/" element={<SystemHome />} />
      {/* More specific than the company area, so the job card prints without the shell. */}
      <Route path="/c/:companyId/maintenance/work-orders/:workOrderId/print" element={<Suspense fallback={<Loading label="Preparing the job card…" />}><WorkOrderPrintPage /></Suspense>} />
      <Route path="/c/:companyId/whs/print/*" element={<Suspense fallback={<Loading label="Preparing the printable page…" />}><WhsPrintPage /></Suspense>} />
      <Route path="/c/:companyId/*" element={<CompanyArea />} />
      <Route path="/admin/*" element={<Shell><AdminArea /></Shell>} />
      {/* A supplier's own people (flag supplier_portal): src/client/system/erp/SupplierPortal.tsx */}
      <Route path="/supplier-portal/*" element={<Shell><Suspense fallback={<Loading />}><SupplierPortalArea /></Suspense></Shell>} />
      {/* A customer's own people (flag customer_portal): src/client/system/erp/CustomerPortal.tsx */}
      <Route path="/customer-portal/*" element={<Shell><Suspense fallback={<Loading />}><CustomerPortalArea /></Suspense></Shell>} />
      {/* BIZOMAT Marketplace and Intelligence: the staff console (staff roles, two-factor sign-in) and research surveys. */}
      <Route path="/mkt-admin/*" element={<Shell><Suspense fallback={<Loading />}><StaffConsole /></Suspense></Shell>} />
      <Route path="/surveys/*" element={<Shell><Suspense fallback={<Loading />}><SurveysArea /></Suspense></Shell>} />
      <Route path="/marketplace/*" element={<CompanyRedirect section="marketplace" />} />
      {/* CAD Automation: in the company used last where it works in the ERP (the Companion's pairing page included). */}
      <Route path="/cad/*" element={<CadRedirect />} />
      {/* Company Admin: the console of the company used last where the person is the owner or an administrator. */}
      <Route path="/company-admin/*" element={<CompanyAdminRedirect />} />
      <Route path="/my-work" element={<MyWorkRedirect />} />
      {/* The module rail's Maintenance: the maintenance of the company used last. */}
      <Route path="/maintenance/*" element={<MaintenanceRedirect />} />
      {/* The module rail's modules: the same section in the company used last. */}
      <Route path="/products/*" element={<CompanyRedirect section="products" />} />
      {/* The module rail's Engineering and Warehouse (owner, 20 Nov 2026): their overview in the company used last. */}
      <Route path="/engineering/*" element={<CompanyRedirect section="engineering" />} />
      <Route path="/warehouse/*" element={<CompanyRedirect section="warehouse" />} />
      <Route path="/procurement/*" element={<CompanyRedirect section="procurement" />} />
      <Route path="/inventory/*" element={<CompanyRedirect section="inventory" />} />
      <Route path="/manufacturing/*" element={<CompanyRedirect section="manufacturing" />} />
      <Route path="/quality/*" element={<CompanyRedirect section="quality" />} />
      <Route path="/supply-chain/*" element={<CompanyRedirect section="supply-chain" />} />
      {/* The module rail's Health and Safety: the WHS module of the company used last. */}
      <Route path="/whs/*" element={<CompanyRedirect section="whs" />} />
      <Route path="/modules/*" element={<CompanyRedirect section="modules" />} />
      <Route path="/inbox" element={<CompanyRedirect section="inbox" />} />
      <Route path="/m/*" element={<CompanyRedirect section="m" />} />
      {/* Operations is retired (owner, 20 Nov 2026): its modules are Engineering, Procurement and Warehouse, and the
          dashboard shows every module's progress. */}
      <Route path="/operations" element={<Navigate to="/" replace />} />
      <Route path="/reports" element={<Shell><ReportsPage /></Shell>} />
      <Route path="/administration" element={<Shell><Administration /></Shell>} />
      {/* A tool's address reached from here (/crm/..., /tasks/...): open it inside the ERP with a page load. */}
      <Route path="/tasks/*" element={<OpenTool />} />
      <Route path="/crm/*" element={<OpenTool />} />
      <Route path="/finance/*" element={<OpenTool />} />
      <Route path="/company/*" element={<OpenTool />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

/** Another module of the ERP: its own application, at /erp/<tool>/..., is a page load away. */
function OpenTool() {
  const location = useLocation();
  useEffect(() => {
    window.location.replace(`${SUITE || '/erp'}${location.pathname}${location.search}${location.hash}`);
  }, [location]);
  return <Loading label="Opening…" />;
}

/** My Work: everything assigned to you, in the Project Management workspace used last. */
function MyWorkRedirect() {
  const { session } = useSession();
  const own = useCompanyToolPaths();
  const ws = session?.workspaces.find((w) => w.id === lastWorkspace()) ?? session?.workspaces[0];
  useEffect(() => {
    // the current company's own workspace first; else the one used last
    window.location.replace(toolUrl(own.myWork ?? (ws ? `/tasks/w/${encodeURIComponent(ws.id)}/my-work` : '/tasks/')));
  }, [ws, own.myWork]);
  return <Loading label="Opening My Work…" />;
}

/** Maintenance: in the company used last when the person has maintenance there, else their first registered company. */
function MaintenanceRedirect() {
  const location = useLocation();
  const q = useQuery({ queryKey: ['mt', 'companies'], queryFn: () => get<{ companies: { id: string; kind: 'registered' | 'own' | 'demo' }[] }>('/maintenance/companies') });
  if (q.error) return <Shell><div className="page"><ErrorBox error={q.error} retry={() => q.refetch()} /></div></Shell>;
  if (!q.data) return <Loading label="Opening maintenance…" />;
  const list = q.data.companies;
  const pick = list.find((c) => c.id === lastCompany()) ?? list.find((c) => c.kind === 'registered') ?? list[0];
  if (!pick) return <Shell><div className="page"><EmptyState title="No company yet" icon="building">Reload the page to make your Personal space.</EmptyState></div></Shell>;
  return <Navigate to={`/c/${pick.id}/maintenance${location.pathname.replace(/^\/maintenance/, '')}${location.search}`} replace />;
}

/** /products, /procurement, /inventory and /manufacturing: the same section of the company used last, else the first one. */
function CompanyRedirect({ section }: { section: 'marketplace' | 'products' | 'engineering' | 'procurement' | 'warehouse' | 'inventory' | 'manufacturing' | 'quality' | 'supply-chain' | 'whs' | 'modules' | 'inbox' | 'm' }) {
  const location = useLocation();
  const q = useMe();
  if (q.error) return <div className="page"><ErrorBox error={q.error} retry={() => q.refetch()} /></div>;
  if (!q.data) return <Loading />;
  const list = q.data.companies.filter((c) => c.role !== 'guest');
  const pick = list.find((c) => c.id === lastCompany()) ?? list.find((c) => c.kind === 'registered') ?? list.find((c) => c.kind !== 'demo') ?? list[0];
  if (!pick) return <Shell><div className="page"><EmptyState title="No company yet" icon="building">Reload the page to make your Personal space.</EmptyState></div></Shell>;
  return <Navigate to={`/c/${pick.id}/${section}${location.pathname.replace(new RegExp(`^/${section}`), '')}${location.search}`} replace />;
}

/** The companies where CAD Automation works inside the ERP for this person (flag cad_in_erp; empty while it is off). */
const useCadCompanies = () =>
  useQuery({ queryKey: ['cad', 'companies'], queryFn: () => get<{ companies: { id: string; name: string; kind: string; operate: boolean }[] }>('/erp/cad/companies'), staleTime: 60_000, retry: false });

/** The companies whose Company Admin console the person may open (owner or administrator, flag on). */
const useAdminCompanies = () =>
  useQuery({ queryKey: ['company', 'admin-companies'], queryFn: () => get<{ companies: { id: string; name: string; role: string }[] }>('/company/admin/companies'), staleTime: 60_000, retry: false });

/** /company-admin/...: the console of the company used last where the person administers, else the only one, else a choice. */
function CompanyAdminRedirect() {
  const location = useLocation();
  const q = useAdminCompanies();
  if (q.isLoading) return <Loading label="Opening Company Admin…" />;
  const list = q.data?.companies ?? [];
  const rest = location.pathname.replace(/^\/company-admin/, '');
  const pick = list.find((c) => c.id === lastCompany()) ?? (list.length === 1 ? list[0] : null);
  if (pick) return <Navigate to={`/c/${pick.id}/company-admin${rest}${location.search}`} replace />;
  return (
    <Shell>
      <div className="page crm-page">
        <PageHeader title="Company Admin" subtitle={list.length ? 'Choose the company to manage.' : 'The Company Admin console is for the owner and administrators of a registered company, where it is switched on.'} />
        {list.length ? (
          <ul className="erp-list">
            {list.map((c) => <li key={c.id}><Link to={`/c/${c.id}/company-admin${rest}`}>{c.name}</Link> <span className="muted small">· {ROLE_LABELS[c.role as keyof typeof ROLE_LABELS] ?? c.role}</span></li>)}
          </ul>
        ) : (
          <div className="row"><Link className="btn" to="/administration">Open Administration</Link></div>
        )}
      </div>
    </Shell>
  );
}

/** /cad/...: the same CAD Automation page in the company used last where it works in the ERP, else the only one; the
 * Companion's pairing page asks which company when there are several. Where it is not on, CAD Automation's setup page. */
function CadRedirect() {
  const location = useLocation();
  const cos = useCadCompanies();
  const me = useMe();
  if (cos.isLoading || !me.data) return <Loading label="Opening CAD Automation…" />;
  const rest = location.pathname.replace(/^\/cad/, '');
  const list = cos.data?.companies ?? [];
  const pairing = rest.startsWith('/pair');
  const pick = list.find((c) => c.id === lastCompany()) ?? (list.length === 1 ? list[0] : null);
  if (list.length && (!pick || (pairing && list.length > 1))) {
    return (
      <Shell>
        <div className="page crm-page">
          <PageHeader title={pairing ? 'Add a computer' : 'CAD Automation'} subtitle={pairing ? 'Choose the company this computer works in. Its work, AI assistants and history stay in that company.' : 'Choose a company.'} />
          <ul className="erp-list">
            {(pairing ? list.filter((c) => c.operate) : list).map((c) => (
              <li key={c.id}><Link to={`/c/${c.id}/cad${rest}${location.search}`}>{c.name}</Link>{c.kind === 'own' ? <span className="muted small"> · Personal</span> : null}</li>
            ))}
          </ul>
        </div>
      </Shell>
    );
  }
  if (pick) return <Navigate to={`/c/${pick.id}/cad${rest}${location.search}`} replace />;
  const all = me.data.companies;
  const fallback = all.find((c) => c.id === lastCompany() && c.kind !== 'demo') ?? all.find((c) => c.kind !== 'demo') ?? all[0];
  if (!fallback) return <Shell><div className="page"><EmptyState title="No company yet" icon="building">Reload the page to make your Personal space.</EmptyState></div></Shell>;
  return <Navigate to={`/c/${fallback.id}/products/cad`} replace />;
}

/** "/": the company used last, else the first (registered, then the person's own). "/cad": its CAD page. */
function SystemHome({ page = 'home' }: { page?: 'home' | 'cad' }) {
  const q = useMe();
  if (q.error) return <div className="page"><ErrorBox error={q.error} retry={() => q.refetch()} /></div>;
  if (!q.data) return <Loading label={`Loading ${BRAND.full}…`} />;
  const list = q.data.companies;
  const pick = list.find((c) => c.id === lastCompany()) ?? list.find((c) => c.kind !== 'demo') ?? list[0];
  if (!pick) return <Shell><div className="page"><EmptyState title="No company yet" icon="building">Reload the page to make your Personal space.</EmptyState></div></Shell>;
  return <Navigate to={`/c/${pick.id}/${page}`} replace />;
}

function CompanyArea() {
  const { companyId = '' } = useParams();
  const q = useCompanyView(companyId);
  const cadCompanies = useCadCompanies();
  useEffect(() => {
    if (q.data) rememberCompany(q.data.company.id);
  }, [q.data]);
  if (q.error) {
    if (q.error instanceof ApiError && q.error.status === 404) return <Navigate to="/" replace />;
    return <div className="page"><ErrorBox error={q.error} retry={() => q.refetch()} /></div>;
  }
  if (!q.data) return <Loading label="Opening the company…" />;
  const cadOn = (cadCompanies.data?.companies ?? []).some((x) => x.id === q.data.company.id);
  return (
    <Shell view={q.data}>
      <Routes>
        <Route path="home" element={<CompanyHome view={q.data} />} />
        <Route path="report" element={<Suspense fallback={<Loading />}><CompanyReport view={q.data} /></Suspense>} />
        <Route path="directory" element={<Suspense fallback={<Loading />}>{q.data.company.kind === 'demo' || q.data.company.role === 'guest' ? <Navigate to="../home" replace /> : <Directory companyId={q.data.company.id} />}</Suspense>} />
        <Route path="company-admin/*" element={<Suspense fallback={<Loading />}><CompanyAdminArea companyId={q.data.company.id} /></Suspense>} />
        <Route path="cad/*" element={<Suspense fallback={<Loading />}><CadArea companyId={q.data.company.id} companyName={q.data.company.name} fallback={<CadPage view={q.data} />} /></Suspense>} />
        <Route path="settings" element={<CompanySettings view={q.data} />} />
        <Route path="maintenance/*" element={<Suspense fallback={<Loading />}><MaintenanceArea companyId={q.data.company.id} companyName={q.data.company.name} /></Suspense>} />
        <Route path="products/*" element={<Suspense fallback={<Loading />}><ProductsArea companyId={q.data.company.id} companyName={q.data.company.name} cad={<CadPage view={q.data} embedded />} /></Suspense>} />
        <Route path="engineering" element={<EngineeringHome companyId={q.data.company.id} companyName={q.data.company.name} cad={cadOn} />} />
        <Route path="warehouse" element={<WarehouseHome companyId={q.data.company.id} companyName={q.data.company.name} />} />
        <Route path="procurement/*" element={<Suspense fallback={<Loading />}><ProcurementArea companyId={q.data.company.id} companyName={q.data.company.name} /></Suspense>} />
        <Route path="erp-roles" element={<Suspense fallback={<Loading />}><ErpRolesPage companyId={q.data.company.id} companyName={q.data.company.name} /></Suspense>} />
        <Route path="erp-reports/*" element={<Suspense fallback={<Loading />}><ErpReportsArea companyId={q.data.company.id} companyName={q.data.company.name} /></Suspense>} />
        <Route path="inventory/*" element={<Suspense fallback={<Loading />}><InventoryArea companyId={q.data.company.id} companyName={q.data.company.name} /></Suspense>} />
        <Route path="erp-settings" element={<Suspense fallback={<Loading />}><ErpSettingsPage companyId={q.data.company.id} companyName={q.data.company.name} /></Suspense>} />
        <Route path="manufacturing/*" element={<Suspense fallback={<Loading />}><ManufacturingArea companyId={q.data.company.id} companyName={q.data.company.name} /></Suspense>} />
        <Route path="quality/*" element={<Suspense fallback={<Loading />}><QualityArea companyId={q.data.company.id} companyName={q.data.company.name} /></Suspense>} />
        <Route path="supply-chain/*" element={<Suspense fallback={<Loading />}><SupplyChainArea companyId={q.data.company.id} companyName={q.data.company.name} /></Suspense>} />
        <Route path="whs/*" element={<Suspense fallback={<Loading />}><WhsArea companyId={q.data.company.id} companyName={q.data.company.name} /></Suspense>} />
        <Route path="marketplace/*" element={<Suspense fallback={<Loading />}><MarketplaceArea companyId={q.data.company.id} companyName={q.data.company.name} /></Suspense>} />
        <Route path="billing" element={<Suspense fallback={<Loading />}><BillingPage companyId={q.data.company.id} companyName={q.data.company.name} /></Suspense>} />
        <Route path="modules" element={<Suspense fallback={<Loading />}><ModulesHome companyId={q.data.company.id} companyName={q.data.company.name} /></Suspense>} />
        <Route path="inbox" element={<Suspense fallback={<Loading />}><InboxPage companyId={q.data.company.id} /></Suspense>} />
        <Route path="m/:module/*" element={<Suspense fallback={<Loading />}><ModuleArea companyId={q.data.company.id} companyName={q.data.company.name} /></Suspense>} />
        <Route path="*" element={<Navigate to="home" replace />} />
      </Routes>
    </Shell>
  );
}

// ------------------------------------------------------------------ shell

/** What names the page open: a record's title, or a page's own title (a form's, or a section's under its module). */
const PAGE_TITLE = 'h2.mt-title, [data-page-title]';

function Shell({ view, children }: { view?: CompanyView; children: ReactNode }) {
  const me = useMe().data;
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setNavOpen(false), [location.pathname]);
  // On a new page (not on the first one, not when only the query changes, not under a dialog) the focus goes to what
  // names that page, so a screen reader starts reading there: the record's title (h2.mt-title, as dialogs give it back
  // in overlays.tsx) or the page's own title (data-page-title: a form's, as "New work order", or a section's heading
  // read by screen readers only, as "Requests" under the module's heading "Maintenance"); else the page's first
  // heading; else the page itself. A record still loading gets the focus on its title when the title comes, unless the
  // person moved it meanwhile. A control of the page that still has the focus (a tab of the same section) keeps it.
  // Headings and the page take the focus only for that moment (focusFromScript), so a later click on plain text never
  // sends Tab back to the top.
  const mainRef = useRef<HTMLElement>(null);
  const lastPath = useRef(location.pathname);
  useEffect(() => {
    if (lastPath.current === location.pathname) return;
    lastPath.current = location.pathname;
    let watch: MutationObserver | undefined;
    let stop: ReturnType<typeof setTimeout> | undefined;
    const t = requestAnimationFrame(() => {
      const main = mainRef.current;
      if (!main || document.querySelector('[aria-modal="true"]')) return;
      const now = document.activeElement;
      if (now && now !== document.body && main.contains(now)) return;
      const title = () => main.querySelector<HTMLElement>(PAGE_TITLE);
      const first = title() ?? main.querySelector<HTMLElement>('h1, h2') ?? main;
      focusFromScript(first);
      if (first.matches(PAGE_TITLE)) return;
      watch = new MutationObserver(() => {
        const h = title();
        if (!h) return;
        watch?.disconnect();
        if (document.activeElement === first && !document.querySelector('[aria-modal="true"]')) focusFromScript(h);
      });
      watch.observe(main, { childList: true, subtree: true });
      stop = setTimeout(() => watch?.disconnect(), 3000);
    });
    return () => {
      cancelAnimationFrame(t);
      watch?.disconnect();
      clearTimeout(stop);
    };
  }, [location.pathname]);
  const id = view?.company.id ?? lastCompany() ?? me?.companies[0]?.id;
  const cadCompanies = useCadCompanies().data?.companies ?? [];
  const cadHere = !!id && cadCompanies.some((c) => c.id === id);
  const adminCompanies = useAdminCompanies().data?.companies ?? [];
  const adminHere = !!id && adminCompanies.some((c) => c.id === id);
  return (
    <div className={`shell crm-shell co-shell sys-shell${SUITE_SHELL ? ' in-suite' : ''}${navOpen ? ' nav-open' : ''}`}>
      {/* A button, not a link: with the ERP's base address a bare "#main" would load another page. */}
      <button type="button" className="skip-link" onClick={() => mainRef.current && focusFromScript(mainRef.current)}>Skip to content</button>
      <SuiteRail />
      <ExamplePreparer />
      <header className="topbar">
        <button className="btn ghost icon mobile-only" aria-label="Toggle navigation" aria-expanded={navOpen} onClick={() => setNavOpen((o) => !o)}>
          <Icon name="menu" />
        </button>
        <Link to="/" className="brand" aria-label={`${BRAND.full} home`}>
          <span className="mobile-only"><BrandMark size={28} /></span>
          <span className="desktop-only"><ProductLockup height={15} /></span>
        </Link>
        <CompanySwitcher current={view?.company.id} />
        <div className="spacer" />
        {/* Alerts of the company being worked in, where the person has Maintenance there (AlertsBell.tsx). */}
        <AlertsBell companyId={id} />
        <ThemeButton />
        <Profile />
      </header>
      <nav className="sidebar" aria-label="ERP navigation">
        {/* Each module has its own side menu (owner, 20 Nov 2026; system/modules.tsx): the module rail picks the module,
            this shows its sections only. Every tool is in the module rail and stays inside the ERP. */}
        {id ? (
          <ModuleMenu
            companyId={id}
            cad={cadHere}
            admin={adminHere}
            shortcuts={<ModuleShortcuts base={`/c/${id}`} />}
            footer={me?.platformRole ? (
              <>
                <div className="nav-section">Super admin</div>
                <NavLink to="/admin/overview" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}><Icon name="shield" /> ERP console</NavLink>
              </>
            ) : null}
          />
        ) : (
          <>
            {me?.platformRole ? (
              <>
                <div className="nav-section">Super admin</div>
                <NavLink to="/admin/overview" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}><Icon name="shield" /> ERP console</NavLink>
              </>
            ) : null}
            <div className="nav-section">Help</div>
            <a className="nav-item" href={PLATFORM_URLS.learn} rel="noopener" title="BIZOMAT ERP Knowledge Centre: guides, tutorials and answers for every module">
              <Icon name="help" /> Knowledge Centre
            </a>
          </>
        )}
        <PlatformFooter />
      </nav>
      <main className="main" id="main" ref={mainRef}>
        <ComplianceBanner />
        {children}
      </main>
    </div>
  );
}

/** The person's favourite modules (else the ones used last), from this computer, in the sidebar. */
function ModuleShortcuts({ base }: { base: string }) {
  const read = () => {
    try {
      const fav = JSON.parse(localStorage.getItem('bizomat-erp-favourite-modules') ?? '[]');
      const recent = JSON.parse(localStorage.getItem('bizomat-erp-recent-modules') ?? '[]');
      const list = (Array.isArray(fav) && fav.length ? fav : Array.isArray(recent) ? recent : []).filter((x: unknown) => typeof x === 'string' && /^m\/[a-z_]+$/.test(x));
      return list.slice(0, 6) as string[];
    } catch {
      return [];
    }
  };
  const [list, setList] = useState(read);
  useEffect(() => {
    const on = () => setList(read());
    window.addEventListener('bizomat-modules-changed', on);
    return () => window.removeEventListener('bizomat-modules-changed', on);
  }, []);
  if (!list.length) return null;
  return (
    <>
      {list.map((k) => (
        <NavLink key={k} to={`${base}/${k}`} className={({ isActive }) => `nav-item nav-sub${isActive ? ' active' : ''}`}>
          <Icon name="star" /> <span className="ellipsis">{MODULE_LABELS[k.slice(2)] ?? k.slice(2)}</span>
        </NavLink>
      ))}
    </>
  );
}

const MODULE_LABELS: Record<string, string> = Object.fromEntries(MODULE_DEFS.map((m) => [m.key, m.label]));

/** The company rule's notice (R7): only for people it concerns, while it is switched on. Showing it is recorded. */
function ComplianceBanner() {
  const q = useQuery({ queryKey: ['compliance', 'me'], queryFn: () => get<{ required: boolean; title?: string; body?: string; deadlineAt?: number | null; suspended?: boolean }>('/compliance/me'), staleTime: 5 * 60_000 });
  const c = q.data;
  if (!c?.required) return null;
  return (
    <div className={c.suspended ? 'error-box' : 'info-box'} role="status">
      <strong>{c.suspended ? 'Your account is suspended' : c.title}</strong>
      <p className="small">{c.body}</p>
      {c.deadlineAt ? <p className="small">Deadline: {new Date(c.deadlineAt).toLocaleString()}</p> : null}
      <div className="row">
        <a className="btn sm primary" href={`${PLATFORM_URLS.company}new`}>Register a company</a>
        <a className="btn sm" href={toolUrl('/tasks/settings/security#export')}>Export your data</a>
      </div>
    </div>
  );
}

function CompanySwitcher({ current }: { current?: string }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  // Switching company (brief 3.4): every cached record of the old company goes, so nothing of it shows in the new one;
  // leaving its pages closes their live connections and open forms. Only the list of companies is kept. The same
  // switcher is in every tool (components/company/CompanySwitcher.tsx).
  return (
    <SharedCompanySwitcher
      current={current}
      onPick={(c) => {
        if (c.id !== current) qc.removeQueries({ predicate: (q) => !(q.queryKey[0] === 'system' && q.queryKey[1] === 'me') });
        navigate(`/c/${c.id}/home`);
      }}
    />
  );
}

function ThemeButton() {
  const [pref, setPref] = useState<ThemePref>(storedTheme());
  return (
    <Dropdown align="end" label="Theme" trigger={(open, ref) => <button ref={ref} className="btn ghost icon desktop-only" aria-label="Theme" onClick={open}><Icon name={document.documentElement.dataset.theme === 'dark' ? 'moon' : 'sun'} /></button>}>
      {(close) => (
        <>
          {(['light', 'dark', 'system'] as ThemePref[]).map((p) => (
            <MenuItem key={p} icon={p === 'light' ? 'sun' : p === 'dark' ? 'moon' : 'settings'} active={pref === p} onClick={() => { close(); setPref(p); applyTheme(p); }}>
              {p === 'system' ? 'Match this computer' : p[0].toUpperCase() + p.slice(1)}
            </MenuItem>
          ))}
        </>
      )}
    </Dropdown>
  );
}

function Profile() {
  const { session } = useSession();
  const me = useMe().data;
  const qc = useQueryClient();
  const toast = useToast();
  const user = session!.user;
  const signOut = async () => {
    try {
      await post('/auth/logout');
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
    qc.clear();
    window.location.href = appUrl('/login');
  };
  return (
    <Dropdown align="end" width={240} trigger={(open, ref) => <button ref={ref} className="btn ghost icon" aria-label="Profile menu" onClick={open}><Avatar name={user.name} id={user.id} url={user.avatarUrl} /></button>}>
      {(close) => (
        <>
          <div className="crm-pad">
            <div><strong>{user.name}</strong></div>
            <div className="muted small ellipsis">{user.email}</div>
            {me?.platformRole ? <div className="muted small">{me.platformRole === 'founder' ? 'Founder (super admin)' : 'Platform administrator'}</div> : null}
          </div>
          <MenuItem icon="user" onClick={() => { close(); window.location.href = toolUrl('/tasks/settings/profile'); }}>Profile and security</MenuItem>
          <MenuSep />
          <MenuItem icon="logout" onClick={() => { close(); void signOut(); }}>Sign out</MenuItem>
        </>
      )}
    </Dropdown>
  );
}

// ------------------------------------------------------------------ the example company

/** Asks for the person's example company on their first visit (once per browser tab), never blocking the page. */
let examplePrepared = false;
function ExamplePreparer() {
  const me = useMe().data;
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const status = me?.example?.status;
  useEffect(() => {
    if (status !== 'none' || examplePrepared) return;
    examplePrepared = true;
    setBusy(true);
    post('/system/demo', {})
      .catch(() => null)
      .finally(() => {
        setBusy(false);
        void qc.invalidateQueries({ queryKey: ['system'] });
        void qc.invalidateQueries({ queryKey: ['mt'] });
      });
  }, [status, qc]);
  if (!busy && status !== 'building') return null;
  return (
    <p className="sys-example-note" role="status">
      Preparing your example company, Acme Studio, with invented data to learn with…
    </p>
  );
}

/** Shown on the example company's pages: what it is, and where it is removed. */
function ExampleBanner() {
  return (
    <section className="co-prompt sys-example-banner">
      <p>
        <strong>Example company.</strong> Acme Studio is invented data to learn BIZOMAT: projects, customers, finance, maintenance, products, suppliers and health and safety. Only you can see it, and
        nothing you change here affects your Personal space or your companies. It sends no email. Remove it any time in Administration.
      </p>
      <Link className="btn" to="/administration">Administration</Link>
    </section>
  );
}

/** Administration: remove the example company, or add it again. */
function ExampleCard() {
  const me = useMe();
  const qc = useQueryClient();
  const toast = useToast();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [busy, setBusy] = useState(false);
  const ex = me.data?.example;
  if (!ex) return null;
  const run = async (what: 'remove' | 'again') => {
    if (what === 'remove' && !(await confirm({ title: 'Remove the example company?', message: 'Its projects, customers, finance, maintenance, product and supplier records are deleted. You can add a new one later.', confirmLabel: 'Remove', danger: true }))) return;
    setBusy(true);
    try {
      if (what === 'remove') {
        await post('/system/demo/remove', {});
        toast('Example company removed');
        if (ex.companyId && lastCompany() === ex.companyId) rememberCompany('');
        navigate('/administration', { replace: true });
      } else {
        await post('/system/demo', { again: true });
        toast('Example company added');
      }
      await qc.invalidateQueries({ queryKey: ['system'] });
      await qc.invalidateQueries({ queryKey: ['mt'] });
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="card card-pad stack">
      <h2 className="crm-subhead">Example company</h2>
      {ex.status === 'ready' ? (
        <>
          <p className="muted">Acme Studio is invented data to learn BIZOMAT, only for you. Remove it when you no longer need it.</p>
          <div className="row wrap">
            {ex.companyId ? <Link className="btn" to={`/c/${ex.companyId}/home`}>Open the example company</Link> : null}
            <button className="btn danger" disabled={busy} onClick={() => void run('remove')}>Remove the example company</button>
          </div>
        </>
      ) : ex.status === 'building' || ex.status === 'none' ? (
        <p className="muted">Your example company is being prepared.</p>
      ) : (
        <>
          <p className="muted">{ex.status === 'failed' ? 'The example company could not be made.' : 'You removed the example company.'} Add a new one to learn with invented data. Only you can see it.</p>
          <div className="row"><button className="btn primary" disabled={busy} onClick={() => void run('again')}>Add the example company again</button></div>
        </>
      )}
    </section>
  );
}

// ------------------------------------------------------------------ company pages

function CompanyHome({ view }: { view: CompanyView }) {
  const c = view.company;
  const byApp = (app: SysApp) => view.tools.filter((t) => t.app === app);
  return (
    <div className="page crm-page">
      <PageHeader title={c.name} subtitle={kindLine(c)} />
      {c.kind === 'demo' ? <ExampleBanner /> : null}
      {c.kind === 'own' && c.role === 'owner' ? (
        <section className="co-prompt">
          <p>This is your Personal space: it holds the tools you own that no company runs, kept apart from your company’s. Register your business as your company to add its ABN, people and departments, and to give each person a role in each tool.</p>
          <a className="btn" href={`${PLATFORM_URLS.company}new`}>Register a company</a>
        </section>
      ) : null}
      {c.role === 'guest' ? (
        <section className="co-prompt">
          <p>Someone in {c.name} added you to these tools. Your access comes from each tool, and its owner decides who is in it.</p>
        </section>
      ) : null}
      {c.registration?.suspended ? <p className="warning-text">This company is suspended. Its tools stay as they are; ask BIZOMAT support for details.</p> : null}
      <div className="co-tools-grid">
        {(['tasks', 'crm', 'finance'] as SysApp[]).flatMap((app) => byApp(app).map((t) => <ToolCard key={`${t.app}:${t.id}`} tool={t} />))}
        {/* Every module's progress (owner, 20 Nov 2026), in the order of the module rail. */}
        <ModuleProgress companyId={c.id} guest={c.role === 'guest'} />
        {c.role !== 'guest' ? <WhsCard companyId={c.id} demo={c.kind === 'demo'} /> : null}
      </div>
      {!view.tools.length && c.role !== 'guest' ? (
        <section className="card card-pad stack">
          <h2 className="crm-subhead">No tools in this company yet</h2>
          <p className="muted">Start one. It appears here as soon as it exists.</p>
          <div className="row wrap">
            <a className="btn" href={PLATFORM_URLS.tasks}><Icon name="grid" /> Project Management</a>
            <a className="btn" href={PLATFORM_URLS.crm}><Icon name="briefcase" /> Customer Relationship Management</a>
            <a className="btn" href={PLATFORM_URLS.finance}><Icon name="dollar" /> Finance</a>
          </div>
        </section>
      ) : null}
      {view.people != null ? <p className="muted small">{view.people} {view.people === 1 ? 'person' : 'people'} in this company. People, departments and tool roles are managed in the company area.</p> : null}
    </div>
  );
}

function ToolCard({ tool }: { tool: Tool }) {
  const x = tool.numbers;
  return (
    <section className="card card-pad co-tool-card sys-tool-card">
      <div className="row">
        <Icon name={APP_ICONS[tool.app]} /> <strong className="grow ellipsis">{APP_NAMES[tool.app]}</strong>
        <a className="btn sm" href={tool.url}>Open</a>
      </div>
      <p className="muted small ellipsis">{tool.name}{tool.kind ? ` (${tool.kind})` : ''} · Your role: {toolRoleLabel(tool.app, tool.role)}</p>
      {!x ? (
        <p className="muted small">Figures are shown to people whose role in {APP_NAMES[tool.app]} shows them.</p>
      ) : tool.app === 'tasks' ? (
        <dl className="co-figures">
          <div><dt>Open tasks</dt><dd>{n(x.open)}</dd></div>
          <div><dt>Overdue</dt><dd className={x.overdue ? 'warning-text' : ''}>{n(x.overdue)}</dd></div>
          <div><dt>Due in 7 days</dt><dd>{n(x.dueSoon)}</dd></div>
          <div><dt>Projects</dt><dd>{n(x.projects)}</dd></div>
        </dl>
      ) : tool.app === 'crm' ? (
        <dl className="co-figures">
          <div><dt>Open deals</dt><dd>{n(x.openDeals)}</dd></div>
          <div><dt>Pipeline</dt><dd>{money(x.openValue, x.currency)}</dd></div>
          <div><dt>Won in 30 days</dt><dd>{money(x.wonValue30d, x.currency)}</dd></div>
          <div><dt>Follow-ups due</dt><dd>{n(x.followUpsDue)}</dd></div>
        </dl>
      ) : (
        <>
          <dl className="co-figures">
            <div><dt>Income</dt><dd>{money(x.income, x.currency)}</dd></div>
            <div><dt>Expenses</dt><dd>{money(x.expenses, x.currency)}</dd></div>
            <div><dt>Owed to you</dt><dd>{money(x.receivable, x.currency)}</dd></div>
            <div><dt>You owe</dt><dd>{money(x.payable, x.currency)}</dd></div>
          </dl>
          <p className="muted small">This financial year so far, from posted entries.</p>
        </>
      )}
    </section>
  );
}

/** CAD Automation's setup and the company's computers, in Engineering (while the module is off for the company). */
function CadPage({ view, embedded }: { view: CompanyView; embedded?: boolean }) {
  const me = useMe().data;
  const c = view.company;
  const q = useQuery({ queryKey: ['system', 'cad', c.id], queryFn: () => get<{ scope: 'company' | 'self' | 'none'; people: CadPerson[] }>(`/system/companies/${encodeURIComponent(c.id)}/cad`) });
  const scopeNote =
    q.data?.scope === 'company'
      ? `As ${ROLE_LABELS[c.role].toLowerCase()} of ${c.name}, you see the CAD computers of everyone in it. People in other companies never see them.`
      : q.data?.scope === 'self'
        ? c.kind === 'registered'
          ? `You see your own CAD computers. The owner and administrators of ${c.name} see everyone's in it.`
          : 'You see your own CAD computers. Nobody else sees them here.'
        : c.kind === 'demo'
          ? 'The example company has no CAD computers. Yours are listed under your Personal space.'
          : `CAD computers are not shared with people who only share a tool with ${c.name}.`;
  const reported = (q.data?.people ?? []).filter((p) => p.status);
  const inErp = (useCadCompanies().data?.companies ?? []).some((x) => x.id === c.id);
  // Inside the ERP for this company: its own page, with the setup done in place.
  if (inErp && embedded) return <Navigate to={`/c/${c.id}/cad`} replace />;
  // The example company has no CAD Automation (worker/cad/access.ts): send people to their own company's.
  if (c.kind === 'demo') {
    return (
      <div className={embedded ? 'stack' : 'page crm-page'}>
        {embedded ? null : <PageHeader title="Engineering" subtitle="CAD Automation: your AI assistant builds native SOLIDWORKS parts, assemblies and drawings on your own computer." />}
        <section className="card card-pad stack">
          <p>The example company has no CAD Automation. Set it up and use it in your Personal space or your company: your computers, AI assistants and history stay there.</p>
          <div className="row"><Link className="btn primary" to="/cad">Open CAD Automation in my company</Link></div>
        </section>
      </div>
    );
  }
  return (
    <div className={embedded ? 'stack' : 'page crm-page'}>
      {embedded ? (
        <div className="row wrap">
          <p className="muted grow">CAD Automation: your AI assistant builds native SOLIDWORKS parts, assemblies and drawings on your own computer. Its files stay on that computer.</p>
          <a className="btn primary" href={CAD.app}>Open CAD Automation</a>
        </div>
      ) : (
        <PageHeader title="Engineering" subtitle="CAD Automation: your AI assistant builds native SOLIDWORKS parts, assemblies and drawings on your own computer." actions={<a className="btn primary" href={CAD.app}>Open CAD Automation</a>} />
      )}
      <section className="card card-pad stack">
        <h2 className="crm-subhead">Set it up in four steps</h2>
        <ol className="sys-steps">
          <li><strong>Open CAD Automation.</strong> <span className="muted">Open <a href={CAD.app}>bizomat.ai/cad</a> and choose Continue with BIZOMAT: the same BIZOMAT account, no second one.</span></li>
          <li><strong>Install it on your Windows computer.</strong> <span className="muted">Download <a href={CAD.download}>BIZOMAT CAD Automation for SOLIDWORKS</a> (one installer: the SOLIDWORKS add-in and the Companion). The download needs you signed in to CAD Automation.</span></li>
          <li><strong>Pair the computer.</strong> <span className="muted">At the end of the install the Companion opens the browser to pair this computer with your account. It then appears under <a href={CAD.computers}>SOLIDWORKS</a>.</span></li>
          <li><strong>Connect your AI assistant.</strong> <span className="muted">Copy your connector address from <a href={CAD.assistant}>CAD Assistant</a> and add it as a custom connector in Claude, ChatGPT or another app that supports remote MCP servers.</span></li>
        </ol>
        <p className="muted small">Full guide: <a href={CAD.docs} target="_blank" rel="noreferrer">CAD Automation in the Knowledge Centre</a>. The connector, installer and add-in are the same ones CAD Automation has always used.</p>
      </section>
      <section className="card card-pad stack">
        <div className="row wrap">
          <h2 className="crm-subhead grow">Computers in {c.name}</h2>
          <button className="btn ghost sm" onClick={() => q.refetch()}><Icon name="refresh" size={14} /> Refresh</button>
        </div>
        <p className="muted small">{scopeNote}</p>
        {!me?.cadConnected ? (
          <div className="co-prompt">
            <p>CAD Automation is not reporting to the ERP yet, so its computers are not listed here. Until it is, see your computers and AI apps in CAD Automation itself.</p>
            <a className="btn" href={CAD.computers}>See my computers</a>
          </div>
        ) : null}
        {q.error ? (
          <ErrorBox error={q.error} retry={() => q.refetch()} />
        ) : !q.data ? (
          <Loading />
        ) : q.data.scope === 'none' ? null : !reported.length ? (
          <p className="muted">{me?.cadConnected ? 'No CAD Automation report yet for ' + (q.data.scope === 'company' ? 'anyone in this company.' : 'your account.') + ' It arrives within a few minutes of a computer being paired.' : 'No computers to show yet.'}</p>
        ) : (
          <div className="sys-table-wrap">
            <table className="data-table responsive sys-cad-table">
              <thead>
                <tr><th>Person</th><th>Computers</th><th>AI apps</th><th>Recent jobs</th><th>Reported</th></tr>
              </thead>
              <tbody>
                {reported.map((p) => (
                  <tr key={p.userId}>
                    <td><strong>{p.name}</strong><div className="muted small">{p.email}</div></td>
                    <td>
                      {p.status!.computers.length ? p.status!.computers.map((m) => (
                        <div key={m.name} className="sys-cad-line">
                          <span className={`badge ${m.online ? 'success' : ''}`}>{m.online ? 'Online' : 'Offline'}</span> {m.name}
                          <div className="muted small">{[m.solidworks ? `SOLIDWORKS ${m.solidworks}` : null, m.addin ? `add-in ${m.addin}` : null, m.open ? `open: ${m.open}` : null, `seen ${when(m.lastSeen)}`].filter(Boolean).join(' · ')}</div>
                        </div>
                      )) : <span className="muted">None paired</span>}
                    </td>
                    <td>{p.status!.assistants.length ? p.status!.assistants.map((a) => <div key={a.app}>{a.app} <span className="muted small">used {when(a.lastUsed)}</span></div>) : <span className="muted">None connected</span>}</td>
                    <td>{p.status!.jobs.length ? p.status!.jobs.slice(0, 5).map((j) => <div key={j.id} className="small">{j.tool} <span className="muted">{j.status}, {when(j.at)}</span></div>) : <span className="muted">None</span>}</td>
                    <td className="muted small">{when(p.status!.reportedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function CompanySettings({ view }: { view: CompanyView }) {
  const c = view.company;
  const qc = useQueryClient();
  const toast = useToast();
  const [name, setName] = useState(c.name);
  const [busy, setBusy] = useState(false);
  usePageTitle('Settings');
  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await patch(`/system/companies/${encodeURIComponent(c.id)}`, { name });
      await qc.invalidateQueries({ queryKey: ['system'] });
      toast('Saved');
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="page crm-page">
      <PageHeader title="Settings" subtitle={`${kindLine(c)}. Everything ${c.name} is set up with, in one place.`} />
      {c.kind === 'demo' ? <ExampleBanner /> : null}
      {c.kind === 'own' && c.role === 'owner' ? (
        <form className="card card-pad stack crm-start-form" onSubmit={save}>
          <div className="field">
            <label htmlFor="sys-company-name">Company name</label>
            <input id="sys-company-name" className="input" value={name} maxLength={100} required onChange={(e) => setName(e.target.value)} />
          </div>
          <p className="muted small">Your Personal space is not registered and has no ABN. It holds the tools you own outside a company, kept apart from your company’s.</p>
          <div className="row">
            <button className="btn primary" disabled={busy || !name.trim() || name.trim() === c.name}>{busy ? 'Saving…' : 'Save'}</button>
            <a className="btn ghost" href={`${PLATFORM_URLS.company}new`}>Register a company</a>
          </div>
        </form>
      ) : c.kind === 'registered' && c.role !== 'guest' ? (
        <section className="card card-pad stack">
          <p>{c.name} is a registered company. Its people, departments, tool roles and registration details are managed in the company area.</p>
          {c.registration ? (
            <ul className="co-checks">
              <li><span className={`badge ${c.registration.abnStatus === 'active' ? 'success' : ''}`}>ABN</span> {c.registration.abnStatus === 'active' ? 'Active on the register' : c.registration.abnStatus === 'none' ? 'Registered in a person’s own name' : `Status: ${c.registration.abnStatus}`}</li>
              <li><span className={`badge ${c.registration.emailConfirmed ? 'success' : 'warning'}`}>Email</span> {c.registration.emailConfirmed ? 'Contact address confirmed' : 'Contact address not confirmed yet'}</li>
            </ul>
          ) : null}
          <div className="row"><a className="btn" href={`${PLATFORM_URLS.company}c/${encodeURIComponent(c.id)}/overview`}>Open in the company area</a></div>
        </section>
      ) : (
        <section className="card card-pad stack">
          <p>You were added to tools held by {c.name}. You are not a member of the company itself, so its settings are not shown to you.</p>
        </section>
      )}
      {c.role !== 'guest' ? <SettingsHub view={view} /> : null}
    </div>
  );
}

// One place for every setting (owner, 11 Dec 2026: "one settings and one place"): the company's details, logo and
// people, then each area's own settings, each opening inside the ERP. Areas a person's roles do not cover are left out.
function SettingsHub({ view }: { view: CompanyView }) {
  const c = view.company;
  const id = encodeURIComponent(c.id);
  const of = (app: SysApp) => view.tools.filter((t) => t.app === app);
  const admin = (t: Tool) => t.role === 'owner' || t.role === 'admin';
  const FIN_KIND: Record<string, string> = { personal: 'Personal books', household: 'Household books', business: 'Business books' };
  type Card = { title: string; text: string; links: { label: string; href: string }[] };
  const cards: Card[] = [];
  if (c.kind === 'registered') {
    cards.push({
      title: 'Company and logo',
      text: 'Name, legal name, ABN, address, contact details and the one logo, used by every area and on invoices.',
      links: [{ label: 'Company details and logo', href: `${PLATFORM_URLS.company}c/${id}/settings` }],
    });
    cards.push({
      title: 'People and roles',
      text: 'Invite people once and give each a role in every area; departments and who may see what.',
      links: [
        { label: 'Members', href: `${PLATFORM_URLS.company}c/${id}/members` },
        { label: 'Departments', href: `${PLATFORM_URLS.company}c/${id}/departments` },
      ],
    });
  }
  for (const t of of('tasks'))
    cards.push({ title: of('tasks').length > 1 ? `Projects: ${t.name}` : 'Projects', text: 'Workspace colour and description, who may invite, the default role, and statuses.', links: [{ label: admin(t) ? 'Project settings' : 'View', href: `/erp/tasks/w/${encodeURIComponent(t.id)}/settings/workspace` }] });
  for (const t of of('crm'))
    cards.push({ title: 'Sales and CRM', text: 'Pipelines and stages, lead sources, custom fields, currency, time zone and the high-value deal.', links: [{ label: 'Sales settings', href: `/erp/crm/o/${encodeURIComponent(t.id)}/settings` }] });
  for (const t of of('finance')) {
    const base = `/erp/finance/o/${encodeURIComponent(t.id)}`;
    cards.push({
      title: of('finance').length > 1 ? `Finance: ${t.kind ? FIN_KIND[t.kind] ?? t.name : t.name}` : 'Finance',
      text: 'Currency, GST and tax codes, financial year and periods, invoice numbering, the chart of accounts and bank files.',
      links: [
        { label: 'Finance settings', href: `${base}/settings` },
        { label: 'Accounting, tax codes and periods', href: `${base}/accounting` },
        ...(t.kind === 'business' ? [{ label: 'Bank file settings', href: `${base}/payment-runs` }] : []),
      ],
    });
  }
  cards.push({
    title: 'Operations',
    text: 'Settings of the ERP’s own modules, where your roles include them.',
    links: [
      { label: 'Maintenance', href: `/erp/c/${id}/maintenance/settings` },
      { label: 'Health and Safety', href: `/erp/c/${id}/whs/settings` },
      { label: 'All modules and their switches', href: `/erp/c/${id}/modules` },
    ],
  });
  return (
    <section className="settings-hub" aria-label="All settings">
      {cards.map((card) => (
        <article key={card.title} className="card card-pad settings-card">
          <h2 className="crm-subhead">{card.title}</h2>
          <p className="muted small">{card.text}</p>
          <ul className="settings-links">
            {card.links.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}

// ------------------------------------------------------------------ ERP pages: operations, reports, administration

/** The company the ERP pages work in: the one used last, else the first. */
function useCurrentCompany() {
  const me = useMe();
  const id = me.data ? (me.data.companies.find((c) => c.id === lastCompany()) ?? me.data.companies[0])?.id ?? '' : '';
  const view = useQuery({ queryKey: ['system', 'company', id], queryFn: () => get<CompanyView>(`/system/companies/${encodeURIComponent(id)}`), enabled: !!id, retry: false });
  return { me, id, view };
}

function ReportsPage() {
  usePageTitle('Reports');
  const { me, view } = useCurrentCompany();
  if (me.error) return <div className="page"><ErrorBox error={me.error} retry={() => me.refetch()} /></div>;
  if (!view.data) return <Loading />;
  const c = view.data.company;
  const tools = view.data.tools;
  const one = (app: SysApp) => tools.filter((t) => t.app === app);
  const links: { app: SysApp; label: string; what: string; href: (id: string) => string }[] = [
    { app: 'crm', label: 'Sales and CRM reports', what: 'Pipeline, forecast, won and lost deals, lead sources and team activity.', href: (id) => toolUrl(`/crm/o/${encodeURIComponent(id)}/reports`) },
    { app: 'finance', label: 'Finance and Accounting reports', what: 'Profit and loss, balance sheet, cash, what is owed both ways, budgets and the GST and BAS worksheet.', href: (id) => toolUrl(`/finance/o/${encodeURIComponent(id)}/reports`) },
    { app: 'tasks', label: 'Project Management dashboards', what: 'Dashboards built from live board data: counts, progress, workload and dates.', href: (id) => toolUrl(`/tasks/w/${encodeURIComponent(id)}/dashboards`) },
  ];
  return (
    <div className="page crm-page">
      <PageHeader title="Reports" subtitle={`Every report of ${c.name}'s tools in one place. Each opens in its module, with that module's permissions.`} />
      <p className="muted small">The figures on the <Link to={`/c/${c.id}/home`}>Dashboard</Link> come from these tools.</p>
      {c.role !== 'guest' ? (
        <section className="stack">
          <h2 className="crm-subhead">Products, engineering, purchasing, stock, manufacturing, quality and supply chain</h2>
          <div className="co-tools-grid">
            {ERP_REPORT_LINKS.map((r) => (
              <Link key={r.key} to={`/c/${c.id}/erp-reports/${r.key}`} className="card card-pad co-tool-card sys-tool-card">
                <div className="row"><Icon name="chart" /> <strong className="grow">{r.label}</strong></div>
                <p className="small">{r.what}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      {c.role !== 'guest' ? (
        <section className="stack">
          <h2 className="crm-subhead">Health and safety</h2>
          <div className="co-tools-grid">
            {WHS_REPORT_LINKS.map((r) => (
              <Link key={r.path} to={`/c/${c.id}/whs${r.path}`} className="card card-pad co-tool-card sys-tool-card">
                <div className="row"><Icon name="shield" /> <strong className="grow">{r.label}</strong></div>
                <p className="small">{r.what}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      <div className="co-tools-grid">
        {links.flatMap((l) =>
          one(l.app).map((t) => (
            <a key={`${l.app}:${t.id}`} href={l.href(t.id)} className="card card-pad co-tool-card sys-tool-card">
              <div className="row"><Icon name={APP_ICONS[l.app]} /> <strong className="grow">{l.label}</strong></div>
              <p className="muted small">{t.name} · Your role: {toolRoleLabel(t.app, t.role)}</p>
              <p className="small">{l.what}</p>
            </a>
          )),
        )}
      </div>
      {!tools.length ? <p className="muted">No tools in {c.name} yet, so there are no reports. Start Sales and CRM, Finance and Accounting or Project Management from the rail.</p> : null}
    </div>
  );
}

function Administration() {
  usePageTitle('Administration');
  const { me, view } = useCurrentCompany();
  const adminCompanies = useAdminCompanies().data?.companies ?? [];
  if (me.error) return <div className="page"><ErrorBox error={me.error} retry={() => me.refetch()} /></div>;
  if (!view.data || !me.data) return <Loading />;
  const c = view.data.company;
  const tools = view.data.tools;
  const companyLinks = c.kind === 'registered' && c.role !== 'guest'
    ? [
        { label: 'Company overview', href: toolUrl(`/company/c/${encodeURIComponent(c.id)}/overview`), icon: 'home' },
        { label: 'People and roles', href: toolUrl(`/company/c/${encodeURIComponent(c.id)}/people`), icon: 'users' },
        { label: 'Departments', href: toolUrl(`/company/c/${encodeURIComponent(c.id)}/departments`), icon: 'layers' },
        { label: 'Tools', href: toolUrl(`/company/c/${encodeURIComponent(c.id)}/tools`), icon: 'grid' },
        { label: 'Company settings', href: toolUrl(`/company/c/${encodeURIComponent(c.id)}/settings`), icon: 'settings' },
        // Billing loads as a full page: its security policy lets Stripe's embedded Checkout load (src/worker/app.ts).
        ...(c.role === 'owner' || c.role === 'admin' ? [{ label: 'Billing', href: appUrl(`/c/${encodeURIComponent(c.id)}/billing`), icon: 'dollar' }] : []),
      ]
    : [];
  const toolAdmin: { app: SysApp; label: string; href: (id: string) => string }[] = [
    { app: 'crm', label: 'Sales and CRM: team, roles and settings', href: (id) => toolUrl(`/crm/o/${encodeURIComponent(id)}/team`) },
    { app: 'finance', label: 'Finance: team, roles and settings', href: (id) => toolUrl(`/finance/o/${encodeURIComponent(id)}/team`) },
    { app: 'tasks', label: 'Project Management: workspace settings', href: (id) => toolUrl(`/tasks/w/${encodeURIComponent(id)}/settings`) },
  ];
  const consoleHere = adminCompanies.some((x) => x.id === c.id);
  return (
    <div className="page crm-page">
      <PageHeader title="Administration" subtitle={`${c.name}: its people, departments, tools and permissions. Each tool keeps its own roles; the server checks them.`} />
      {consoleHere ? (
        <section className="co-prompt">
          <p><strong>Company Admin.</strong> Manage {c.name}'s team in one place: members and invitations, departments, roles and access, API tokens and support access, activity, and what needs your attention.</p>
          <Link className="btn primary" to={`/c/${c.id}/company-admin`}><Icon name="users" /> Open Company Admin</Link>
        </section>
      ) : null}
      {companyLinks.length ? (
        <section className="card card-pad stack">
          <h2 className="crm-subhead">Company</h2>
          <div className="row wrap">
            {companyLinks.map((l) => <a key={l.label} className="btn" href={l.href}><Icon name={l.icon} /> {l.label}</a>)}
          </div>
        </section>
      ) : c.kind === 'own' && c.role === 'owner' ? (
        <section className="card card-pad stack">
          <h2 className="crm-subhead">Your Personal space</h2>
          <p className="muted">It is not registered, so it has no people or departments of its own. Register your business to add them and to give each person a role in each tool.</p>
          <div className="row wrap">
            <Link className="btn" to={`/c/${c.id}/settings`}>Rename it</Link>
            <a className="btn primary" href={toolUrl('/company/new')}>Register a company</a>
          </div>
        </section>
      ) : c.kind === 'demo' ? (
        <p className="muted">This is your example company: invented data, only for you. Its tools are below; remove it under Example company.</p>
      ) : (
        <p className="muted">You were added to tools of {c.name}. Its administration is done by its owner.</p>
      )}
      {tools.length ? (
        <section className="card card-pad stack">
          <h2 className="crm-subhead">Tools</h2>
          <div className="stack">
            {toolAdmin.flatMap((l) => tools.filter((t) => t.app === l.app).map((t) => (
              <a key={`${l.app}:${t.id}`} className="nav-item" href={l.href(t.id)}><Icon name={APP_ICONS[l.app]} /> {l.label} <span className="muted small">({t.name})</span></a>
            )))}
          </div>
        </section>
      ) : null}
      {c.role !== 'guest' ? (
        <section className="card card-pad stack">
          <h2 className="crm-subhead">ERP roles</h2>
          <p className="muted small">Who may change products and engineering records, buy, approve purchases, receive, move and count stock, and plan and run production. Nobody approves or releases what they drafted, raised, submitted or counted.</p>
          <div className="row wrap"><Link className="btn" to={`/c/${c.id}/erp-roles`}><Icon name="shield" /> ERP roles</Link><Link className="btn" to={`/c/${c.id}/erp-settings`}><Icon name="settings" /> Purchasing, inventory and manufacturing settings</Link></div>
        </section>
      ) : null}
      {c.role !== 'guest' ? (
        <section className="card card-pad stack">
          <h2 className="crm-subhead">Health and safety</h2>
          <p className="muted small">WHS roles are ERP roles: WHS manager, WHS officer or supervisor, incident investigator, health and safety representative and health officer. Only health officers read medical details. Each site’s jurisdictions, the risk matrix and hours worked are in WHS settings.</p>
          <div className="row wrap"><Link className="btn" to={`/c/${c.id}/erp-roles`}><Icon name="shield" /> WHS roles</Link><Link className="btn" to={`/c/${c.id}/whs/settings`}><Icon name="settings" /> WHS settings</Link></div>
        </section>
      ) : null}
      <ExampleCard />
      <section className="card card-pad stack">
        <h2 className="crm-subhead">You</h2>
        <div className="row wrap"><a className="btn" href={toolUrl('/tasks/settings/profile')}><Icon name="user" /> Profile and security</a></div>
      </section>
      {me.data.platformRole ? (
        <section className="card card-pad stack">
          <h2 className="crm-subhead">Platform administration</h2>
          <p className="muted small">Every account and company on BIZOMAT, with activity across the tools.</p>
          <div className="row wrap"><Link className="btn" to="/admin/overview"><Icon name="shield" /> ERP console</Link></div>
        </section>
      ) : null}
    </div>
  );
}

// ------------------------------------------------------------------ super admin

const ADMIN_NAV = [
  { to: 'overview', label: 'Overview' },
  { to: 'users', label: 'Users' },
  { to: 'companies', label: 'Companies' },
  { to: 'activity', label: 'Activity' },
  { to: 'whs', label: 'WHS legal packs' },
  { to: 'billing', label: 'Billing' },
  { to: 'controls', label: 'Control Centre' },
  { to: 'cad', label: 'CAD Automation' },
  { to: 'security', label: 'Security' },
  { to: 'ui-kit', label: 'UI kit' },
];

function AdminArea() {
  const me = useMe();
  if (me.error) return <div className="page"><ErrorBox error={me.error} retry={() => me.refetch()} /></div>;
  if (!me.data) return <Loading />;
  if (!me.data.platformRole) return <Navigate to="/" replace />;
  const founder = me.data.platformRole === 'founder';
  return (
    <Suspense fallback={<Loading />}>
    <MfaGate>
    <ReauthHost />
    <div className="page crm-page">
      <PageHeader title="ERP console" subtitle="Every account and company on BIZOMAT, with their activity across the tools. Usage only: never the contents of anyone's records." />
      <nav className="tabs sys-tabs" aria-label="Console sections">
        {ADMIN_NAV.map((x) => <NavLink key={x.to} to={`/admin/${x.to}`} className={({ isActive }) => `tab${isActive ? ' active' : ''}`}>{x.label}</NavLink>)}
      </nav>
      <Routes>
        <Route path="overview" element={<AdminOverview founder={founder} />} />
        <Route path="users" element={<AdminUsers founder={founder} self={me.data.user.id} />} />
        <Route path="companies" element={<AdminCompanies founder={founder} />} />
        <Route path="activity" element={<AdminActivity />} />
        <Route path="whs/*" element={<Suspense fallback={<Loading />}><WhsLegalAdmin /></Suspense>} />
        <Route path="billing" element={<Suspense fallback={<Loading />}><BillingAdmin founder={founder} /></Suspense>} />
        <Route path="controls" element={<Suspense fallback={<Loading />}><ControlCentre /></Suspense>} />
        <Route path="security" element={<Suspense fallback={<Loading />}><SecurityPage /></Suspense>} />
        <Route path="ui-kit" element={<Suspense fallback={<Loading />}><UiKit /></Suspense>} />
        <Route path="cad" element={<Suspense fallback={<Loading />}><CadAdmin /></Suspense>} />
        <Route path="*" element={<Navigate to="overview" replace />} />
      </Routes>
    </div>
    </MfaGate>
    </Suspense>
  );
}

function Tile({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="card card-pad sys-tile">
      <div className="muted small">{label}</div>
      <div className="sys-tile-value">{value}</div>
      {hint ? <div className="muted small">{hint}</div> : null}
    </div>
  );
}

function AdminOverview({ founder }: { founder: boolean }) {
  const q = useQuery({ queryKey: ['system', 'admin', 'overview'], queryFn: () => get<any>('/admin/system/overview') });
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const backfill = async () => {
    setBusy(true);
    try {
      const r = await post<{ made: number }>('/admin/system/backfill');
      toast(r.made ? `Made ${r.made} own ${r.made === 1 ? 'company' : 'companies'}` : 'Every account already has its own company');
      await q.refetch();
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const { users, companies, tools, cad } = q.data;
  return (
    <div className="stack">
      <div className="sys-tiles">
        <Tile label="Accounts" value={n(users.total)} hint={`${n(users.disabled ?? 0)} disabled · ${n(users.unconfirmed ?? 0)} email not confirmed`} />
        <Tile label="Active in 7 days" value={n(users.active7 ?? 0)} hint={`${n(users.active30 ?? 0)} in 30 days`} />
        <Tile label="Registered companies" value={n(companies.registered)} hint={`${n(companies.suspended)} suspended`} />
        <Tile label="Own companies" value={n(companies.own)} hint={`${n(Math.max(0, (users.total ?? 0) - (companies.own ?? 0)))} accounts without one yet`} />
        <Tile label="Example companies" value={n(companies.examples ?? 0)} hint="Invented data, one per person who opened the ERP; not counted below" />
        <Tile label="Project Management workspaces" value={n(tools.workspaces)} />
        <Tile label="CRM organisations" value={n(tools.crm)} />
        <Tile label="Finance workspaces" value={n(tools.finance)} />
        <Tile label="CAD Automation accounts reported" value={n(cad.accounts)} hint={cad.last ? `Last report ${timeAgo(cad.last)}` : 'No report yet'} />
      </div>
      <section className="card card-pad stack">
        <h2 className="crm-subhead">Own companies</h2>
        <p className="muted">Every account gets a company of its own the first time it opens the ERP (and every account that existed on 14 Nov 2026 got one then), and the daily maintenance run makes the rest. Each holds the tools that person owns outside a registered company. Nothing is copied: the tools stay where they are.</p>
        {founder ? <div className="row"><button className="btn" disabled={busy} onClick={backfill}>{busy ? 'Working…' : 'Make the missing own companies now'}</button></div> : <p className="muted small">Only the founder can run this.</p>}
      </section>
      <section className="card card-pad stack">
        <h2 className="crm-subhead">Each tool's own console</h2>
        <div className="row wrap">
          <a className="btn" href={toolUrl('/tasks/admin')}>Project Management console</a>
          <a className="btn" href={toolUrl('/crm/admin')}>Sales and CRM console</a>
          <a className="btn" href={toolUrl('/finance/admin')}>Finance console</a>
        </div>
      </section>
    </div>
  );
}

function Search({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="row sys-search">
      <Icon name="search" size={15} />
      <input className="input" type="search" value={value} placeholder={placeholder} aria-label={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function usePaged<T>(key: string, path: string, q: string) {
  const [offset, setOffset] = useState(0);
  useEffect(() => setOffset(0), [q]);
  const r = useQuery({ queryKey: ['system', 'admin', key, q, offset], queryFn: () => get<Record<string, unknown> & { more: boolean }>(`${path}?q=${encodeURIComponent(q)}&offset=${offset}`) });
  return { r, rows: ((r.data?.[key] as T[]) ?? []), offset, setOffset };
}

function Pager({ offset, more, setOffset }: { offset: number; more: boolean; setOffset: (n: number) => void }) {
  if (!offset && !more) return null;
  return (
    <div className="row">
      <button className="btn ghost sm" disabled={!offset} onClick={() => setOffset(Math.max(0, offset - 50))}>Previous</button>
      <span className="muted small">{offset + 1} to {offset + 50}</span>
      <button className="btn ghost sm" disabled={!more} onClick={() => setOffset(offset + 50)}>Next</button>
    </div>
  );
}

function AdminUsers({ founder, self }: { founder: boolean; self: string }) {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const toast = useToast();
  const { r, rows, offset, setOffset } = usePaged<any>('users', '/admin/system/users', q.trim());
  const act = async (id: string, action: 'disable' | 'enable') => {
    try {
      await post(`/admin/system/users/${encodeURIComponent(id)}/${action}`);
      toast(action === 'disable' ? 'Account disabled and signed out everywhere' : 'Account enabled');
      await r.refetch();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  return (
    <div className="stack">
      <Search value={q} onChange={setQ} placeholder="Search by name or email" />
      {r.error ? <ErrorBox error={r.error} retry={() => r.refetch()} /> : !r.data ? <Loading /> : (
        <div className="sys-table-wrap">
          <table className="data-table responsive">
            <thead><tr><th>Account</th><th>Companies</th><th>Tools</th><th>CAD</th><th>Last active</th><th>Status</th><th /></tr></thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong>{u.platform_role ? <span className="badge accent sys-gap">{u.platform_role === 'founder' ? 'Founder' : 'Admin'}</span> : null}<div className="muted small">{u.email}</div></td>
                  <td className="small">{u.own_name ? <div>{u.own_name} <span className="muted">(own)</span></div> : <div className="muted">No own company yet</div>}{u.registered ? <div>{u.registered}</div> : null}</td>
                  <td className="small">PM {u.tasks} · CRM {u.crm} · Finance {u.finance}</td>
                  <td className="small">{u.cad ? 'Reported' : <span className="muted">None</span>}</td>
                  <td className="small">{when(u.last_active_at ?? u.last_login_at)}</td>
                  <td>{u.disabled_at ? <span className="badge danger">Disabled</span> : u.email_verified_at ? <span className="badge success">Active</span> : <span className="badge warning">Email not confirmed</span>}</td>
                  <td className="sys-actions">
                    <button className="btn ghost sm" onClick={() => navigate(`/admin/activity?user=${encodeURIComponent(u.id)}&name=${encodeURIComponent(u.name)}`)}>Activity</button>
                    {founder && u.id !== self && u.platform_role !== 'founder' ? (
                      u.disabled_at ? <button className="btn ghost sm" onClick={() => act(u.id, 'enable')}>Enable</button> : <button className="btn ghost sm danger-text" onClick={() => { if (window.confirm(`Disable ${u.email}? They are signed out everywhere.`)) void act(u.id, 'disable'); }}>Disable</button>
                    ) : null}
                  </td>
                </tr>
              ))}
              {!rows.length ? <tr><td colSpan={7} className="muted">No accounts match.</td></tr> : null}
            </tbody>
          </table>
        </div>
      )}
      <Pager offset={offset} more={!!r.data?.more} setOffset={setOffset} />
    </div>
  );
}

function AdminCompanies({ founder }: { founder: boolean }) {
  const [q, setQ] = useState('');
  const toast = useToast();
  const { r, rows, offset, setOffset } = usePaged<any>('companies', '/admin/system/companies', q.trim());
  const act = async (id: string, action: 'suspend' | 'resume') => {
    try {
      await post(`/admin/system/companies/${encodeURIComponent(id)}/${action}`);
      toast(action === 'suspend' ? 'Company suspended' : 'Company resumed');
      await r.refetch();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  return (
    <div className="stack">
      <Search value={q} onChange={setQ} placeholder="Search by company or owner email" />
      {r.error ? <ErrorBox error={r.error} retry={() => r.refetch()} /> : !r.data ? <Loading /> : (
        <div className="sys-table-wrap">
          <table className="data-table responsive">
            <thead><tr><th>Company</th><th>Kind</th><th>Owner</th><th className="num">People</th><th className="num">Tools</th><th>Status</th><th /></tr></thead>
            <tbody>
              {rows.map((co) => (
                <tr key={`${co.kind}:${co.id}`}>
                  <td><strong>{co.name}</strong><div className="muted small">Since {new Date(co.created_at).toLocaleDateString()}</div></td>
                  <td className="small">{co.kind === 'registered' ? 'Registered' : 'Own (not registered)'}</td>
                  <td className="small">{co.owner_name ?? '—'}<div className="muted">{co.owner_email ?? ''}</div></td>
                  <td className="num">{co.people}</td>
                  <td className="num">{co.tools}</td>
                  <td>{co.kind !== 'registered' ? <span className="muted small">—</span> : co.suspended_at ? <span className="badge danger">Suspended</span> : <span className="badge success">Active</span>}</td>
                  <td className="sys-actions">
                    {founder && co.kind === 'registered' ? (
                      co.suspended_at ? <button className="btn ghost sm" onClick={() => act(co.id, 'resume')}>Resume</button> : <button className="btn ghost sm danger-text" onClick={() => { if (window.confirm(`Suspend ${co.name}?`)) void act(co.id, 'suspend'); }}>Suspend</button>
                    ) : null}
                  </td>
                </tr>
              ))}
              {!rows.length ? <tr><td colSpan={7} className="muted">No companies match.</td></tr> : null}
            </tbody>
          </table>
        </div>
      )}
      <Pager offset={offset} more={!!r.data?.more} setOffset={setOffset} />
    </div>
  );
}

const ACTIVITY_APPS = [
  { id: '', label: 'Every tool' },
  { id: 'tasks', label: 'Project Management' },
  { id: 'crm', label: 'CRM' },
  { id: 'finance', label: 'Finance' },
  { id: 'company', label: 'Company accounts' },
  { id: 'sign-in', label: 'Sign-ins' },
];

function AdminActivity() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const user = params.get('user') ?? '';
  const userName = params.get('name') ?? '';
  const [app, setApp] = useState('');
  const [pages, setPages] = useState<number[]>([]);
  const before = pages[pages.length - 1];
  useEffect(() => setPages([]), [app, user]);
  const q = useQuery({
    queryKey: ['system', 'admin', 'activity', app, user, before],
    queryFn: () => get<{ events: { app: string; action: string; target_type: string | null; at: number; actor_id: string | null; place: string | null; actor_name: string | null; actor_email: string | null }[] }>(`/admin/system/activity?app=${encodeURIComponent(app)}&user=${encodeURIComponent(user)}${before ? `&before=${before}` : ''}`),
  });
  const events = q.data?.events ?? [];
  return (
    <div className="stack">
      <div className="row wrap">
        <label className="row small">Tool
          <select className="select" value={app} onChange={(e) => setApp(e.target.value)}>
            {ACTIVITY_APPS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
          </select>
        </label>
        {user ? <span className="badge accent">{userName || 'One account'} <button className="btn ghost sm" aria-label="Show everyone" onClick={() => navigate('/admin/activity')}>×</button></span> : null}
        <span className="grow" />
        <button className="btn ghost sm" onClick={() => q.refetch()}><Icon name="refresh" size={14} /> Refresh</button>
      </div>
      {q.error ? <ErrorBox error={q.error} retry={() => q.refetch()} /> : !q.data ? <Loading /> : (
        <div className="sys-table-wrap">
          <table className="data-table responsive">
            <thead><tr><th>When</th><th>Who</th><th>Tool</th><th>What</th><th>Where</th></tr></thead>
            <tbody>
              {events.map((e, i) => (
                <tr key={`${e.at}:${i}`}>
                  <td className="small" title={new Date(e.at).toLocaleString()}>{timeAgo(e.at)}</td>
                  <td className="small">{e.actor_name ?? <span className="muted">System</span>}<div className="muted">{e.actor_email ?? ''}</div></td>
                  <td className="small">{ACTIVITY_APPS.find((a) => a.id === e.app)?.label ?? e.app}</td>
                  <td className="small"><code>{e.action}</code>{e.target_type ? <span className="muted"> · {e.target_type}</span> : null}</td>
                  <td className="small">{e.place ?? <span className="muted">—</span>}</td>
                </tr>
              ))}
              {!events.length ? <tr><td colSpan={5} className="muted">No activity.</td></tr> : null}
            </tbody>
          </table>
        </div>
      )}
      <div className="row">
        <button className="btn ghost sm" disabled={!pages.length} onClick={() => setPages((p) => p.slice(0, -1))}>Newer</button>
        <button className="btn ghost sm" disabled={events.length < 100} onClick={() => setPages((p) => [...p, events[events.length - 1].at])}>Older</button>
      </div>
    </div>
  );
}
