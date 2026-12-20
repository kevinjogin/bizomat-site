// KEVOS® development continuity: the shared memory is complete and clean, and the quota gate and deployment
// readiness checks refuse what they must. No network and no git needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  FREE_DAILY_LIMITS,
  deployReadiness,
  dependencyOrder,
  evaluateQuota,
  nextResetUtc,
  scanSecrets,
  usageFromAnalytics,
  validateDeploymentQueue,
  validateMemory,
  validateRegistry,
} from '../scripts/kevos/lib.mjs';

test('the committed memory, registry and queues pass the memory check', () => {
  assert.deepEqual(validateMemory('.'), []);
});

test('every service in the registry carries all eight status levels', () => {
  const reg = JSON.parse(readFileSync('.kevos/memory/SERVICE_REGISTRY.json', 'utf8'));
  assert.deepEqual(validateRegistry(reg), []);
  assert.ok(reg.services.length >= 10);
});

test('production readiness cannot be VERIFIED without functional tests', () => {
  const reg = JSON.parse(readFileSync('.kevos/memory/SERVICE_REGISTRY.json', 'utf8'));
  const s = structuredClone(reg.services[0]);
  s.status_levels['8_production_readiness_verified'] = 'VERIFIED';
  s.status_levels['7_functional_tests_pass'] = 'UNKNOWN';
  assert.match(validateRegistry({ ...reg, services: [s] }).join('\n'), /without functional tests/);
});

test('the daily reset is the next 00:00 UTC (11:00 in Sydney in summer)', () => {
  assert.equal(nextResetUtc(new Date('2026-12-20T05:20:00Z')).toISOString(), '2026-12-21T00:00:00.000Z');
  assert.equal(nextResetUtc(new Date('2026-12-31T23:59:59Z')).toISOString(), '2027-01-01T00:00:00.000Z');
  assert.equal(nextResetUtc(new Date('2026-12-20T00:00:00Z')).toISOString(), '2026-12-21T00:00:00.000Z');
});

test('quota verdicts: ok, near at 80 %, exhausted at the limit, unknown without a reading', () => {
  const base = { workers_requests: 28_176, d1_rows_read: 489_582, d1_rows_written: 50_000, durable_object_requests: 10_881, workers_ai_neurons: 64 };
  assert.equal(evaluateQuota(base, { plan: 'free' }).verdict, 'ok');
  assert.equal(evaluateQuota({ ...base, d1_rows_written: 80_000 }, { plan: 'free' }).verdict, 'near');
  assert.equal(evaluateQuota({ ...base, d1_rows_written: 100_000 }, { plan: 'free' }).verdict, 'exhausted');
  assert.equal(evaluateQuota({ ...base, d1_rows_written: undefined }, { plan: 'free' }).verdict, 'unknown');
  // The measured reading of 2026-12-20 05:20 UTC: D1 writes over the Free limit.
  const measured = evaluateQuota({ ...base, d1_rows_written: 104_136 }, { plan: 'unknown' });
  assert.equal(measured.judgedAs, 'free');
  assert.equal(measured.verdict, 'exhausted');
});

test('a resource the deploy does not use does not block it', () => {
  const usage = { workers_requests: 1_000, d1_rows_written: 150_000 };
  assert.equal(evaluateQuota(usage, { plan: 'free', needed: ['workers_requests'] }).verdict, 'ok');
  assert.equal(evaluateQuota(usage, { plan: 'free', needed: ['d1_rows_written'] }).verdict, 'exhausted');
});

test('quota inputs that are not finite numbers count as no reading', () => {
  const r = evaluateQuota({ workers_requests: Number.NaN, d1_rows_written: 'lots' as unknown as number }, { plan: 'free', needed: ['workers_requests', 'd1_rows_written'] });
  assert.equal(r.verdict, 'unknown');
});

test('a paid plan has no daily caps to judge', () => {
  assert.equal(evaluateQuota({}, { plan: 'paid' }).verdict, 'paid');
});

