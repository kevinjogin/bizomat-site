// The people avatars (src/client/components/ui/ui.tsx Avatar): white initials on one of AVATAR_COLORS. Each colour must
// give at least 4.5 to 1 with white, the WCAG AA ratio for text (the initials are 11 to 13 px, so the large-text 3 to 1
// does not apply).
import { describe, expect, it } from 'vitest';
import { AVATAR_COLORS, colorFor } from '../src/client/lib/format.ts';

/** The relative luminance of a #rrggbb colour (WCAG 2.x). */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The WCAG contrast ratio of two colours. */
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('avatar colours', () => {
  it('give white initials at least 4.5 to 1 on every colour', () => {
    expect(AVATAR_COLORS.length).toBeGreaterThan(0);
    for (const c of AVATAR_COLORS) {
      expect(c, c).toMatch(/^#[0-9a-f]{6}$/i);
      expect(contrast(c, '#ffffff'), `${c} against white`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('leave out the brand colours', () => {
    for (const brand of ['#0a1f33', '#0f766e', '#14b8a6']) expect(AVATAR_COLORS.map((c) => c.toLowerCase())).not.toContain(brand);
  });

  it('are the only colours an avatar takes', () => {
    for (const id of ['a', 'user-1', 'u_9f8e7d', 'someone@example.com', '']) expect(AVATAR_COLORS).toContain(colorFor(id));
  });

  it('checks contrast as WCAG does', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrast('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
    // The earlier amber failed (about 2.1 to 1), so the check would have caught it.
    expect(contrast('#f5a524', '#ffffff')).toBeLessThan(4.5);
  });
});
