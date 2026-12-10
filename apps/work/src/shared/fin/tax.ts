// Australian GST for BIZOMAT Finance: the tax codes a business workspace starts with, the BAS labels each counts
// toward, and the arithmetic. Checked against the ATO's guidance on 13 Nov 2026:
//   * GST is 10%; a GST-inclusive price contains one-eleventh GST;
//   * Simpler BAS (the default for GST turnover under $10 million) reports G1, 1A and 1B; full reporting adds G2, G3,
//     G10 and G11 (ato.gov.au, "GST reporting methods");
//   * G1 total sales and G10/G11 purchases include GST; 1A is GST on sales, 1B GST on purchases.
// The figures help a person prepare a BAS. BIZOMAT does not lodge it, and this is not certified tax software.
//
// New Zealand GST and United Kingdom VAT (catalogue module 19, 10 Dec 2026) work the same way: a workspace's country picks
// its tax regime, which gives the codes it starts with and the return worksheet. Checked on 10 Dec 2026:
//   * New Zealand: GST is 15%; a GST-inclusive amount holds three twenty-thirds GST; the GST return (GST101A) takes total
//     sales and income including GST and zero-rated supplies (box 5), zero-rated supplies (6), and purchases and expenses
//     including GST (11); boxes 7, 8, 10, 12, 14 and 15 follow from them; adjustments (9 and 13) are entered by hand
//     (ird.govt.nz, "Calculating your GST").
//   * United Kingdom: VAT is 20% standard and 5% reduced; the VAT Return has nine boxes: VAT on sales (1), VAT reclaimed
//     on purchases (4), net VAT (5), sales and purchases excluding VAT (6 and 7); boxes 2, 8 and 9 are for trade in goods
//     between Northern Ireland and the EU only (HMRC VAT Notice 700/12).
// BIZOMAT files no return with Inland Revenue or HMRC (it is not Making Tax Digital software) and claims no compliance.

export const BAS_LABELS = {
  G1: 'Total sales (including any GST)',
  G2: 'Export sales',
  G3: 'Other GST-free sales',
  G10: 'Capital purchases (including any GST)',
  G11: 'Non-capital purchases (including any GST)',
  '1A': 'GST on sales',
  '1B': 'GST on purchases',
} as const;
export type BasLabel = keyof typeof BAS_LABELS;
export const BAS_ORDER: BasLabel[] = ['G1', 'G2', 'G3', 'G10', 'G11', '1A', '1B'];
/** Simpler BAS reports only these. */
export const SIMPLER_BAS: BasLabel[] = ['G1', '1A', '1B'];

export type TaxDirection = 'sales' | 'purchases' | 'both';

export interface TaxCodeDef {
  key: string;
  code: string;
  name: string;
  rateBp: number;
  direction: TaxDirection;
  bas: ReturnLabel[];
}

/** Tax codes a business workspace starts with. Each can be renamed or archived, and more added. */
export const DEFAULT_TAX_CODES: TaxCodeDef[] = [
  { key: 'gst_sales', code: 'GST', name: 'GST on income', rateBp: 1000, direction: 'sales', bas: ['G1', '1A'] },
  { key: 'free_sales', code: 'FRE', name: 'GST-free income', rateBp: 0, direction: 'sales', bas: ['G1', 'G3'] },
  { key: 'export', code: 'EXP', name: 'GST-free exports', rateBp: 0, direction: 'sales', bas: ['G1', 'G2'] },
  { key: 'input_sales', code: 'ITS', name: 'Input-taxed income', rateBp: 0, direction: 'sales', bas: ['G1'] },
  { key: 'gst_purchases', code: 'GSTP', name: 'GST on expenses', rateBp: 1000, direction: 'purchases', bas: ['G11', '1B'] },
  { key: 'capital', code: 'CAP', name: 'GST on capital purchases', rateBp: 1000, direction: 'purchases', bas: ['G10', '1B'] },
  { key: 'free_purchases', code: 'FREP', name: 'GST-free expenses', rateBp: 0, direction: 'purchases', bas: ['G11'] },
  { key: 'capital_free', code: 'CAPF', name: 'GST-free capital purchases', rateBp: 0, direction: 'purchases', bas: ['G10'] },
  { key: 'input_purchases', code: 'ITP', name: 'Input-taxed expenses (no GST credit)', rateBp: 0, direction: 'purchases', bas: ['G11'] },
  { key: 'bas_excluded', code: 'BASX', name: 'BAS excluded', rateBp: 0, direction: 'both', bas: [] },
];

