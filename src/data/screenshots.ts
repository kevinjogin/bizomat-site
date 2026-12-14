// Real product screens for the Engine Room (/engine-room/) and the Systems pages (/systems/ and each system's page and guide). Each was captured from the running application (a
// local instance with example data, never a customer's), in Chromium at 1440 x 900. A screen whose file is not in
// public/ is skipped at build time, so a page never links a missing image.
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export interface Screenshot { src: string; product: 'cad' | 'work' | 'crm' | 'finance' | 'erp'; title: string; caption: string }

const ALL: readonly Screenshot[] = [
  // KEVOS® ERP, the one workspace, recaptured 20 Nov 2026 with the module rail and each module's own side menu, from a
  // local instance's example company ("Acme Studio (example)", the ERP's own invented data: worker/system/example.ts).
  { src: '/proof-of-work/product/erp-dashboard.webp', product: 'erp', title: 'KEVOS® ERP: Dashboard', caption: 'Every module of the company with its progress, as far as your role may see it. The module rail is on the left.' },
  { src: '/proof-of-work/product/erp-crm.webp', product: 'erp', title: 'KEVOS® ERP: Sales and CRM', caption: 'The CRM opens inside the ERP: the same records and permissions, with the module rail beside it.' },
  { src: '/proof-of-work/product/erp-finance.webp', product: 'erp', title: 'KEVOS® ERP: Finance and Accounting', caption: 'Finance opens inside the ERP, in the company\'s business workspace.' },
  { src: '/proof-of-work/product/erp-projects.webp', product: 'erp', title: 'KEVOS® ERP: Project Management', caption: 'A project board inside the ERP: groups, owners, statuses and dates.' },
  { src: '/proof-of-work/product/erp-engineering.webp', product: 'erp', title: 'KEVOS® ERP: Engineering', caption: 'Design, CAD Automation, Manufacturing and Quality, each with what waits in it; Engineering\'s side menu lists their sections.' },
  { src: '/proof-of-work/product/erp-warehouse.webp', product: 'erp', title: 'KEVOS® ERP: Warehouse', caption: 'Stock and Orders and dispatch: stock value, products to reorder, adjustments and counts to approve, orders to allocate, shipments to pick, pack or dispatch, and returns.' },
  // ERP Release 2, captured 15 Nov 2026 from a local instance with the example company's invented data.
  { src: '/proof-of-work/product/erp-procurement.webp', product: 'erp', title: 'KEVOS® ERP: a request for quotation', caption: 'Two suppliers\' quotations side by side, with the cheapest and the fastest marked, ready for a buyer to select one.' },
  { src: '/proof-of-work/product/erp-inventory.webp', product: 'erp', title: 'KEVOS® ERP: Warehouse, Stock', caption: 'Stock by product: on hand, reserved, available, on order, reorder points and value.' },
  { src: '/proof-of-work/product/erp-reports.webp', product: 'erp', title: 'KEVOS® ERP: Reports', caption: 'Every report of the company\'s tools in one place; each opens in its module.' },
  { src: '/proof-of-work/product/erp-administration.webp', product: 'erp', title: 'KEVOS® ERP: Administration', caption: 'The company, each tool\'s team and settings, and your own profile.' },
  // ERP Release 3, captured 15 Nov 2026 from a local instance with the example company's invented data.
  { src: '/proof-of-work/product/erp-manufacturing.webp', product: 'erp', title: 'KEVOS® ERP: a manufacturing order', caption: 'Materials reserved and issued, and each operation with its output, the inspection point and an outsourced step.' },
  { src: '/proof-of-work/product/erp-shop-floor.webp', product: 'erp', title: 'KEVOS® ERP: the shop floor', caption: 'The job in progress at a work centre, with its progress, the outstanding inspection and large buttons for the operator.' },
  // ERP Release 4 part A, captured 15 Nov 2026 from a local instance with the example company's invented data.
  { src: '/proof-of-work/product/erp-quality.webp', product: 'erp', title: 'KEVOS® ERP: Quality', caption: 'What waits for inspection, nonconformances and corrective actions, with the counts that need attention.' },
  { src: '/proof-of-work/product/erp-quality-inspection.webp', product: 'erp', title: 'KEVOS® ERP: an inspection', caption: 'Readings per characteristic and sample, each compared with its limits: one thickness outside them, so the inspection failed.' },
  { src: '/proof-of-work/product/erp-quality-ncr.webp', product: 'erp', title: 'KEVOS® ERP: a nonconformance', caption: 'A nonconformance raised from the failed inspection, with its progress, containment and root cause by five whys.' },
  { src: '/proof-of-work/product/erp-mrp.webp', product: 'erp', title: 'KEVOS® ERP: planning', caption: 'The master production schedule and MRP’s suggestions to make and buy, with their dates and messages.' },
  { src: '/proof-of-work/product/erp-maintenance.webp', product: 'erp', title: 'KEVOS® ERP: Maintenance', caption: 'The maintenance overview: requests awaiting approval, open and overdue work orders, your work and the asset register.' },
  { src: '/proof-of-work/product/erp-maintenance-assets.webp', product: 'erp', title: 'KEVOS® ERP: an asset', caption: 'An asset in its hierarchy, with its details, outstanding work, the assets under it, files and history.' },
  { src: '/proof-of-work/product/erp-maintenance-requests.webp', product: 'erp', title: 'KEVOS® ERP: maintenance requests', caption: 'Requests by status, with priority and asset, ready for a supervisor to approve, decline or ask for more.' },
  { src: '/proof-of-work/product/erp-maintenance-work-order.webp', product: 'erp', title: 'KEVOS® ERP: a work order', caption: 'A work order with the labour timer, Complete and Add a photo, safety requirements, instructions and tasks.' },
  // ERP Release 4, Maintenance stages M2 and M3, captured 15 Nov 2026 from a local instance with the example company's
  // invented data.
  { src: '/proof-of-work/product/erp-maintenance-preventive.webp', product: 'erp', title: 'KEVOS® ERP: the preventive maintenance calendar', caption: 'What is due by month: open preventive work orders, the next due dates and those after them, and a meter-based service projected from the meter\'s daily use.' },
  { src: '/proof-of-work/product/erp-maintenance-inspection.webp', product: 'erp', title: 'KEVOS® ERP: an inspection and labour costs on a work order', caption: 'A failed inspection item with the request it raised, then parts used and labour priced at the person\'s rate.' },
  { src: '/proof-of-work/product/erp-maintenance-reliability.webp', product: 'erp', title: 'KEVOS® ERP: the reliability report', caption: 'Failures, downtime, mean time to repair, mean time between failures and availability per asset, each linked to its work orders.' },
  // ERP Release 5 part A (supply chain), captured 15 Nov 2026 from a local instance with the example company's invented data.
  { src: '/proof-of-work/product/erp-supply-chain.webp', product: 'erp', title: 'KEVOS® ERP: Warehouse, Orders and dispatch', caption: 'What waits: orders to confirm and allocate, shipments to pick, pack, dispatch and invoice, and returns to authorise or receive.' },
  { src: '/proof-of-work/product/erp-sales-order.webp', product: 'erp', title: 'KEVOS® ERP: a sales order', caption: 'A sales order for a customer of the CRM and Finance, partly shipped, with one line made to order.' },
  { src: '/proof-of-work/product/erp-shipment.webp', product: 'erp', title: 'KEVOS® ERP: a delivered shipment', caption: 'A shipment picked, packed, dispatched with its tracking number and delivered, with each step marked.' },
  { src: '/proof-of-work/product/erp-supply-reports.webp', product: 'erp', title: 'KEVOS® ERP: supply chain reports', caption: 'Sales by product from what was dispatched, beside the other supply chain reports.' },
  // KEVOS® WHS, Release 1, captured 15 Nov 2026 from a local instance with the example company's invented data. The
  // notification record says on screen that it is example data and that no regulator was contacted.
  { src: '/proof-of-work/product/erp-whs.webp', product: 'erp', title: 'KEVOS® WHS: the dashboard', caption: 'Report a hazard or an incident first, then real counts from the records: active hazards, high and critical risks, open incidents, near misses, actions and overdue actions, with injury rates from the hours worked entered.' },
  { src: '/proof-of-work/product/erp-whs-hazard.webp', product: 'erp', title: 'KEVOS® WHS: a hazard', caption: 'A hazard rated high on the company’s risk matrix, its workflow from reported to closed, and the control actions tagged with the hierarchy of controls.' },
  { src: '/proof-of-work/product/erp-whs-investigation.webp', product: 'erp', title: 'KEVOS® WHS: an investigation', caption: 'An incident’s investigation: the team, the timeline, and the root cause by five whys and fishbone, approved before the corrective actions.' },
  { src: '/proof-of-work/product/erp-whs-notification.webp', product: 'erp', title: 'KEVOS® WHS: a regulator notification record', caption: 'The rules of the site’s jurisdiction, not verified so no deadline is computed, and the decision and submission as a person recorded them. Example data: no regulator was contacted.' },
  { src: '/proof-of-work/product/erp-whs-risk-register.webp', product: 'erp', title: 'KEVOS® WHS: the risk register', caption: 'Heat maps of initial and residual risk on the company’s own matrix, from the approved risk assessments and the rated hazards.' },
  { src: '/proof-of-work/product/cad-dashboard.webp', product: 'cad', title: 'CAD Automation: Home', caption: 'The signed-in home: connection status, set-up steps and recent activity.' },
  { src: '/proof-of-work/product/cad-assistant.webp', product: 'cad', title: 'CAD Automation: CAD Assistant', caption: 'The connector address for AI apps, connected apps and example requests.' },
  { src: '/proof-of-work/product/cad-solidworks.webp', product: 'cad', title: 'CAD Automation: SOLIDWORKS', caption: 'The installer, paired computers and how the add-in connects.' },
  { src: '/proof-of-work/product/cad-tools.webp', product: 'cad', title: 'CAD Automation: Tools', caption: 'Every tool the assistant can call, in plain words.' },
  { src: '/proof-of-work/product/cad-overview.webp', product: 'cad', title: 'CAD Automation: product page', caption: 'The application\'s own product page.' },
  { src: '/proof-of-work/product/cad-signin.webp', product: 'cad', title: 'CAD Automation: sign in', caption: 'Sign-in for people and for AI apps.' },
  { src: '/proof-of-work/product/work-table.webp', product: 'work', title: 'Project Management: board, Table view', caption: 'Groups, items, owners, statuses and dates on one board.' },
  { src: '/proof-of-work/product/work-kanban.webp', product: 'work', title: 'Project Management: Kanban view', caption: 'The same items as cards, by status.' },
  { src: '/proof-of-work/product/work-timeline.webp', product: 'work', title: 'Project Management: Timeline', caption: 'Dates and dependencies on a Gantt timeline.' },
  { src: '/proof-of-work/product/work-dashboard.webp', product: 'work', title: 'Project Management: Dashboard', caption: 'Widgets computed from live board data.' },
  { src: '/proof-of-work/product/work-document.webp', product: 'work', title: 'Project Management: Document', caption: 'A rich-text document linked to the work.' },
  { src: '/proof-of-work/product/work-mywork.webp', product: 'work', title: 'Project Management: My Work', caption: 'Everything assigned to you, across boards.' },
  { src: '/proof-of-work/product/work-signin.webp', product: 'work', title: 'Project Management: sign in', caption: 'Sign in with an existing account.' },
  // Customer Relationship Management (CRM), captured 13 Nov 2026 from a local instance with a fictional organisation.
  { src: '/proof-of-work/product/crm-overview.webp', product: 'crm', title: 'Customer Relationship Management: Overview', caption: 'Open pipeline, forecast, win rate and follow-ups, computed from the records.' },
  { src: '/proof-of-work/product/crm-board.webp', product: 'crm', title: 'Customer Relationship Management: Deals board', caption: 'Deals by stage with value, owner and expected close. Drag a card to move it.' },
  { src: '/proof-of-work/product/crm-deal.webp', product: 'crm', title: 'Customer Relationship Management: a deal', caption: 'The stage path, details, notes, activities and stage history of one deal.' },
  { src: '/proof-of-work/product/crm-contact.webp', product: 'crm', title: 'Customer Relationship Management: a contact', caption: 'Details and the timeline: notes, meeting notes and planned calls.' },
  { src: '/proof-of-work/product/crm-leads.webp', product: 'crm', title: 'Customer Relationship Management: Leads', caption: 'Open leads with source, status, lead score and estimated value.' },
  { src: '/proof-of-work/product/crm-activities.webp', product: 'crm', title: 'Customer Relationship Management: Activities', caption: 'Activities grouped by due date, completed with one click.' },
  { src: '/proof-of-work/product/crm-report.webp', product: 'crm', title: 'Customer Relationship Management: Forecast report', caption: 'Open deals by expected close month: total, weighted and commit.' },
  { src: '/proof-of-work/product/crm-automations.webp', product: 'crm', title: 'Customer Relationship Management: Automations', caption: 'The seven automations a new organisation starts with, and their runs.' },
  { src: '/proof-of-work/product/crm-permissions.webp', product: 'crm', title: 'Customer Relationship Management: Permissions', caption: 'What each role may view, create, edit, delete, export and import.' },
  // Finance, captured 13 Nov 2026 from a local instance with a fictional business ("Harbourside Design") and example data.
  { src: '/proof-of-work/product/finance-dashboard.webp', product: 'finance', title: 'Finance: Dashboard', caption: 'Income, expenses, cash, what is owed both ways, approvals, budget and the year so far.' },
  { src: '/proof-of-work/product/finance-transactions.webp', product: 'finance', title: 'Finance: Transactions', caption: 'Money in, out and between accounts, with category, status and totals for the filters.' },
  { src: '/proof-of-work/product/finance-transaction-form.webp', product: 'finance', title: 'Finance: a new transaction', caption: 'One payment split across two categories, with GST worked out on each line.' },
  { src: '/proof-of-work/product/finance-statement.webp', product: 'finance', title: 'Finance: Statement lines', caption: 'An imported bank statement: lines matched to what is recorded, or recorded in one step.' },
  { src: '/proof-of-work/product/finance-reconcile.webp', product: 'finance', title: 'Finance: Reconcile', caption: 'The statement balance against the books, with what is not yet reconciled.' },
  { src: '/proof-of-work/product/finance-invoices.webp', product: 'finance', title: 'Finance: Invoices', caption: 'Invoices by status with what is still to be received and what is overdue.' },
  { src: '/proof-of-work/product/finance-invoice.webp', product: 'finance', title: 'Finance: an invoice', caption: 'Lines with GST and tracking, a part payment and what is still owed.' },
  { src: '/proof-of-work/product/finance-report.webp', product: 'finance', title: 'Finance: Profit and loss', caption: 'Income and expenses for the financial year to date, from posted journals.' },
  { src: '/proof-of-work/product/finance-balance-sheet.webp', product: 'finance', title: 'Finance: Balance sheet', caption: 'Assets, liabilities and equity on one date, with the check that they balance.' },
  { src: '/proof-of-work/product/finance-gst.webp', product: 'finance', title: 'Finance: GST and BAS worksheet', caption: 'GST by tax code and the BAS labels for a quarter: a worksheet to check, not a lodgement.' },
  { src: '/proof-of-work/product/finance-budget.webp', product: 'finance', title: 'Finance: a budget', caption: 'Amounts by category and month for the financial year.' },
  { src: '/proof-of-work/product/finance-chart.webp', product: 'finance', title: 'Finance: Chart of accounts', caption: 'Accounts by type with codes, default GST codes and balances.' },
  { src: '/proof-of-work/product/finance-permissions.webp', product: 'finance', title: 'Finance: Roles and permissions', caption: 'What a role may view, create, edit, delete, approve, import and export.' },
  { src: '/proof-of-work/product/finance-start.webp', product: 'finance', title: 'Finance: workspaces', caption: 'Personal, household and business workspaces, and creating another.' },
  { src: '/proof-of-work/product/finance-personal.webp', product: 'finance', title: 'Finance: a personal workspace', caption: 'Income and spending for the month, by category, with the accounts.' },
];

const exists = (src: string) => existsSync(join(process.cwd(), 'public', src));
export const screenshots = (product?: Screenshot['product']) => ALL.filter((s) => (!product || s.product === product) && exists(s.src)).map(s => {
  const preview = s.src.replace(/\.webp$/, '-kevos.svg');
  return { ...s, src: exists(preview) ? preview : s.src };
});
