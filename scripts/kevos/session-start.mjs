#!/usr/bin/env node
// KEVOS® session start: what an agent needs in its first minute. Read-only and fast (no network).
//   node scripts/kevos/session-start.mjs
// Also run by the Claude Code SessionStart hook in .claude/settings.json.

import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { MEMORY_DIR, validateMemory } from './lib.mjs';

const git = (cmd) => {
  try {
    return execSync(`git ${cmd}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trimEnd();
  } catch {
    return '(git unavailable)';
  }
};

const section = (file, heading) => {
  const p = `${MEMORY_DIR}/${file}`;
  if (!existsSync(p)) return '';
  const text = readFileSync(p, 'utf8');
  const start = text.indexOf(heading);
  if (start === -1) return '';
  const rest = text.slice(start + heading.length);
  const end = rest.search(/\n## /);
  return (end === -1 ? rest : rest.slice(0, end)).trim();
};

console.log('KEVOS® session start · read .kevos/memory/MASTER_CONTEXT.md, CURRENT_STATE.md and SESSION_HANDOVER.md before changing anything.');
console.log(`Branch: ${git('rev-parse --abbrev-ref HEAD')} · HEAD ${git('log -1 --format=%h\\ %s')}`);
const status = git('status --porcelain');
console.log(status ? `Uncommitted changes (keep them; they may be another agent's):\n${status}` : 'Working tree clean.');
const next = section('SESSION_HANDOVER.md', '## Next session starts here');
if (next) console.log(`\nFrom the last handover:\n${next}`);
const critical = existsSync(`${MEMORY_DIR}/KNOWN_ISSUES.md`)
  ? readFileSync(`${MEMORY_DIR}/KNOWN_ISSUES.md`, 'utf8').split('\n').filter((l) => /\| CRITICAL \|/.test(l)).map((l) => `  ${l.split('|')[1].trim()}: ${l.split('|')[3].trim().slice(0, 140)}…`)
  : [];
if (critical.length) console.log(`\nCritical known issues:\n${critical.join('\n')}`);
const problems = validateMemory('.');
console.log(problems.length ? `\nMemory check: ${problems.length} problem(s); run node scripts/kevos/memory-check.mjs` : '\nMemory check: OK');
console.log('Production deploys, DNS, production migrations, deletions, credentials and paid upgrades wait for the owner\'s yes.');
