import { expect, test } from './visitor';

// The app under a path of another site's address, as https://bizomat.ai serves it. Every tool opens inside BIZOMAT ERP
// (CLAUDE.md, "BIZOMAT ERP"): Project Management's own address /tasks answers 302 to the same page under /erp, and from
// then on every address the client builds (pages, files, API calls, the live board socket) stays under /erp. The two
// exceptions are the first page at /tasks itself and the session carry under /tasks (src/worker/app.ts, app-carry).
const password = 'e2e-Password-123!';
const unique = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

test('Project Management opens inside the ERP from its own address and never leaves /erp', async ({ page }) => {
  const outside: string[] = [];
  const sockets: string[] = [];
  const here = (u: URL) => u.hostname === 'localhost';
  page.on('request', (r) => {
    const u = new URL(r.url());
    // the test's own visits to /tasks addresses (they answer 302 into the ERP) and the session carry are expected
    const ownVisit = r.isNavigationRequest() && r.frame() === page.mainFrame() && u.pathname.startsWith('/tasks/');
    if (here(u) && !u.pathname.startsWith('/erp/') && !ownVisit && u.pathname !== '/tasks/api/app-carry') outside.push(u.pathname);
  });
  page.on('websocket', (ws) => sockets.push(new URL(ws.url()).pathname));
  // signed out: the ERP's one sign-in, keeping the page asked for
  await page.goto('/tasks/w/some-workspace/boards');
  await expect(page).toHaveURL(/\/erp\/login\?next=%2Ftasks%2Fw%2Fsome-workspace%2Fboards/);
  await page.goto('/tasks/signup');
  await expect(page).toHaveURL(/\/erp\/signup/);
  await page.getByLabel('Full name').fill('Mount User');
  await page.getByLabel('Work email').fill(`e2e.${unique()}@example.com`);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).not.toHaveURL(/\/signup/);
  await page.goto('/tasks/');
  await expect(page).toHaveURL(/\/erp\/tasks\/w\/[^/]+\/home/);

  await page.getByRole('button', { name: 'New', exact: false }).first().click();
  await page.getByRole('menuitem', { name: 'Board', exact: true }).click();
  await page.getByLabel('Board name').fill('Under a path');
  await page.getByRole('button', { name: 'Create board' }).click();
  await expect(page).toHaveURL(/\/erp\/tasks\/w\/[^/]+\/boards\//);
  const add = page.getByLabel('Add item').first();
  await add.fill('Works inside the ERP');
  await add.press('Enter');
  await expect(page.getByText('Works inside the ERP')).toBeVisible();
  await page.waitForTimeout(500);
  await page.reload();
  await expect(page.getByText('Works inside the ERP')).toBeVisible();
  expect(outside).toEqual([]);
  expect(sockets.length).toBeGreaterThan(0); // the live board channel
  for (const path of sockets) expect(path).toMatch(/^\/erp\/tasks\/api\/live\/boards\//);
});
