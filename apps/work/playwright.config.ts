import { defineConfig, devices } from '@playwright/test';

const PORT = 8799;
const PERSIST = '.wrangler/e2e-state';
// The settings key of the local test server only (the unit tests' own, vitest.config.ts): online links, invitation links
// and encrypted settings need one. Never a production value.
const TEST_SETTINGS_KEY = 'BwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwc=';

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    ...(process.env.PW_CHROMIUM_PATH ? { launchOptions: { executablePath: process.env.PW_CHROMIUM_PATH } } : {}),
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] }, grepInvert: /@mobile/ },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, grep: /@mobile/ },
  ],
  webServer: {
    command: `rm -rf ${PERSIST} && npm run build:client && npx wrangler d1 migrations apply DB --local --persist-to ${PERSIST} && npx wrangler dev --local --port ${PORT} --persist-to ${PERSIST} --var ALLOW_SIGNUP:true --var SETTINGS_ENCRYPTION_KEY:${TEST_SETTINGS_KEY}`,
    url: `http://localhost:${PORT}/api/health`,
    timeout: 180_000,
    reuseExistingServer: false,
  },
});
