// KEVOS® development continuity: shared, dependency-free helpers for the scripts in scripts/kevos/ and their tests.
// Pure functions where possible, so the quota gate and the memory checks can be tested without network or git.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const MEMORY_DIR = '.kevos/memory';
export const QUEUE_DIR = '.kevos/queues';

export const MEMORY_FILES = [
  'MASTER_CONTEXT.md',
  'CURRENT_STATE.md',
  'ARCHITECTURE.md',
  'INFRASTRUCTURE.md',
  'DEVELOPMENT_RULES.md',
  'BRAND_GUIDELINES.md',
  'DECISION_LOG.md',
  'DEVELOPMENT_LOG.md',
  'KNOWN_ISSUES.md',
  'ROADMAP.md',
  'SESSION_HANDOVER.md',
  'SERVICE_REGISTRY.json',
];

export const STATUS_LEVELS = [
  '1_source_code_exists',
  '2_build_succeeds',
  '3_configuration_exists',
  '4_infrastructure_provisioned',
  '5_deployment_exists',
  '6_public_endpoint_responds',
  '7_functional_tests_pass',
  '8_production_readiness_verified',
];

export const STATUS_VALUES = ['VERIFIED', 'PARTIAL', 'NOT_FOUND', 'NOT_RUN', 'UNKNOWN', 'ACCESS_REQUIRED', 'NOT_APPLICABLE'];

// Cloudflare Workers Free plan daily limits (Cloudflare docs, checked 2026-12-20: Workers limits, D1 pricing,
// Durable Objects, Workers AI pricing). Every one resets at 00:00 UTC. On Workers Paid these are not daily caps.
export const FREE_DAILY_LIMITS = {
  workers_requests: 100_000,
  d1_rows_read: 5_000_000,
  d1_rows_written: 100_000,
  durable_object_requests: 100_000,
  workers_ai_neurons: 10_000,
};

/** The next 00:00 UTC after `now` (a Date). */
export function nextResetUtc(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
}

/**
 * Compares today's usage with the Free plan's daily limits.
 * plan: 'free' | 'paid' | 'unknown'. 'unknown' is judged as Free, because a wrong guess the other way spends a quota
 * that may be exhausted.
 * Returns { plan, judgedAs, resetUtc, resources: [{ key, used, limit, ratio, state }], verdict, needed }.
 * verdict: 'ok' (every needed resource below 80 %), 'near' (one at 80 % or more), 'exhausted' (one at or over its
 * limit), 'unknown' (a needed resource has no reading), 'paid' (paid plan: no daily caps to judge).
 */
export function evaluateQuota(usage, { plan = 'unknown', now = new Date(), needed = Object.keys(FREE_DAILY_LIMITS), nearRatio = 0.8 } = {}) {
  const resetUtc = nextResetUtc(now).toISOString();
  if (plan === 'paid') return { plan, judgedAs: 'paid', resetUtc, resources: [], verdict: 'paid', needed };
  const resources = Object.entries(FREE_DAILY_LIMITS).map(([key, limit]) => {
    const raw = usage?.[key];
    const used = typeof raw === 'number' && Number.isFinite(raw) ? raw : null;
    const ratio = used === null ? null : used / limit;
    const state = used === null ? 'unknown' : ratio >= 1 ? 'exhausted' : ratio >= nearRatio ? 'near' : 'ok';
    return { key, used, limit, ratio, state };
  });
  const relevant = resources.filter((r) => needed.includes(r.key));
  let verdict = 'ok';
  if (relevant.some((r) => r.state === 'exhausted')) verdict = 'exhausted';
  else if (relevant.some((r) => r.state === 'unknown')) verdict = 'unknown';
  else if (relevant.some((r) => r.state === 'near')) verdict = 'near';
  return { plan, judgedAs: 'free', resetUtc, resources, verdict, needed };
}

/** Sums Cloudflare GraphQL analytics rows (the shape scripts/kevos/quota.mjs asks for) into today's usage. */
export function usageFromAnalytics(account, day) {
  const sum = (rows, pick) => (rows ?? []).filter((r) => (r.dimensions?.date ?? '') === day).reduce((n, r) => n + (pick(r) ?? 0), 0);
  return {
    workers_requests: sum(account.workers, (r) => r.sum?.requests),
    d1_rows_read: sum(account.d1, (r) => r.sum?.rowsRead),
    d1_rows_written: sum(account.d1, (r) => r.sum?.rowsWritten),
    durable_object_requests: sum(account.dos, (r) => r.sum?.requests),
    workers_ai_neurons: sum(account.ai, (r) => r.sum?.totalNeurons),
  };
}

