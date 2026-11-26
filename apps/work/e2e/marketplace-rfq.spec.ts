import { execFileSync } from 'node:child_process';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { base32Decode, hotp, stepAt } from '../src/worker/platform/totp';

// The request for quotation working model on screen (src/client/system/marketplace/Rfqs.tsx; the rules themselves are
// tested in test/marketplace-journey.test.ts): a buyer drafts a request in the form with a target budget it keeps to
// itself and a note on sharing its documents; the invited supplier sees the note and no budget, and sends a quotation
// with a technical deviation through its form; the buyer's comparison shows the counts, the deviation and its own
// shortlist mark, and after the award and the close it records the order as completed. The Marketplace switches are
// set in the test database only (test data, invented names). Run with `npm run test:e2e:node` (or test:e2e).

const PERSIST = '.wrangler/e2e-state';
const PASSWORD = 'Granite-river-74!';
const unique = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

function sql(command: string) {
  execFileSync('npx', ['wrangler', 'd1', 'execute', 'DB', '--local', '--persist-to', PERSIST, '--command', command], { stdio: 'ignore' });
}

/** A person in a browser of their own, with an address of their own (each sign-up has its own rate limit). */
async function person(browser: Browser, name: string) {
  const ip = `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250) + 1}`;
  const context = await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': ip } });
  const page = await context.newPage();
  const email = `e2e.${unique()}@example.com`;
  await page.goto('/signup');
  await page.getByLabel('Full name').fill(name);
  await page.getByLabel('Work email').fill(email);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/home/);
  const me = (await (await page.request.get('/api/auth/me')).json()) as { csrfToken: string; user: { id: string } };
  const headers = { 'x-csrf-token': me.csrfToken, origin: new URL(page.url()).origin };
  const api = async (method: string, path: string, data?: unknown) => {
    const r = await page.request.fetch(path, { method, data, headers });
    const body = await r.json().catch(() => null);
    if (!r.ok()) throw new Error(`${method} ${path} answered ${r.status()}: ${JSON.stringify(body)}`);
    return body as any;
  };
  return { page, api, email, userId: me.user.id, close: () => context.close() };
}

/** A registered company (moved a week back: requests from companies registered today are held for review). */
async function company(api: (m: string, p: string, d?: unknown) => Promise<any>, name: string) {
  for (;;) {
    const abn = String(10 + Math.floor(Math.random() * 89)) + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');
    const w = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
    const d = abn.split('').map(Number);
    d[0] -= 1;
    if (d.reduce((a, x, i) => a + x * w[i], 0) % 89 !== 0) continue;
    const r = await api('POST', '/api/company/companies', { kind: 'business', name, legalName: `${name} Pty Ltd`, abn, acn: '', email: `accounts.${unique()}@example.com`, phone: '(02) 9876 5432', addressLine1: '12 Example Street', addressLine2: '', suburb: 'Sydney', state: 'NSW', postcode: '2000', website: '' });
    sql(`UPDATE co_companies SET created_at = ${Date.now() - 7 * 86_400_000} WHERE id = '${r.company.id}'`);
    return r.company.id as string;
  }
}

