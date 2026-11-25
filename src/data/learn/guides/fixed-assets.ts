import type { Guide } from '../types.ts';

// Fixed assets in BIZOMAT ERP (module 18, Fixed asset management). Facts: the definitions of the fixed asset and the
// disposal are apps/work/src/shared/erp-objects/defs/core.ts (fields, statuses, steps, actions, roles R.FIN and
// R.FIN_READ); depreciation and its posting are apps/work/src/worker/erp/objects/postings.ts and schedule.ts; the
// disposal's checks, preview, journal, buyer's invoice and reversal are disposals.ts; Finance's journal list names the
// ERP record behind a journal through journal-links.ts. The screens are apps/work/src/client/system/erp/objects
// (ModuleArea.tsx, Postings.tsx) and apps/work/src/client/fin/Accounting.tsx. Tested in apps/work/test/erp-postings.test.ts,
// apps/work/test/erp-disposals.test.ts and, on screen at desktop and phone width, apps/work/e2e/erp-disposals.spec.ts,
// whose example (24,000.00, nine months posted, sold for 16,500.00 with 300.00 of costs) is the one used here.
const guide: Guide = {
  id: 'fixed-assets',
  section: 'modules',
  title: 'Fixed assets',
  short: 'Fixed assets',
  status: 'live',
  what: 'Fixed assets is the register of what the business owns, with its depreciation month by month, posted to Finance’s ledger. A sale, scrapping or other disposal of all or part of an asset is approved by someone else and posted to Finance as one journal with its gain or loss.',
  purpose: [
    'Keep each asset’s cost, residual value, useful life, depreciation method, book value and location.',
    'Work out depreciation by straight line or diminishing value, and post each month’s to Finance once.',
    'Record a sale, trade-in, scrapping, retirement, loss or gift of all or part of an asset, with the reason and files.',
    'See the journal line by line before it is posted, then post it once, with the gain or loss worked out for you.',
    'Invoice the buyer from the disposal: a draft invoice in Finance that carries the tax.',
  ],
  who: [
    'Finance controllers, who add assets, record disposals and post them',
    'A second finance controller or an ERP administrator, who approves a disposal they neither started nor changed',
    'Accountants and bookkeepers, who choose the posting accounts and check the journals in Finance',
    'Executives and viewers, who read the register and its reports',
  ],
  access: {
    path: ['BIZOMAT ERP', 'All modules', 'Fixed assets'],
    href: 'https://bizomat.ai/erp/m/fixed_assets',
    label: 'Open Fixed assets',
    note: 'Fixed assets is module 18, Fixed asset management, in All modules. Its tabs are Overview, Fixed assets, Disposals, Finance postings and Reports. A platform administrator can switch the module off for a company.',
  },
  tutorials: [
    {
      id: 'register-and-depreciate',
      title: 'Register an asset and post its depreciation',
      outcome: 'The asset is in service and each month of its depreciation is a journal in Finance’s ledger.',
      needs: 'A finance controller or an ERP administrator (a company’s owner and administrators are ERP administrators). Placing in service is approved by someone other than the person who added the asset. Posting needs a Finance role that may post journals: owner, administrator or accountant.',
      steps: [
        {
          title: 'Open Fixed assets',
          body: 'In BIZOMAT ERP choose All modules, then Fixed asset management. The module opens on its Overview.',
          where: 'Fixed assets',
        },
        {
          title: 'Add the asset',
          body: 'On the Fixed assets tab choose New fixed asset. Enter the Name, Category, Acquired date, Cost, Residual value, Currency, Useful life (months) and Depreciation (Straight line or Diminishing value, with its rate; blank uses 200% of the straight-line rate). Depreciate from is optional. Choose Add the fixed asset.',
          where: 'New fixed asset',
        },
        {
          title: 'Enter the purchase in Finance',
          body: 'The purchase itself is entered in Finance and Accounting, usually as a supplier bill on the asset’s cost account. Fixed assets does not post the purchase.',
        },
        {
          title: 'Place it in service',
          body: 'Someone other than the person who added it opens the asset and chooses Place in service. Alone in the company, you may do it yourself and the exception is recorded in the history.',
          where: 'Place in service',
        },
        {
          title: 'Choose the posting accounts',
          body: 'Open the Finance postings tab. Under Posting accounts: depreciation of fixed assets, check Depreciation expense and Accumulated depreciation (suggested from your chart, for example 790 Less accumulated depreciation) and choose Save.',
          where: 'Finance postings',
        },
        {
          title: 'Read the schedule',
          body: 'On the asset, Depreciation schedule shows the depreciation month by month over its life. Depreciation is by whole months.',
          where: 'Depreciation schedule',
        },
        {
          title: 'Post to Finance',
          body: 'Choose Post depreciation to Finance and a date in Post months that end on or before. Every month that ends by then and is not posted yet gets one journal, dated the month’s last day; locked months post together on the first open day. Post every asset’s depreciation on the Finance postings tab does the same for all assets.',
          where: 'Post depreciation to Finance',
        },
      ],
      after: 'The asset’s Finance tab lists its journals, and Open these journals in Finance shows only them in Finance’s journal list. A mistake is corrected with Reverse Finance postings, then posting again.',
    },
    {
      id: 'dispose-and-post',
      title: 'Dispose of an asset and post it to Finance',
      outcome: 'The disposal is approved and posted as one balanced journal that clears the asset’s cost and depreciation and records the gain or loss.',
      needs: 'A finance controller or an ERP administrator drafts and posts it; someone who neither started nor changed it approves it. Posting and reversing need a Finance role that may post journals; invoicing the buyer needs a Finance role that may create invoices.',
      steps: [
        {
          title: 'Post the depreciation first',
          body: 'Post the asset’s depreciation up to the end of the month before the disposal, and none for the disposal’s month or later. Depreciation is by whole months and stops at the disposal, so the journal can clear exactly what was posted.',
          where: 'Post depreciation to Finance',
        },
        {
          title: 'Choose the disposal accounts',
          body: 'On the Finance postings tab, under Posting accounts: disposals of fixed assets, choose Asset cost, Disposal proceeds (clearing), Disposal costs (clearing), Gain on disposal and Loss on disposal, and choose Save. Each is needed only when a disposal uses it. The starter chart has none of the clearing, gain or loss accounts: add them first in Finance and Accounting, Accounting, Chart of accounts.',
          where: 'Finance postings',
        },
        {
          title: 'Start the disposal',
          body: 'On the asset’s page choose Record a disposal (or Write off for scrapping with no proceeds), give the date and the reason, and choose Record a disposal. A draft disposal opens, numbered FAD-. You can also start from the Disposals tab with New disposal.',
          where: 'Record a disposal',
        },
        {
          title: 'Complete it',
          body: 'Choose Edit. Set the Kind of disposal (Sold, Traded in, Scrapped, Retired from use, Lost or stolen, Given away or Other) and the Share disposed of (%): 100 for all of it, less for part. For Proceeds choose Invoice the buyer from here, Already recorded in Finance, or No proceeds; then the Buyer or recipient, the Proceeds before tax, the Tax code on the invoice and the Costs of the disposal before tax. Attach the sale documents on the Files tab, and choose Save.',
          where: 'Edit',
        },
        {
          title: 'Check the figures',
          body: 'Cost disposed of, Depreciation to the date, Book value and Gain or loss are worked out by BIZOMAT from the asset and its depreciation schedule up to the end of the month before the disposal, in the asset’s own currency; you never type them. Approving and posting check that this depreciation is posted to Finance; the journal’s amounts are in the Finance workspace’s currency (Preview the journal).',
          where: 'Gain or loss',
        },
        {
          title: 'Preview the journal',
          body: 'Choose Preview the journal. It shows every line with its account, debit and credit, the totals (equal when it balances), the date and the gain or loss, in the Finance workspace’s currency, with any warning. Nothing is posted.',
          where: 'Preview the journal',
        },
        {
          title: 'Have it approved',
          body: 'Someone who neither started nor changed the disposal opens it and chooses Approve. The asset’s Details tab shows the approved disposal waiting to be posted.',
          where: 'Approve',
        },
        {
          title: 'Post it',
          body: 'Choose Post the disposal to Finance and confirm. One journal is posted on the disposal’s date (the first open day when the books are locked), and its lines are shown with Open in Finance. Posting twice, even at the same moment, makes one journal.',
          where: 'Post the disposal to Finance',
        },
        {
          title: 'Finish in Finance',
          body: 'With Invoice the buyer from here, posting makes the buyer’s draft invoice in Finance (Make the buyer’s draft invoice makes it earlier): approve and send it there. Enter the bill or payment for the costs of the disposal against the disposal costs account.',
          where: 'Make the buyer’s draft invoice',
        },
      ],
      after: 'The asset shows Disposed (sold, traded in or given away) or Written off (scrapped, retired, lost or other) with a nil book value, and its Details tab lists the disposal. After part of an asset, it is depreciated on what is left (Share still held). In Finance’s journal list the journal reads BIZOMAT ERP: Disposal FAD- with a link back to it.',
    },
    {
      id: 'correct-a-disposal',
      title: 'Correct or reverse a disposal',
      outcome: 'A wrong disposal is changed before it is posted, or its journal is reversed and the asset put back as it was.',
      needs: 'Back to draft needs the approving role; Cancel and Reverse the disposal need a finance controller or an ERP administrator, and reversing needs a Finance role that may post journals.',
      steps: [
        {
          title: 'Before it is posted',
          body: 'An approved disposal goes Back to draft to be changed, or is cancelled with Cancel and a note. Once the buyer’s draft invoice is made in Finance, both are refused: post the disposal as it is, or void or delete the invoice in Finance, then Cancel the disposal and record it again. A voided invoice is not made again, so the same disposal with Invoice the buyer from here cannot be posted after it.',
          where: 'Back to draft',
        },
        {
          title: 'After it is posted',
          body: 'Choose Reverse the disposal and give a reason. Its journal is reversed in Finance (dated the original’s date, or today when the original is in a locked period: the first open day when today is locked too), the asset is put back as it was and the disposal is approved again.',
          where: 'Reverse the disposal',
        },
        {
          title: 'Part of an asset',
          body: 'Reverse the depreciation posted since the part was disposed of first (the asset’s Reverse Finance postings reverses only those months), then the disposal. With several disposals of one asset, reverse the latest first.',
          where: 'Reverse Finance postings',
        },
        {
          title: 'Post it again, or cancel it',
          body: 'Post the disposal to Finance again as it is: a buyer’s draft invoice already made is used. To change it without an invoice made from here, choose Back to draft, Edit, have it approved again and post it. With the buyer’s draft invoice made, void or delete the invoice in Finance first, then Cancel the disposal and record it again: the invoice is not made again, so posting the same disposal would be refused.',
          where: 'Post the disposal to Finance',
        },
      ],
      after: 'A disposal’s journal reversed in Finance itself is noticed at the next action on the asset or the disposal, and both are put back then, with no second reversal, in the same order as above: while a later disposal of the asset is posted, or depreciation of what was left after a part is posted from its month on, the disposal stays posted in BIZOMAT ERP and no depreciation or disposal of the asset is posted. Reverse the later disposal, or the asset’s Finance postings, and it is put back then.',
    },
  ],
  buttons: [
    { label: 'Place in service', does: 'Approves a new asset so it can be depreciated and posted.', when: 'Once the asset is in use; someone other than the person who added it.', after: 'The asset shows In service and its cost and depreciation settings are fixed while depreciation is posted.' },
    { label: 'Post depreciation to Finance', does: 'Posts one journal in Finance for each month of depreciation up to the date that is not posted yet.', when: 'Each month, or before a disposal: up to the month before it.', after: 'The asset’s Finance tab lists the journals; Reverse Finance postings takes them back.' },
    { label: 'Record a disposal / Write off', does: 'Makes a draft disposal of the asset (Write off: scrapped, with no proceeds), or opens the one already being prepared.', when: 'When the asset, or part of it, has been sold, traded in, scrapped, retired, lost or given away. A future date is refused.', after: 'Complete the draft, then someone else approves it.' },
    { label: 'Preview the journal', does: 'Shows the journal the disposal would post, line by line, with its totals and the gain or loss. Nothing is posted.', when: 'On a draft or approved disposal, before approving or posting.', after: 'Change the disposal if a line or warning is not what you expect.' },
    { label: 'Approve', does: 'Approves the disposal. Nobody who started or changed it can, unless alone in the company, when the exception is recorded.', when: 'After checking the figures and the preview.', after: 'It can be posted; Back to draft returns it for changes.' },
    { label: 'Post the disposal to Finance', does: 'Posts one balanced journal in Finance, once, and marks the asset disposed of, written off or, for part of it, depreciated on what is left.', when: 'After approval, with the depreciation posted up to the month before the disposal.', after: 'The posted lines show with Open in Finance; the disposal shows Posted.' },
    { label: 'Make the buyer’s draft invoice', does: 'Makes one draft invoice to the buyer in Finance for the proceeds before tax, on the disposal proceeds account, with the tax code given.', when: 'When Proceeds is Invoice the buyer from here; posting makes it too if it is not made yet.', after: 'Approve and send it in Finance; it carries the tax.' },
    { label: 'Reverse the disposal', does: 'Reverses the disposal’s journal in Finance and puts the asset back as it was; the disposal is approved again.', when: 'When a posted disposal was wrong or did not happen. With several disposals of one asset, the latest first.', after: 'Post it again, change it (Back to draft) or cancel it; with the buyer’s draft invoice made, post it as it is, or void the invoice, cancel it and record it again.' },
  ],
  faqs: [
    {
      q: 'Can you show a disposal with figures?',
      a: 'A panel saw cost 24,000.00 and is depreciated by straight line over 24 months, 1,000.00 a month. Nine months are posted, 9,000.00, so its book value is 15,000.00. It is sold for 16,500.00 before tax, with 300.00 of costs: the gain is 16,500.00 less 300.00 less 15,000.00, which is 1,200.00. The journal debits 790 Less accumulated depreciation 9,000.00 and Disposal proceeds (clearing) 16,500.00, and credits the asset’s cost account 24,000.00, Disposal costs (clearing) 300.00 and Gain on disposal 1,200.00: 25,500.00 on each side. Had it sold for 14,000.00, the loss of 1,300.00 would be debited to Loss on disposal.',
    },
    {
      q: 'Where is the GST or other tax on the sale?',
      a: 'Never in the disposal’s journal. With Invoice the buyer from here, the buyer’s draft invoice in Finance carries the tax code you give, on the disposal proceeds account; approved there, it credits that clearing account with the proceeds and the tax account with the tax, like any sale. With Already recorded in Finance, enter the money received in Finance against the clearing account. The gain or loss is the accounting one, not a tax calculation.',
    },
    {
      q: 'Posting says to post the depreciation up to the end of a month first. Why?',
      a: 'The journal clears the depreciation the asset posted to Finance, so every month before the disposal’s month must be posted. Open the asset, choose Post depreciation to Finance with the last day of the month before the disposal, then post the disposal.',
    },
    {
      q: 'Posting says depreciation is posted for the disposal’s month or after. What do I do?',
      a: 'Depreciation stops at the disposal, so none may be posted for its month or later. On the asset choose Reverse Finance postings with a reason, post the depreciation again up to the month before the disposal, then post the disposal.',
    },
    {
      q: 'Posting says the depreciation in Finance does not agree with its schedule. Why?',
      a: 'The depreciation the asset posted to Finance adds up to a different amount than its schedule says it should. Reverse the asset’s Finance postings, post the depreciation again, then post the disposal.',
    },
    {
      q: 'Posting depreciation says a disposal’s journal was reversed in Finance. What do I do?',
      a: 'A disposal’s journal reversed in Finance itself is put back in BIZOMAT ERP only in the order Reverse the disposal allows. While a later disposal of the asset is posted, or depreciation of what was left after a part is posted from that part’s month on, it stays posted here, and no depreciation or disposal of the asset is posted, so the schedule and the ledger never disagree. The message names what to reverse first: the later disposal (Reverse the disposal), or the asset’s Reverse Finance postings. Once that is done, the disposal is put back and the depreciation can be posted again.',
    },
    {
      q: 'Posting says the asset changed after the disposal was approved. What do I do?',
      a: 'What is posted is what was approved. Another disposal of part of the same asset, posted or reversed since the approval, changes what this one takes, so it is refused, and its preview says so. Choose Back to draft and have it approved again. If the buyer’s draft invoice is made, void it in Finance, cancel the disposal and record it again.',
    },
    {
      q: 'Why can I not approve the disposal?',
      a: 'Nobody who started a disposal or changed its draft can approve it (segregation of duties); a second finance controller or an ERP administrator does. If you are alone in the company you may, and the exception is recorded. Approving also needs the asset’s depreciation posted up to the month before. (see /learn/roles-and-permissions/)',
    },
    {
      q: 'The disposal accounts list has no gain, loss or clearing account. Why?',
      a: 'The starter chart has none. Add them in Finance and Accounting, Accounting, Chart of accounts (for example Disposal proceeds clearing as a current asset, Gain on disposal as other income, Loss on disposal as other expense), then choose them on the Finance postings tab and choose Save. Each list offers only the kinds of account its line can use. (see /learn/finance/)',
    },
    {
      q: 'Why can I not invoice the buyer from the disposal?',
      a: 'Your Finance role must be able to create invoices, and the buyer must be a customer with a Finance customer record (a CRM company linked to Finance in a registered company). Otherwise ask someone who can, or choose Already recorded in Finance and enter the sale there.',
    },
    {
      q: 'Why can I not send an approved disposal back to draft or cancel it?',
      a: 'The buyer’s draft invoice is made in Finance for its figures, and it is not made again. Post the disposal as it is, or void or delete the invoice in Finance, then Cancel the disposal and record it again. Back to draft works too once the invoice is voided, but the disposal cannot then be posted with Invoice the buyer from here.',
    },
    {
      q: 'Can I dispose of part of an asset?',
      a: 'Yes. Give the Share disposed of (%) below 100, for example one of two machines recorded as one asset. That share of the cost, residual value and depreciation is taken out, and from the disposal’s month the asset is depreciated on what is left (Share still held). The last part is disposed of at 100%.',
    },
    {
      q: 'The asset is in another currency than the Finance workspace. How is it posted?',
      a: 'The cost and depreciation are converted at your exchange rate on the asset’s acquisition date, the rate its depreciation used, and the proceeds and costs at your rate on the disposal’s date. Enter the rates in Organisation structure, Exchange rates; without one, posting is refused. The preview and the journal are in the Finance workspace’s currency, and the memo names both rates.',
    },
    {
      q: 'How do I find the disposal’s journal in Finance, and get back?',
      a: 'The disposal’s Finance tab lists its journal; Open these journals in Finance shows only that record’s journals and their reversals. In Finance’s journal list, each journal posted from BIZOMAT ERP reads, under its memo, BIZOMAT ERP and the record (for example Disposal FAD-00001), with a link back to its page.',
    },
  ],
  related: ['finance', 'all-modules', 'roles-and-permissions', 'maintenance', 'reports'],
  notYet: [
    { text: 'Depreciation for part of a month: depreciation is by whole months, none in the month of a disposal.', status: 'planned' },
    { text: 'Tax depreciation and a tax balancing adjustment on a disposal (the gain or loss is the accounting one).', status: 'planned' },
    { text: 'Eliminating the gain on a disposal to another entity of the group in the consolidation (it is posted like any sale).', status: 'planned' },
    { text: 'An example disposal in the example company.', status: 'planned' },
  ],
  keywords: [
    'asset register',
    'depreciation',
    'straight line',
    'diminishing value',
    'book value',
    'written down value',
    'disposal',
    'sale of an asset',
    'trade-in',
    'scrap',
    'write-off',
    'retire an asset',
    'gain on sale',
    'loss on sale',
    'profit on disposal',
    'accumulated depreciation',
    'capital asset',
  ],
  sources: [
    'apps/work/src/shared/erp-objects/defs/core.ts',
    'apps/work/src/shared/erp-objects/roles.ts',
    'apps/work/src/worker/erp/objects/postings.ts',
    'apps/work/src/worker/erp/objects/schedule.ts',
    'apps/work/src/worker/erp/objects/disposals.ts',
    'apps/work/src/worker/erp/objects/journal-links.ts',
    'apps/work/src/client/system/erp/objects/ModuleArea.tsx',
    'apps/work/src/client/system/erp/objects/Postings.tsx',
    'apps/work/src/client/fin/Accounting.tsx',
    'apps/work/test/erp-disposals.test.ts',
    'apps/work/e2e/erp-disposals.spec.ts',
    'docs/erp/postings.md',
  ],
  updated: '2026-11-23',
};

export default guide;
