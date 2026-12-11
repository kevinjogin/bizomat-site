// Units of measure (batch B2 of the Epicor-benchmark plan; docs/erp/units-of-measure.md). Shared by the server and the
// screens. Two kinds of conversion:
//   - standard: units of the same kind convert by a fixed factor (grams to kilograms, millimetres to metres, litres to
//     millilitres, a dozen to each). Built in, the same for every company, never stored.
//   - by product: a pack or a supplier's unit (a box of 12, a roll of 50 metres, a 20 kg bag), recorded per product in
//     the Units of measure module (object 'uom_conversion') and approved by someone else, because it changes how much
//     goes into stock on a receipt.
// A factor always says how many of the product's stock unit are in one of the other unit.

/** The kinds of unit with a fixed factor to their base unit (the first of each list). */
const STANDARD: Record<string, Record<string, number>> = {
  count: { each: 1, pair: 2, dozen: 12, hundred: 100, thousand: 1000 },
  mass: { kg: 1, g: 0.001, mg: 0.000001, t: 1000 },
  length: { m: 1, mm: 0.001, cm: 0.01, km: 1000 },
  area: { m2: 1, cm2: 0.0001, mm2: 0.000001 },
  volume: { l: 1, ml: 0.001, m3: 1000 },
  time: { hour: 1, minute: 1 / 60, day: 24 },
};

/** Other ways people write the same unit. */
const ALIASES: Record<string, string> = {
  ea: 'each', pc: 'each', pcs: 'each', piece: 'each', pieces: 'each', unit: 'each', units: 'each', no: 'each',
  pr: 'pair', pairs: 'pair', doz: 'dozen', dz: 'dozen',
  kilogram: 'kg', kilograms: 'kg', kgs: 'kg', kilo: 'kg', kilos: 'kg',
  gram: 'g', grams: 'g', gm: 'g', milligram: 'mg', milligrams: 'mg',
  tonne: 't', tonnes: 't', ton: 't',
  metre: 'm', metres: 'm', meter: 'm', meters: 'm', lm: 'm',
  millimetre: 'mm', millimetres: 'mm', millimeter: 'mm', millimeters: 'mm',
  centimetre: 'cm', centimetres: 'cm', centimeter: 'cm', centimeters: 'cm',
  kilometre: 'km', kilometres: 'km', kilometer: 'km', kilometers: 'km',
  'm²': 'm2', sqm: 'm2', 'sq m': 'm2', 'square metre': 'm2', 'square metres': 'm2',
  'cm²': 'cm2', 'mm²': 'mm2',
  litre: 'l', litres: 'l', liter: 'l', liters: 'l', ltr: 'l',
  millilitre: 'ml', millilitres: 'ml', milliliter: 'ml', milliliters: 'ml',
  'm³': 'm3', 'cubic metre': 'm3', 'cubic metres': 'm3',
  hr: 'hour', hrs: 'hour', hours: 'hour', h: 'hour', min: 'minute', mins: 'minute', minutes: 'minute', days: 'day',
};

/** A unit as compared: trimmed, lower case, single spaces, the common aliases folded into one name. */
export function normUnit(u: string | null | undefined): string {
  const s = String(u ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  return ALIASES[s] ?? s;
}

/** The kind of a standard unit ('mass', 'length'...), or null for a unit with no fixed factor (box, roll, bag). */
export function unitKind(u: string): string | null {
  const n = normUnit(u);
  for (const [kind, units] of Object.entries(STANDARD)) if (n in units) return kind;
  return null;
}

/** How many `to` are in one `from` when both are standard units of the same kind; null otherwise. */
export function standardFactor(from: string, to: string): number | null {
  const f = normUnit(from);
  const t = normUnit(to);
  if (f === t) return 1;
  for (const units of Object.values(STANDARD)) if (f in units && t in units) return clean(units[f] / units[t]);
  return null;
}

/** The standard units, by kind, for pickers and the Knowledge Centre. */
export const STANDARD_UNITS: { kind: string; units: string[] }[] = Object.entries(STANDARD).map(([kind, units]) => ({ kind, units: Object.keys(units) }));

/** Floating-point noise taken off (0.001 / 0.000001 is 1000, not 999.9999999999999). */
export function clean(n: number): number {
  return Number(n.toPrecision(12));
}

/** A quantity in another unit, rounded to six decimals as stock quantities are. */
export function convertQty(qty: number, factor: number): number {
  return Math.round(qty * factor * 1e6) / 1e6;
}

export type FactorSource = 'same' | 'standard' | 'product' | 'none';

export interface UnitFactor {
  /** How many of the stock unit in one of the unit asked about (1 when unknown). */
  factor: number;
  source: FactorSource;
  stockUnit: string;
}

/** Works out a factor from the product's stock unit and its own conversions (unit -> factor, normalised keys). */
export function factorFor(unit: string, stockUnit: string, productConversions: ReadonlyMap<string, number>): UnitFactor {
  const u = normUnit(unit);
  const s = normUnit(stockUnit);
  if (!u || u === s) return { factor: 1, source: 'same', stockUnit };
  const own = productConversions.get(u);
  if (own && own > 0) return { factor: own, source: 'product', stockUnit };
  const std = standardFactor(u, s);
  if (std !== null) return { factor: std, source: 'standard', stockUnit };
  return { factor: 1, source: 'none', stockUnit };
}

/** "1 box = 12 each" */
export function describeFactor(unit: string, f: UnitFactor): string {
  return `1 ${unit.trim()} = ${trimNum(f.factor)} ${f.stockUnit}`;
}

export function trimNum(n: number): string {
  return String(clean(n));
}
