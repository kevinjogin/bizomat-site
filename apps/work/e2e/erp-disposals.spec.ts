import { expect, test, type Page } from '@playwright/test';

// Disposals of fixed assets on screen (src/client/system/erp/objects; the posting itself is tested in
// test/erp-disposals.test.ts): the Finance postings tab's disposal accounts, a disposal drafted from the asset's page,
// completed, previewed as a journal, approved and posted, the asset's page listing it, and Finance's journal list
// leading back to it. In the account's example company, where the person is alone (so the segregation exception is
// recorded) and owns the Finance workspace. Run with `npm run test:e2e:node` (or test:e2e).

const password = 'e2e-Password-123!';
const unique = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** The month k months before this one (YYYY-MM, UTC), and its last day. */
function ym(k: number) {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - k, 1)).toISOString().slice(0, 7);
}
const monthEnd = (m: string) => new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0)).toISOString().slice(0, 10);

/** A new account in BIZOMAT ERP and its example company's id. */
async function exampleCompany(page: Page): Promise<string> {
  await page.goto('/signup');
  await page.getByLabel('Full name').fill('Disposal Test');
  await page.getByLabel('Work email').fill(`e2e.${unique()}@example.com`);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/w\/[^/]+\/home/);
  await page.goto('/erp/');
  // the example company is made on the first visit to the ERP; it is ready once every tool's example data is in
  let example = '';
  await expect
    .poll(async () => {
      const r = await page.request.get('/api/system/me');
      const me = r.ok() ? ((await r.json()) as { example?: { status: string; companyId?: string } }) : {};
      if (me.example?.status === 'failed') throw new Error('The example company could not be made');
      example = me.example?.status === 'ready' ? (me.example.companyId ?? '') : '';
      return example !== '';
    }, { timeout: 60_000 })
    .toBe(true);
  return example;
}

/** The app's API with the page's session (and its CSRF token). */
async function apiOf(page: Page) {
  const me = (await (await page.request.get('/api/auth/me')).json()) as { csrfToken: string };
  const headers = { 'x-csrf-token': me.csrfToken, origin: new URL(page.url()).origin };
  return async (method: string, path: string, data?: unknown) => {
    const r = await page.request.fetch(path, { method, data, headers });
    const body = await r.json().catch(() => null);
    if (!r.ok()) throw new Error(`${method} ${path} answered ${r.status()}: ${JSON.stringify(body)}`);
    return body as any;
  };
}

/**
 * A disposal proceeds clearing account and a gain account in the example's Finance workspace, and a panel saw bought nine
 * months ago for 24,000.00 (in Finance too), depreciated over 24 months by straight line: 1,000.00 a month, nine
 * months posted (9,000.00), so the book value at a disposal this month is 15,000.00.
 */
async function prepare(page: Page) {
  const co = await exampleCompany(page);
  const call = await apiOf(page);
  const erp = (path: string) => `/api/erp/c/${co}${path}`;
  const org = (await call('GET', erp('/x/postings'))).workspace.id as string;
  const fin = (path: string) => `/api/fin/orgs/${org}${path}`;
  await call('POST', fin('/accounts'), { code: '735', name: 'Disposal proceeds clearing', subtype: 'current_asset' });
  await call('POST', fin('/accounts'), { code: '280', name: 'Gain on disposal of assets', subtype: 'other_income' });
  const chart = (await call('GET', fin('/accounts'))) as { id: string; code: string }[];
  const id = (code: string) => chart.find((a) => a.code === code)!.id;
  const acquired = `${ym(9)}-01`;
  const asset = await call('POST', erp('/x/o/fa_asset'), { data: { name: 'Panel saw (example)', category: 'plant', acquisitionDate: acquired, cost: 2_400_000, residualValue: 0, usefulLifeMonths: 24, method: 'straight_line', currency: 'AUD' } });
  const assetId = asset.record.id as string;
  await call('POST', erp(`/x/o/fa_asset/${assetId}/step/place`), { note: null });
  await call('POST', fin('/journals'), { date: acquired, memo: 'Purchase of the panel saw (example)', lines: [{ accountId: id('710'), debit: 2_400_000 }, { accountId: id('090'), credit: 2_400_000 }] });
  const dep = await call('POST', erp(`/x/o/fa_asset/${assetId}/action/post`), { input: { upTo: monthEnd(ym(1)) } });
  expect(dep.result).toHaveLength(9);
  return { co, org, assetId, call, erp, id };
}

/** Nothing on the page is wider than the screen. */
async function fitsWidth(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
}

