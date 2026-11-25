import { execFileSync } from 'node:child_process';
import { expect, test as base, type Browser, type BrowserContext, type Page } from './visitor';

// Maintenance screens for people who use a keyboard or a screen reader (the field release's accessibility fixes):
// dialogs, pickers, the alerts panel, results that take the focus, live regions that exist before their text, names
// that carry the item they belong to, focus rings in forced colours, underlined links, "Skip to content", heading
// levels, the job card's landmarks, the company switcher's name and the avatar colours' checks (test-node). One account
// and its example company (invented data) serve every test, in order. Run with `npm run test:e2e:node` (or test:e2e).

const password = 'e2e-Password-123!';
const unique = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

let state: Awaited<ReturnType<BrowserContext['storageState']>>;
let co = '';
let userId = '';

/** Each test in a new tab signed in as the one account. */
const test = base.extend<{ page: Page }>({
  page: async ({ browser }: { browser: Browser }, use) => {
    const ctx = await browser.newContext({ storageState: state });
    const page = await ctx.newPage();
    await use(page);
    await ctx.close();
  },
});
test.describe.configure({ mode: 'serial' });

/** A call to the app's API from the page (same origin, with the session's CSRF token). */
async function api<T = any>(page: Page, method: string, path: string, body?: unknown): Promise<T> {
  return page.evaluate(
    async ({ method, path, body }) => {
      const me = await (await fetch('/api/auth/me')).json();
      const r = await fetch(path, { method, headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': me.csrfToken ?? '' }, body: body === undefined ? undefined : JSON.stringify(body) });
      const text = await r.text();
      if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${text}`);
      return text ? JSON.parse(text) : null;
    },
    { method, path, body },
  );
}

const mt = (path = '') => `/api/maintenance/c/${co}${path}`;
const screen = (path = '') => `/erp/c/${co}/maintenance${path}`;
const key = () => `k-e2e-${unique()}`;

/** Where playwright.config.ts keeps wrangler dev's local data (the Node run's stand-in npx ignores it). */
const PERSIST = '.wrangler/e2e-state';

/** SQL on the app's database (test-node/e2e/bin/npx applies it to the Node server's; on wrangler dev, Miniflare's D1). */
function sql(command: string) {
  execFileSync('npx', ['wrangler', 'd1', 'execute', 'DB', '--local', '--persist-to', PERSIST, '--command', command], { stdio: 'pipe' });
}

/** What has the focus, as a test reads it. */
const active = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    return { tag: el?.tagName ?? '', id: el?.id ?? '', cls: el?.className ?? '', text: (el?.textContent ?? '').trim(), name: el?.getAttribute('aria-label') ?? '', inDialog: !!el?.closest('[role="dialog"]'), inMain: !!el?.closest('#main') };
  });

async function workOrder(page: Page, number: string): Promise<{ id: string; assetId: string }> {
  const { workOrders } = await api<{ workOrders: { id: string; number: string; assetId: string }[] }>(page, 'GET', mt('/work-orders?limit=50&status=all'));
  const w = workOrders.find((x) => x.number === number);
  if (!w) throw new Error(`no work order ${number}`);
  return w;
}

async function assetId(page: Page, number: string): Promise<string> {
  const { assets } = await api<{ assets: { id: string; number: string }[] }>(page, 'GET', mt(`/assets?limit=20&q=${encodeURIComponent(number)}`));
  const a = assets.find((x) => x.number === number);
  if (!a) throw new Error(`no asset ${number}`);
  return a.id;
}

test.beforeAll(async ({ browser }) => {
  test.setTimeout(180_000);
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto('/signup');
  await page.getByLabel('Full name').fill('Access Test');
  await page.getByLabel('Work email').fill(`e2e.${unique()}@example.com`);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/w\/[^/]+\/home/);
  // The example company is made on the first visit to the ERP, its maintenance records last.
  await page.goto('/erp/');
  await expect
    .poll(async () => {
      const r = await page.request.get('/api/system/me');
      const companies = r.ok() ? ((await r.json()) as { companies: { id: string; kind: string }[] }).companies : [];
      co = companies.find((c) => c.kind === 'demo')?.id ?? '';
      return !!co;
    }, { timeout: 60_000 })
    .toBe(true);
  await expect
    .poll(async () => {
      const r = await page.request.get(`/api/maintenance/c/${co}/work-orders?limit=50&status=all`);
      return r.ok() ? ((await r.json()) as { workOrders: unknown[] }).workOrders.length : 0;
    }, { timeout: 90_000 })
    .toBeGreaterThanOrEqual(6);
  userId = ((await (await page.request.get('/api/auth/me')).json()) as { user: { id: string } }).user.id;
  state = await ctx.storageState();
  await ctx.close();
});

// ------------------------------------------------------------------ MT-A11Y-01+05, 03+04, 06: Report a fault

test('Report a fault: the focus goes in, stays in, and comes back to the button that opened it', async ({ page }) => {
  await page.goto(screen());
  await expect(page.locator('#main h1')).toContainText('Maintenance');
  await page.locator('.suite-fault').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[role="dialog"] #mtr-desc')).toBeVisible();
  expect((await active(page)).inDialog).toBe(true);
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab');
    expect((await active(page)).inDialog, `after ${i + 1} Tabs`).toBe(true);
  }
  // Escape without sending: the focus is back on the rail's button. (From the description: in the asset search an open
  // list would take the first Escape.)
  await page.locator('#mtr-desc').focus();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.suite-fault')).toBeFocused();
});

test('Report a fault: Escape in the asset search closes its list, not the dialog', async ({ page }) => {
  await page.goto(screen());
  await page.locator('.suite-fault').click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('#mtr-desc').fill('Guard rail loose at the cutting line');
  await dialog.locator('#mtr-asset').focus();
  await expect(dialog.locator('#mtr-asset')).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('#mtr-asset')).toHaveAttribute('aria-expanded', 'false');
  await expect(dialog.locator('#mtr-asset')).toBeFocused();
  await expect(dialog.locator('#mtr-desc')).toHaveValue('Guard rail loose at the cutting line');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('Report a fault: once sent, the focus is on the message inside the dialog; Report another goes back to the form', async ({ page }) => {
  await page.goto(screen());
  await page.locator('.suite-fault').click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('#mtr-desc').fill('Light flickering over the press brake');
  await dialog.getByRole('button', { name: 'Send the request' }).click();
  const sent = dialog.getByRole('status').filter({ hasText: /Request .* sent/ });
  await expect(sent).toBeVisible();
  await expect(sent).toBeFocused();
  await dialog.getByRole('button', { name: 'Report another' }).click();
  await expect(dialog.locator('#mtr-desc')).toBeFocused();
});

// ------------------------------------------------------------------ MT-A11Y-03+04, 16: the asset picker

test('the asset picker is a combobox that says what it found and keeps the focus', async ({ page }) => {
  await page.goto(screen('/requests/new'));
  const input = page.locator('#mtr-asset');
  await input.fill('MC-0104');
  await expect(page.locator('[role="combobox"][aria-expanded="true"]#mtr-asset')).toBeVisible();
  // Once the search has run for what was typed (it waits for the typing to stop).
  await expect(page.locator('.mt-picker-list button').first()).toContainText('MC-0104');
  await expect(page.locator('.mt-picker [role="status"]')).toHaveText(/\d+ assets? found/);
  // The arrow keys, as a combobox's: Down to the first result, Up from it back to the search.
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.mt-picker-list button').first()).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(input).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  const picked = await active(page);
  expect(picked.tag).toBe('BUTTON');
  expect(picked.name).toMatch(/^Change asset \(now MC-0104/);
  await page.keyboard.press('Enter');
  await expect(page.locator('#mtr-asset')).toBeFocused();
  expect(await page.locator('#mtr-asset').evaluate((el) => el.tagName)).toBe('INPUT');
});

test('a picker result shows its focus ring inside the list', async ({ page }) => {
  await page.goto(screen('/requests/new'));
  await page.locator('#mtr-asset').fill('MC-0104-CH');
  await expect(page.locator('.mt-picker [role="status"]')).toHaveText('1 asset found');
  await page.keyboard.press('Tab');
  const shadow = await page.evaluate(() => getComputedStyle(document.activeElement as HTMLElement).boxShadow);
  expect(shadow).toContain('inset');
});

test('the duplicate warning: one short sentence in a region that was there before, the box of links is not live', async ({ page }) => {
  await page.goto(screen('/requests/new'));
  await expect(page.locator('#mtr-dup-status')).toHaveText('');
  await page.locator('#mtr-asset').fill('MC-0107');
  await page.getByRole('button', { name: /MC-0107/ }).first().click();
  await expect(page.locator('.warn-box')).toBeVisible();
  await expect(page.locator('.warn-box')).not.toHaveAttribute('role', 'status');
  await expect(page.locator('#mtr-dup-status')).toHaveText(/^MC-0107 already has \d+ open (request|work order)/);
});

// ------------------------------------------------------------------ MT-A11Y-19: empty lists (before any work order is overdue)

test('an empty list says so in a heading under the section’s own heading', async ({ page }) => {
  await page.goto(screen('/work-orders?view=overdue'));
  await expect(page.getByRole('heading', { level: 3, name: 'No work orders here' })).toBeVisible();
  const headings = await page.locator('#main').evaluate((m) => [...m.querySelectorAll('h1, h2, h3, h4')].map((h) => `${h.tagName}:${h.textContent?.trim()}`));
  expect(headings.slice(0, 3)).toEqual(['H1:Maintenance', 'H2:Work orders', 'H3:No work orders here']);
});

test('a list under its own page heading keeps its empty state a level below it (before any stocktake)', async ({ page }) => {
  await page.goto(screen('/stocktakes'));
  await expect(page.getByRole('heading', { level: 2, name: 'Stocktakes' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: 'No stocktakes' })).toBeVisible();
});

// ------------------------------------------------------------------ MT-A11Y-01+05: completing a work order from the keyboard

test('on hold and completed from the keyboard, the focus lands on the record’s title', async ({ page }) => {
  const w = await (async () => {
    await page.goto(screen());
    return workOrder(page, 'WO-00002');
  })();
  await page.goto(screen(`/work-orders/${w.id}`));
  const title = page.locator('h2.mt-title');
  await expect(title).toHaveText('WO-00002');
  // Escape without saving: back to the button that opened the dialog.
  await page.getByRole('button', { name: 'Put on hold' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Put on hold' })).toBeFocused();
  // On hold: the button that opened the dialog is replaced by Resume, so the focus goes to the title.
  await page.keyboard.press('Enter');
  await page.keyboard.type('Waiting for a hose');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Put on hold' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible();
  await expect(title).toBeFocused();
  // Completed: the section with the Complete button goes, the focus goes to the title (never to the page's body).
  await page.getByRole('button', { name: 'Complete', exact: true }).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.type('Hydraulics checked, no leaks.');
  await page.getByRole('dialog').getByRole('button', { name: 'Complete', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.mt-locked')).toBeVisible();
  await expect(title).toBeFocused();
  expect((await active(page)).tag).not.toBe('BODY');
});

// ------------------------------------------------------------------ MT-A11Y-02, 13, 11+12: the alerts panel

test('the alerts panel takes the focus, moves with the arrows, says which are unread and gives the focus back', async ({ page }) => {
  await page.goto(screen());
  const wo = await workOrder(page, 'WO-00001');
  const now = Date.now();
  for (const [i, title] of ['WO-00001 was given to you', 'Request REQ-00001 needs approval'].entries()) {
    sql(`INSERT INTO erp_alerts (id, company_id, user_id, kind, title, body, link, dedupe_key, created_at) VALUES ('e2e-alert-${unique()}', '${co}', '${userId}', 'assigned', '${title}', 'Example alert for the test', '/c/${co}/maintenance/work-orders/${wo.id}', 'e2e:${unique()}', ${now - i * 60_000})`);
  }
  await page.reload();
  const bell = page.locator('button[aria-label^="Alerts"]');
  await expect(bell).toHaveAttribute('aria-label', 'Alerts, 2 unread');
  await bell.focus();
  await page.keyboard.press('Enter');
  const panel = page.locator('.popover[aria-label="Alerts"]');
  await expect(panel).toBeVisible();
  await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('.popover[aria-label="Alerts"]'))).toBe(true);
  await expect(bell).toHaveAttribute('aria-controls', 'erp-alerts-panel');
  const alerts = panel.locator('.crm-notif');
  await expect(alerts).toHaveCount(2);
  await expect(panel.getByRole('button', { name: /^Unread: WO-00001 was given to you/ })).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(alerts.nth(0)).toBeFocused();
  expect(await alerts.nth(0).evaluate((el) => getComputedStyle(el).boxShadow)).toContain('inset');
  await page.keyboard.press('ArrowDown');
  await expect(alerts.nth(1)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(alerts.nth(0)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(bell).toBeFocused();
  // Tab leaves the panel as if it sat straight after the bell: Shift+Tab from its first control goes back to the bell,
  // Tab from its last goes on to what follows the bell, and the panel closes either way.
  await page.keyboard.press('Enter');
  await expect(panel.getByRole('button', { name: 'Mark all read' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(panel).toHaveCount(0);
  await expect(bell).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(panel).toBeVisible();
  await alerts.nth(1).focus();
  await page.keyboard.press('Tab');
  await expect(panel).toHaveCount(0);
  expect(await bell.evaluate((b) => {
    const at = document.activeElement;
    return !!at && at !== b && at !== document.body && !!(b.compareDocumentPosition(at) & Node.DOCUMENT_POSITION_FOLLOWING) && !at.closest('.popover');
  })).toBe(true);
});

// ------------------------------------------------------------------ MT-A11Y-06, 07+08: the prestart

test('the prestart names each field with its item, and the result takes the focus', async ({ page }) => {
  await page.goto(screen());
  const laser = await assetId(page, 'MC-0104');
  await page.goto(screen(`/prestart/${laser}`));
  const gas = page.getByLabel(/Assist gas pressure/);
  await expect(gas).toHaveCount(1);
  expect(await gas.evaluate((el) => (el as HTMLInputElement).type)).toBe('number');
  const stop = page.getByRole('group', { name: 'Emergency stop works' });
  await stop.getByRole('button', { name: 'Fail' }).click();
  await expect(page.getByLabel(/What is wrong with Emergency stop works/)).toHaveCount(1);
  await stop.getByRole('button', { name: 'Pass' }).click();
  await page.getByRole('group', { name: 'Work area clear of offcuts' }).getByRole('button', { name: 'Pass' }).click();
  await gas.fill('10');
  await page.getByRole('button', { name: 'Send the check' }).click();
  const heading = page.getByRole('heading', { name: 'Prestart check passed' });
  await expect(heading).toBeVisible();
  await expect(heading).toBeFocused();
  await expect(page.locator('.mt-result[aria-live]')).toHaveCount(0);
});

// ------------------------------------------------------------------ MT-A11Y-06, 10, 14: an inspection round

test('a round: no empty header, full names, an underlined link, and the result takes the focus', async ({ page }) => {
  await page.goto(screen());
  const laser = await assetId(page, 'MC-0104');
  const { templates } = await api<{ templates: { id: string; name: string }[] }>(page, 'GET', mt('/inspection-templates'));
  const tpl = templates.find((t) => t.name === 'Weekly machine guard round')!;
  const made = await api<{ workOrder: { id: string } }>(page, 'POST', mt('/inspection-rounds'), { templateId: tpl.id, assets: [{ assetId: laser }], assignedTo: userId, priority: 'medium', requestKey: key() });
  const round = await api<{ lines: { id: string }[] }>(page, 'GET', mt(`/work-orders/${made.workOrder.id}/round`));
  await page.goto(screen(`/rounds/${made.workOrder.id}`));
  await expect(page.getByRole('link', { name: 'Open MC-0104' })).toBeVisible();
  const emptyHeaders = await page.locator('#main th').evaluateAll((ths) => ths.filter((th) => !(th.textContent ?? '').trim()).length);
  expect(emptyHeaders).toBe(0);
  // The round's link in the asset's header is underlined, in the light theme and the dark one.
  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => localStorage.setItem('bizomat-theme', t), theme);
    await page.goto(screen(`/rounds/${made.workOrder.id}/lines/${round.lines[0].id}`));
    const link = page.locator('#main p.small a').first();
    await expect(link).toBeVisible();
    expect(await link.evaluate((el) => getComputedStyle(el).textDecorationLine), theme).toBe('underline');
  }
  await page.evaluate(() => localStorage.removeItem('bizomat-theme'));
  for (const item of ['Guards fitted and undamaged', 'Emergency stop tested', 'Warning labels readable']) {
    await page.getByRole('group', { name: item }).getByRole('button', { name: 'Pass' }).click();
  }
  await page.getByRole('button', { name: 'Complete this asset' }).click();
  const heading = page.getByRole('heading', { name: 'Passed: every item' });
  await expect(heading).toBeVisible();
  await expect(heading).toBeFocused();
});

// ------------------------------------------------------------------ MT-A11Y-07+08, 09: readings

test('readings: every checkbox named with its meter, warnings tied to their input, results not live', async ({ page }) => {
  await page.goto(screen('/readings'));
  // (The browser may put a space before the colon: the meter's name is in a visually hidden span.)
  const resets = page.getByRole('checkbox', { name: /^Reset or replaced ?: .+ on / });
  await expect(resets.first()).toBeVisible();
  const names = await resets.evaluateAll((els) => els.map((el) => el.closest('label')?.textContent?.trim() ?? ''));
  expect(new Set(names).size).toBe(names.length);
  const coolant = page.getByLabel('New reading of Coolant temperature on MC-0104-CH');
  await coolant.fill('40');
  const described = await coolant.evaluate((el) => (el.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent?.trim() ?? ''));
  expect(described).toContain('Outside 15 to 25');
  expect(await coolant.getAttribute('aria-invalid')).toBeNull();
  await expect(page.locator('tbody [aria-live]')).toHaveCount(0);
});

// ------------------------------------------------------------------ MT-A11Y-07+08: settings

test('settings: no checkbox is named only Yes or No', async ({ page }) => {
  await page.goto(screen('/settings'));
  await expect(page.getByRole('heading', { name: 'Maintenance stores' })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: /is a maintenance store$/ }).first()).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Yes', exact: true })).toHaveCount(0);
  await expect(page.getByRole('checkbox', { name: 'No', exact: true })).toHaveCount(0);
});

// ------------------------------------------------------------------ MT-A11Y-17: stocktakes

test('a stocktake says which count was saved', async ({ page }) => {
  await page.goto(screen());
  const { stores } = await api<{ stores: { id: string; code: string }[] }>(page, 'GET', mt('/stocktakes'));
  const made = await api<{ id?: string; stocktake?: { id: string } }>(page, 'POST', mt('/stocktakes'), { warehouseId: stores[0].id, kind: 'stocktake' });
  const id = made.stocktake?.id ?? made.id;
  await page.goto(screen(`/stocktakes/${id}`));
  const box = page.getByRole('spinbutton', { name: /^Counted / }).first();
  const product = ((await box.getAttribute('aria-label')) ?? '').split(' ')[1];
  await box.fill('30');
  await box.blur();
  await expect(page.getByRole('main').getByRole('status').filter({ hasText: product })).toHaveText(new RegExp(`^${product} at .* counted 30\\. \\d+ of \\d+ counted\\.$`));
});

// ------------------------------------------------------------------ MT-A11Y-16: recording work done

test('record work: the sign-off message has its region before its text, and the name points at it', async ({ page }) => {
  await page.goto(screen('/work-orders/record'));
  const status = page.locator('#mtd-sign-problem');
  await expect(status).toHaveAttribute('role', 'status');
  await expect(status).toHaveText('');
  await page.locator('#mtd-sign-name').fill('Sam Example');
  await expect(status).toHaveText(/^Draw the signature/);
  expect((await page.locator('#mtd-sign-name').getAttribute('aria-describedby'))?.split(' ')).toContain('mtd-sign-problem');
});

// ------------------------------------------------------------------ MT-A11Y-10+18+21+27, 11+12: a work order's parts

test('a work order: row actions named with their part, the job card link says it opens a new tab', async ({ page }) => {
  await page.goto(screen());
  const w = await workOrder(page, 'WO-00001');
  // A required part from the store, reserved (the arms are the only stock of the example company).
  const { products } = await api<{ products: { id: string; number: string }[] }>(page, 'GET', mt('/parts/products?q=arm'));
  await api(page, 'POST', mt(`/work-orders/${w.id}/parts`), { productId: products[0].id, quantity: 2 });
  const view = await api<{ requiredParts: { lines: { id: string; productId: string | null }[] } }>(page, 'GET', mt(`/work-orders/${w.id}`));
  const line = view.requiredParts.lines.find((l) => l.productId === products[0].id)!;
  await api(page, 'POST', mt(`/work-orders/${w.id}/parts/${line.id}/reserve`), { requestKey: key() });
  await page.goto(screen(`/work-orders/${w.id}`));
  await expect(page.getByRole('button', { name: /^Release PRD-/ })).toBeVisible();
  const section = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Required parts' }) });
  const names = await section.getByRole('button').evaluateAll((els) => els.map((el) => (el.getAttribute('aria-label') ?? el.textContent ?? '').replace(/\s+/g, ' ').trim()));
  expect(names.length).toBeGreaterThan(3);
  expect(names.length - new Set(names).size, names.join(' | ')).toBe(0);
  const qty = section.locator('td[data-label="Required"] button').first();
  const shown = ((await qty.evaluate((el) => [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent).join(''))) ?? '').trim();
  expect(shown).toMatch(/^\d/);
  expect(await qty.evaluate((el) => el.textContent?.trim())).toMatch(new RegExp(`^${shown.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} of `));
  await expect(page.getByRole('link', { name: /Print job card.*new tab/ })).toBeVisible();
  // The issue form's status says nothing until the search is used; then Down reaches the parts and Escape goes back.
  const issueStatus = page.locator('.mt-issue [role="status"]').first();
  await expect(page.locator('#wo-part-q-list button').first()).toBeVisible();
  await expect(issueStatus).toHaveText('');
  await page.locator('#wo-part-q').fill('arm');
  await expect(issueStatus).toHaveText(/\d+ parts? found/);
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#wo-part-q-list button').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#wo-part-q')).toBeFocused();
  // A new required part's Change button names the line it belongs to.
  await page.locator('#wo-add-part').fill('arm');
  await page.locator('#wo-add-part-list button').first().waitFor();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.locator('#wo-add-part')).toBeFocused();
  expect(await page.locator('#wo-add-part').getAttribute('aria-label')).toMatch(/^Change the product of the new part \(now PRD-/);
  // Forced colours: the focus is an outline in the system's colour, on a button and on a field (outside forced colours
  // it stays the ring drawn with a shadow, and no outline).
  const outline = async (target: string) => {
    await page.keyboard.press('Shift+Tab');
    await page.locator(target).focus();
    return page.evaluate(() => ({ cls: (document.activeElement as HTMLElement).className, style: getComputedStyle(document.activeElement as HTMLElement).outlineStyle }));
  };
  expect((await outline('button:has-text("Put on hold")')).style).toBe('none');
  await page.emulateMedia({ forcedColors: 'active' });
  const button = await outline('button:has-text("Put on hold")');
  expect(button.cls).toMatch(/\bbtn\b/);
  expect(button.style).not.toBe('none');
  const field = await outline('#lab-note');
  expect(field.cls).toMatch(/\binput\b/);
  expect(field.style).not.toBe('none');
  await page.emulateMedia({ forcedColors: 'none' });
});

// ------------------------------------------------------------------ MT-A11Y-13, 14, 15: lists, the overview and the shell

test('the overview says overdue in words', async ({ page }) => {
  await page.goto(screen());
  const w = await workOrder(page, 'WO-00001');
  const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
  await api(page, 'PATCH', mt(`/work-orders/${w.id}`), { dueStart: day(-4), dueFinish: day(-2) });
  await page.goto(screen());
  const row = page.locator('section').filter({ has: page.getByRole('heading', { name: 'My work' }) }).locator('li').filter({ hasText: 'WO-00001' });
  await expect(row).toContainText('(overdue)');
});

test('the work order list underlines its asset links, in both themes', async ({ page }) => {
  for (const theme of ['light', 'dark']) {
    await page.goto(screen());
    await page.evaluate((t) => localStorage.setItem('bizomat-theme', t), theme);
    await page.goto(screen('/work-orders?view=all'));
    const link = page.locator('td[data-label="Asset"] a').first();
    await expect(link).toBeVisible();
    expect(await link.evaluate((el) => getComputedStyle(el).textDecorationLine), theme).toBe('underline');
    expect(await page.locator('td[data-label="Number"] a').first().evaluate((el) => getComputedStyle(el).textDecorationLine)).toBe('none');
  }
});

test('Skip to content is the first Tab, and a new page puts the focus in the page', async ({ page }) => {
  await page.goto(screen('/work-orders?view=all'));
  await expect(page.locator('td[data-label="Number"] a').first()).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  expect((await active(page)).inMain).toBe(true);
  // A work order opened from the list with the keyboard: the focus is on its title, not the module's heading.
  await page.locator('td[data-label="Number"] a').first().focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('h2.mt-title')).toBeVisible();
  await expect(page.locator('h2.mt-title')).toBeFocused();
  // A list page opened from the side menu: the focus is on the section's own heading (read by screen readers only),
  // which names the page, never on the module's heading that every section shares.
  for (const [path, name] of [['/work-orders', 'Work orders'], ['/requests', 'Requests'], ['/readings', 'Readings'], ['/settings', 'Settings']]) {
    await page.goto(screen(path === '/requests' ? '/work-orders' : '/requests'));
    await page.locator('nav:not(#main nav)').getByRole('link', { name, exact: true }).first().focus();
    await page.keyboard.press('Enter');
    // waited for as one: the side menu's own link has the same text, so the text alone is true before the focus moves
    await expect.poll(async () => { const x = await active(page); return { text: x.text, inMain: x.inMain, tag: x.tag }; }, path).toEqual({ text: name, inMain: true, tag: 'H2' });
  }
  // A form opened from a link: its own title.
  await page.goto(screen('/work-orders'));
  await page.getByRole('link', { name: 'New work order' }).first().focus();
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await active(page)).text).toBe('New work order');
  // The page and the heading take the focus only for that moment: the page has no tabindex of its own, and once the
  // focus has moved on, neither does the heading.
  expect(await page.locator('#main').getAttribute('tabindex')).toBeNull();
  await page.keyboard.press('Tab');
  expect(await page.getByRole('heading', { name: 'New work order' }).getAttribute('tabindex')).toBeNull();
});

test('a click on plain text, then Tab, goes on from where the click was, on a page and in a dialog', async ({ page }) => {
  const w = await (async () => {
    await page.goto(screen());
    return workOrder(page, 'WO-00001');
  })();
  await page.goto(screen(`/work-orders/${w.id}`));
  await expect(page.locator('h2.mt-title')).toHaveText('WO-00001');
  // The Downtime heading is plain text: Tab goes to the first field after it, not to the top of the record.
  await page.getByRole('heading', { name: 'Downtime', exact: true }).click();
  await page.keyboard.press('Tab');
  await expect(page.locator('#dt-start')).toBeFocused();
  // Skip to content puts the focus on the page; a click on text there afterwards still goes on from the click.
  await page.getByRole('button', { name: 'Skip to content' }).focus();
  await page.keyboard.press('Enter');
  expect((await active(page)).tag).toBe('MAIN');
  await page.getByRole('heading', { name: 'Downtime', exact: true }).click();
  expect((await active(page)).tag).not.toBe('MAIN');
  await page.keyboard.press('Tab');
  await expect(page.locator('#dt-start')).toBeFocused();
  // Report a fault: the hint under the description is plain text; Tab goes to the asset field after it, Shift+Tab to
  // the description before it, never to the dialog's Close button at the top.
  await page.locator('.suite-fault').click();
  const dialog = page.getByRole('dialog');
  const hint = dialog.getByText('This is the only thing you must fill in.');
  await hint.click();
  await page.keyboard.press('Tab');
  await expect(dialog.locator('#mtr-asset')).toBeFocused();
  await hint.click();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.locator('#mtr-desc')).toBeFocused();
  expect(await dialog.getAttribute('tabindex')).toBeNull();
});


// ------------------------------------------------------------------ MT-A11Y-20, 22

test('the job card has one main landmark and its own navigation', async ({ page }) => {
  await page.goto(screen());
  const w = await workOrder(page, 'WO-00001');
  await page.goto(screen(`/work-orders/${w.id}/print`));
  await expect(page.getByRole('heading', { name: /Job card WO-00001/ })).toBeVisible();
  await expect(page.getByRole('main')).toHaveCount(1);
  await expect(page.getByRole('navigation', { name: 'Job card' }).getByRole('link', { name: 'Back to the work order' })).toBeVisible();
});

test('the company switcher’s name holds its visible text', async ({ page }) => {
  await page.goto(screen());
  const button = page.getByRole('button', { name: 'Company: Acme Studio (example). Switch company', exact: true });
  await expect(button).toBeVisible();
  expect(await button.getAttribute('aria-label')).toBeNull();
});