export type TaxMode = 'inclusive' | 'exclusive' | 'none';
export const TAX_MODES: TaxMode[] = ['inclusive', 'exclusive', 'none'];
export const TAX_MODE_LABELS: Record<TaxMode, string> = { inclusive: 'Amounts include GST', exclusive: 'Amounts exclude GST', none: 'No GST' };

/** a / b rounded to the nearest whole number, halves away from zero (cents: the ATO rounds to the nearest cent). */
export function divRound(a: bigint, b: bigint): bigint {
  const neg = a < 0n !== b < 0n;
  const x = a < 0n ? -a : a;
  const y = b < 0n ? -b : b;
  const q = (2n * x + y) / (2n * y);
  return neg ? -q : q;
}

/**
 * One amount split into net and tax at a rate (basis points): an inclusive amount holds rate/(1+rate) of tax (1/11
 * at 10%), an exclusive one adds rate on top. Whole cents, rounded once per line.
 */
export function splitTax(amount: number, rateBp: number, mode: TaxMode): { net: number; tax: number; gross: number } {
  if (!Number.isSafeInteger(amount)) throw new Error('Amount must be whole cents');
  if (mode === 'none' || !rateBp) return { net: amount, tax: 0, gross: amount };
  const a = BigInt(amount);
  const r = BigInt(rateBp);
  if (mode === 'inclusive') {
    const tax = Number(divRound(a * r, 10_000n + r));
    return { net: amount - tax, tax, gross: amount };
  }
  const tax = Number(divRound(a * r, 10_000n));
  return { net: amount, tax, gross: amount + tax };
}

/** Whether a tax code may be used on a sale (money in) or a purchase (money out). */
export function codeFits(direction: TaxDirection, use: 'sales' | 'purchases'): boolean {
  return direction === 'both' || direction === use;
}

/** BAS label list as stored (JSON) to a clean list. */
export function basOf(json: string | null | undefined): BasLabel[] {
  try {
    const v = JSON.parse(json ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is BasLabel => typeof x === 'string' && x in BAS_LABELS) : [];
  } catch {
    return [];
  }
}

// ------------------------------------------------------------------ regimes: Australia, New Zealand, United Kingdom

export type TaxRegime = 'AU' | 'NZ' | 'GB';
export const TAX_REGIMES: TaxRegime[] = ['AU', 'NZ', 'GB'];

/** The regime of a workspace from its country (stored as a name or a code); Australia unless it is New Zealand or the UK. */
export function regimeOf(country: string | null | undefined): TaxRegime {
  const c = (country ?? '').trim().toLowerCase().replace(/[.]/g, '');
  if (['nz', 'new zealand', 'aotearoa', 'aotearoa new zealand'].includes(c)) return 'NZ';
  if (['gb', 'uk', 'united kingdom', 'great britain', 'england', 'scotland', 'wales', 'northern ireland', 'united kingdom of great britain and northern ireland'].includes(c)) return 'GB';
  return 'AU';
}

export interface RegimeInfo {
  tax: string; // the tax's name
  returnName: string; // the return the worksheet helps prepare
  authority: string;
  standardRateBp: number;
  currency: string;
}
export const REGIMES: Record<TaxRegime, RegimeInfo> = {
  AU: { tax: 'GST', returnName: 'Business Activity Statement (BAS)', authority: 'the ATO', standardRateBp: 1000, currency: 'AUD' },
  NZ: { tax: 'GST', returnName: 'GST return (GST101A)', authority: 'Inland Revenue', standardRateBp: 1500, currency: 'NZD' },
  GB: { tax: 'VAT', returnName: 'VAT Return', authority: 'HMRC', standardRateBp: 2000, currency: 'GBP' },
};

