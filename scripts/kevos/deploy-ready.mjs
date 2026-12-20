#!/usr/bin/env node
// KEVOS® deployment readiness for one item of .kevos/queues/DEPLOYMENT_QUEUE.json. It only checks; it never deploys.
//
//   node scripts/kevos/deploy-ready.mjs DQ-003
//   node scripts/kevos/deploy-ready.mjs --list        every item in dependency order
//
// Checks: the owner's approval is recorded, dependencies are done, the working tree is clean and not behind
// origin/main, and the quota gate (scripts/kevos/quota.mjs) passes for the resources the item uses.
// Exit 0 ready, 4 not ready, 1 error.

import { execSync } from 'node:child_process';
import { FREE_DAILY_LIMITS, QUEUE_DIR, deployReadiness, dependencyOrder, evaluateQuota, readJson, validateDeploymentQueue } from './lib.mjs';
import { liveUsage } from './quota.mjs';

function git(cmd) {
  try {
    return execSync(`git ${cmd}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

async function main() {
  const queue = readJson(`${QUEUE_DIR}/DEPLOYMENT_QUEUE.json`);
  const problems = validateDeploymentQueue(queue);
  if (problems.length) {
    console.error(`Deployment queue is invalid:\n  ${problems.join('\n  ')}`);
    process.exit(1);
  }
  if (process.argv.includes('--list') || !process.argv[2]) {
    for (const it of dependencyOrder(queue.items)) console.log(`${it.id.padEnd(8)} ${String(it.state).padEnd(18)} ${it.title}${it.depends_on?.length ? `  (after ${it.depends_on.join(', ')})` : ''}`);
    return;
  }
  const item = queue.items.find((i) => i.id === process.argv[2]);
  const status = git('status --porcelain');
  const behind = git('rev-list --count HEAD..origin/main');
  const gitFacts = status === null ? undefined : { dirty: status.length > 0, behindOrigin: Number(behind ?? 0) };
  let quota;
  const plan = (process.env.KEVOS_CF_PLAN ?? 'unknown').toLowerCase();
  if (process.env.CLOUDFLARE_API_TOKEN && process.env.CLOUDFLARE_ACCOUNT_ID) {
    const usage = await liveUsage({ token: process.env.CLOUDFLARE_API_TOKEN, accountId: process.env.CLOUDFLARE_ACCOUNT_ID });
    quota = evaluateQuota(usage, { plan, needed: Object.keys(FREE_DAILY_LIMITS) });
  } else if (plan === 'paid') {
    quota = evaluateQuota({}, { plan });
  }
  const { ready, reasons } = deployReadiness(item, queue, { quota, git: gitFacts });
  console.log(`${process.argv[2]}: ${ready ? 'READY (the owner still runs or approves the deploy)' : 'NOT READY'}`);
  for (const r of reasons) console.log(`  - ${r}`);
  process.exit(ready ? 0 : 4);
}

main().catch((e) => {
  console.error(`deploy-ready: ${e.message}`);
  process.exit(1);
});
