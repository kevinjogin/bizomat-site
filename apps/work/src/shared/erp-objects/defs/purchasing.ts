// Purchase contracts and blanket purchase orders, batch B2 of the Epicor-benchmark plan (docs/erp/purchase-contracts.md).
// A contract agrees prices (and, for a blanket order, quantities) for products from one supplier between two dates.
// Releases are real purchase orders made from the contract at the agreed price (actions.ts, 'pc_contract.release'),
// which name the contract; what has been released is worked out from those orders, never typed, and the order's own
// approval and receipt work as for any order. Suppliers and products are referenced, never copied.
import { F, S, T, byField, byStatus, type ModuleDef, type ObjectDef } from '../types';

const PROC_READ = ['buyer', 'procurement_manager', 'finance_controller', 'executive', 'viewer'];

export const PURCHASING_OBJECTS: ObjectDef[] = [
  {
    key: 'pc_contract',
    module: 'purchase_contracts',
    label: 'Purchase contract',
    plural: 'Purchase contracts',
    prefix: 'PCT-',
    title: 'summary',
    what: 'An agreement with a supplier: agreed prices for products between two dates and, for a blanket order, the quantities to be called off. Each release is a purchase order made from the contract at the agreed price; released and remaining quantities and value are worked out from those orders.',
    fields: [
      F.ref('supplier', 'Supplier', 'supplier', { required: true, list: true }),
      F.select('kind', 'Kind', { blanket: 'Blanket order (agreed quantities)', price: 'Price agreement (no quantities)' }, { required: true, default: 'blanket', list: true }),
      F.text('supplierReference', 'Supplier’s reference', { max: 80 }),
      F.currency(),
      F.date('validFrom', 'From', { required: true }),
      F.date('validTo', 'To', { required: true, list: true }),
      F.money('valueCap', 'Most to be ordered (optional)'),
      F.money('agreedValue', 'Agreed value', { computed: true }),
      F.money('releasedValue', 'Released value', { computed: true, list: true }),
      F.int('releases', 'Release orders', { computed: true }),
      F.text('summary', 'Summary', { computed: true }),
      F.long('notes', 'Terms and notes'),
    ],
    lines: {
      label: 'Agreed products',
      fields: [
        F.ref('product', 'Product', 'product', { required: true }),
        F.num('agreedQty', 'Agreed quantity'),
        F.money('unitPrice', 'Agreed price each', { required: true }),
        F.num('releasedQty', 'Released', { computed: true }),
        F.num('remainingQty', 'Remaining', { computed: true }),
      ],
      editableIn: ['draft'],
      max: 200,
    },
    statuses: [S('draft', 'Draft'), S('active', 'Active', 'success'), S('completed', 'Completed', 'success'), S('cancelled', 'Cancelled', 'neutral')],
    initial: 'draft',
    editable: ['draft', 'active'],
    closed: ['completed', 'cancelled'],
    transitions: [
      T('activate', 'Approve and activate', ['draft'], 'active', 'approve', { segregation: true }),
      T('complete', 'Complete', ['active'], 'completed', 'edit', { confirm: 'Complete this contract? No more releases can be made from it.' }),
      T('cancel', 'Cancel', ['draft', 'active'], 'cancelled', 'edit', { note: 'required', confirm: 'Cancel this contract? Orders already released are not changed.' }),
    ],
    access: { view: PROC_READ, edit: ['buyer', 'procurement_manager'], approve: ['procurement_manager'] },
    dateField: 'validTo',
    amountField: 'releasedValue',
    currencyField: 'currency',
    notice: 'Release an order to make a draft purchase order at the agreed price; it is approved, sent and received as any purchase order. The agreed products are fixed once the contract is active.',
    reports: [byStatus('releasedValue'), byField('supplier', 'Supplier', 'releasedValue')],
    actions: [
      {
        key: 'release',
        label: 'Release an order',
        what: 'Makes a draft purchase order to the supplier for one agreed product at the agreed price, within the remaining quantity and the contract’s dates.',
        cap: 'edit',
        statuses: ['active'],
        input: [F.ref('product', 'Product', 'product', { required: true }), F.num('quantity', 'Quantity', { required: true }), F.date('requiredDate', 'Needed by')],
      },
    ],
  },
];

export const PURCHASING_MODULES: ModuleDef[] = [
  {
    key: 'purchase_contracts',
    label: 'Purchase contracts',
    area: 'procurement',
    catalogue: [39],
    summary: 'Supplier agreements with agreed prices and blanket quantities, released as purchase orders at the agreed price, with released and remaining quantities.',
    icon: 'doc',
    objects: ['pc_contract'],
    switch: 'commercial',
    limits: ['One product per release order; add more lines to the draft order by hand if needed.', 'Prices are in the contract’s currency, with no price breaks.'],
  },
];
