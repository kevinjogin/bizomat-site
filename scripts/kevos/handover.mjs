#!/usr/bin/env node
// KEVOS® session handover skeleton with the git facts filled in. Prints to stdout; the agent edits
// .kevos/memory/SESSION_HANDOVER.md and DEVELOPMENT_LOG.md from it. Never writes files itself.
//   node scripts/kevos/handover.mjs [--since <commit>]

import { execSync } from 'node:child_process';

const git = (cmd) => {
  try {
    return execSync(`git ${cmd}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
};
const i = process.argv.indexOf('--since');
const since = i === -1 ? 'origin/main' : process.argv[i + 1];
const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');

console.log(`## Session ${now}

- Agent: (Claude Code or Codex)
- Branch: ${git('rev-parse --abbrev-ref HEAD')} at ${git('rev-parse --short HEAD')}
- Commits since ${since}:
${git(`log --format=  - %h\\ %s ${since}..HEAD`) || '  - (none)'}
- Files changed since ${since}:
${git(`diff --stat ${since}...HEAD`).split('\n').map((l) => `  ${l}`).join('\n') || '  (none)'}
- Uncommitted: ${git('status --porcelain') ? 'YES (list them and say why)' : 'none'}

### Completed
-

### Tests run and results
-

### Deployment status (local only / deployed and verified at URL)
-

### Open issues and blockers
-

### Next session starts here
1.
`);
