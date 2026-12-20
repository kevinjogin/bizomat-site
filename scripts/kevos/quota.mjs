#!/usr/bin/env node
// KEVOS® quota gate: today's Cloudflare usage against the Workers Free plan's daily limits, and the next reset.
//
//   node scripts/kevos/quota.mjs                      live reading (needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID)
//   node scripts/kevos/quota.mjs --usage usage.json   judge a saved reading ({ "workers_requests": 123, ... })
//   node scripts/kevos/quota.mjs --json               machine-readable output
//   node scripts/kevos/quota.mjs --need d1_rows_written,workers_requests
//
// The token needs Account Analytics Read only. KEVOS_CF_PLAN=free|paid|unknown (default unknown, judged as free).
// Exit codes: 0 ok or paid, 2 near a limit or no reading, 3 a needed limit is exhausted, 1 error.
// It never deploys, never retries anything and never changes a plan.

import { readFileSync } from 'node:fs';
import { FREE_DAILY_LIMITS, evaluateQuota, usageFromAnalytics } from './lib.mjs';

const QUERY = `query($a:String!,$s:Time!,$e:Time!,$d:Date!){viewer{accounts(filter:{accountTag:$a}){
  workers: workersInvocationsAdaptive(limit:1000, filter:{datetime_geq:$s, datetime_leq:$e}){ sum{requests} dimensions{date} }
  d1: d1AnalyticsAdaptiveGroups(limit:1000, filter:{date_geq:$d, date_leq:$d}){ sum{rowsRead rowsWritten} dimensions{date} }
  ai: aiInferenceAdaptiveGroups(limit:1000, filter:{datetime_geq:$s, datetime_leq:$e}){ sum{totalNeurons} dimensions{date} }
  dos: durableObjectsInvocationsAdaptiveGroups(limit:1000, filter:{date_geq:$d, date_leq:$d}){ sum{requests} dimensions{date} }
}}}`;

export async function liveUsage({ token, accountId, now = new Date(), fetchImpl = fetch }) {
  const day = now.toISOString().slice(0, 10);
  const start = `${day}T00:00:00Z`;
  const res = await fetchImpl('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables: { a: accountId, s: start, e: now.toISOString(), d: day } }),
  });
  if (!res.ok) throw new Error(`Cloudflare GraphQL answered HTTP ${res.status}`);
  const body = await res.json();
  if (body.errors?.length) throw new Error(`Cloudflare GraphQL: ${body.errors.map((e) => e.message).join('; ')}`);
  const account = body.data?.viewer?.accounts?.[0];
  if (!account) throw new Error('Cloudflare GraphQL returned no account (check CLOUDFLARE_ACCOUNT_ID and the token scope)');
  return usageFromAnalytics(account, day);
}

function arg(name) {
  const i = process.argv.indexOf(name);
  return i === -1 ? undefined : process.argv[i + 1] ?? '';
}

async function main() {
  const plan = (process.env.KEVOS_CF_PLAN ?? 'unknown').toLowerCase();
  const needArg = arg('--need');
  const needed = needArg ? needArg.split(',').map((s) => s.trim()).filter(Boolean) : Object.keys(FREE_DAILY_LIMITS);
  let usage = null;
  let source = 'none';
  const file = arg('--usage');
  if (file) {
    usage = JSON.parse(readFileSync(file, 'utf8'));
    source = `file ${file}`;
  } else if (process.env.CLOUDFLARE_API_TOKEN && process.env.CLOUDFLARE_ACCOUNT_ID) {
    usage = await liveUsage({ token: process.env.CLOUDFLARE_API_TOKEN, accountId: process.env.CLOUDFLARE_ACCOUNT_ID });
    source = 'Cloudflare GraphQL analytics (live)';
  }
  const result = evaluateQuota(usage ?? {}, { plan, needed });
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ source, ...result }, null, 2));
  } else {
    console.log(`KEVOS quota gate · plan ${plan} (judged as ${result.judgedAs}) · source: ${source}`);
    console.log(`Next daily reset: ${result.resetUtc} (00:00 UTC)`);
    for (const r of result.resources) {
      const pct = r.ratio === null ? '   ?' : `${(r.ratio * 100).toFixed(0).padStart(4)}%`;
      const mark = needed.includes(r.key) ? '' : ' (not needed)';
      console.log(`  ${r.key.padEnd(24)} ${String(r.used ?? 'no reading').padStart(12)} / ${String(r.limit).padEnd(10)} ${pct}  ${r.state}${mark}`);
    }
    console.log(`Verdict: ${result.verdict}`);
    if (source === 'none') console.log('No reading: set CLOUDFLARE_API_TOKEN (Account Analytics Read) and CLOUDFLARE_ACCOUNT_ID, or pass --usage.');
  }
  process.exit(result.verdict === 'ok' || result.verdict === 'paid' ? 0 : result.verdict === 'exhausted' ? 3 : 2);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.error(`quota: ${e.message}`);
    process.exit(1);
  });
}
