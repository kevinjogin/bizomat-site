// Standard cost, batch B2 of the Epicor-benchmark plan (docs/erp/standard-cost.md). A standard cost change proposes new
// standard costs for products, element by element (materials, labour, machine, outsourcing, overheads): typed for bought
// items, or rolled up for made ones from their released bill of materials and routing (actions.ts, 'sc_change.roll_up').
// Someone other than its maker approves it, and applying it sets each product's standard cost and keeps the change in
// the product's standard cost history (erp_standard_costs). Stock keeps its own valuation (weighted average or FIFO):
// the standard is what purchase prices and manufacturing orders are compared with, never a revaluation of stock.
import { F, S, T, byStatus, type ModuleDef, type ObjectDef } from '../types';

export const COSTING_OBJECTS: ObjectDef[] = [
  {
    key: 'sc_change',
    module: 'standard_cost',
    label: 'Standard cost change',
    plural: 'Standard cost changes',
    prefix: 'SCC-',
    title: 'summary',
    what: 'New standard costs for one or more products, by element: typed for bought items, rolled up for made ones from their released bill of materials and routing. Once someone else approves it, each product’s standard cost is set and the change is kept in its history.',
    fields: [
      F.date('effectiveDate', 'Effective from', { required: true, list: true }),
      F.num('lotSize', 'Build quantity for set-up time', { required: true, default: 1, min: 0.001, help: 'Set-up time of each operation is shared over this many units when a made product is rolled up.' }),
      F.text('reason', 'Reason', { max: 200, list: true }),
      F.int('products', 'Products', { computed: true, list: true }),
      F.money('currentTotal', 'Standard now (one of each)', { computed: true }),
      F.money('newTotal', 'New standard (one of each)', { computed: true }),
      F.text('summary', 'Summary', { computed: true }),
      F.long('notes', 'Notes'),
    ],
    lines: {
      label: 'Products',
      fields: [
        F.ref('product', 'Product', 'product', { required: true }),
        F.money('currentCost', 'Standard now', { computed: true }),
        F.money('materials', 'Materials'),
        F.money('labour', 'Labour'),
        F.money('machine', 'Machine'),
        F.money('outsourcing', 'Outsourcing'),
        F.money('overheads', 'Overheads'),
        F.money('newCost', 'New standard', { computed: true }),
        F.money('change', 'Change', { computed: true }),
        F.text('basis', 'Basis', { computed: true }),
      ],
      editableIn: ['draft'],
      max: 200,
    },
    statuses: [S('draft', 'Draft'), S('applied', 'Applied', 'success'), S('cancelled', 'Cancelled', 'neutral')],
    initial: 'draft',
    editable: ['draft'],
    closed: ['applied', 'cancelled'],
    transitions: [
      T('apply', 'Approve and apply', ['draft'], 'applied', 'approve', { segregation: true, confirm: 'Set these products’ standard costs? Each change is kept in the product’s standard cost history.' }),
      T('cancel', 'Cancel', ['draft'], 'cancelled', 'edit', { note: 'required' }),
    ],
    access: {
      view: ['engineer', 'engineering_approver', 'production_manager', 'buyer', 'procurement_manager', 'warehouse_manager', 'finance_controller', 'executive', 'viewer'],
      edit: ['engineer', 'production_manager', 'finance_controller'],
      approve: ['production_manager', 'finance_controller'],
    },
    dateField: 'effectiveDate',
    amountField: 'newTotal',
    notice: 'A standard cost is what purchase prices and manufacturing orders are compared with. Changing it does not revalue stock, which keeps its weighted average or FIFO cost, and nothing is posted to Finance’s ledger.',
    reports: [byStatus('newTotal')],
    actions: [
      {
        key: 'roll_up',
        label: 'Roll up costs',
        what: 'Works out the materials of each made product from its released bill of materials (components at their new standard when they are on this change, else their standard now) and labour, machine, outsourcing and overheads from its released routing. Bought products keep the costs typed.',
        cap: 'edit',
        statuses: ['draft'],
        input: [F.bool('addStructure', 'Add the made parts under these products first')],
      },
    ],
  },
];

export const COSTING_MODULES: ModuleDef[] = [
  {
    key: 'standard_cost',
    label: 'Standard cost',
    area: 'manufacturing',
    catalogue: [65],
    summary: 'Standard costs set by element, rolled up through bills of materials and routings, approved by someone else and kept as each product’s history, with a variance report for manufacturing orders.',
    icon: 'dollar',
    objects: ['sc_change'],
    switch: 'trade',
    limits: ['Stock keeps its weighted average or FIFO valuation: a standard cost does not revalue stock, and no variance is posted to Finance’s ledger.', 'One standard per product, in the company’s stock currency; no cost sets or future-dated standards.'],
  },
];
