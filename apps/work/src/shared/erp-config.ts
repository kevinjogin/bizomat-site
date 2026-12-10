// Configure-to-order (catalogue module 63, completed 10 Dec 2026): the options of a base product, the values each option
// may take with what they add to the price and the cost, and the rules between them. A configuration is a choice of one
// value per option; it is checked here (on the server and in the browser alike), priced, and becomes a variant of the
// base product: the same configuration always gives the same variant.

export interface ConfigValue {
  id: string;
  value: string;
  label: string;
  priceDeltaCents: number;
  costDeltaCents: number;
  skuSuffix: string;
  active: boolean;
}

export interface ConfigOption {
  id: string;
  key: string;
  label: string;
  required: boolean;
  values: ConfigValue[];
}

/**
 * A rule between options: when option `ifOption` has value `ifValue`, option `thenOption` must take one of `thenValues`
 * ("requires") or must take none of them ("excludes").
 */
export interface ConfigRule {
  id: string;
  kind: 'requires' | 'excludes';
  ifOption: string;
  ifValue: string;
  thenOption: string;
  thenValues: string[];
  message: string;
}

/** A configuration: option key to value. */
export type Selection = Record<string, string>;

export interface Checked {
  ok: boolean;
  errors: string[];
  /** The selection with blank optional options removed, in option order. */
  clean: Selection;
  priceDeltaCents: number;
  costDeltaCents: number;
  skuSuffix: string;
  /** The values chosen, by their labels, in option order. */
  labels: string[];
}

export const OPTION_KEY_RE = /^[a-z][a-z0-9_]{0,39}$/;
export const VALUE_RE = /^[A-Za-z0-9][A-Za-z0-9 ._/+-]{0,59}$/;

/** Checks a design of options and rules: unique keys and values, rules naming options and values that exist. */
export function checkDesign(options: ConfigOption[], rules: ConfigRule[]): string[] {
  const errors: string[] = [];
  const keys = new Set<string>();
  for (const o of options) {
    if (!OPTION_KEY_RE.test(o.key)) errors.push(`Option key "${o.key}" must start with a letter and use lower-case letters, digits and _`);
    if (keys.has(o.key)) errors.push(`Option "${o.key}" is given twice`);
    keys.add(o.key);
    if (!o.values.length) errors.push(`Option "${o.label || o.key}" needs at least one value`);
    const vals = new Set<string>();
    for (const v of o.values) {
      if (!VALUE_RE.test(v.value)) errors.push(`Value "${v.value}" of "${o.label || o.key}" may use letters, digits, spaces and . _ / + - (up to 60)`);
      if (vals.has(v.value)) errors.push(`Value "${v.value}" is given twice in "${o.label || o.key}"`);
      vals.add(v.value);
    }
  }
  const byKey = new Map(options.map((o) => [o.key, o]));
  for (const r of rules) {
    const a = byKey.get(r.ifOption);
    const b = byKey.get(r.thenOption);
    if (!a || !b) {
      errors.push(`A rule names an option that does not exist (${!a ? r.ifOption : r.thenOption})`);
      continue;
    }
    if (r.ifOption === r.thenOption) errors.push(`A rule on "${a.label}" must point to another option`);
    if (!a.values.some((v) => v.value === r.ifValue)) errors.push(`A rule names "${r.ifValue}", which is not a value of "${a.label}"`);
    if (!r.thenValues.length) errors.push(`A rule on "${a.label}" names no values of "${b.label}"`);
    for (const tv of r.thenValues) if (!b.values.some((v) => v.value === tv)) errors.push(`A rule names "${tv}", which is not a value of "${b.label}"`);
  }
  return errors;
}

/** Checks one configuration against the options and rules, and prices it. */
export function checkSelection(options: ConfigOption[], rules: ConfigRule[], selection: Selection): Checked {
  const errors: string[] = [];
  const clean: Selection = {};
  let price = 0;
  let cost = 0;
  let sku = '';
  const labels: string[] = [];
  const known = new Set(options.map((o) => o.key));
  for (const k of Object.keys(selection)) if (!known.has(k)) errors.push(`"${k}" is not an option of this product`);
  for (const o of options) {
    const chosen = (selection[o.key] ?? '').trim();
    if (!chosen) {
      if (o.required) errors.push(`Choose ${o.label}`);
      continue;
    }
    const v = o.values.find((x) => x.value === chosen);
    if (!v) {
      errors.push(`"${chosen}" is not a value of ${o.label}`);
      continue;
    }
    if (!v.active) {
      errors.push(`${v.label} is no longer offered for ${o.label}`);
      continue;
    }
    clean[o.key] = v.value;
    price += v.priceDeltaCents;
    cost += v.costDeltaCents;
    sku += v.skuSuffix;
    labels.push(v.label);
  }
  const byKey = new Map(options.map((o) => [o.key, o]));
  for (const r of rules) {
    if (clean[r.ifOption] !== r.ifValue) continue;
    const then = clean[r.thenOption];
    const a = byKey.get(r.ifOption);
    const b = byKey.get(r.thenOption);
    const ifLabel = a?.values.find((v) => v.value === r.ifValue)?.label ?? r.ifValue;
    const names = r.thenValues.map((tv) => b?.values.find((v) => v.value === tv)?.label ?? tv).join(' or ');
    if (r.kind === 'requires' && (!then || !r.thenValues.includes(then))) errors.push(r.message || `${ifLabel} needs ${b?.label ?? r.thenOption}: ${names}`);
    if (r.kind === 'excludes' && then && r.thenValues.includes(then)) errors.push(r.message || `${ifLabel} cannot be combined with ${names}`);
  }
  return { ok: errors.length === 0, errors, clean, priceDeltaCents: price, costDeltaCents: cost, skuSuffix: sku, labels };
}

/** The stored form of a configuration, so that the same choice always finds the same variant. */
export function canonical(sel: Selection): string {
  return JSON.stringify(Object.fromEntries(Object.keys(sel).sort().map((k) => [k, sel[k]])));
}
