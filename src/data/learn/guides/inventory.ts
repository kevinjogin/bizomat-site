import type { Guide } from '../types.ts';

// Inventory (ERP Release 2). Labels are the client's own words: apps/work/src/client/system/erp/Inventory.tsx,
// WarehouseScreen.tsx and ErpSettings.tsx; rules from apps/work/src/worker/erp/access.ts, stock.ts and inventory.ts.
const guide: Guide = {
  id: 'inventory',
  section: 'modules',
  title: 'Warehouse: Stock',
  status: 'live',
  what:
    'Inventory shows what stock the company holds, where it is and every movement of it. Warehouses hold a tree of locations, stock is kept by product, location, lot and serial number, and every change is a line in a movement ledger that is never changed or deleted.',
  purpose: [
    'See on hand, reserved, available, in quarantine and on order for each product.',
    'Set up warehouses and locations, and print their QR labels.',
    'Decide where received goods go with putaway rules, by product type, category or family.',
    'Issue, move, reserve, quarantine, return and scrap stock.',
    'Move stock between sites on transfer orders, approved by someone else and received at the other end.',
    'Correct stock with adjustments, and check it with stocktakes and cycle counts.',
    'Value stock by weighted average or first in, first out.',
    'Buy in packs (a box of 12, a roll of 50 metres) and keep stock in the product’s own unit.',
    'Trace a lot or serial number from its supplier to where it went.',
  ],
  who: [
    'Warehouse managers, who set up warehouses and approve adjustments and counts.',
    'Warehouse operators, who receive, issue, move, reserve and count stock.',
    'Buyers and production staff, who check what is available.',
    'Quality staff, who work with stock in quarantine.',
    'Executives and viewers, who read stock and its value.',
  ],
  access: {
    path: ['KEVOS® ERP', 'Warehouse', 'Stock'],
    href: 'https://bizomat.ai/erp/inventory',
    label: 'Open Inventory',
    note: 'Choose Warehouse in the module rail, then Stock in its side menu. Under Stock the side menu lists Stock, Warehouses, Putaway rules, Transfer orders, Movements, Adjustments, Counts, Valuation, Units of measure and Warehouse screen.',
  },
  tutorials: [
    {
      id: 'set-up-a-warehouse',
      title: 'Set up a warehouse and its locations',
      outcome: 'A warehouse with a tree of locations and printed QR labels, and products set up to be tracked the way you need.',
      needs: 'Warehouse manager or ERP administrator. The costing method is an ERP administrator’s setting.',
      steps: [
        {
          title: 'Choose the costing method first',
          body: 'An ERP administrator opens Administration, Purchasing, inventory and manufacturing settings, and chooses the Costing method (weighted average or first in, first out) and the Stock currency. Both lock at the first stock movement; if nothing was chosen, the first movement locks weighted average.',
          where: 'Costing method',
        },
        {
          title: 'Choose New warehouse',
          body: 'Open the Warehouses tab and choose New warehouse. Give a Code, a Name and the Address, then choose Create.',
          where: 'New warehouse',
        },
        {
          title: 'Add its locations',
          body: 'Open the warehouse and choose Add a location. Give a Code, a Name, the Level (Store, Zone, Rack, Shelf or Bin), the Kind (Normal, Quarantine, Work in progress, Finished goods, Receiving or Dispatch) and, if putaway rules should look for free space there, its Capacity in stock units. Choose Add. The Capacity column of the warehouse’s locations changes it later. Use Inside on a location to add one within it, so stores hold zones, racks, shelves and bins.',
          where: 'Add a location',
        },
        {
          title: 'Print the QR labels',
          body: 'Choose Print QR labels, then Print. KEVOS® makes the codes itself. A location’s label reads LOC: followed by the warehouse and location codes.',
          where: 'Print QR labels',
        },
        {
          title: 'Set each product’s stock settings',
          body: 'On the Stock tab open a product, then choose Stock settings. Tick Lot numbers, Serial numbers (one unit each), Expiry dates and Inspection required on receipt as needed (tracking changes only while there is no stock). Give a Reorder point, Minimum, Maximum and the Usual location, where receipts go unless another is chosen. Choose Save.',
          where: 'Stock settings',
        },
      ],
      after: 'Goods come in from purchase order receipts (see /learn/procurement/), returns and adjustments.',
    },
    {
      id: 'putaway-rules',
      title: 'Decide where received goods go with putaway rules',
      outcome: 'Goods received without a chosen location go to the right zone, rack or bin, with room checked for the quantity, and you can see why for any product.',
      needs: 'Warehouse manager or ERP administrator to set up rules. Anyone who can see stock can try a product.',
      steps: [
        {
          title: 'Give the locations a capacity',
          body: 'Open the warehouse on the Warehouses tab and type a Capacity for the bins and shelves that rules should fill, in stock units. Leave it empty for no limit. Capacity guides putaway only: it never stops a move or a receipt.',
          where: 'Capacity',
        },
        {
          title: 'Choose New rule',
          body: 'Open Putaway rules and choose New rule. Give it a Name, then choose who it is For: Every product, a Product type, a Category or a Family.',
          where: 'New rule',
        },
        {
          title: 'Choose the location and how it puts away',
          body: 'Choose the Location, usually a zone or a rack, and how it Puts away: In this location; With the same product, inside it (where most of the product already is); or Where there is most free space, inside it (only locations with a capacity count). Choose Add rule. New rules go to the bottom of the list.',
          where: 'Puts away',
        },
        {
          title: 'Put the rules in order',
          body: 'Rules are tried from the top. Use the up and down arrows to move a rule. Put the narrow rules (a category or a family) above the broad ones (Every product). Pause stops a rule without losing it; Resume brings it back.',
        },
        {
          title: 'Try a product',
          body: 'Under Try a product, choose a product and, if you like, the Quantity received. You see where it would go and every step that was tried: the product’s default location, each rule and what it found, where it is stored the most and the receiving area. Nothing is moved.',
          where: 'Try a product',
        },
      ],
      after: 'A goods receipt line with no location chosen goes where Try a product says, for the quantity received. The product’s own default location (Stock settings, Usual location) always comes before the rules.',
    },
    {
      id: 'transfer-orders',
      title: 'Move stock to another site with a transfer order',
      outcome: 'The goods leave one warehouse, stay in stock at their value while on the road, and are put away at the other site, with every step in the ledger and the order’s history.',
      needs: 'Warehouse manager, warehouse operator, production manager, sales manager or ERP administrator to raise it; a warehouse manager other than its maker to approve it; someone who moves stock to ship and receive it.',
      steps: [
        {
          title: 'Choose New transfer order',
          body: 'Open Transfer orders under Stock and choose New transfer order. Choose the From warehouse and the To warehouse, the date it is Needed by and the Reason.',
          where: 'New transfer order',
        },
        {
          title: 'Add the goods',
          body: 'Under Goods to transfer, choose Add a line for each product and give the Quantity in its stock unit. Take from is optional: leave it empty and the goods come from where most is available in the sending warehouse, soonest expiry first, never from quarantine. Give a Lot or a Serial only for a product tracked that way. Choose Add the transfer order.',
          where: 'Add a line',
        },
        {
          title: 'Have it approved',
          body: 'A warehouse manager who did not make the order chooses Approve the transfer. Back to draft lets you change the lines again; Cancel needs a reason.',
          where: 'Approve the transfer',
        },
        {
          title: 'Ship the goods',
          body: 'Choose Ship the goods. Every line leaves the sending warehouse at once into the receiving warehouse’s in-transit location (TRANSIT, made the first time). If not enough is available, nothing moves and the message says how much there is. Goods in transit stay on hand at their value but are reserved for the order, so they are never available and cannot be moved, issued or adjusted outside it.',
          where: 'Ship the goods',
        },
        {
          title: 'Receive the goods',
          body: 'At the other site choose Receive goods. Leave the fields empty to receive everything still on the road, or give a Product and a Quantity to receive part of it. Without a location each product goes where the putaway rules say (its default location there first); with Into this location it goes there. Show what is in transit lists each part with what has arrived.',
          where: 'Receive goods',
        },
        {
          title: 'Write off anything lost on the road',
          body: 'If goods will not arrive, a warehouse manager who did not ship them chooses Write off goods lost in transit, with the product, the quantity and what happened. They leave stock at their value. When nothing is left in transit the order is Received.',
          where: 'Write off goods lost in transit',
        },
      ],
      after: 'The goods are in the receiving warehouse’s stock. Shipping and receiving change no stock value; a write-off lowers it, and like every stock movement its Finance posting is recorded as planned, not posted.',
    },
    {
      id: 'move-stock',
      title: 'Issue, move, reserve or quarantine stock',
      outcome: 'The stock is where it should be, and the movement is in the ledger with its reference.',
      needs: 'Warehouse manager, warehouse operator or ERP administrator.',
      steps: [
        {
          title: 'Find the product',
          body: 'On the Stock tab, view By product, or By location, lot and serial. Filter by warehouse, and open the product.',
          where: 'By product',
        },
        {
          title: 'Read its stock page',
          body: 'The page shows On hand, Reserved, Available, In quarantine, On order and Value, then Where it is: each location, lot, serial and expiry date. Stock in quarantine is never available.',
          where: 'Where it is',
        },
        {
          title: 'Choose Act… on a row',
          body: 'Choose Issue, Move, Reserve, Quarantine, Return to supplier or Scrap. In a quarantine location the choices are Release from quarantine, Scrap and Return to supplier.',
          where: 'Act…',
        },
        {
          title: 'Give the quantity and confirm',
          body: 'Give the quantity, the location it goes To for a move, and a reference or reason. Confirm with the button named after the action. Scrap worth more than the company’s approval threshold needs a warehouse manager.',
        },
        {
          title: 'Use or free a reservation',
          body: 'Under Reservations, choose Issue it to issue reserved stock, or Release to free it. A reservation held by a sales order, a maintenance work order or a manufacturing order shows Held by and its number instead: it is issued or released there.',
          where: 'Reservations',
        },
        {
          title: 'Take back goods from a customer',
          body: 'Choose Customer return on the product’s stock page and choose the location they go into. Returns against a sales order are received in Supply Chain.',
          where: 'Customer return',
        },
      ],
    },
    {
      id: 'adjust-and-count',
      title: 'Adjust stock and run a count',
      outcome: 'Stock matches what is on the shelves, and every correction is a movement with its reason and approval.',
      needs: 'A warehouse manager or operator asks for an adjustment and counts. A warehouse manager who did not ask or count approves.',
      steps: [
        {
          title: 'Choose New adjustment',
          body: 'On the Adjustments tab choose New adjustment (or Adjust stock on the Stock tab). Choose the Product, the Location, the Change (Less stock or More stock), the Quantity, the lot, serial and expiry when tracked, the Unit cost for added stock and the Reason. Choose Save.',
          where: 'New adjustment',
        },
        {
          title: 'Approve it if it waits',
          body: 'An adjustment worth more than the company’s threshold, or any adjustment when no threshold is set, waits for approval. A warehouse manager who did not ask for it chooses Approve or Reject.',
          where: 'Approve',
        },
        {
          title: 'Choose New count',
          body: 'On the Counts tab choose New count. Choose the Kind (Stocktake or Cycle count) and the Warehouse. To count one place, choose it under Only this location (and what is inside it); else the whole warehouse is counted. Choose Open the count.',
          where: 'Open the count',
        },
        {
          title: 'Enter the counts',
          body: 'The Count sheet lists every stock record there with its quantity when the count was opened. Type what you find and choose Save counts, on a computer or with the warehouse screen’s Count on a phone. Count when nothing is moving: lines where stock moved since opening are marked.',
          where: 'Save counts',
        },
        {
          title: 'Submit and approve',
          body: 'Choose Submit when every line is counted. A warehouse manager who did not submit it chooses Approve and post: each variance posts as a stock movement, once.',
          where: 'Approve and post',
        },
      ],
    },
    {
      id: 'warehouse-screen',
      title: 'Use the warehouse screen on a phone',
      outcome: 'You received, issued, moved or counted stock by scanning or typing codes.',
      needs: 'Warehouse manager, warehouse operator or ERP administrator.',
      steps: [
        {
          title: 'Open Warehouse screen',
          body: 'On a phone, open Inventory and choose the Warehouse screen tab.',
          where: 'Warehouse screen',
        },
        {
          title: 'Choose what to do',
          body: 'Choose Receive, Issue, Move or Count.',
        },
        {
          title: 'Scan or type the codes',
          body: 'Give the location (warehouse code, a slash, the location code) and the product (its number or SKU), and choose Find. Scan uses the camera where the browser can read codes and you allow it; typing always works.',
          where: 'Scan',
        },
        {
          title: 'Give the quantity and save',
          body: 'For Issue or Move, give the Quantity (and the location it goes to) and an optional Reference, then choose Issue or Move. For Count, choose the open count and Save counts.',
        },
        {
          title: 'Receive against an order',
          body: 'For Receive, choose the Purchase order and the line, where to put it away, the Quantity received, the lot, serial numbers and expiry when tracked, and the Delivery reference, then choose Receive. Record damaged or rejected goods from the order’s page instead.',
          where: 'Receive',
        },
      ],
    },
    {
      id: 'value-and-trace',
      title: 'Check stock value and trace a lot',
      outcome: 'You know what stock is worth, how it moved, and where a lot or serial number came from and went.',
      steps: [
        {
          title: 'Open Valuation',
          body: 'The Valuation tab shows the Stock value, the Costing method, and each product’s quantity, unit cost, value and standard cost. Filter by warehouse and choose Export CSV. Stock value is kept in the ERP; it is not posted to Finance’s ledger.',
          where: 'Valuation',
        },
        {
          title: 'Open Movements',
          body: 'The Movements tab is the ledger: every change to stock with its type, quantity, value, document, reference, who and when. Nothing in it is ever changed or deleted.',
          where: 'Movements',
        },
        {
          title: 'Trace a lot or serial number',
          body: 'Choose a lot or serial number on a product’s stock page, or type one and choose Trace. You see Where it came from (supplier, purchase order and receipt), Where it is now, its Inspections and nonconformances, Where it went (manufacturing orders and customer deliveries) and Every movement.',
          where: 'Trace',
        },
        {
          title: 'Use the stock reports',
          body: 'The Reports page in the module rail has Stock on hand, Stock valuation, Stock movements, Stock ageing, Slow-moving stock and Shortages, each with filters and a CSV (see /learn/reports/).',
        },
      ],
    },
    {
      id: 'units-of-measure',
      title: 'Buy in boxes, rolls or bags and keep stock in each, metres or kilograms',
      outcome: 'A product bought in a pack the supplier sells (a box of 12, a roll of 50 metres) is received into stock in the product’s own unit, at the price per stock unit.',
      needs: 'Buyers, procurement managers and warehouse managers record a conversion; a procurement manager or warehouse manager who did not make it approves it. The Units of measure module answers to the switch for trade compliance, invoice matching and subcontracting.',
      steps: [
        {
          title: 'Check whether you need one',
          body: 'Units of the same kind convert on their own: grams, kilograms and tonnes; millimetres, centimetres, metres and kilometres; millilitres, litres and cubic metres; each, pair, dozen, hundred and thousand. A product kept in metres can be ordered in kilometres with nothing to set up.',
        },
        {
          title: 'Open Units of measure',
          body: 'In Warehouse, choose Units of measure in the side menu, then New. Choose the product, type the unit it is bought in (for example box) and how many of its stock unit are in one (for example 12). The stock unit is filled in from the product.',
          where: 'Units of measure',
        },
        {
          title: 'Check the figures',
          body: 'Choose Work out a quantity and type a quantity: it shows that quantity in the stock unit, and the reverse.',
          where: 'Work out a quantity',
        },
        {
          title: 'Have it approved',
          body: 'Someone else with approval chooses Approve and activate. From then on the conversion does not change: to use another factor, retire it with a note and make a new one.',
          where: 'Approve and activate',
        },
        {
          title: 'Order and receive in the pack',
          body: 'On a purchase order line, the Unit box lists the product’s stock unit, its packs and the standard units of the same kind, and shows what one is in stock units. The order shows what each line puts into stock; receiving 2 boxes of 12 puts 24 each into stock at the price of a box divided by 12. A unit nothing converts is flagged: it goes into stock one for one.',
          where: 'Unit',
        },
      ],
      after: 'An order line keeps the factor of its first receipt, so every receipt of it counts the same way. Purchase returns are counted and priced in the order’s unit and leave stock in the stock unit.',
    },
  ],
  buttons: [
    { label: 'Act…', does: 'Opens the actions for one stock row: Issue, Move, Reserve, Quarantine, Return to supplier, Scrap, or Release from quarantine.', when: 'For any change to stock at a location.', after: 'The movement is written to the ledger at once.' },
    { label: 'Stock settings', does: 'Sets lot, serial and expiry tracking, inspection on receipt, reorder point, minimum, maximum and usual location for a product.', when: 'Before the first receipt of a product.' },
    { label: 'New warehouse', does: 'Adds a warehouse.', when: 'When stock is kept in a new place.' },
    { label: 'Add a location', does: 'Adds a location, or with Inside one within another.', when: 'To build the store, zone, rack, shelf and bin tree.' },
    { label: 'New rule', does: 'Adds a putaway rule: who it is for, the location and how it puts away.', when: 'To send a product type, a category or a family to its own zone or rack.', after: 'The rule goes to the bottom of the list; move it up with the arrows.' },
    { label: 'Pause', does: 'Stops a putaway rule from being used, without archiving it. Resume brings it back.', when: 'While a zone is being reorganised.' },
    { label: 'Try a product', does: 'Shows where a delivery of a product would go and why, step by step.', when: 'Before relying on a new rule, or to explain a suggestion.', after: 'Nothing is moved.' },
    { label: 'New transfer order', does: 'Starts a transfer order: the two warehouses, the date needed, the reason and the goods.', when: 'When another site needs stock this one holds.', after: 'A warehouse manager other than its maker approves it.' },
    { label: 'Ship the goods', does: 'Takes every line of an approved transfer order out of the sending warehouse into the receiving warehouse’s in-transit location, reserved for the order.', when: 'When the goods leave.', after: 'Done once; the order shows In transit.' },
    { label: 'Receive goods', does: 'Puts goods in transit away at the receiving warehouse: everything, or one product and quantity, by the putaway rules or into a chosen location.', when: 'When the goods arrive, in parts or in one go.', after: 'The order is Received when nothing is left in transit.' },
    { label: 'Write off goods lost in transit', does: 'Takes goods that will not arrive out of stock at their value, with the reason.', when: 'When part of a shipment is lost or destroyed on the road.', after: 'Only a warehouse manager who did not ship the order can do it.' },
    { label: 'Print QR labels', does: 'Shows every location’s QR label for printing.', when: 'After setting up locations, for the warehouse screen.' },
    { label: 'New adjustment', does: 'Corrects stock up or down with a reason.', when: 'When stock does not match what is there.', after: 'Above the threshold it waits for a warehouse manager.' },
    { label: 'New count', does: 'Opens a stocktake or a cycle count with the quantities at that moment.', when: 'To check stock against the shelves.' },
    { label: 'Approve and post', does: 'Approves a submitted count and posts its variances as movements, once.', when: 'Warehouse managers only, never on a count they submitted.' },
    { label: 'Customer return', does: 'Brings goods a customer sent back into a location.', when: 'For a return outside a sales order.' },
    { label: 'Trace', does: 'Shows where a lot or serial number came from and everywhere it went.', when: 'For a recall, a complaint or an audit trail.' },
    { label: 'Export CSV', does: 'Downloads the stock list, movements or valuation with your filters.', when: 'To work with the figures in a spreadsheet.' },
    { label: 'Work out a quantity', does: 'On a unit conversion: shows a quantity in the stock unit and the reverse.', when: 'Before approving a conversion, or to check a delivery.' },
  ],
  faqs: [
    {
      q: 'Can I buy in boxes and keep stock in each?',
      a: 'Yes. Record the box as a unit conversion of the product in Warehouse, Units of measure, and have someone else approve it. A purchase order line in boxes is then received into stock in each, at the price of a box divided by the number in it. Grams and kilograms, metres and millimetres, litres and millilitres, and a dozen and each convert on their own. Sales orders, bills of materials and manufacturing use the product’s stock unit.',
    },
    { q: 'How do I reorder what is running low?', a: 'Open Stock, Replenishment. It lists every product whose available stock and what is on order is at or below its reorder point, and what would bring it up to its maximum level. Choose Draft a requisition: one draft requisition is made for them, approved as any other. A product already on an open requisition is not asked for twice; one without a maximum level is listed and not ordered.' },
    { q: 'Where does a received item go if I do not choose?', a: 'To the product’s default location; else the first putaway rule, from the top, that matches the product and finds room for the quantity; else where it is already stored the most; else the warehouse’s receiving area. The receipt shows the suggestion as Suggested, and Putaway rules, Try a product shows each step.' },
    { q: 'Where is stock while it is on a transfer order?', a: 'In the receiving warehouse’s in-transit location (TRANSIT). It is still on hand and keeps its value, so the company’s stock total does not change, but it is reserved for the order: it never counts as available and cannot be issued, allocated, moved or adjusted until it is received, or written off as lost, on the order.' },
    { q: 'Can I ship part of a transfer order?', a: 'No. An order ships in full, once: if not enough is available, nothing moves and the message says how much there is. Change the lines before approval (Back to draft), or cancel the order and raise another. Receiving can be done in parts.' },
    { q: 'Does a transfer order post anything to Finance?', a: 'No. Shipping and receiving move stock without changing its value. Writing off goods lost in transit lowers the stock value, and, as for every stock movement, its Finance posting is recorded as planned; nothing is posted to Finance’s ledger.' },
    { q: 'Does a location’s capacity stop goods being put there?', a: 'No. Capacity, in stock units of any product, only guides putaway rules: a rule passes over a place without room. Moves, receipts and adjustments to a chosen location are never refused for capacity. Capacity by volume or weight is not built.' },
    {
      q: 'Why can I not issue more than is on hand?',
      a: 'Stock never goes below zero while the company’s setting Allow stock below zero is off (it is off by default). If two people issue the last unit at the same moment, one of them is refused. An ERP administrator can allow negative stock; turning it off again is refused while any stock is below zero.',
    },
    {
      q: 'Why is my adjustment waiting for approval?',
      a: 'It is worth more than the company’s adjustment approval threshold, or no threshold is set (then every adjustment waits). A warehouse manager who did not ask for it approves it.',
    },
    {
      q: 'Can I edit or delete a stock movement?',
      a: 'No. The ledger is append-only: the database refuses changes to a movement and its deletion. Correct a mistake with an adjustment, which is a movement of its own.',
    },
    {
      q: 'Why can I not change the costing method or turn on lot tracking?',
      a: 'The costing method and stock currency lock at the first stock movement, so values stay consistent. Lot and serial tracking can change only while the product has no stock.',
    },
    {
      q: 'Why is stock in quarantine not available?',
      a: 'Stock in a quarantine location is held back until it is released. A quality manager releases it in Quality, or a warehouse role chooses Release from quarantine on the stock row (see /learn/quality/).',
    },
    {
      q: 'Why can I not release or issue a reservation?',
      a: 'A reservation held by an order shows Held by and the order’s number, and Inventory refuses to release or issue it. A sales order’s is released in Supply Chain with Release the allocation (see /learn/supply-chain/). A maintenance work order’s is issued or released on the work order in Maintenance (see /learn/maintenance/). A manufacturing order’s is issued to the order, or released when the order is completed or cancelled, in Manufacturing (see /learn/manufacturing/).',
    },
    {
      q: 'Is stock value posted to Finance’s ledger?',
      a: 'No. Stock is valued in the ERP. Each movement that changes value records the Finance posting it would need as planned, and nothing is posted.',
    },
    {
      q: 'The camera does not read codes on my phone. What can I do?',
      a: 'Reading codes with the camera depends on the browser and needs your permission. Typing the code under the label always works.',
    },
  ],
  related: ['procurement', 'manufacturing', 'supply-chain', 'quality', 'maintenance', 'products', 'reports'],
  chain: ['procurement', 'inventory', 'manufacturing', 'supply-chain'],
  workflows: ['procure-to-pay', 'bom-to-production', 'make-to-order', 'sales-order-to-delivery', 'production-to-quality'],
  notYet: [
    { text: 'Posting stock value to Finance’s ledger (each movement records it as planned; nothing is posted).', status: 'planned' },
    { text: 'Work in progress held as stock in work-in-progress locations (materials issued to a manufacturing order leave stock today).', status: 'planned' },
    { text: 'Replenishment on a schedule, and replenishment that suggests transfers between sites (replenishment by hand and transfer orders work today).', status: 'planned' },
    { text: 'More than one stock currency (goods bought in another currency are valued at standard cost today).', status: 'planned' },
  ],
  keywords: [
    'stock', 'inventory', 'warehouse', 'bin', 'location', 'stock on hand', 'SOH', 'stocktake', 'cycle count',
    'stock adjustment', 'write-off', 'scrap', 'quarantine', 'reservation', 'lot', 'batch', 'serial number', 'expiry',
    'FIFO', 'weighted average', 'valuation', 'traceability', 'QR code', 'barcode', 'reorder point',
    'unit of measure', 'UOM', 'unit conversion', 'pack size', 'carton', 'putaway', 'put away', 'putaway rules',
    'bin capacity', 'slotting', 'directed putaway', 'transfer order', 'stock transfer', 'inter-site transfer',
    'inter-warehouse transfer', 'goods in transit', 'in transit', 'TRF',
  ],
  sources: [
    'apps/work/src/client/system/erp/Inventory.tsx',
    'apps/work/src/client/system/erp/WarehouseScreen.tsx',
    'apps/work/src/client/system/erp/ErpSettings.tsx',
    'apps/work/src/client/system/erp/api.ts',
    'apps/work/src/client/system/SystemApp.tsx',
    'apps/work/src/worker/erp/access.ts',
    'apps/work/src/worker/erp/stock.ts',
    'apps/work/src/worker/erp/inventory.ts',
    'apps/work/src/client/system/erp/Putaway.tsx',
    'apps/work/src/worker/erp/putaway.ts',
    'docs/erp/putaway-rules.md',
    'apps/work/src/worker/erp/transfers.ts',
    'docs/erp/transfer-orders.md',
    'apps/work/src/shared/erp-uom.ts',
    'apps/work/src/worker/erp/uom.ts',
    'apps/work/src/shared/erp-objects/defs/purchasing.ts',
    'docs/erp/release-2.md',
    'docs/erp/release-5-supply-chain.md',
    'docs/erp/STATUS.md',
    'src/data/erp-capabilities.ts',
  ],
  updated: '2026-12-18',
};

export default guide;