test('a buyer and a supplier work a request for quotation through to a completed order', async ({ browser }) => {
  test.setTimeout(180_000);
  const t = Date.now();
  for (const k of ['marketplace_enabled', 'marketplace_rfq']) sql(`INSERT OR REPLACE INTO feature_flags (key, scope, scope_id, value, reason, updated_by, updated_at) VALUES ('${k}', 'global', '', 'on', 'e2e', 'e2e', ${t})`);
  const mk = (co: string, p = '') => `/api/marketplace/c/${co}${p}`;

  // a supplier, approved by BIZOMAT staff with two-factor sign-in
  const s = await person(browser, 'Rfq Supplier Owner');
  const sco = await company(s.api, 'E2e Precision Works');
  await expect.poll(async () => (await s.page.request.get(mk(sco))).status(), { timeout: 30_000 }).toBe(200);
  await s.api('POST', mk(sco, '/register'), { displayName: 'E2e Precision Works', confirm: true });
  await s.api('PUT', mk(sco, '/profile'), { displayName: 'E2e Precision Works', summary: 'Precision machined parts for industry.', primaryCategoryId: 'machining' });
  await s.api('POST', mk(sco, '/locations'), { kind: 'factory', suburb: 'Wollongong', state: 'NSW', postcode: '2500' });
  await s.api('POST', mk(sco, '/capabilities'), { categoryId: 'cnc-milling', title: '5-axis CNC milling' });
  await s.api('POST', mk(sco, '/submit'), {});
  const staff = await person(browser, 'Rfq Staff Reviewer');
  sql(`INSERT INTO mkt_staff_roles (id, user_id, role, reason, granted_by, granted_at) VALUES ('e2e-${unique()}', '${staff.userId}', 'marketplace_admin', 'e2e grant', NULL, ${t})`);
  const start = await staff.api('POST', '/api/mkt-admin/security/mfa/start', {});
  await staff.api('POST', '/api/mkt-admin/security/mfa/confirm', { code: await hotp(base32Decode(start.secret), stepAt(Date.now())) });
  await staff.api('POST', `/api/mkt-admin/suppliers/${sco}/checks`, { checkType: 'abn_registry', result: 'passed', subject: 'ABN', note: 'Looked up by hand on ABN Lookup' });
  await staff.api('POST', `/api/mkt-admin/suppliers/${sco}/approve`, { note: 'Identity confirmed' });
  const slug = (await s.api('GET', mk(sco))).supplier.slug as string;

  // the buyer drafts the request in the form: a budget kept to itself, and a note on sharing its documents
  const b = await person(browser, 'Rfq Buyer Owner');
  const bco = await company(b.api, 'E2e Buyer Studio');
  await b.page.goto(`/erp/c/${bco}/marketplace/rfqs/new`);
  await b.page.getByLabel('Title').fill('E2e machined brackets');
  await b.page.getByLabel('Replies by').fill(day(14));
  await b.page.getByLabel('Needed by').fill(day(40));
  await b.page.getByLabel('Target budget (optional)').fill('12345.00');
  await b.page.getByLabel('Instructions on sharing the documents (optional)').fill('Drawings are confidential: do not share them outside your business.');
  await b.page.getByLabel('Item 1').fill('Bracket A');
  await b.page.getByLabel('Quantity').fill('200');
  await b.page.getByRole('button', { name: 'Save draft' }).click();
  await expect(b.page).toHaveURL(/\/marketplace\/rfqs\/(?!new$)[^/]+$/);
  const rfqId = b.page.url().split('/').pop()!;
  await expect(b.page.getByText(/Target budget \S*12,345\.00 \(kept to your business\)\./)).toBeVisible();
  await expect(b.page.getByText('Draft', { exact: true })).toHaveCount(1); // the status, not repeated as a stage
  await b.api('PUT', mk(bco, `/rfqs/${rfqId}/suppliers`), { suppliers: [slug] });
  expect((await b.api('POST', mk(bco, `/rfqs/${rfqId}/submit`), {})).rfq.status).toBe('sent');

  // the supplier sees the sharing note and no budget, and quotes with a deviation through its form
  await s.page.goto(`/erp/c/${sco}/marketplace/invitations/${rfqId}`);
  await expect(s.page.getByText('The buyer asks: Drawings are confidential')).toBeVisible();
  await expect(s.page.getByText(/target budget/i)).toHaveCount(0);
  await expect(s.page.locator('body')).not.toContainText('12,345');
  await s.page.getByLabel('Total').fill('9800.00');
  await s.page.getByLabel('Price basis').fill('Total for the lot, ex GST');
  await s.page.getByLabel('Valid until').fill(day(30));
  await s.page.getByLabel('Delivery (days from order)').fill('21');
  await s.page.getByLabel('Technical deviations (optional)').fill('6082-T6 offered in place of 6061-T6');
  await s.page.getByLabel('Unit price: Bracket A').fill('49.00');
  await s.page.getByRole('button', { name: 'Send quotation' }).click();
  await expect(s.page.getByText(/Version 1: \S*9,800\.00/)).toBeVisible();

  // the buyer's comparison: the counts, the deviation, its own shortlist mark
  await b.page.goto(`/erp/c/${bco}/marketplace/rfqs/${rfqId}`);
  await expect(b.page.getByText('1 invited: 1 quoted, 0 declined, 0 still to answer.')).toBeVisible();
  const row = b.page.getByRole('row', { name: /E2e Precision Works/ });
  await expect(row.getByText('6082-T6 offered in place of 6061-T6')).toBeVisible();
  await row.getByRole('button', { name: 'Shortlist' }).click();
  await expect(row.getByText('Shortlisted', { exact: true })).toBeVisible();
  await b.page.screenshot({ path: test.info().outputPath('comparison.png'), fullPage: true });

  // award, close, and the order recorded as completed (for the buyer's own records; nothing is paid here)
  await b.page.getByLabel('Supplier', { exact: true }).selectOption({ label: 'E2e Precision Works' });
  await b.page.getByRole('button', { name: 'Record outcome' }).click();
  await expect(b.page.getByText(/Outcome recorded .*: awarded/)).toBeVisible();
  await b.page.getByRole('button', { name: 'Close the request' }).click();
  await expect(b.page.getByText('Awarded', { exact: true }).first()).toBeVisible();
  await b.page.getByRole('button', { name: 'Record the order as completed' }).click();
  await expect(b.page.getByText(/Order recorded as completed/)).toBeVisible();
  await expect(b.page.getByText('Completed', { exact: true }).first()).toBeVisible();
  await b.page.screenshot({ path: test.info().outputPath('completed.png'), fullPage: true });

  // the supplier never sees the buyer's mark
  await s.page.goto(`/erp/c/${sco}/marketplace/invitations/${rfqId}`);
  await expect(s.page.getByText('Shortlisted', { exact: true })).toHaveCount(0);

  for (const k of ['marketplace_enabled', 'marketplace_rfq']) sql(`DELETE FROM feature_flags WHERE key = '${k}' AND reason = 'e2e'`);
  await Promise.all([s.close(), staff.close(), b.close()]);
});

export type { Page };
