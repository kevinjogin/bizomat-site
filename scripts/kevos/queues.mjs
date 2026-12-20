#!/usr/bin/env node
// KEVOS® queues: validate and list the deployment and publishing queues (and any other *_QUEUE.json or backlog file).
//   node scripts/kevos/queues.mjs           exit 1 when a queue is invalid

import { readdirSync } from 'node:fs';
import { QUEUE_DIR, dependencyOrder, readJson, scanSecrets, validateDeploymentQueue } from './lib.mjs';
import { readFileSync } from 'node:fs';

let failed = false;
for (const f of readdirSync(QUEUE_DIR).filter((n) => n.endsWith('.json')).sort()) {
  const path = `${QUEUE_DIR}/${f}`;
  let q;
  try {
    q = readJson(path);
  } catch (e) {
    console.error(`${f}: not valid JSON (${e.message})`);
    failed = true;
    continue;
  }
  const leaks = scanSecrets(readFileSync(path, 'utf8'));
  const errors = [...(f === 'DEPLOYMENT_QUEUE.json' ? validateDeploymentQueue(q) : []), ...leaks.map((l) => `looks like it holds ${l}`)];
  const items = Array.isArray(q.items) ? q.items : [];
  console.log(`${f}: ${items.length} item(s)${errors.length ? `, ${errors.length} problem(s)` : ''}`);
  for (const e of errors) console.log(`  ! ${e}`);
  for (const it of f === 'DEPLOYMENT_QUEUE.json' && !errors.length ? dependencyOrder(items) : items) {
    console.log(`  ${String(it.id ?? '?').padEnd(8)} ${String(it.state ?? it.status ?? '').padEnd(18)} ${it.title ?? ''}`);
  }
  if (errors.length) failed = true;
}
process.exit(failed ? 1 : 0);
