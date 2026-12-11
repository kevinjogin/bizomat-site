// Purchase contracts and blanket purchase orders, batch B2 of the Epicor-benchmark plan (docs/erp/purchase-contracts.md).
// A contract agrees prices (and, for a blanket order, quantities) for products from one supplier between two dates.
// Releases are real purchase orders made from the contract at the agreed price (actions.ts, 'pc_contract.release'),
// which name the contract; what has been released is worked out from those orders, never typed, and the order's own
// approval and receipt work as for any order. Suppliers and products are referenced, never copied.
import { F, S, T, byField, byStatus, type ModuleDef, type ObjectDef } from '../types';

const PROC_READ = ['buyer', 'procurement_manager', 'finance_controller', 'executive', 'viewer'];

export const PURCHASING_OBJECTS: ObjectDef[] = [
  {
    key: 'lc_voucher',
    module: 'landed_cost',
    label: 'Landed cost',
    plural: 'Landed costs',
    prefix: 'LC-',
    title: 'summary',
    what: 'Freight, duty, insurance and other charges on a purchase order, shared over the goods received on it by value or by quantity and added to their stock value once someone else applies it. The share of goods already issued is shown, not added to stock.',
    fields: [
      F.ref('purchaseOrder', 'Purchase order', 'purchase_order', { required: true, list: true }),
      F.select('method', 'Share by', { value: 'Value of the goods received', quantity: 'Quantity received' }, { required: true, default: 'value' }),
      F.text('reference', 'Reference (for example the freight bill)', { max: 80 }),
      F.money('totalCharges', 'Charges', { computed: true, list: true }),
      F.money('addedToStock', 'Added to stock', { computed: true, list: true }),
      F.money('alreadyIssued', 'For goods already issued', { computed: true }),
      F.text('summary', 'Summary', { computed: true }),
      F.long('notes', 'Notes'),
    ],
    lines: {
      label: 'Charges',
      fields: [
        F.select('kind', 'Kind', { freight: 'Freight', duty: 'Duty', insurance: 'Insurance', brokerage: 'Customs brokerage', other: 'Other' }, { required: true, default: 'freight', filter: false }),
        F.text('description', 'Description', { required: true, max: 200 }),
        F.text('chargedBy', 'Charged by', { max: 120 }),
        F.money('amount', 'Amount (before tax)', { required: true }),
      ],
      editableIn: ['draft'],
      max: 50,
    },
    statuses: [S('draft', 'Draft'), S('applied', 'Applied', 'success'), S('cancelled', 'Cancelled', 'neutral')],
    initial: 'draft',
    editable: ['draft'],
    closed: ['applied', 'cancelled'],
    transitions: [
      T('apply', 'Approve and apply to stock', ['draft'], 'applied', 'approve', { segregation: true, confirm: 'Add these charges to the stock value of the goods received? This cannot be undone here.' }),
      T('cancel', 'Cancel', ['draft'], 'cancelled', 'edit', { note: 'required' }),
    ],
    access: { view: ['buyer', 'procurement_manager', 'warehouse_manager', 'finance_controller', 'executive', 'viewer'], edit: ['buyer', 'procurement_manager', 'warehouse_manager'], approve: ['procurement_manager', 'finance_controller'] },
    amountField: 'totalCharges',
    notice: 'The charges are billed in Finance as usual. Applying adds them to the stock value of the goods received; that value is not posted to Finance’s ledger (recorded as planned), as for every stock movement.',
    reports: [byStatus('totalCharges')],
    actions: [{ key: 'preview', label: 'Show the sharing', what: 'Shows how the charges are shared over the products received on the order, and how much goes to stock now.', cap: 'edit', statuses: ['draft'] }],
  },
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
    key: 'landed_cost',
    label: 'Landed cost',
    area: 'procurement',
    catalogue: [45],
    summary: 'Freight, duty and other charges on a purchase order added to the stock value of the goods received, shared by value or quantity, applied by someone else.',
    icon: 'layers',
    objects: ['lc_voucher'],
    switch: 'trade',
    limits: ['The share of goods already issued is shown, not added to the cost of what was issued.', 'Stock value is not posted to Finance’s ledger (recorded as planned).'],
  },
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