/** The return labels a tax code can count toward, stored on the code (bas_json): one list for every regime. */
export const NZ_LABELS = {
  NZ5: 'Box 5: total sales and income (including GST and zero-rated supplies)',
  NZ6: 'Box 6: zero-rated supplies included in box 5',
  NZ11: 'Box 11: total purchases and expenses (including GST) with tax invoices',
} as const;
export const GB_LABELS = {
  VAT1: 'Box 1: VAT due on sales and other outputs',
  VAT4: 'Box 4: VAT reclaimed on purchases and other inputs',
  VAT6: 'Box 6: total value of sales and other outputs, excluding VAT',
  VAT7: 'Box 7: total value of purchases and other inputs, excluding VAT',
} as const;
export type ReturnLabel = BasLabel | keyof typeof NZ_LABELS | keyof typeof GB_LABELS;
export const RETURN_LABELS: Record<ReturnLabel, string> = { ...BAS_LABELS, ...NZ_LABELS, ...GB_LABELS };
export const LABELS_BY_REGIME: Record<TaxRegime, ReturnLabel[]> = { AU: BAS_ORDER, NZ: ['NZ5', 'NZ6', 'NZ11'], GB: ['VAT1', 'VAT4', 'VAT6', 'VAT7'] };
export const ALL_RETURN_LABELS: ReturnLabel[] = [...LABELS_BY_REGIME.AU, ...LABELS_BY_REGIME.NZ, ...LABELS_BY_REGIME.GB];

/** What a label adds up: the tax alone, the amount including tax, or the amount excluding tax. */
export function labelMeasure(l: ReturnLabel): 'tax' | 'gross' | 'net' {
  if (l === '1A' || l === '1B' || l === 'VAT1' || l === 'VAT4') return 'tax';
  if (l === 'VAT6' || l === 'VAT7') return 'net';
  return 'gross';
}

/** Return labels as stored (JSON) to a clean list, for any regime. */
export function labelsOf(json: string | null | undefined): ReturnLabel[] {
  try {
    const v = JSON.parse(json ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is ReturnLabel => typeof x === 'string' && x in RETURN_LABELS) : [];
  } catch {
    return [];
  }
}

/**
 * Tax codes a business workspace starts with, by regime. The keys the starting chart of accounts names (gst_sales,
 * gst_purchases, capital, free_purchases, input_sales, input_purchases, bas_excluded) exist in every regime.
 */
