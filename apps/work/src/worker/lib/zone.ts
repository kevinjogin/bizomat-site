// Time zones by name (IANA, as the browser's Intl gives them): days and times as the person sees them, with each date's
// own offset, so a day at a daylight saving change is 23 or 25 hours long. One home for the reports
// (services/reports/build.ts) and the maintenance lists (maintenance/lists.ts).

/**
 * One formatter per zone and pattern, made once: building an Intl.DateTimeFormat costs far more than using one, and a
 * CSV of thousands of rows formats a time in every cell. Kept to a few zones (a name Intl accepts in many spellings
 * must not grow it without end); throws as Intl does for a zone it does not know.
 */
const FORMATS = new Map<string, Intl.DateTimeFormat>();
const FORMATS_MAX = 64;
function formatter(zone: string, seconds: boolean): Intl.DateTimeFormat {
  const key = `${seconds ? 's' : 'm'}|${zone}`;
  let f = FORMATS.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', ...(seconds ? { second: '2-digit' } : {}) });
    if (FORMATS.size >= FORMATS_MAX) FORMATS.clear();
    FORMATS.set(key, f);
  }
  return f;
}

/** The zone's offset from UTC at an instant, in milliseconds (east of UTC positive); 0 for a zone Intl does not know. */
export function tzOffsetMs(tz: string, utcMs: number): number {
  try {
    const p = formatter(tz, true).formatToParts(utcMs);
    const get = (t: string) => Number(p.find((x) => x.type === t)?.value);
    return Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second')) - Math.floor(utcMs / 1000) * 1000;
  } catch {
    return 0;
  }
}

/** The first millisecond of a calendar day (YYYY-MM-DD) in a time zone. */
export function zonedDayStart(date: string, tz: string): number {
  const guess = Date.parse(`${date}T00:00:00Z`);
  const off = tzOffsetMs(tz, guess);
  let t = guess - off;
  const off2 = tzOffsetMs(tz, t);
  if (off2 !== off) t = guess - off2;
  return t;
}

/** Whether Intl knows the zone's name (an IANA name such as Australia/Sydney). */
export function validZone(name: string | null | undefined): name is string {
  if (!name || name.length > 64) return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: name });
    return true;
  } catch {
    return false;
  }
}

/** A time as 'YYYY-MM-DD HH:MM' in a time zone. */
export function zonedStamp(t: number, zone: string): string {
  const p = formatter(zone, false).formatToParts(t);
  const get = (type: string) => p.find((x) => x.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}`;
}
