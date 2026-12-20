#!/usr/bin/env node
// KEVOS® service status report from .kevos/memory/SERVICE_REGISTRY.json (the recorded state, not a live probe).
//   node scripts/kevos/service-status.mjs            table
//   node scripts/kevos/service-status.mjs --json     the levels as JSON

import { MEMORY_DIR, STATUS_LEVELS, readJson } from './lib.mjs';

const reg = readJson(`${MEMORY_DIR}/SERVICE_REGISTRY.json`);
const short = { VERIFIED: 'V', PARTIAL: 'P', NOT_FOUND: 'x', NOT_RUN: '-', UNKNOWN: '?', ACCESS_REQUIRED: 'A', NOT_APPLICABLE: '.' };

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(reg.services.map((s) => ({ id: s.id, status: s.operational_status, levels: s.status_levels, last_verified: s.last_verified })), null, 2));
} else {
  console.log(`KEVOS service registry · last updated ${reg.last_updated}`);
  console.log('Levels 1-8: V verified, P partial, x not found, - not run, ? unknown, A access required, . not applicable');
  for (const s of reg.services) {
    const lv = STATUS_LEVELS.map((l) => short[s.status_levels[l]] ?? '!').join('');
    console.log(`  ${s.id.padEnd(36)} ${lv}  ${s.operational_status}`);
  }
}
