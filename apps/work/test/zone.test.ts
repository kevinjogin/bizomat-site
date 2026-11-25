// Time zones by name (src/worker/lib/zone.ts): one formatter per zone, reused for every cell of a CSV, must give each
// zone its own times and each date its own offset.
import { describe, expect, it } from 'vitest';
import { tzOffsetMs, validZone, zonedDayStart, zonedStamp } from '../src/worker/lib/zone';

describe('time zones by name', () => {
  it('keeps zones apart when their formatters are reused, across a daylight saving change', () => {
    const before = Date.UTC(2026, 9, 3, 15, 59); // 01:59 in Sydney, the last minute of standard time
    const after = Date.UTC(2026, 9, 3, 16, 0); // 03:00 in Sydney, daylight saving time
    for (let i = 0; i < 3; i++) {
      expect(zonedStamp(before, 'Australia/Sydney')).toBe('2026-10-04 01:59');
      expect(zonedStamp(before, 'Australia/Perth')).toBe('2026-10-03 23:59');
      expect(zonedStamp(after, 'Australia/Sydney')).toBe('2026-10-04 03:00');
      expect(zonedStamp(after, 'UTC')).toBe('2026-10-03 16:00');
    }
    expect(tzOffsetMs('Australia/Sydney', before)).toBe(10 * 3_600_000);
    expect(tzOffsetMs('Australia/Sydney', after)).toBe(11 * 3_600_000);
    expect(zonedDayStart('2026-10-04', 'Australia/Sydney')).toBe(Date.UTC(2026, 9, 3, 14, 0));
  });

  it('answers 0 for a zone Intl does not know, and stays right after many zones', () => {
    expect(validZone('Nowhere/Atlantis')).toBe(false);
    expect(tzOffsetMs('Nowhere/Atlantis', 0)).toBe(0);
    for (let h = -12; h <= 14; h++) zonedStamp(0, `Etc/GMT${h <= 0 ? '+' : '-'}${Math.abs(h)}`);
    for (let h = -12; h <= 14; h++) zonedStamp(0, `etc/gmt${h <= 0 ? '+' : '-'}${Math.abs(h)}`);
    expect(zonedStamp(0, 'Etc/GMT-10')).toBe('1970-01-01 10:00');
    expect(zonedStamp(0, 'Australia/Sydney')).toBe('1970-01-01 10:00');
  });
});
