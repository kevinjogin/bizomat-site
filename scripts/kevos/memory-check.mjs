#!/usr/bin/env node
// KEVOS® memory validation: every required file in .kevos/memory exists and carries a date, the service registry and
// the deployment queue are valid, and nothing in them looks like a credential, account id or email address.
//   node scripts/kevos/memory-check.mjs        exit 0 clean, 1 problems found

import { validateMemory } from './lib.mjs';

const errors = validateMemory('.');
if (errors.length) {
  console.error(`KEVOS memory check: ${errors.length} problem(s)`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log('KEVOS memory check: OK');
