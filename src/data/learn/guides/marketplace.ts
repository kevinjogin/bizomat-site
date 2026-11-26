import type { Guide } from '../types.ts';

// The BIZOMAT Marketplace (owner's briefs of 25 and 26 Nov 2026; docs/marketplace/README.md). Labels are the client's own
// words: apps/work/src/client/system/marketplace/MarketplaceArea.tsx (tabs Overview, Profile, Products and services,
// Documents and checks, Requests sent, Requests received, History; Register, Submit for review, Withdraw) and Rfqs.tsx
// (New request, Choose suppliers, Submit and send, Accept the invitation, Decline, Send quotation, Record outcome, Close
// the request). Rules from apps/work/src/worker/marketplace (supplier.ts, rfq.ts, files.ts, notify.ts). Every part is
// behind a switch that ships off (marketplace_enabled, marketplace_rfq, marketplace_email, marketplace_public), so the
// guide says In development: it describes the screens as built, for the pilot, and nothing here is open to everyone.
const guide: Guide = {
  id: 'marketplace',
  section: 'modules',
  title: 'Marketplace',
  short: 'Marketplace',
  status: 'in-development',
  what: 'The Marketplace is a free directory of industrial suppliers and free requests for quotation between registered businesses. Suppliers publish a profile that BIZOMAT reviews; buyers find them, send requests with drawings, and compare the quotations. The order, contract, invoice and payment stay between the two businesses.',
  purpose: [
    'Publish a free supplier profile: what the business makes or does, where it works, and its products and services.',
    'Keep documents such as insurance and certificates private, for BIZOMAT to sight.',
    'Find suppliers by capability, category and state.',
    'Send a request for quotation with requirements and drawings to the suppliers you choose.',
    'Answer a request: accept or decline, ask questions, and send a quotation with its own document.',
    'Compare quotations side by side and record the outcome.',
  ],
  who: [
    'Owners and administrators of a registered company, who register it as a supplier, submit the profile and manage its documents.',
    'Managers and employees, who prepare the profile, send requests and answer them, as their company role allows.',
    'Read-only members, who see requests and quotations without changing them.',
  ],
  access: {
    path: ['BIZOMAT ERP', 'Marketplace'],
    href: 'https://bizomat.ai/erp/marketplace',
    label: 'Open the Marketplace',
    note: 'In the pilot only: the Marketplace opens for a company once BIZOMAT switches it on for that company.',
  },
  tutorials: [
    {
      id: 'list-your-business',
      title: 'List your business as a supplier',
      outcome: 'Your company has a free profile that BIZOMAT approved, and buyers can find it.',
      needs: 'The company’s owner or an administrator registers and submits; others can help prepare the profile.',
      steps: [
        { title: 'Open the Marketplace', body: 'Choose Marketplace in the module rail. The Overview shows the checklist "Getting listed" with each step still to do.', where: 'Overview' },
        { title: 'Register', body: 'Enter the name buyers know the business by, tick that you may register it, and choose Register.', where: 'Register' },
        { title: 'Describe the business', body: 'On Profile, write a short summary, choose the main category, and add at least one location (suburb and state; a street address is never published) and one capability.', where: 'Profile' },
        { title: 'List products and services', body: 'On Products and services, add what you sell and choose Publish. Listings are free.', where: 'Products and services' },
        { title: 'Add documents', body: 'On Documents and checks, add documents such as public liability insurance or a certificate, as PDF, PNG or JPEG up to 2 MB each (you can keep up to 10 documents at a time). They stay private; BIZOMAT sights them.', where: 'Documents and checks' },
        { title: 'Submit for review', body: 'Back on the Overview, choose Submit for review. BIZOMAT checks the business identity and reads the profile.', where: 'Submit for review' },
      ],
      after: 'When BIZOMAT approves it, the profile is listed and the Overview links to it. Later changes are published after another review.',
    },
    {
      id: 'send-a-request',
      title: 'Ask suppliers to quote',
      outcome: 'Your request, with its drawings, has gone to the suppliers you chose.',
      needs: 'A role that can edit in the company (not read-only).',
      steps: [
        { title: 'Start a request', body: 'Open Requests sent and choose New request, or choose Ask for a quotation on a supplier’s public profile: that supplier is then added when you save.', where: 'New request' },
        { title: 'Describe what you need', body: 'Fill in the title, what you need, the requirements (item, material, process, quantity) and the dates, then choose Save draft.', where: 'Save draft' },
        { title: 'Add drawings', body: 'Upload drawings and specifications as PDF. Each is scanned for malware before a supplier can open it.', where: 'Upload' },
        { title: 'Choose suppliers', body: 'Choose Choose suppliers, search, pick up to 20, and choose Save suppliers.', where: 'Choose suppliers' },
        { title: 'Send it', body: 'Choose Submit and send. Some requests are checked by BIZOMAT first; the page says so when that happens.', where: 'Submit and send' },
      ],
      after: 'Each supplier is told in BIZOMAT ERP. Questions and quotations arrive on the request.',
    },
    {
      id: 'answer-and-quote',
      title: 'Answer a request and send a quotation',
      outcome: 'The buyer has your quotation, with any document you added.',
      needs: 'A role that can edit in the supplier’s company.',
      steps: [
        { title: 'Open the request', body: 'Open Requests received and choose the request.', where: 'Requests received' },
        { title: 'Accept or decline', body: 'Choose Accept the invitation, or Decline with a reason the buyer sees.', where: 'Accept the invitation' },
        { title: 'Read the drawings', body: 'Choose Open on a document. Each link works once, for you, for five minutes.', where: 'Open' },
        { title: 'Ask a question', body: 'Ask the buyer if something is unclear; the answer comes back on the request.' },
        { title: 'Send the quotation', body: 'Fill in the price for each line, the price basis, how long it is valid, the delivery and any exclusions, then choose Send quotation. A later change is sent as a revision; the earlier one is kept.', where: 'Send quotation' },
      ],
      after: 'The buyer compares the quotations. If you are chosen, you agree the order and payment with the buyer directly.',
    },
    {
      id: 'compare-and-decide',
      title: 'Compare quotations and record the outcome',
      outcome: 'The request records which supplier you chose, or that none was, and is closed.',
      steps: [
        { title: 'Open the request', body: 'Open Requests sent and choose the request.', where: 'Requests sent' },
        { title: 'Compare', body: 'The comparison shows each supplier’s current quotation side by side, the lowest in each currency marked, with their exclusions and assumptions.' },
        { title: 'Record the outcome', body: 'Choose the outcome and the supplier, add a note, and choose Record outcome.', where: 'Record outcome' },
        { title: 'Close the request', body: 'Choose Close the request. Suppliers can no longer quote.', where: 'Close the request' },
      ],
      after: 'Place the order with the supplier yourself. BIZOMAT is not a party to it and takes no payment.',
    },
  ],
  buttons: [
    { label: 'Register', does: 'Registers the company as a supplier, for free.', when: 'Once, by the owner or an administrator.' },
    { label: 'Submit for review', does: 'Sends the profile to BIZOMAT for review.', when: 'When the checklist shows nothing left to do.', after: 'Approved, it is listed; rejected, the note says why.' },
    { label: 'Withdraw', does: 'Hides the profile and listings from buyers at once.', when: 'When the business should not be found for now. You can submit it again later.' },
    { label: 'New request', does: 'Starts a request for quotation as a draft.' },
    { label: 'Submit and send', does: 'Sends the request to the chosen suppliers.', after: 'Each supplier is told in BIZOMAT ERP.' },
    { label: 'Send quotation', does: 'Sends your quotation for the request; later, Send a revision.', when: 'After you accept the invitation.' },
    { label: 'Record outcome', does: 'Records the supplier chosen, or that none was, with a note.' },
  ],
  faqs: [
    { q: 'Does the Marketplace cost anything?', a: 'No. Registering, a profile, listings, search and requests for quotation are free. BIZOMAT takes no payment, holds no funds and charges no commission.' },
    { q: 'Does BIZOMAT check suppliers?', a: 'BIZOMAT checks business identity, for example the ABN and the name, and records documents it has sighted with who issued them and when they expire. It is not a certification: BIZOMAT has not certified anyone and does not assess the quality of anyone’s work. Check what matters to you with the supplier.' },
    { q: 'Who can see my documents and drawings?', a: 'Profile documents stay private to your company and BIZOMAT’s reviewers. A request’s drawings are seen only by the suppliers you chose. Every document is scanned for malware first, each link works once for one person, and every opening is recorded.' },
    { q: 'Why can I not open a document?', a: 'It is waiting for the malware scan, could not be scanned, or was refused by it. A refused document is deleted: ask for another copy.' },
    { q: 'Is my street address published?', a: 'No. The public profile shows the suburb, state and postcode of each location, never the street address.' },
    { q: 'Do I get emails about requests?', a: 'You are told in BIZOMAT ERP. Email copies are not switched on yet; when they are, each business has a daily limit so that nothing else is held back.' },
    { q: 'Who places the order and pays?', a: 'The buyer and the supplier, directly. The comparison and the outcome help you decide; the contract, invoice and payment happen outside the Marketplace.' },
  ],
  related: ['procurement', 'companies', 'roles-and-permissions', 'notifications', 'research-surveys'],
  notYet: [
    { text: 'The Marketplace itself: it opens company by company once BIZOMAT switches it on (marketplace_enabled), and the public supplier search once it is opened to everyone (marketplace_public).', status: 'in-development' },
    { text: 'Email copies of Marketplace alerts (marketplace_email); alerts are in BIZOMAT ERP.', status: 'in-development' },
    { text: 'Opening documents needs BIZOMAT’s malware scanning switched on (evidence_scanning).', status: 'in-development' },
    { text: 'CAD formats (STEP, DWG) for drawings: PDF, PNG and JPEG only for now.', status: 'planned' },
    { text: 'Turning a chosen quotation into a supplier, a purchase order or a CRM record in your ERP.', status: 'planned' },
  ],
  keywords: ['RFQ', 'request for quote', 'tender', 'suppliers directory', 'supplier profile', 'quotation', 'quote', 'drawings', 'marketplace listing'],
  sources: [
    'apps/work/src/client/system/marketplace/MarketplaceArea.tsx',
    'apps/work/src/client/system/marketplace/Rfqs.tsx',
    'apps/work/src/worker/marketplace/supplier.ts',
    'apps/work/src/worker/marketplace/rfq.ts',
    'apps/work/src/worker/marketplace/files.ts',
    'apps/work/src/worker/marketplace/notify.ts',
    'docs/marketplace/README.md',
  ],
  updated: '2026-11-26',
};

export default guide;
