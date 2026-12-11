import type { Guide } from '../types.ts';

const guide: Guide = {
  id: "finance",
  section: "modules",
  title: "Finance and Accounting",
  short: "Finance",
  status: "live",
  what:
    "Finance and Accounting is BIZOMAT's bookkeeping module: personal, household and business workspaces, each with its own double-entry ledger, money accounts, transactions, quotes, invoices, bills, budgets and reports. It records money; it never connects to a bank, takes a payment or lodges anything with the ATO.",
  purpose: [
    "Record money in, money out and transfers, split across categories, with GST where it applies",
    "Import bank statements you download yourself, match each line and reconcile the account",
    "Quote, invoice and credit your customers, and record the payments they make",
    "Record supplier bills, purchase orders and expense claims, with approval",
    "Plan with budgets, savings goals and recurring transactions, invoices and bills",
    "Read profit and loss, balance sheet, cash flow, aged balances and the GST and BAS worksheet",
  ],
  who: [
    "Business owners and bookkeepers",
    "Accountants who keep the books (the Accountant role)",
    "Finance managers who approve records and read the reports",
    "Staff who add receipts, bills and expense claims (the Contributor role)",
    "Individuals and households keeping track of their own money",
  ],
  access: {
    path: ["BIZOMAT ERP", "Finance and Accounting"],
    href: "https://bizomat.ai/erp/finance/",
    label: "Open Finance and Accounting",
    note:
      "The rail opens the Finance workspace of the company you last opened on this computer. The first time, Finance asks you to create a workspace or accept an invitation. Secure links you send customers for quotes and invoices open without signing in.",
  },
  tutorials: [
    {
      id: "create-workspace",
      title: "Create a workspace and set up your accounts",
      outcome: "You have a workspace with its chart of accounts, your bank accounts and their opening balances.",
      needs: "Anyone with a BIZOMAT account can create a workspace and becomes its owner. Changing the chart of accounts needs the Owner, Administrator or Accountant role.",
      steps: [
        {
          title: "Open Finance and Accounting",
          body: "Choose Finance and Accounting in the module rail. If you have no workspace yet, Finance shows Create your first workspace.",
          where: "Create your first workspace",
        },
        {
          title: "Choose the kind",
          body: "Choose Personal for your own money, Household for money shared at home, or Business for a business. The kind decides the starting categories and which sections appear: quotes, invoices, bills and GST are for businesses.",
          where: "Business",
        },
        {
          title: "Name it and choose the year",
          body: "Enter the Workspace name, the Currency and the month the Financial year starts in (July in Australia).",
          where: "Workspace name",
        },
        {
          title: "Business details",
          body: "For a business, add the Legal name and ABN, and tick Registered for GST if the business is registered. Finance records the ABN you type; it does not check it with any register. Choose Create workspace.",
          where: "Create workspace",
        },
        {
          title: "Add your bank accounts and cards",
          body: "Open Bank accounts and choose Add an account. Choose the kind, name it, and enter the balance on a starting date; for a card or loan, enter what is owed.",
          where: "Add an account",
        },
        {
          title: "Adjust the chart of accounts",
          body: "Open Accounting, Chart of accounts (Categories and accounts in a personal or household workspace). Choose Add account to add one with a code and a kind, or under a parent as a sub-category. An account with a zero balance can be archived; one never used can be deleted.",
          where: "Add account",
        },
        {
          title: "Departments and projects",
          body: "In Accounting, Departments and projects, add departments, projects and cost centres. Each line of a transaction, invoice or bill can then carry one, and reports can be filtered by them. A registered company's departments appear here by themselves.",
          where: "Departments and projects",
        },
      ],
      after: "Record your first transactions, or import a bank statement (next tutorial).",
    },
    {
      id: "record-and-reconcile",
      title: "Record transactions and reconcile a bank statement",
      outcome: "The bank account in Finance agrees with the statement from your bank.",
      needs: "A role that can create banking records; importing statements and reconciling need the import and approve rights (Owner, Administrator, Accountant and Finance Manager by default).",
      steps: [
        {
          title: "Record a transaction",
          body: "Open Transactions and choose New transaction. Choose Money out, Money in or Transfer, the account it was Paid from or Paid into, the date, and who it was Paid to or Received from. Choose the category and the amount; in a GST workspace the GST is worked out for each line.",
          where: "New transaction",
        },
        {
          title: "Split or get a suggestion",
          body: "For one payment covering several things, choose Split: add a line. Suggest a category offers a category from your rules or past choices for the same payee; nothing is applied until you choose Use.",
          where: "Suggest a category",
        },
        {
          title: "Save it",
          body: "Save and post records it in the books; Save draft keeps it for later. A contributor in a business sends it with Submit for approval instead. If a similar amount is already recorded nearby, Finance warns you; choose Save anyway if it is not a duplicate.",
          where: "Save and post",
        },
        {
          title: "Import the statement",
          body: "Download a CSV, OFX or QIF statement from your internet banking. In Bank accounts, open the account's Statement and reconcile, then the Import a statement tab. Choose the file; for CSV, check which column is the date, amount, description and reference. Finance shows how many lines are new; lines already imported are skipped. Choose Import and the number of lines.",
          where: "Import a statement",
        },
        {
          title: "Match each line",
          body: "On Statement lines, each line still To match shows any recorded transaction or payment with the same amount and a nearby date: choose Match. For a line not yet in the books, choose Record it, pick the category or the other account of a transfer, tick Remember to make a rule, and choose Record, match and reconcile.",
          where: "Record it",
        },
        {
          title: "Set aside or undo",
          body: "Ignore sets aside a line that does not belong in the books; Unmatch undoes a match made by mistake.",
          where: "Ignore",
        },
        {
          title: "Reconcile",
          body: "On the Reconcile tab, enter the Statement date and the Closing balance on the statement, then choose Record the reconciliation. Finance shows any difference from the books and what is not yet reconciled.",
          where: "Record the reconciliation",
        },
      ],
      after: "Reconciliations lists every reconciliation recorded for the account.",
    },
    {
      id: "quote-and-invoice",
      title: "Quote, invoice and record the payment",
      outcome: "The customer has a quote and an invoice, the invoice is posted to the ledger, and their payment is recorded.",
      needs: "A business workspace and a role that can create sales records. Invoices need no separate approval unless Settings, Approvals and alerts asks for it; then only roles with the approve right (Owner, Administrator, Accountant and Finance Manager by default) post them.",
      steps: [
        {
          title: "Start a quote",
          body: "Open Quotes and choose New quote. Choose the customer, or From the CRM to bill a CRM company as one Finance customer. Set Valid until (30 days unless you change it).",
          where: "New quote",
        },
        {
          title: "Price the lines",
          body: "Add a line for each item with its quantity, unit price and Discount. Tick Optional for extras the customer may take: they are priced but not counted in the total. The preview beside the form is the PDF itself.",
          where: "Optional",
        },
        {
          title: "Send it",
          body: "Get a link gives a secure online link for the customer; Email sends it when BIZOMAT's email is set up; Mark as sent records that you sent it yourself. Each sent version is kept exactly as sent.",
          where: "Get a link",
        },
        {
          title: "Record the answer",
          body: "The customer can accept or decline from the link. If they answer another way, choose Record acceptance or Record a decline.",
          where: "Record acceptance",
        },
        {
          title: "Create the invoice",
          body: "On the accepted quote choose Create invoice, then All of it, or Percentage of the whole quote for a progress invoice, and choose Create the draft invoice. You can also start from Invoices, New invoice.",
          where: "Create the draft invoice",
        },
        {
          title: "Approve the invoice",
          body: "Check the lines, account and GST, then choose Save and approve (post to the ledger), or Approve on a saved draft. If your workspace requires approval for invoices and you may not approve, you see Save and submit for approval instead.",
          where: "Save and approve (post to the ledger)",
        },
        {
          title: "Send the invoice",
          body: "Use Get a link or Email, or PDF to download it and then Mark as sent. In a business registered for GST the PDF is titled Tax invoice. Opening the link never marks the invoice paid.",
          where: "PDF",
        },
        {
          title: "Record the payment",
          body: "When the money arrives, choose Record a payment, enter the Date received, the account it was Received into, the Amount and a Reference, and choose Record payment. A smaller amount records a part payment.",
          where: "Record a payment",
        },
      ],
      after: "The invoice shows Part paid or Paid. To reduce it, choose Credit note on the approved invoice.",
    },
    {
      id: "bills-and-claims",
      title: "Enter supplier bills, purchase orders and expense claims",
      outcome: "What you owe suppliers and staff is recorded, approved and, once paid, closed.",
      needs: "A business workspace and a role that can create purchases. Contributors' records wait for someone with the approve right.",
      steps: [
        {
          title: "Enter a bill",
          body: "Open Bills and choose New bill when a supplier's bill arrives. Choose the supplier, the date, the Due date (it follows the supplier's terms) and the lines with their account and GST.",
          where: "New bill",
        },
        {
          title: "Approve it",
          body: "Choose Save and approve (post to the ledger) to record what you owe. Without the approve right, choose Save and submit for approval: the bill shows Awaiting approval.",
          where: "Save and submit for approval",
        },
        {
          title: "Approve or return",
          body: "Someone with the approve right opens the bill and chooses Approve, or Return for changes with a note, which sends it back to its author as a draft.",
          where: "Return for changes",
        },
        {
          title: "Purchase orders",
          body: "Purchase orders record what you have ordered. Approve the order; when the goods and the bill arrive, choose Convert to bill, which makes a draft bill with the same supplier and lines, dated today.",
          where: "Convert to bill",
        },
        {
          title: "Expense claims",
          body: "Staff record what they paid for the business under Expense claims, with the receipt attached. The claim is approved like a bill.",
          where: "Expense claims",
        },
        {
          title: "Record the payment",
          body: "When you pay the bill or reimburse the claim, choose Record a payment: the Date paid, the account it was Paid from and the Amount. Finance records the payment; you make it from your own bank.",
          where: "Record a payment",
        },
      ],
      after: "Unpaid bills show in Aged payables and on the dashboard.",
    },
    {
      id: "reports-and-gst",
      title: "Run the reports, check GST and close the month",
      outcome: "You have read the period's reports, checked the GST and BAS worksheet and closed the month against changes.",
      needs: "Reports need the reports right (not Contributors by default); closing periods needs the Owner, Administrator or Accountant role.",
      steps: [
        {
          title: "Open Reports",
          body: "Choose Reports. Pick a report, such as Profit and loss, Balance sheet, Cash flow statement, Trial balance, Aged receivables or Budget against actual.",
          where: "Reports",
        },
        {
          title: "Choose what to see",
          body: "Set the dates or the as-at date, a comparison with an earlier period, and filters for department, project or cost centre (and person, in a household).",
        },
        {
          title: "Export or schedule",
          body: "CSV and PDF download the report. Schedule saves it every month or quarter into Documents.",
          where: "Schedule",
        },
        {
          title: "Check the GST settings",
          body: "In a GST-registered business, Settings, Workspace sets the Accounting basis for GST (cash or accrual), the Reporting period and the BAS reporting method.",
          where: "Accounting basis for GST",
        },
        {
          title: "Read the GST and BAS worksheet",
          body: "In Reports, open GST and BAS worksheet for the period. It adds up GST by tax code and the BAS labels in whole dollars. Check it against your records; you or your registered tax or BAS agent lodge the BAS with the ATO. BIZOMAT does not lodge it.",
          where: "GST and BAS worksheet",
        },
        {
          title: "Close the month",
          body: "Open Accounting, Periods and year end, and choose Close beside the month. Nothing can be posted, changed or voided in a closed month; corrections go into a later, open month.",
          where: "Periods and year end",
        },
      ],
      after: "Adjustments go in Accounting, Journals with New manual journal; Post journal works once debits equal credits.",
    },
    {
      id: "close-month-and-year",
      title: "Close a month and the financial year",
      outcome: "Each month of the year closed in order once its open items are dealt with, and the year closed with its profit recorded.",
      needs: "The Lock periods permission (Owner, Administrator or Accountant by default). Anyone who sees Accounting sees the periods.",
      steps: [
        {
          title: "Open the periods",
          body: "Open Accounting, Periods and year end. The twelve months of the financial year show as Open, Partly locked or Closed, each with its open items. Earlier year and Later year move between years.",
          where: "Periods and year end",
        },
        {
          title: "Deal with the open items",
          body: "Open items are money in or out not yet posted, invoices in draft, bills and expense claims in draft or awaiting approval, credit notes in draft and bank statement lines not reconciled, dated in the month. Post, approve, reconcile or redate them.",
          where: "Open items",
        },
        {
          title: "Close the month",
          body: "Choose Close beside a month that has ended. Every earlier open month closes with it. If items are still open, the list shows them and Close anyway closes regardless; add a note if useful.",
          where: "Close",
        },
        {
          title: "Reopen if you must",
          body: "Choose Reopen beside a closed month and say why (at least 10 characters). That month and every later month open again; the reason stays in History and the audit trail.",
          where: "Reopen",
        },
        {
          title: "Close the year",
          body: "Once the financial year has ended, choose Close under Year end. All its months close and the year’s profit is recorded. No closing journal is posted: the balance sheet carries the profit into retained earnings by itself.",
          where: "Year end",
        },
        {
          title: "Reopen a year",
          body: "A closed year stays locked: its months cannot be reopened and the lock date cannot move into it. Choose Reopen under Year end, with a reason, latest closed year first. Its last month opens; reopen earlier months one by one if needed.",
          where: "Reopen",
        },
      ],
      after: "Closing never changes an entry. The lock date under the periods shows how far the books are closed.",
    },
    {
      id: "payment-runs",
      title: "Pay suppliers in a payment run with an ABA bank file",
      outcome: "Approved supplier bills paid together: one bank file uploaded to your bank and each payment recorded on its bill.",
      needs: "Two people: one prepares (creates bills) and one approves (approves bills). Bank file settings need the right to manage workspace settings. Business workspaces only.",
      steps: [
        {
          title: "Record suppliers' bank details",
          body: "On a supplier's page, under Bank details for payments, choose Add bank details and enter the BSB, account number and account name. Someone else who approves bills checks them with the supplier by phone on a number you already hold, then chooses Approve.",
          where: "Bank details for payments",
        },
        {
          title: "Set up the bank file",
          body: "In Payment runs, choose Bank file settings. For the bank account you pay from, enter its BSB and number, your bank's three-letter code, the APCA user id and user name your bank issued for direct entry, and the name suppliers see.",
          where: "Bank file settings",
        },
        {
          title: "Prepare the run",
          body: "Choose New payment run, the account to pay from, the pay date and Bills due by. Tick the approved bills to pay; change an amount to pay part of a bill. Choose Prepare the run.",
          where: "New payment run",
        },
        {
          title: "Have it approved",
          body: "Someone other than the preparer, who approves bills, opens the run and chooses Approve the run. Every supplier in it needs approved bank details.",
          where: "Approve the run",
        },
        {
          title: "Download the file and upload it to your bank",
          body: "Choose Download the ABA file and upload it in your bank's internet banking. Each download is recorded. BIZOMAT never connects to your bank and never sends money.",
          where: "Download the ABA file",
        },
        {
          title: "Record the payments",
          body: "Once the bank has paid, choose Record the payments. Each bill gets its payment, dated the pay date, with the run's number as its reference. Reconcile them against the bank statement in Banking.",
          where: "Record the payments",
        },
      ],
      after: "A run can be cancelled, with a reason, until its payments are recorded. A bill is in one open run at a time.",
    },
    {
      id: "currency-revaluation",
      title: "Revalue accounts held in another currency",
      outcome: "A bank account, card or loan kept in another currency restated in the workspace's currency at month end, with the unrealised exchange gain or loss posted as one journal.",
      needs: "Marking accounts needs the right to change the chart of accounts; posting needs the right to post journals (Owner, Administrator or Accountant by default). Anyone who sees Accounting sees the screen.",
      steps: [
        {
          title: "Open Currency revaluation",
          body: "Open Accounting, Currency revaluation. It lists the accounts held in another currency with their book balance in the workspace's currency at the chosen date.",
          where: "Currency revaluation",
        },
        {
          title: "Mark the accounts",
          body: "Choose Accounts in other currencies and pick the currency beside each bank, cash, card, loan or other asset or liability account kept in another currency. Receivables, payables and GST stay in the workspace's currency. An account's currency is fixed once it has been revalued.",
          where: "Accounts in other currencies",
        },
        {
          title: "Choose the date and rates",
          body: "Set Revalue at, usually the last day of the month. Enter the rate for each currency as the workspace's currency for one unit of it. Where the company keeps its own exchange rates (Organisation structure, Exchange rates), the rate on that date is filled in and named; nothing is fetched from a market.",
          where: "Revalue at",
        },
        {
          title: "Enter the statement balances",
          body: "For each account, type what it holds or owes in its own currency, from the bank or lender's statement. The revalued amount and the gain or loss show at once; the net gain or loss is at the foot.",
          where: "Held or owed in currency",
        },
        {
          title: "Post the revaluation",
          body: "Choose the income or expense account for exchange gains and losses, tick Reverse it on the next day if you want the next revaluation to start from the original amounts, and choose Post revaluation. One balanced journal is posted; a date in a closed month is refused.",
          where: "Post revaluation",
        },
        {
          title: "Check or reverse it",
          body: "Under Revaluations, choose View to see each account's amount, rate and where the rate came from. Reverse posts a journal that undoes it; the original never changes.",
          where: "Revaluations",
        },
      ],
      after: "The journal shows in Accounting, Journals and in every report like any other entry.",
    },
    {
      id: "budget-versions",
      title: "Save, approve and compare budget versions",
      outcome: "A budget's amounts saved as a version, approved by a second person, and compared with the working amounts or reported against actual.",
      needs: "Saving, submitting, approving and restoring versions needs the right to manage budgets (Owner, Administrator, Accountant or Finance Manager by default). Anyone who sees budgets sees the versions and can compare them.",
      steps: [
        {
          title: "Open the budget",
          body: "Open Budgets and choose the budget. Enter the amounts and choose Save budget: a version is a copy of the saved amounts.",
          where: "Budgets",
        },
        {
          title: "Save a version",
          body: "Under Versions, choose Save as version, give it a name such as Original budget and an optional note. It is a draft, and its amounts never change.",
          where: "Save as version",
        },
        {
          title: "Submit it for approval",
          body: "Choose Submit beside the version. People who manage budgets are told it is waiting. You can Withdraw it while it waits.",
          where: "Submit",
        },
        {
          title: "Approve or reject",
          body: "Someone who neither saved nor submitted the version chooses Approve, or Reject with a reason. Approving a version supersedes the one approved before; the person who submitted it is told.",
          where: "Approve",
        },
        {
          title: "Compare and report",
          body: "Choose Compare to see each category's total in any two versions, or a version and the working budget, with the change. Approved against actual opens Budget against actual on the approved version; in Reports, Amounts chooses the working budget or the approved version.",
          where: "Compare",
        },
        {
          title: "Restore a version",
          body: "Restore copies a version's amounts back into the working budget, replacing what is there. Save a version of the working amounts first if you want to keep them.",
          where: "Restore",
        },
      ],
      after: "Approved and submitted versions are kept; a draft or rejected version can be deleted.",
    },
    {
      id: "nz-uk-tax-and-withholding",
      title: "Use New Zealand GST or UK VAT, and record withholding",
      outcome: "Your workspace has the tax codes of its country, a return worksheet for it, and a register of amounts withheld from payments.",
      needs: "Owner, Administrator or Accountant to change the workspace and tax codes; anyone who may view accounting reads the register.",
      steps: [
        {
          title: "Set the country",
          body: "In Settings, Workspace, set Country to New Zealand or United Kingdom before you register for GST or VAT. A business workspace then starts with that country's codes: 15% GST and zero-rated in New Zealand; 20% standard, 5% reduced, zero-rated, exempt and outside the scope in the United Kingdom.",
          where: "Country",
        },
        {
          title: "Check the tax codes",
          body: "Accounting, Tax codes shows each code with the return boxes it counts toward: boxes 5, 6 and 11 of the New Zealand GST return, or boxes 1, 4, 6 and 7 of the UK VAT Return. Change them only if your adviser tells you to.",
          where: "Tax codes",
        },
        {
          title: "Read the return worksheet",
          body: "In Reports, the GST report shows the GST return worksheet (New Zealand, boxes 5 to 15) or the VAT Return worksheet (United Kingdom, boxes 1 to 9) for the period. Adjustments, and the Northern Ireland boxes 2, 8 and 9, are entered by hand on the return. BIZOMAT files nothing with Inland Revenue or HMRC.",
          where: "Reports",
        },
        {
          title: "Record withholding",
          body: "In Accounting, Withholding, record an amount kept back from a payment: the date, who was paid, the kind (no ABN quoted, foreign resident, contractor or other), the gross payment and the rate. The amount withheld is worked out, and the register totals it by kind, with CSV. A wrong entry is voided with a reason, never deleted.",
          where: "Withholding",
        },
      ],
      after: "The withholding register posts nothing to the ledger by itself: record the payment and the amount owed to the tax authority as usual.",
    },
  ],
  buttons: [
    { label: "Save as version", does: "Copies a budget's saved amounts into a new draft version that never changes.", when: "When the amounts are ready to be approved, or before changing an approved budget.", after: "The version can be submitted, compared or restored." },
    { label: "Post revaluation", does: "Restates the accounts held in another currency at the date and rates entered, and posts the difference as an unrealised exchange gain or loss in one journal.", when: "At month end, once the statements in each currency are in.", after: "The journal is in Journals and the reports; it can be reversed the next day or later." },
    { label: "Accounts in other currencies", does: "Marks which bank, cash, card, loan or other asset and liability accounts are kept in another currency.", when: "When you open an account in another currency, before its first revaluation.", after: "The account appears on Currency revaluation; its currency is fixed once revalued." },
    { label: "New payment run", does: "Starts a run of approved supplier bills to pay together from one bank account.", when: "On your regular supplier payment day.", after: "Someone else approves it before the bank file can be made." },
    { label: "Download the ABA file", does: "Makes the bank file of an approved payment run, to upload to your bank.", when: "After the run is approved.", after: "Record the payments once the bank has paid." },
    { label: "Close (month)", does: "Closes a month that has ended, and every earlier open month, after showing what is still open in it.", when: "At month end, once entries are posted and the bank is reconciled.", after: "Nothing can be posted, changed or voided in the closed months." },
    { label: "Close the year", does: "Closes every month of an ended financial year and records its profit.", when: "At year end, when the accounts are final.", after: "The year stays locked until it is reopened with a reason." },
    {
      label: "New transaction",
      does: "Records money in, money out or a transfer between your own accounts.",
      when: "For anything that moved money that is not an invoice or bill payment.",
      after: "Save and post writes a balanced journal; Save draft keeps it unposted.",
    },
    {
      label: "Import a statement",
      does: "Reads a CSV, OFX or QIF file you downloaded from your bank into the account's statement lines.",
      when: "Each time you download a new statement.",
      after: "Lines already imported are skipped. Match or record each new line, then reconcile.",
    },
    {
      label: "Match / Record it / Ignore",
      does: "Links a statement line to a recorded transaction or payment, records a new categorised transaction for it, or sets it aside.",
      when: "On the Statement lines tab, for each line To match.",
      after: "Matched lines count towards the reconciliation; Unmatch undoes a match.",
    },
    {
      label: "Save and approve (post to the ledger)",
      does: "Saves an invoice, bill or expense claim and posts it, recording what is owed.",
      when: "When the document is checked and you may approve it.",
      after: "The document shows Approved. A change later reverses and reposts it.",
    },
    {
      label: "Submit for approval / Approve / Return for changes",
      does: "Sends a draft to an approver; the approver posts it, or returns it to its author with a note.",
      when: "In business workspaces, for records that need approval: transactions, bills and expense claims by default, and invoices when the workspace asks for it.",
      after: "A returned record is a draft again for its author to change.",
    },
    {
      label: "Record a payment",
      does: "Records money already received for an invoice or paid for a bill or claim.",
      when: "When the money arrives in, or leaves, your bank account.",
      after: "The document shows Part paid or Paid. Nothing is charged or sent: Finance does not move money.",
    },
    {
      label: "Get a link / Email / PDF / Mark as sent",
      does: "Shares a quote, invoice or credit note: a secure online link, an email carrying that link, a PDF download, or a note that you sent it yourself.",
      when: "When the document is ready for the customer.",
      after: "Withdraw the link stops it working. Opening a link never marks an invoice paid.",
    },
    {
      label: "Credit note",
      does: "Starts a credit note from an approved invoice with its lines filled in.",
      when: "When you need to reduce or cancel what a customer owes.",
      after: "Approving it posts the reverse of the sale; Apply to an invoice or Record a refund uses the credit.",
    },
    {
      label: "Void",
      does: "Cancels an approved document or posted transaction by reversing its journal.",
      when: "When a record should not have been posted at all.",
      after: "Both entries stay in the books. A document with payments cannot be voided until its payments are voided.",
    },
    {
      label: "Convert to bill",
      does: "Makes a draft bill from an approved purchase order, with the same supplier and lines.",
      when: "When the goods and the supplier's bill arrive.",
      after: "Check the draft against the supplier's invoice, then approve it.",
    },
    {
      label: "Export CSV / CSV / PDF / Schedule",
      does: "Downloads lists and reports as files, or saves a report into Documents every month or quarter.",
      when: "For your accountant, a spreadsheet or your records.",
      after: "Exports need the export right for that area.",
    },
  ],
  faqs: [
    {
      q: "Can a budget be approved, and can I keep earlier versions?",
      a: "Yes. On a budget, Save as version copies its amounts into a version that never changes. Submit it, and someone who neither saved nor submitted it approves or rejects it; approving supersedes the earlier approved version. Compare shows two versions side by side, Restore puts a version's amounts back, and Budget against actual can use the approved version.",
    },
    {
      q: "Can Finance revalue a foreign currency bank account or loan?",
      a: "Yes. In Accounting, Currency revaluation, mark the account with its currency, then at month end enter what it holds or owes in that currency and the rate. The difference from the book balance is posted as an unrealised exchange gain or loss to the income or expense account you choose, optionally reversed the next day. Rates are yours or your company's own exchange rates; BIZOMAT fetches no market rates. Invoices and bills are kept in the workspace's currency, so receivables and payables are not revalued.",
    },
    {
      q: "Can BIZOMAT pay my suppliers?",
      a: "It prepares the payment: a payment run of approved bills, approved by a second person, makes an ABA file that you upload to your own bank's internet banking. BIZOMAT never connects to your bank and never sends money. Once the bank has paid, Record the payments marks each bill paid.",
    },
    {
      q: "Why must someone else approve a supplier's new bank details?",
      a: "Changed bank details are a common way to redirect payments. One person records them and another, who approves bills, approves them after checking with the supplier on a number already held. Only approved details go into a bank file, and people who do not approve bills see the account number masked.",
    },
    {
      q: "How do I close the month or the financial year?",
      a: "In Accounting, Periods and year end, close each month once it has ended; open items in it (drafts, bills awaiting approval, unreconciled bank lines) are shown first. Close the year once it has ended: its months close and its profit is recorded. No closing journal is posted, because the balance sheet carries each year's profit into retained earnings. Reopening needs a reason and is kept in the history.",
    },
    {
      q: "How do I chase overdue invoices?",
      a: "Open Sales, Collections. It lists customers with invoices past their due date, those due for a follow-up first. Choose Record to note a call, email, letter, promise to pay or dispute, with the promised date and the next follow-up date. Nothing is sent to the customer from BIZOMAT; a customer's Statement can be downloaded or printed to send yourself.",
    },
    {
      q: "Does Finance work for New Zealand and the United Kingdom?",
      a: "Yes for tax codes and the return worksheet: set the workspace's Country to New Zealand or United Kingdom and it uses New Zealand GST (the GST return worksheet) or UK VAT (the VAT Return worksheet). BIZOMAT does not file returns with Inland Revenue or HMRC and is not Making Tax Digital software; check the figures with your adviser and file through the authority or compatible software.",
    },
    {
      q: "Can I record tax withheld from a supplier who quotes no ABN?",
      a: "Yes. Accounting, Withholding records the gross payment, the rate and the amount withheld, and totals them by kind. It is a register: it does not post to the ledger by itself, and BIZOMAT reports nothing to the ATO.",
    },
    {
      q: "Can overheads be spread across departments?",
      a: "Yes, in BIZOMAT ERP: Cost allocation spreads what an account (for example Rent) holds in a period without a department across departments by percentage. Someone else approves it, and Post to Finance makes one journal here, with each department's share. Each department must be in Finance.",
    },
    {
      q: "Does Finance connect to my bank?",
      a: "No. It never connects to a bank and never asks for your internet banking password. Download a statement from your bank (CSV, OFX or QIF) and import it.",
    },
    {
      q: "Can I pay a bill or take a card payment in Finance?",
      a: "No. Record a payment notes money you have already received or paid. Finance does not charge cards, send money or collect payments.",
    },
    {
      q: "Can I lodge my BAS or run payroll from Finance?",
      a: "No. The GST and BAS worksheet helps you prepare a BAS; you or your registered tax or BAS agent check it and lodge it with the ATO. Finance does not run payroll. BIZOMAT ERP's Payroll module works out pay runs with the withholding and contribution rates you set, but it is not certified payroll: it has no PAYG withholding tables, makes no payment and reports nothing to the ATO (no Single Touch Payroll).",
    },
    {
      q: "Why can't I see Quotes, Invoices or Bills?",
      a: "They appear only in business workspaces, and only to roles that may view sales or purchases. Personal and household workspaces have transactions, budgets and reports instead. A platform administrator can also switch Finance and Accounting off for a company. (see /learn/roles-and-permissions/)",
    },
    {
      q: "Why does my invoice, bill or transaction say Awaiting approval?",
      a: "In a business workspace, transactions, bills and expense claims need approval by default, and invoices too when Settings, Approvals and alerts says so. Records saved by someone without the approve right (a Contributor, by default) wait for an Owner, Administrator, Accountant or Finance Manager, who opens them and chooses Approve, or Return for changes.",
    },
    {
      q: "Why can't I edit a posted transaction or an approved invoice directly?",
      a: "Posted entries are never changed in place. When you edit, Finance reverses the old entry and posts the new one, so the books keep both. Nothing can be posted, changed or voided on or before the workspace's lock date: put the correction in a later period.",
    },
    {
      q: "Why can't I void an invoice?",
      a: "A document with payments cannot be voided: void its payments first. An invoice with credit applied is voided only after the credit is removed, and nothing dated on or before the lock date can be voided.",
    },
    {
      q: "Can Finance use my CRM customers?",
      a: "Yes, when the business workspace and the CRM organisation belong to the same registered company. From the CRM, beside the customer on a quote or invoice, brings in a CRM company as one Finance customer, never a second record. (see /learn/crm/)",
    },
    {
      q: "Are stock, production and maintenance costs in my ledger?",
      a: "No. Inventory, Manufacturing, Supply Chain and Maintenance record their values in the ERP, and posting them to Finance's ledger is planned. Goods receipts, shipments and returns do create draft bills, invoices and credit notes in Finance for you to approve.",
    },
    {
      q: "Which journals come from BIZOMAT ERP?",
      a: "Depreciation of fixed assets (month by month), disposals of fixed assets (one journal each, with the gain or loss), approved pay runs (one journal each), earned revenue from revenue schedules and cost allocations, when someone whose Finance role may post journals posts them in the ERP. They are manual journals whose memo starts with BIZOMAT ERP, in the accounts chosen on the module's Finance postings tab; they respect the lock date and are corrected by reversing them. In the journal list each one names its ERP record under the memo (for example BIZOMAT ERP: Disposal FAD-00001), with a link back to it. (see /learn/fixed-assets/)",
    },
    {
      q: "Can a workspace use more than one currency?",
      a: "No. Each workspace has one currency, chosen when you create it, so totals are never mixed. A group with entities in several currencies keeps a workspace for each, and BIZOMAT ERP's Consolidation and intercompany module translates them into one consolidated report at the exchange rates you enter.",
    },
  ],
  related: ["crm", "projects", "procurement", "supply-chain", "fixed-assets", "reports", "companies", "roles-and-permissions", "data-management"],
  chain: ["crm", "finance"],
  workflows: ["invoice-to-payment", "deal-to-invoice", "lead-to-customer", "procure-to-pay", "sales-order-to-delivery"],
  notYet: [
    { text: "Bank feeds through an approved provider (none is chosen; Finance never connects to a bank today).", status: "planned" },
    { text: "A BAS module with lodged-period snapshots (lodgement stays with the business or its agent).", status: "planned" },
    { text: "PAYG withholding tables, superannuation payments and Single Touch Payroll (BIZOMAT ERP's Payroll module works out pay runs with the rates you set; it is not certified payroll).", status: "planned" },
    { text: "More than one currency within one workspace (BIZOMAT ERP's Consolidation and intercompany module consolidates several workspaces and converts between them at your exchange rates).", status: "planned" },
    { text: "Posting stock, production and maintenance values from the ERP to the ledger.", status: "planned" },
  ],
  keywords: [
    "accounting",
    "bookkeeping",
    "ledger",
    "general ledger",
    "chart of accounts",
    "accounts receivable",
    "accounts payable",
    "AR",
    "AP",
    "tax invoice",
    "supplier invoice",
    "bill",
    "quote",
    "estimate",
    "credit note",
    "bank reconciliation",
    "bank statement",
    "GST",
    "BAS",
    "profit and loss",
    "P&L",
    "balance sheet",
    "budget",
    "expense claim",
  ],
  sources: [
    "apps/work/src/client/fin/FinApp.tsx",
    "apps/work/src/client/fin/Transactions.tsx",
    "apps/work/src/client/fin/Banking.tsx",
    "apps/work/src/client/fin/Docs.tsx",
    "apps/work/src/client/fin/Sales.tsx",
    "apps/work/src/client/fin/sales-ui.tsx",
    "apps/work/src/client/fin/Accounting.tsx",
    "apps/work/src/client/fin/Reports.tsx",
    "apps/work/src/client/fin/Plan.tsx",
    "apps/work/src/client/fin/Settings.tsx",
    "apps/work/src/client/fin/Team.tsx",
    "apps/work/src/client/fin/Contacts.tsx",
    "apps/work/src/client/fin/ui.tsx",
    "apps/work/src/shared/fin/roles.ts",
    "apps/work/src/worker/fin/sales.ts",
    "apps/work/src/worker/company/links.ts",
    "apps/work/src/client/components/layout/SuiteRail.tsx",
    "docs/finance/README.md",
    "src/data/platform-catalog.ts",
    "src/data/erp-capabilities.ts",
    "apps/work/src/worker/erp/objects/journal-links.ts",
  ],
  updated: "2026-11-22",
};

export default guide;