test('analytics rows are summed for the given UTC day only', () => {
  const account = {
    workers: [
      { sum: { requests: 10 }, dimensions: { date: '2026-12-20' } },
      { sum: { requests: 5 }, dimensions: { date: '2026-12-20' } },
      { sum: { requests: 99 }, dimensions: { date: '2026-12-19' } },
    ],
    d1: [{ sum: { rowsRead: 7, rowsWritten: 3 }, dimensions: { date: '2026-12-20' } }],
    ai: [],
    dos: [{ sum: { requests: 2 }, dimensions: { date: '2026-12-20' } }],
  };
  assert.deepEqual(usageFromAnalytics(account, '2026-12-20'), { workers_requests: 15, d1_rows_read: 7, d1_rows_written: 3, durable_object_requests: 2, workers_ai_neurons: 0 });
});

test('the Free limits match Cloudflare documentation as checked on 2026-12-20', () => {
  assert.deepEqual(FREE_DAILY_LIMITS, { workers_requests: 100_000, d1_rows_read: 5_000_000, d1_rows_written: 100_000, durable_object_requests: 100_000, workers_ai_neurons: 10_000 });
});

const queue = (items: unknown[]) => ({ schema: 'kevos-deployment-queue/1', items });

test('the deployment queue rejects unknown dependencies, cycles and unrecorded deploys', () => {
  assert.match(validateDeploymentQueue(queue([{ id: 'A', depends_on: ['Z'] }])).join(), /unknown Z/);
  assert.match(validateDeploymentQueue(queue([{ id: 'A', depends_on: ['B'] }, { id: 'B', depends_on: ['A'] }])).join(), /cycle/);
  assert.match(validateDeploymentQueue(queue([{ id: 'A', state: 'DEPLOYED' }])).join(), /approved_by_owner/);
  assert.deepEqual(dependencyOrder([{ id: 'B', depends_on: ['A'] }, { id: 'A' }]).map((i: { id: string }) => i.id), ['A', 'B']);
});

test('deployment readiness never says yes without owner approval or with an exhausted quota', () => {
  const q = queue([
    { id: 'A', state: 'DONE' },
    { id: 'B', state: 'TODO', depends_on: ['A'], quota_resources: ['d1_rows_written'], approved_by_owner: null },
  ]);
  const item = q.items[1] as Record<string, unknown>;
  const clean = { dirty: false, behindOrigin: 0 };
  const okQuota = evaluateQuota({ d1_rows_written: 10 }, { plan: 'free' });
  assert.equal(deployReadiness(item, q, { quota: okQuota, git: clean }).ready, false);
  const approved = { ...item, approved_by_owner: 'Owner, in the project chat, 2026-12-21' };
  assert.deepEqual(deployReadiness(approved, q, { quota: okQuota, git: clean }), { ready: true, reasons: [] });
  const spent = evaluateQuota({ d1_rows_written: 120_000 }, { plan: 'free' });
  assert.match(deployReadiness(approved, q, { quota: spent, git: clean }).reasons.join(), /exhausted/);
  assert.match(deployReadiness(approved, q, { git: clean }).reasons.join(), /no quota reading/);
  assert.match(deployReadiness(approved, q, { quota: okQuota, git: { dirty: true, behindOrigin: 3 } }).reasons.join(), /uncommitted.*behind|behind/s);
  assert.match(deployReadiness(undefined, q).reasons.join(), /no such/);
});

test('the secret scan finds credential-like strings and leaves prose alone', () => {
  assert.deepEqual(scanSecrets('Run node scripts/kevos/quota.mjs before 00:00 UTC.'), []);
  assert.ok(scanSecrets('key sk_live_abcdefghijklmnop1234').includes('Stripe secret key'));
  assert.ok(scanSecrets('-----BEGIN PRIVATE KEY-----').includes('private key'));
  assert.ok(scanSecrets('account 21a5414f507ae268302531c39e888f95').length > 0);
  assert.ok(scanSecrets('someone@example.com').includes('email address'));
});
