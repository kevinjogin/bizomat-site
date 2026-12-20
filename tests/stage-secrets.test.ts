// .github/scripts/stage-secrets.sh (the deploy's "Stage settings from repository secrets" step): what it stages on Fly,
// what it refuses, and that no value is ever printed. flyctl is a stand-in that records what it was given.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, chmodSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';

// Not keys: shaped like the real ones, built at run time (secret scanners read this repository).
const fake = (...parts: string[]) => parts.join('_');
const CAD = 'ab'.repeat(32);
const STRIPE = fake('rk', 'live', 'stageScriptNotAKey123');
const PUBLISHABLE = fake('pk', 'live', 'stageScriptNotAKey456');
const WEBHOOK = fake('whsec', 'stageScriptNotASecret789');
const R2_KEY = 'stagescriptnotanr2keyid000000000';
const R2_SECRET = 'stagescriptnotanr2secret'.padEnd(64, '0');
const ACCOUNT = '0123456789abcdef0123456789abcdef';
const AI_ACCOUNT = 'fedcba9876543210fedcba9876543210';
const AI_TOKEN = fake('stageScriptNotA', 'WorkersAiToken', '0'.repeat(10));

function stage(env: Record<string, string>, mode = 'live') {
  const dir = mkdtempSync(join(tmpdir(), 'stage-'));
  const config = join(dir, 'fly.website.toml');
  writeFileSync(config, `[env]\nWORK_STRIPE_ENVIRONMENT = "${mode}"\n`);
  const staged = join(dir, 'staged.txt').replaceAll('\\', '/');
  writeFileSync(join(dir, 'flyctl'), `#!/usr/bin/env bash\ncat > "${staged}"\n`);
  chmodSync(join(dir, 'flyctl'), 0o755);
  const r = spawnSync('bash', ['.github/scripts/stage-secrets.sh'], {
    env: { PATH: `${dir}${delimiter}${process.env.PATH}`, APP: 'bizomat', CONFIG: config.replaceAll('\\', '/'), ...env },
    encoding: 'utf8',
  });
  const lines = existsSync(staged) ? readFileSync(staged, 'utf8').trim().split('\n') : [];
  return { code: r.status, out: `${r.stdout}${r.stderr}`, names: lines.map((l) => l.split('=')[0]), lines };
}

const VALUES = [CAD, STRIPE, PUBLISHABLE, WEBHOOK, R2_KEY, R2_SECRET, ACCOUNT, AI_ACCOUNT, AI_TOKEN];

test('every setting staged on standard input, by name only in the log', () => {
  const r = stage({ CAD_CLIENT_SECRET: CAD, STRIPE_SECRET: STRIPE, STRIPE_PUBLISHABLE: PUBLISHABLE, STRIPE_WEBHOOK: WEBHOOK, R2_KEY_ID: R2_KEY, R2_SECRET, R2_ACCOUNT: ACCOUNT, AI_ACCOUNT, AI_TOKEN });
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(r.names, ['WORK_BIZOMAT_ID_CLIENTS', 'WORK_STRIPE_SECRET_KEY', 'WORK_STRIPE_PUBLISHABLE_KEY', 'WORK_STRIPE_WEBHOOK_SECRET',
    'WEB_DOWNLOADS_R2_ACCESS_KEY_ID', 'WEB_DOWNLOADS_R2_SECRET_ACCESS_KEY', 'WEB_DOWNLOADS_R2_ACCOUNT_ID', 'CF_ACCOUNT_ID', 'CF_AI_TOKEN']);
  assert.ok(!r.lines[0].includes(CAD) && r.lines[0].includes('https://bizomat.ai/cad/auth/bizomat/callback') && r.lines[0].includes('https://kevos.com/cad/auth/bizomat/callback'), 'only the hash of the CAD secret');
  for (const v of VALUES) assert.ok(!r.out.includes(v), 'a value was printed');
});

test('nothing set stages nothing; billing keys stay in GitHub when billing is not live', () => {
  const none = stage({});
  assert.equal(none.code, 0);
  assert.deepEqual(none.names, []);
  const notLive = stage({ STRIPE_SECRET: STRIPE, R2_KEY_ID: R2_KEY, R2_SECRET }, 'test');
  assert.equal(notLive.code, 0, notLive.out);
  assert.deepEqual(notLive.names, ['WEB_DOWNLOADS_R2_ACCESS_KEY_ID', 'WEB_DOWNLOADS_R2_SECRET_ACCESS_KEY']);
  assert.match(notLive.out, /NOT staged/);
});

test('a wrong value stops the step before anything is staged, and is not printed', () => {
  for (const env of [
    { R2_KEY_ID: R2_KEY },
    { R2_KEY_ID: R2_KEY, R2_SECRET: 'has spaces and = signs' },
    { R2_ACCOUNT: 'not-an-account' },
    { AI_TOKEN },
    { AI_ACCOUNT, AI_TOKEN: 'not a token' },
    { AI_ACCOUNT: 'not-an-account', AI_TOKEN },
    { STRIPE_SECRET: fake('sk', 'test', 'stageScriptNotAKey') },
  ] as Record<string, string>[]) {
    const r = stage(env);
    assert.equal(r.code, 1, JSON.stringify(Object.keys(env)));
    assert.deepEqual(r.names, [], 'nothing staged');
    assert.match(r.out, /Nothing was staged/);
    for (const v of Object.values(env)) assert.ok(!r.out.includes(v), 'a value was printed');
  }
});

test('AI search: the account id and the token are staged together; the account id alone stages nothing', () => {
  const both = stage({ AI_ACCOUNT, AI_TOKEN }, 'test');
  assert.equal(both.code, 0, both.out);
  assert.deepEqual(both.names, ['CF_ACCOUNT_ID', 'CF_AI_TOKEN']);
  assert.deepEqual(both.lines, [`CF_ACCOUNT_ID=${AI_ACCOUNT}`, `CF_AI_TOKEN=${AI_TOKEN}`]);
  assert.match(both.out, /AI search: staged CF_ACCOUNT_ID and CF_AI_TOKEN/);
  const alone = stage({ AI_ACCOUNT });
  assert.equal(alone.code, 0, alone.out);
  assert.deepEqual(alone.names, []);
  assert.match(alone.out, /CF_AI_TOKEN is not set in GitHub/);
  for (const r of [both, alone]) for (const v of [AI_ACCOUNT, AI_TOKEN]) assert.ok(!r.out.includes(v), 'a value was printed');
  // The deploy passes only these two repository secrets, never the SEO or migration tokens.
  const wf = readFileSync('.github/workflows/bizomat-deploy.yml', 'utf8');
  assert.match(wf, /AI_ACCOUNT: \$\{\{ secrets\.CF_ACCOUNT_ID \}\}\n\s+AI_TOKEN: \$\{\{ secrets\.CF_AI_TOKEN \}\}/);
  assert.doesNotMatch(wf, /secrets\.(CF_API_TOKEN|CLOUDFLARE_API_TOKEN)/);
});
