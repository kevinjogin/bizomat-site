// Exchange rates for the modules framework: the company's own rates (Organisation structure, fx_rate records in use),
// never fetched from a market. The rate between two currencies on a date is the latest rate on or before it, entered either
// way round (a rate from A to B, or the inverse of one from B to A).

export interface Rate {
  rate: number;
  /** The record the rate came from, as "FX-00003 on 2026-10-31". */
  source: string;
  date: string;
  inverse: boolean;
}

export async function rateFor(db: D1Database, companyId: string, from: string, to: string, date: string): Promise<Rate | null> {
  if (from === to) return { rate: 1, source: 'same currency', date, inverse: false };
  const rows = await db
    .prepare(
      `SELECT number, json_extract(data_json, '$.fromCurrency') AS f, json_extract(data_json, '$.toCurrency') AS t, CAST(json_extract(data_json, '$.rate') AS REAL) AS r, json_extract(data_json, '$.date') AS d
         FROM erp_objects WHERE company_id = ? AND object = 'fx_rate' AND status = 'active' AND archived_at IS NULL
          AND ((json_extract(data_json, '$.fromCurrency') = ? AND json_extract(data_json, '$.toCurrency') = ?) OR (json_extract(data_json, '$.fromCurrency') = ? AND json_extract(data_json, '$.toCurrency') = ?))
          AND json_extract(data_json, '$.date') <= ?
        ORDER BY json_extract(data_json, '$.date') DESC, (json_extract(data_json, '$.fromCurrency') = ?) DESC, updated_at DESC LIMIT 1`,
    )
    .bind(companyId, from, to, to, from, date, from)
    .first<{ number: string; f: string; t: string; r: number; d: string }>();
  if (!rows || !(rows.r > 0)) return null;
  const inverse = rows.f !== from;
  return { rate: inverse ? 1 / rows.r : rows.r, source: `${rows.number} on ${rows.d}`, date: rows.d, inverse };
}

/** Cents converted at a rate, to the cent. */
export const convert = (cents: number, rate: number) => Math.round(cents * rate);

/** A refusal that says which rate to add. */
export const noRate = (from: string, to: string, date: string) => `Add an exchange rate from ${from} to ${to} dated on or before ${date} (Organisation structure, Exchange rates)`;

/** The day before a YYYY-MM-DD date. */
export const dayBefore = (date: string) => new Date(Date.parse(`${date}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);

/**
 * The average rate over a period (both days counted), weighted by the days each rate was in use: the rate in use on a
 * day is the latest one dated on or before it, as rateFor. Days before the first rate of the pair take the first one.
 * Null when the pair has no rate dated on or before the period's end.
 */
export async function averageRate(db: D1Database, companyId: string, from: string, to: string, start: string, end: string): Promise<Rate | null> {
  if (from === to) return { rate: 1, source: 'same currency', date: end, inverse: false };
  const rows = await db
    .prepare(
      `SELECT number, json_extract(data_json, '$.fromCurrency') AS f, CAST(json_extract(data_json, '$.rate') AS REAL) AS r, json_extract(data_json, '$.date') AS d
         FROM erp_objects WHERE company_id = ? AND object = 'fx_rate' AND status = 'active' AND archived_at IS NULL
          AND ((json_extract(data_json, '$.fromCurrency') = ? AND json_extract(data_json, '$.toCurrency') = ?) OR (json_extract(data_json, '$.fromCurrency') = ? AND json_extract(data_json, '$.toCurrency') = ?))
          AND json_extract(data_json, '$.date') <= ?
        ORDER BY json_extract(data_json, '$.date') ASC, (json_extract(data_json, '$.fromCurrency') = ?) ASC, updated_at ASC`,
    )
    .bind(companyId, from, to, to, from, end, from)
    .all<{ number: string; f: string; r: number; d: string }>();
  // one rate per date: the last in this order wins, as rateFor's first (the direct one, then the latest change)
  const byDate = new Map<string, number>();
  for (const x of rows.results) if (x.r > 0) byDate.set(x.d, x.f === from ? x.r : 1 / x.r);
  const dates = [...byDate.keys()].sort();
  if (!dates.length) return null;
  const DAY = 86_400_000;
  const t0 = Date.parse(`${start}T00:00:00Z`);
  const t1 = Date.parse(`${end}T00:00:00Z`) + DAY;
  let sum = 0;
  for (let i = 0; i < dates.length; i++) {
    // the rate of dates[i] is in use from its date (or the period's start) until the next rate's date (or the period's end)
    const a = i === 0 ? t0 : Math.max(t0, Date.parse(`${dates[i]}T00:00:00Z`));
    const b = i + 1 < dates.length ? Math.min(t1, Date.parse(`${dates[i + 1]}T00:00:00Z`)) : t1;
    if (b > a) sum += byDate.get(dates[i])! * (b - a);
  }
  const used = dates.filter((d, i) => (i + 1 < dates.length ? dates[i + 1] > start : true) && d <= end);
  return { rate: sum / (t1 - t0), source: `average of ${used.length} rate${used.length === 1 ? '' : 's'} from ${start} to ${end}`, date: end, inverse: false };
}
