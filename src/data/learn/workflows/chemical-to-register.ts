// Chemical to register (BIZOMAT WHS Release W2): a hazardous product bought, its safety data sheet added, its register
// entry and places, labels checked, a risk assessment linked and its controls reviewed. BIZOMAT classifies nothing and
// writes no safety data sheet; the references are Not verified (tests/whs-claims.test.ts).
import type { Workflow } from '../types.ts';

const workflow: Workflow = {
  id: 'chemical-to-register',
  title: 'Chemical to register',
  status: 'live',
  summary:
    'A hazardous product is bought and received, its safety data sheet is added to the product, it goes into the hazardous chemicals register with the places it is kept, its labels are checked, a risk assessment is linked, and its controls are reviewed when a new sheet arrives or at the company\'s interval.',
  stages: [
    { guide: 'products', label: 'The product', detail: 'In Products, the product is marked a hazardous chemical on its Safety data sheets tab.' },
    { guide: 'procurement', label: 'Bought and received', detail: 'A goods receipt of a hazardous product with no current safety data sheet tells WHS staff in the app. It never stops the receipt.' },
    { guide: 'products', label: 'The safety data sheet', detail: 'A product editor or WHS staff add the sheet as obtained, with its classification copied from it. A new sheet supersedes the old, which is kept.' },
    { guide: 'whs', label: 'The register entry', detail: 'WHS staff add the product to the hazardous chemicals register with its use, PPE and the places it is kept; stock on hand is read from Inventory.' },
    { guide: 'whs', label: 'Labels and the risk assessment', detail: 'Label checks by place; a risk assessment of the chemical linked to the entry.' },
    { guide: 'whs', label: 'Control reviews', detail: 'A control review is suggested when a new sheet arrives, and due at the company\'s interval.' },
  ],
  tutorial: {
    id: 'chemical-to-register-walkthrough',
    title: 'Put a hazardous product in the register',
    outcome: 'The product has a current safety data sheet, an entry in the register with its places, and a control review on record.',
    needs: 'A product editor or WHS staff for the sheet; WHS staff for the register.',
    steps: [
      { title: 'Mark the product', body: 'In Products, open the product, choose the Safety data sheets tab and set Hazardous chemical.', where: 'Safety data sheets' },
      { title: 'Add the sheet', body: 'Choose Add a version, attach the sheet and copy the name on it, the issue date, the signal word, hazard classes and statements and pictogram codes. Choose Add this version.', where: 'Add this version' },
      { title: 'Add it to the register', body: 'In Health and Safety, Hazardous chemicals, choose New entry, then A product in Products and the product. Add its use and PPE, then Add to the register.', where: 'New entry' },
      { title: 'Say where it is kept', body: 'On the entry, under Places, choose Add a place with the site, area and largest quantity kept.', where: 'Add a place' },
      { title: 'Check the labels and review the controls', body: 'Under Label checks record what you found, and under Control reviews choose Record a review.', where: 'Record a review' },
    ],
    after: 'The entry shows on each site\'s Safety information for everyone, with its current sheet. BIZOMAT classifies nothing.',
  },
  faqs: [
    { q: 'Does BIZOMAT classify chemicals or write safety data sheets?', a: 'No. It keeps the sheet exactly as obtained and shows the classification written on it.' },
    { q: 'Who sees how much is on hand?', a: 'WHS readers and the people who read Inventory see live quantities by location on the entry. Everyone else sees the places and the largest quantity kept, never live stock.' },
    { q: 'What if the chemical is not a product we buy?', a: 'Add it as Not a product we buy or make: WHS keeps its name, manufacturer and sheets. If it later becomes a product, Link to a product moves its sheets to the product; they are not copied.' },
  ],
  keywords: ['hazardous chemicals register', 'SDS', 'MSDS', 'safety data sheet', 'GHS', 'dangerous goods', 'chemical register', 'WHS'],
  sources: ['apps/work/src/worker/erp/sds.ts', 'apps/work/src/worker/whs/chemicals.ts', 'apps/work/src/client/system/whs/Chemicals.tsx', 'apps/work/src/client/system/erp/ProductSds.tsx', 'apps/work/src/worker/erp/purchasing.ts'],
  updated: '2026-11-25',
};

export default workflow;