test('a disposal: its accounts chosen, drafted from the asset, previewed, approved, posted and linked both ways', async ({ page }) => {
  const { co, org, assetId } = await prepare(page);
  const base = `/erp/c/${co}/m/fixed_assets`;

  // The Finance postings tab: a section for depreciation and one for disposals, suggested from the chart until saved.
  await page.goto(`${base}/postings`);
  await expect(page.getByRole('heading', { name: 'Posting accounts: depreciation of fixed assets' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Posting accounts: disposals of fixed assets' })).toBeVisible();
  await expect(page.locator('#pa-disp_proceeds option:checked')).toHaveText('735 Disposal proceeds clearing');
  await expect(page.locator('#pa-disp_gain option:checked')).toHaveText('280 Gain on disposal of assets');
  await expect(page.getByText('Suggested from your chart: 735 Disposal proceeds clearing (not saved yet).').first()).toBeVisible();
  // a depreciation account changed and not saved yet stays as chosen when the disposal accounts are saved
  const depExpense = page.locator('#pa-dep_expense');
  const suggestedDep = await depExpense.inputValue();
  const otherDep = await depExpense.locator('option').evaluateAll((os, cur) => (os as HTMLOptionElement[]).map((o) => o.value).find((v) => v && v !== cur) ?? '', suggestedDep);
  expect(otherDep).not.toBe('');
  await depExpense.selectOption(otherDep);
  await page.getByRole('button', { name: 'Save the accounts for disposals of fixed assets' }).click();
  await expect(page.getByText('Disposals of fixed assets: posting accounts saved')).toBeVisible();
  await expect(page.getByText('Suggested from your chart: 735 Disposal proceeds clearing (not saved yet).')).toHaveCount(0);
  await expect(depExpense).toHaveValue(otherDep);
  await expect(page.getByText('Not saved yet: Save keeps these choices.')).toHaveCount(1);

  // The asset's page lists its disposals; Record a disposal makes a draft one and opens it.
  await page.goto(`${base}/fa_asset/${assetId}`);
  await expect(page.getByRole('heading', { name: 'Disposals (0)' })).toBeVisible();
  await page.getByRole('button', { name: 'Record a disposal' }).click();
  const start = page.getByRole('dialog', { name: 'Record a disposal' });
  await start.getByLabel('Date of the disposal (required)').fill(`${ym(0)}-01`);
  await start.getByLabel('Reason (required)').fill('Replaced by a larger saw');
  await start.getByRole('button', { name: 'Record a disposal' }).click();
  await expect(page).toHaveURL(/\/fa_disposal\/[^/]+$/);
  const did = page.url().split('/').pop()!;
  await expect(page.getByRole('heading', { name: /FAD-00001/ })).toBeVisible();

  // Completed: sold, the proceeds already recorded in Finance, and the costs of the sale.
  await page.getByRole('link', { name: 'Edit' }).click();
  await page.getByLabel('Proceeds (required)', { exact: true }).selectOption('recorded');
  await page.getByLabel('Proceeds before tax', { exact: true }).fill('16500');
  await page.getByLabel('Costs of the disposal before tax', { exact: true }).fill('300');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/fa_disposal/${did}$`));
  // Worked out by the server: book value 24,000.00 - 9,000.00 = 15,000.00; gain 16,500.00 - 300.00 - 15,000.00 = 1,200.00.
  const prop = (label: string) => page.locator('.crm-prop', { has: page.locator('dt', { hasText: new RegExp(`^${label}$`) }) }).locator('dd');
  await expect(prop('Book value')).toHaveText(/15,000\.00/);
  await expect(prop('Gain or loss')).toHaveText(/1,200\.00/);
  await expect(prop('Fixed asset')).toContainText('Panel saw (example)');

  // The preview: the journal line by line, balanced, with what it means, and nothing posted.
  await page.getByRole('button', { name: 'Preview the journal' }).click();
  const preview = page.getByRole('dialog', { name: 'Preview the journal' });
  await expect(preview).toContainText('a gain of 1200.00 AUD');
  const rows = preview.locator('tbody tr');
  await expect(rows).toHaveCount(6);
  await expect(rows.nth(0)).toContainText('790 Less accumulated depreciation');
  await expect(rows.nth(0)).toContainText('9,000.00');
  await expect(rows.nth(1)).toContainText('735 Disposal proceeds clearing');
  await expect(rows.nth(2)).toContainText('710 Office equipment');
  await expect(rows.nth(4)).toContainText('280 Gain on disposal of assets');
  await expect(preview.locator('tr.erp-total')).toHaveText(/Total.*25,500\.00.*25,500\.00/);
  await expect(preview).toContainText('Amounts in AUD, the Finance workspace’s currency.');
  await preview.locator('.modal-footer').getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('button', { name: 'Finance (0)' })).toBeVisible();

  // Approved (alone in the example company: the exception is recorded), then posted.
  await page.getByRole('button', { name: 'Approve', exact: true }).click();
  await expect(page.getByText('Segregation exception recorded')).toBeVisible();
  await page.getByRole('button', { name: 'Post the disposal to Finance' }).click();
  await page.getByRole('dialog', { name: 'Post the disposal to Finance' }).getByRole('button', { name: 'Post the disposal to Finance' }).click();
  const done = page.getByRole('dialog', { name: 'Post the disposal to Finance' }).filter({ has: page.getByRole('link', { name: 'Open in Finance' }) });
  await expect(done).toContainText(/Journal \d+ posted/);
  await expect(done.locator('tr.erp-total')).toHaveText(/25,500\.00.*25,500\.00/);
  await done.locator('.modal-footer').getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('.crm-record-head .badge', { hasText: 'Posted' })).toBeVisible();
  await page.getByRole('button', { name: 'Finance (1)' }).click();
  await expect(page.locator('td[data-label="Covers"]', { hasText: 'Disposal' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open these journals in Finance' })).toHaveAttribute('href', new RegExp(`accounting/journals\\?source=${did}$`));

  // The asset: disposed of, nil book value, and its disposal listed and linked.
  await page.getByRole('button', { name: 'Details' }).click();
  await prop('Fixed asset').getByRole('link').click();
  await expect(page).toHaveURL(new RegExp(`/fa_asset/${assetId}$`));
  await expect(page.locator('.crm-record-head .badge', { hasText: 'Disposed' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Disposals (1)' })).toBeVisible();
  // the asset's own Disposal field links it as well
  await expect(prop('Disposal').getByRole('link', { name: /FAD-00001/ })).toBeVisible();
  const listed = page.locator('section', { has: page.getByRole('heading', { name: 'Disposals (1)' }) }).getByRole('link', { name: /FAD-00001/ });
  await expect(listed).toBeVisible();
  await listed.click();
  await expect(page).toHaveURL(new RegExp(`/fa_disposal/${did}$`));

  // Finance's journal list: the disposal's journal, named, and the way back to it.
  await page.goto(`/erp/finance/o/${org}/accounting/journals?source=${did}`);
  await expect(page.getByText('Showing the journals of one record: Disposal FAD-00001, and their reversals.')).toBeVisible();
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await page.getByRole('link', { name: 'BIZOMAT ERP: Disposal FAD-00001' }).click();
  await expect(page).toHaveURL(new RegExp(`/erp/c/${co}/m/fixed_assets/fa_disposal/${did}$`));
  await expect(page.getByRole('heading', { name: /FAD-00001/ })).toBeVisible();
});

test('a disposal reads at phone width: the list, the record, the journal preview, the asset’s disposals and the accounts @mobile', async ({ page }) => {
  const { co, assetId, call, erp, id } = await prepare(page);
  await call('PUT', erp('/x/postings'), { accounts: { disp_proceeds: id('735'), disp_costs: id('735'), disp_gain: id('280') } });
  const made = await call('POST', erp('/x/o/fa_disposal'), { data: { asset: assetId, disposalType: 'sale', disposalDate: `${ym(0)}-01`, reason: 'Replaced by a larger saw', portionPct: 100, proceedsVia: 'recorded', proceeds: 1_650_000, disposalCosts: 30_000 } });
  const did = made.record.id as string;
  const base = `/erp/c/${co}/m/fixed_assets`;

  await page.goto(`${base}/fa_disposal`);
  await expect(page.getByRole('link', { name: 'FAD-00001' })).toBeVisible();
  await fitsWidth(page);

  await page.getByRole('link', { name: 'FAD-00001' }).click();
  await expect(page).toHaveURL(new RegExp(`/fa_disposal/${did}$`));
  await expect(page.getByRole('heading', { name: /FAD-00001/ })).toBeVisible();
  await fitsWidth(page);

  await page.getByRole('button', { name: 'Preview the journal' }).click();
  const preview = page.getByRole('dialog', { name: 'Preview the journal' });
  await expect(preview).toContainText('a gain of 1200.00 AUD');
  await expect(preview.locator('tr.erp-total')).toBeVisible();
  // the dialog stays within the screen; on a phone each line reads as label and value
  const box = await preview.boundingBox();
  const width = page.viewportSize()!.width;
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
  await expect(preview.locator('td[data-label="Account"]').first()).toContainText('790');
  await preview.locator('.modal-footer').getByRole('button', { name: 'Close' }).click();

  await page.goto(`${base}/fa_asset/${assetId}`);
  await expect(page.getByRole('heading', { name: 'Disposals (1)' })).toBeVisible();
  await expect(page.locator('section', { has: page.getByRole('heading', { name: 'Disposals (1)' }) }).getByRole('link', { name: /FAD-00001/ })).toBeVisible();
  await expect(page.getByText('Draft', { exact: true }).first()).toBeVisible();
  await fitsWidth(page);

  await page.goto(`${base}/postings`);
  await expect(page.getByRole('heading', { name: 'Posting accounts: disposals of fixed assets' })).toBeVisible();
  await expect(page.locator('#pa-disp_gain option:checked')).toHaveText('280 Gain on disposal of assets');
  await fitsWidth(page);
});
