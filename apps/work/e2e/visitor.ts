// Every browser test comes from an address of its own, as separate visitors do, so the sign-up limit (10 an address an
// hour, src/worker/routes/auth.ts) is tested as people meet it rather than by the suite's own count of tests; the unit
// tests do the same (test/helpers.ts sends a random CF-Connecting-IP). 198.51.100.0/24 is reserved for documentation. A
// spec that needs one address across its tests (the CRM and Finance specs share one account) sets its own with test.use.
import { test as base } from '@playwright/test';

let n = 0;

export const test = base.extend({
  // Playwright needs the empty pattern for a fixture that depends on no other
  // eslint-disable-next-line no-empty-pattern
  extraHTTPHeaders: async ({}, use, info) => {
    n += 1;
    const ip = `198.51.100.${((info.workerIndex * 97 + n) % 250) + 1}`;
    await use({ 'CF-Connecting-IP': ip, 'X-Forwarded-For': ip });
  },
});

export { expect } from '@playwright/test';
export type { Browser, BrowserContext, Page, Request } from '@playwright/test';