export const NZ_TAX_CODES: TaxCodeDef[] = [
  { key: 'gst_sales', code: 'GST', name: 'GST on income (15%)', rateBp: 1500, direction: 'sales', bas: ['NZ5'] },
  { key: 'free_sales', code: 'ZER', name: 'Zero-rated income', rateBp: 0, direction: 'sales', bas: ['NZ5', 'NZ6'] },
  { key: 'input_sales', code: 'EXE', name: 'Exempt income (not on the return)', rateBp: 0, direction: 'sales', bas: [] },
  { key: 'gst_purchases', code: 'GSTP', name: 'GST on expenses (15%)', rateBp: 1500, direction: 'purchases', bas: ['NZ11'] },
  { key: 'capital', code: 'CAP', name: 'GST on capital purchases (15%)', rateBp: 1500, direction: 'purchases', bas: ['NZ11'] },
  { key: 'free_purchases', code: 'NOGP', name: 'Purchases with no GST', rateBp: 0, direction: 'purchases', bas: [] },
  { key: 'input_purchases', code: 'EXEP', name: 'Exempt expenses (no GST credit)', rateBp: 0, direction: 'purchases', bas: [] },
  { key: 'bas_excluded', code: 'NOGST', name: 'Not reported for GST', rateBp: 0, direction: 'both', bas: [] },
];
export const GB_TAX_CODES: TaxCodeDef[] = [
  { key: 'gst_sales', code: 'SR', name: 'Standard rated sales (20%)', rateBp: 2000, direction: 'sales', bas: ['VAT1', 'VAT6'] },
  { key: 'reduced_sales', code: 'RR', name: 'Reduced rate sales (5%)', rateBp: 500, direction: 'sales', bas: ['VAT1', 'VAT6'] },
  { key: 'free_sales', code: 'ZR', name: 'Zero rated sales', rateBp: 0, direction: 'sales', bas: ['VAT6'] },
  { key: 'input_sales', code: 'EX', name: 'Exempt sales', rateBp: 0, direction: 'sales', bas: ['VAT6'] },
  { key: 'gst_purchases', code: 'SRP', name: 'Standard rated purchases (20%)', rateBp: 2000, direction: 'purchases', bas: ['VAT4', 'VAT7'] },
  { key: 'capital', code: 'CAP', name: 'Standard rated capital purchases (20%)', rateBp: 2000, direction: 'purchases', bas: ['VAT4', 'VAT7'] },
  { key: 'reduced_purchases', code: 'RRP', name: 'Reduced rate purchases (5%)', rateBp: 500, direction: 'purchases', bas: ['VAT4', 'VAT7'] },
  { key: 'free_purchases', code: 'ZRP', name: 'Zero rated purchases', rateBp: 0, direction: 'purchases', bas: ['VAT7'] },
  { key: 'input_purchases', code: 'EXP', name: 'Exempt purchases (no VAT to reclaim)', rateBp: 0, direction: 'purchases', bas: ['VAT7'] },
  { key: 'bas_excluded', code: 'OOS', name: 'Outside the scope of VAT', rateBp: 0, direction: 'both', bas: [] },
];
export function defaultTaxCodes(regime: TaxRegime): TaxCodeDef[] {
  return regime === 'NZ' ? NZ_TAX_CODES : regime === 'GB' ? GB_TAX_CODES : DEFAULT_TAX_CODES;
}

/** One code's period totals (cents): net and tax, signed so that sales and purchases are both positive. */
export interface CodeTotals {
  labels: ReturnLabel[];
  net: number;
  tax: number;
}

/** Sums each label over the codes. */
export function sumLabels(codes: CodeTotals[]): Record<ReturnLabel, number> {
  const out = Object.fromEntries(ALL_RETURN_LABELS.map((k) => [k, 0])) as Record<ReturnLabel, number>;
  for (const c of codes) for (const l of c.labels) out[l] += labelMeasure(l) === 'tax' ? c.tax : labelMeasure(l) === 'net' ? c.net : c.net + c.tax;
  return out;
}

export interface ReturnBox {
  box: string;
  label: string;
  cents: number;
  /** Entered by hand on the return (BIZOMAT shows 0). */
  manual?: boolean;
  total?: boolean;
}

/** The fraction of a GST-inclusive amount that is GST, at a rate in basis points: 3/23 at 15%, 1/11 at 10%. */
export function taxFraction(gross: number, rateBp: number): number {
  return Number(divRound(BigInt(gross) * BigInt(rateBp), 10_000n + BigInt(rateBp)));
}

/**
 * New Zealand's GST return from the label sums (cents). Boxes 8 and 12 are three twenty-thirds of boxes 7 and 11, as
 * the return works them out; adjustments (9, 13) are entered by hand.
 */
