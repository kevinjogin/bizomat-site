# Roadmap and prioritised backlog

Last updated: 2026-12-20. Phases follow the owner's brief (section 17). Each item: id, what, why, depends on, state.
States: TODO, IN PROGRESS (name the branch), DONE (evidence), BLOCKED (on what).

## Phase 1 to 3: discovery, memory, registry

| Id | Item | State |
| --- | --- | --- |
| P1-01 | Read-only audit of repos, Cloudflare and Fly | DONE 2026-12-20 (Fly apps and DNS ACCESS REQUIRED) |
| P2-01 | `.kevos/memory/`, `CLAUDE.md` and `AGENTS.md` continuity | DONE on branch `claude/kevos-dev-memory`, not merged |
| P3-01 | `SERVICE_REGISTRY.json` with the eight-level status | DONE (first version) |
| P3-02 | Read Fly apps, Machines, volumes and deploy history | BLOCKED: needs a Fly token or connector with app access |
| P3-03 | Read DNS for kevos.com and bizomat.ai | BLOCKED: not completed this session |
| P3-04 | Probe public endpoints with the smoke test | BLOCKED: needs a machine with internet access |

## Phase 4: quota-aware development and deployment

| Id | Item | State |
| --- | --- | --- |
| P4-01 | `scripts/kevos/quota.mjs`: usage vs Free limits, reset time, deploy gate | DONE (local; tested) |
| P4-02 | `scripts/kevos/deploy-ready.mjs` and `.kevos/queues/DEPLOYMENT_QUEUE.json` | DONE (local; tested) |
| P4-03 | Owner confirms the Workers plan so the gate uses the right limits | BLOCKED: owner |

## Phase 5: critical defects

| Id | Item | Depends on | State |
| --- | --- | --- | --- |
| B-01 | Commit live Worker sources and wrangler configs (KI-001) | Owner or deploying machine | BLOCKED |
| B-02 | Find and fix the heavy D1 writer (KI-002) | B-01 | BLOCKED |
| B-03 | Diagnose why PR #203 failed the work Machine's health checks | Fly logs | IN PROGRESS: the revert (run 133) fails the same way, so the code is cleared; the Machine or volume is the cause. Needs Fly logs (KI-009) |
| B-04 | Decide on the nightly Fly deploy routine (KI-009) | Owner | DONE 2026-12-20: owner keeps it running |
| B-05 | Update `CLAUDE.md` body and `docs/BIZOMAT-*.md` to the Cloudflare reality (KI-003) | B-01 for exact config | TODO |

## Phase 6: engineering tools and Library

| Id | Item | State |
| --- | --- | --- |
| T-01 | Audit existing calculators against the brief's priority list; list gaps | TODO |
| T-02 | New calculators for the gaps (client-side, tested, documented formulas) | TODO |
| L-01 | Book branches: all 17 already merged (checked 2026-12-20). Next: verify `/reados/` public availability and start new books from the publishing queue | TODO |

## Phase 7: CAD MCP

| Id | Item | State |
| --- | --- | --- |
| C-01 | Record the source of `kevos-creo-mcp` and choose one creo.kevos.com host | BLOCKED: owner |
| C-02 | Creo 8 real checks on a licensed workstation (`wibe-creo-mcp` docs) | BLOCKED: owner and Creo licence |
| C-03 | Confirm `VALIDATION_ONLY` on the SOLIDWORKS Worker | BLOCKED: owner |
| C-04 | Sovelia PLM interface and licensing investigation | BLOCKED: WIBE access |

## Phase 8: ERP and project management

| Id | Item | State |
| --- | --- | --- |
| E-01 | Re-land project budgets and milestone billing (PR #203): its code is not what broke the Fly deploy (KI-009); re-land on the live Cloudflare ERP once B-01 gives its source | TODO |
| E-02 | Review the unmerged `erp/b2-uom` (2 commits; may duplicate the merged units of measure) and `kevos-dependency-review-1215` (2 commits) | TODO |

## Phase 9: Dropbox AI

| Id | Item | State |
| --- | --- | --- |
| D-01 | Owner authorises folders and OAuth app | BLOCKED: owner |
| D-02 | Measure a representative sample; size indexing, storage and inference | BLOCKED: D-01 |
| D-03 | Design per-category isolation on `kevos-knowledge` | TODO after D-02 |

## Phase 10: controlled deployment

Work through `.kevos/queues/DEPLOYMENT_QUEUE.json` in dependency order, only with the owner's yes, after the quota gate.
