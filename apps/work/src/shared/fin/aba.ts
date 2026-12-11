// The Australian Direct Entry ("ABA" or "Cemtex") bank file (batch B2, payment runs; docs/finance/payment-runs.md).
// BIZOMAT makes the file; the business uploads it to its own bank's internet banking. BIZOMAT never connects to a bank
// and never sends money. Every record is 120 characters, lines end in CRLF. Pure functions, tested in
// test/fin-payment-runs.test.ts.

export interface AbaHeader {
  /** The bank's three-letter abbreviation, for example CBA, WBC, NAB, ANZ. */
  fiCode: string;
  /** The user name the bank knows the file supplier by (26 characters at most). */
  userName: string;
  /** The six-digit APCA (direct entry) user id the bank issued. */
  apcaId: string;
  /** What the entries are, as the bank statement shows it, for example CREDITORS (12 at most). */
  description: string;
  /** YYYY-MM-DD: the day the bank processes the file. */
  processDate: string;
}

export interface AbaRemitter {
  bsb: string;
  accountNumber: string;
  /** The remitter's name on the payee's statement (16 at most). */
  name: string;
  /** Add a debit from the remitter's own account that balances the file (some banks need it). */
  balancing: boolean;
  /** The account's title for the balancing record. */
  accountTitle: string;
}

export interface AbaPayment {
  bsb: string;
  accountNumber: string;
  accountTitle: string;
  amountCents: number;
  /** What the payee sees on their statement (18 at most), for example the bill's number. */
  reference: string;
}

/** Characters every bank accepts in the file. */
function clean(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 &'()+,\-./]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
const left = (s: string, n: number) => clean(s).slice(0, n).padEnd(n, ' ');
const rightNum = (n: number, w: number) => {
  const s = String(n);
  if (!/^\d+$/.test(s) || s.length > w) throw new Error(`Amount ${n} does not fit the file`);
  return s.padStart(w, '0');
};
const blank = (n: number) => ' '.repeat(n);

export function normaliseBsb(bsb: string): string | null {
  const d = bsb.replace(/[\s-]/g, '');
  return /^\d{6}$/.test(d) ? `${d.slice(0, 3)}-${d.slice(3)}` : null;
}

export function normaliseAccountNumber(n: string): string | null {
  const d = n.replace(/[\s-]/g, '');
  return /^\d{1,9}$/.test(d) ? d : null;
}

/** The first problem with a set of bank details, or null. */
export function bankDetailsProblem(d: { bsb: string; accountNumber: string; accountName: string }): string | null {
  if (!normaliseBsb(d.bsb)) return 'A BSB is six digits, for example 062-000';
  if (!normaliseAccountNumber(d.accountNumber)) return 'An account number is one to nine digits';
  if (!clean(d.accountName)) return 'Enter the account name';
  return null;
}

export function headerProblem(h: Omit<AbaHeader, 'processDate'>): string | null {
  if (!/^[A-Za-z]{3}$/.test(h.fiCode)) return 'The bank code is three letters, for example CBA';
  if (!/^\d{6}$/.test(h.apcaId)) return 'The APCA user id is six digits, as your bank issued it';
  if (!clean(h.userName)) return 'Enter the user name your bank knows you by';
  if (!clean(h.description)) return 'Enter a description, for example CREDITORS';
  return null;
}

/** "Account 123456789" shown as "•••••6789" to people who may not see bank details in full. */
export function maskAccount(n: string): string {
  return n.length <= 3 ? n : `${'•'.repeat(n.length - 3)}${n.slice(-3)}`;
}

function ddmmyy(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}${m}${y.slice(2)}`;
}

/** The file, as text with CRLF line ends. Throws on details that do not fit. */
export function abaFile(h: AbaHeader, r: AbaRemitter, payments: AbaPayment[]): string {
  const rBsb = normaliseBsb(r.bsb);
  const rAcc = normaliseAccountNumber(r.accountNumber);
  if (!rBsb || !rAcc) throw new Error('The paying account’s BSB or account number is not valid');
  if (!payments.length) throw new Error('No payments');
  const lines: string[] = [];
  lines.push(['0', blank(17), '01', left(h.fiCode, 3), blank(7), left(h.userName, 26), rightNum(Number(h.apcaId), 6), left(h.description, 12), ddmmyy(h.processDate), blank(40)].join(''));
  let credit = 0;
  const detail = (bsb: string, acc: string, code: '50' | '13', amount: number, title: string, ref: string) =>
    ['1', bsb, acc.padStart(9, ' '), ' ', code, rightNum(amount, 10), left(title, 32), left(ref, 18), rBsb, rAcc.padStart(9, ' '), left(r.name, 16), '00000000'].join('');
  for (const p of payments) {
    const bsb = normaliseBsb(p.bsb);
    const acc = normaliseAccountNumber(p.accountNumber);
    if (!bsb || !acc) throw new Error(`The bank details for ${p.accountTitle} are not valid`);
    if (!Number.isSafeInteger(p.amountCents) || p.amountCents <= 0) throw new Error('Each payment is more than zero');
    credit += p.amountCents;
    lines.push(detail(bsb, acc, '50', p.amountCents, p.accountTitle, p.reference));
  }
  let debit = 0;
  if (r.balancing) {
    debit = credit;
    lines.push(detail(rBsb, rAcc, '13', credit, r.accountTitle, h.description));
  }
  const count = lines.length - 1;
  lines.push(['7', '999-999', blank(12), rightNum(Math.abs(credit - debit), 10), rightNum(credit, 10), rightNum(debit, 10), blank(24), rightNum(count, 6), blank(40)].join(''));
  for (const l of lines) if (l.length !== 120) throw new Error('A record is not 120 characters');
  return `${lines.join('\r\n')}\r\n`;
}