export function nzReturn(sums: Record<ReturnLabel, number>): { boxes: ReturnBox[]; payable: number } {
  const b5 = sums.NZ5, b6 = sums.NZ6, b7 = b5 - b6, b8 = taxFraction(b7, 1500), b9 = 0, b10 = b8 + b9;
  const b11 = sums.NZ11, b12 = taxFraction(b11, 1500), b13 = 0, b14 = b12 + b13;
  const b15 = b10 - b14;
  return {
    payable: b15,
    boxes: [
      { box: '5', label: 'Total sales and income for the period (including GST and any zero-rated supplies)', cents: b5 },
      { box: '6', label: 'Zero-rated supplies included in box 5', cents: b6 },
      { box: '7', label: 'Box 5 less box 6', cents: b7 },
      { box: '8', label: 'Box 7 multiplied by three, divided by twenty-three', cents: b8 },
      { box: '9', label: 'Adjustments from your calculation sheet', cents: b9, manual: true },
      { box: '10', label: 'Total GST collected on sales and income (box 8 plus box 9)', cents: b10, total: true },
      { box: '11', label: 'Total purchases and expenses (including GST) for which tax invoicing requirements have been met', cents: b11 },
      { box: '12', label: 'Box 11 multiplied by three, divided by twenty-three', cents: b12 },
      { box: '13', label: 'Credit adjustments from your calculation sheet', cents: b13, manual: true },
      { box: '14', label: 'Total GST credit for purchases and expenses (box 12 plus box 13)', cents: b14, total: true },
      { box: '15', label: b15 >= 0 ? 'Difference between box 10 and box 14: GST to pay' : 'Difference between box 10 and box 14: GST refund', cents: Math.abs(b15), total: true },
    ],
  };
}

/** Whole pounds, pence dropped, as boxes 6 to 9 of the VAT Return ask. */
const wholePounds = (cents: number) => Math.trunc(cents / 100) * 100;

/** The United Kingdom's VAT Return from the label sums (cents). Boxes 2, 8 and 9 (Northern Ireland and the EU) are by hand. */
export function gbReturn(sums: Record<ReturnLabel, number>): { boxes: ReturnBox[]; payable: number } {
  const b1 = sums.VAT1, b2 = 0, b3 = b1 + b2, b4 = sums.VAT4, b5 = b3 - b4;
  return {
    payable: b5,
    boxes: [
      { box: '1', label: 'VAT due on sales and other outputs', cents: b1 },
      { box: '2', label: 'VAT due on acquisitions of goods from the EU into Northern Ireland', cents: b2, manual: true },
      { box: '3', label: 'Total VAT due (box 1 plus box 2)', cents: b3, total: true },
      { box: '4', label: 'VAT reclaimed on purchases and other inputs', cents: b4 },
      { box: '5', label: b5 >= 0 ? 'Net VAT to pay (box 3 less box 4)' : 'Net VAT to reclaim (box 4 more than box 3)', cents: Math.abs(b5), total: true },
      { box: '6', label: 'Total value of sales and all other outputs excluding VAT (whole pounds)', cents: wholePounds(sums.VAT6) },
      { box: '7', label: 'Total value of purchases and all other inputs excluding VAT (whole pounds)', cents: wholePounds(sums.VAT7) },
      { box: '8', label: 'Supplies of goods from Northern Ireland to the EU, excluding VAT', cents: 0, manual: true },
      { box: '9', label: 'Acquisitions of goods from the EU into Northern Ireland, excluding VAT', cents: 0, manual: true },
    ],
  };
}

// ------------------------------------------------------------------ withholding

/** Withholding kinds recorded in Finance's withholding register (amounts kept back from a payment for a tax authority). */
export const WITHHOLDING_KINDS = {
  no_abn: 'No ABN quoted (Australia)',
  foreign_resident: 'Foreign resident or non-resident payment',
  contractor: 'Contractor or schedular payment',
  other: 'Other withholding',
} as const;
export type WithholdingKind = keyof typeof WITHHOLDING_KINDS;

/** Withheld amount of a gross payment at a rate (basis points), whole cents rounded half away from zero. */
export function withheld(grossCents: number, rateBp: number): number {
  if (!Number.isSafeInteger(grossCents) || grossCents < 0) throw new Error('Gross must be whole cents, not negative');
  if (!Number.isInteger(rateBp) || rateBp < 0 || rateBp > 10_000) throw new Error('Rate must be 0 to 100%');
  return Number(divRound(BigInt(grossCents) * BigInt(rateBp), 10_000n));
}