// Strings that look like credentials. Deliberately narrow, to stay quiet on ordinary prose.
const SECRET_PATTERNS = [
  { name: 'private key', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'Stripe secret key', re: /\b(sk|rk)_(live|test)_[A-Za-z0-9]{16,}/ },
  { name: 'GitHub token', re: /\b(ghp|gho|ghs|ghu|github_pat)_[A-Za-z0-9_]{20,}/ },
  { name: 'Slack token', re: /\bxox[abprs]-[A-Za-z0-9-]{10,}/ },
  { name: 'AWS access key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Cloudflare account or resource id', re: /\b[0-9a-f]{32}\b/ },
  { name: 'UUID (database id)', re: /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/ },
  { name: 'email address', re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/ },
];

/** Names of the credential-like patterns found in `text` (empty when clean). */
export function scanSecrets(text) {
  return SECRET_PATTERNS.filter((p) => p.re.test(text)).map((p) => p.name);
}

/** Problems with a parsed SERVICE_REGISTRY.json (empty when valid). */
export function validateRegistry(reg) {
  const errors = [];
  if (reg?.schema !== 'kevos-service-registry/1') errors.push('schema must be kevos-service-registry/1');
  if (!reg?.last_updated || Number.isNaN(Date.parse(reg.last_updated))) errors.push('last_updated must be an ISO date');
  if (!Array.isArray(reg?.services) || reg.services.length === 0) return [...errors, 'services must be a non-empty array'];
  const seen = new Set();
  const required = ['id', 'name', 'business_purpose', 'hosting_provider', 'last_verified', 'status_levels', 'evidence', 'operational_status', 'next_action'];
  for (const s of reg.services) {
    const label = s?.id ?? '(no id)';
    for (const f of required) if (s?.[f] === undefined) errors.push(`${label}: missing ${f}`);
    if (seen.has(s?.id)) errors.push(`${label}: duplicate id`);
    seen.add(s?.id);
    if (s?.last_verified && Number.isNaN(Date.parse(s.last_verified))) errors.push(`${label}: last_verified is not a date`);
    for (const lvl of STATUS_LEVELS) {
      const v = s?.status_levels?.[lvl];
      if (!STATUS_VALUES.includes(v)) errors.push(`${label}: status_levels.${lvl} must be one of ${STATUS_VALUES.join(', ')}`);
    }
    // A level above 3 is VERIFIED only with evidence; and production readiness never without functional tests.
    const lv = s?.status_levels ?? {};
    if (lv['8_production_readiness_verified'] === 'VERIFIED' && lv['7_functional_tests_pass'] !== 'VERIFIED') {
      errors.push(`${label}: production readiness VERIFIED without functional tests VERIFIED`);
    }
    if (Object.values(lv).includes('VERIFIED') && !(Array.isArray(s?.evidence) && s.evidence.length > 0)) {
      errors.push(`${label}: a VERIFIED level needs evidence`);
    }
  }
  return errors;
}

/** Problems with a parsed deployment queue (empty when valid): ids, dependencies, cycles, approvals. */
export function validateDeploymentQueue(q) {
  const errors = [];
  if (q?.schema !== 'kevos-deployment-queue/1') errors.push('schema must be kevos-deployment-queue/1');
  const items = Array.isArray(q?.items) ? q.items : [];
  const ids = new Set();
  for (const it of items) {
    if (!it?.id) errors.push('an item has no id');
    if (ids.has(it.id)) errors.push(`${it.id}: duplicate id`);
    ids.add(it.id);
  }
  for (const it of items) {
    for (const d of it.depends_on ?? []) if (!ids.has(d)) errors.push(`${it.id}: depends on unknown ${d}`);
    if (it.state === 'DEPLOYED' && !it.approved_by_owner) errors.push(`${it.id}: DEPLOYED without approved_by_owner`);
    if (it.state === 'DEPLOYED' && !it.result) errors.push(`${it.id}: DEPLOYED without a recorded result`);
  }
  const byId = new Map(items.map((i) => [i.id, i]));
  const visiting = new Set();
  const done = new Set();
  const visit = (id, path) => {
    if (done.has(id)) return;
    if (visiting.has(id)) {
      errors.push(`dependency cycle: ${[...path, id].join(' -> ')}`);
      return;
    }
    visiting.add(id);
    for (const d of byId.get(id)?.depends_on ?? []) if (byId.has(d)) visit(d, [...path, id]);
    visiting.delete(id);
    done.add(id);
  };
  for (const it of items) visit(it.id, []);
  return errors;
}

/** Queue items in an order where every dependency comes first (assumes a valid queue). */
export function dependencyOrder(items) {
  const byId = new Map(items.map((i) => [i.id, i]));
  const out = [];
  const seen = new Set();
  const visit = (id) => {
    if (seen.has(id) || !byId.has(id)) return;
    seen.add(id);
    for (const d of byId.get(id).depends_on ?? []) visit(d);
    out.push(byId.get(id));
  };
  for (const i of items) visit(i.id);
  return out;
}

const QUOTA_RESOURCE_MAP = { workers_requests: 'workers_requests', d1_rows_written: 'd1_rows_written', d1_rows_read: 'd1_rows_read', durable_object_requests: 'durable_object_requests', workers_ai_neurons: 'workers_ai_neurons' };

/**
 * Whether a queue item may be deployed now. Never says yes without the owner's recorded approval, finished
 * dependencies, a clean git state at origin/main (when git facts are given) and a quota verdict of ok or paid for the
 * resources the item uses. Returns { ready, reasons }.
 */
export function deployReadiness(item, queue, { quota, git } = {}) {
  const reasons = [];
  if (!item) return { ready: false, reasons: ['no such queue item'] };
  if (!item.approved_by_owner) reasons.push('no owner approval recorded (approved_by_owner is empty)');
  if (['BLOCKED', 'DEPLOYED'].includes(item.state)) reasons.push(`state is ${item.state}`);
  const byId = new Map((queue?.items ?? []).map((i) => [i.id, i]));
  for (const d of item.depends_on ?? []) {
    if (byId.get(d)?.state !== 'DEPLOYED' && byId.get(d)?.state !== 'DONE') reasons.push(`dependency ${d} is not done`);
  }
  if (git) {
    if (git.dirty) reasons.push('working tree has uncommitted changes');
    if (git.behindOrigin > 0) reasons.push(`branch is ${git.behindOrigin} commits behind origin/main`);
  }
  const needs = (item.quota_resources ?? []).map((r) => QUOTA_RESOURCE_MAP[r]).filter(Boolean);
  if (needs.length) {
    if (!quota) reasons.push('no quota reading');
    else if (quota.verdict === 'paid') {
      // Paid plan: no daily caps to check.
    } else {
      const judged = evaluateQuota(Object.fromEntries(quota.resources.map((r) => [r.key, r.used])), { plan: quota.plan, needed: needs });
      if (judged.verdict !== 'ok') reasons.push(`quota verdict ${judged.verdict} for ${needs.join(', ')}; next reset ${judged.resetUtc}`);
    }
  }
  return { ready: reasons.length === 0, reasons };
}

/** Problems with the memory folder under `root` (empty when valid). */
export function validateMemory(root = '.') {
  const errors = [];
  for (const f of MEMORY_FILES) {
    const p = join(root, MEMORY_DIR, f);
    if (!existsSync(p)) {
      errors.push(`missing ${MEMORY_DIR}/${f}`);
      continue;
    }
    const text = readFileSync(p, 'utf8');
    if (f.endsWith('.md') && !/\b20\d\d-\d\d-\d\d\b/.test(text)) errors.push(`${f}: no date (YYYY-MM-DD) recorded`);
    const found = scanSecrets(text);
    if (found.length) errors.push(`${f}: looks like it holds ${found.join(', ')}`);
  }
  const regPath = join(root, MEMORY_DIR, 'SERVICE_REGISTRY.json');
  if (existsSync(regPath)) {
    try {
      errors.push(...validateRegistry(JSON.parse(readFileSync(regPath, 'utf8'))).map((e) => `SERVICE_REGISTRY.json: ${e}`));
    } catch (e) {
      errors.push(`SERVICE_REGISTRY.json: not valid JSON (${e.message})`);
    }
  }
  for (const q of ['DEPLOYMENT_QUEUE.json', 'PUBLISHING_QUEUE.json']) {
    const p = join(root, QUEUE_DIR, q);
    if (!existsSync(p)) {
      errors.push(`missing ${QUEUE_DIR}/${q}`);
      continue;
    }
    const text = readFileSync(p, 'utf8');
    const found = scanSecrets(text);
    if (found.length) errors.push(`${q}: looks like it holds ${found.join(', ')}`);
    try {
      const parsed = JSON.parse(text);
      if (q === 'DEPLOYMENT_QUEUE.json') errors.push(...validateDeploymentQueue(parsed).map((e) => `DEPLOYMENT_QUEUE.json: ${e}`));
    } catch (e) {
      errors.push(`${q}: not valid JSON (${e.message})`);
    }
  }
  return errors;
}

export function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}
