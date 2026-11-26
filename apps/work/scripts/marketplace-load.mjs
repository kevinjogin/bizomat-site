#!/usr/bin/env node
// A load check of the BIZOMAT Marketplace's public search (owner's brief "Phase 6: Industrial Marketplace Pilot Readiness",
// 26 Nov 2026; docs/marketplace/README.md, "Monitoring"). It sends searches and profile reads to a running server and
// reports how long they took (median, 95th percentile, longest) and what came back. It reads only public routes, sends
// no cookies and changes nothing.
//
//   node scripts/marketplace-load.mjs <base URL> [--requests 110] [--concurrency 8] [--production]
//
// <base URL> is where the work app answers: http://127.0.0.1:8002 for a local server, or http://127.0.0.1:8080/erp for
// the local stack behind its proxy. The public routes allow 120 requests a minute from one address (more answer 429),
// so a run sends 110 by default; against
// bizomat.ai (only with --production, and only while marketplace_public is on) the check sends at most 100 requests,
// one at a time, spread over a minute: it measures, it does not load. test-node/marketplace-load.test.ts runs it against
// a server seeded with 5,000 suppliers and 20,000 listings.
//
// Exit code 0 when every answer is 200 and the 95th percentile is under --p95 (default 500 ms), else 1.

const WORDS = ['cnc', 'milling', 'laser', 'welding', 'fabrication', 'castings', 'nsw', 'stainless', 'machining', 'coating'];

export async function loadCheck({ base, requests = 110, concurrency = 8, delayMs = 0, slugs = [], fetchImpl = fetch } = {}) {
  const root = base.replace(/\/$/, '');
  const paths = [];
  for (let i = 0; i < requests; i++) {
    const kind = i % 5;
    if (kind === 4 && slugs.length) paths.push(`/api/marketplace-public/suppliers/${slugs[i % slugs.length]}`);
    else if (kind === 3) paths.push(`/api/marketplace-public/suppliers?state=${['NSW', 'VIC', 'QLD', 'WA'][i % 4]}&page=${1 + (i % 3)}`);
    else paths.push(`/api/marketplace-public/suppliers?q=${encodeURIComponent(`${WORDS[i % WORDS.length]} ${WORDS[(i * 7) % WORDS.length]}`)}`);
  }
  const times = [];
  const statuses = {};
  let next = 0;
  const worker = async () => {
    while (next < paths.length) {
      const p = paths[next++];
      const t0 = performance.now();
      let status = 0;
      try {
        const res = await fetchImpl(`${root}${p}`, { headers: { Accept: 'application/json' } });
        status = res.status;
        await res.arrayBuffer();
      } catch {
        status = 0;
      }
      times.push(performance.now() - t0);
      statuses[status] = (statuses[status] ?? 0) + 1;
      if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
    }
  };
  const started = performance.now();
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, worker));
  const seconds = (performance.now() - started) / 1000;
  times.sort((a, b) => a - b);
  const pct = (p) => (times.length ? Math.round(times[Math.min(times.length - 1, Math.floor((p / 100) * times.length))]) : 0);
  return { requests: times.length, seconds: Math.round(seconds * 10) / 10, perSecond: Math.round((times.length / seconds) * 10) / 10, p50: pct(50), p95: pct(95), max: Math.round(times.at(-1) ?? 0), statuses };
}

async function main() {
  const args = process.argv.slice(2);
  const base = args.find((a) => !a.startsWith('--'));
  const opt = (k, d) => {
    const i = args.indexOf(`--${k}`);
    return i >= 0 ? Number(args[i + 1]) : d;
  };
  if (!base) {
    console.error('Usage: node scripts/marketplace-load.mjs <base URL> [--requests 110] [--concurrency 8] [--p95 500] [--production]');
    process.exit(2);
  }
  const production = /bizomat\.ai|fly\.dev/.test(base);
  if (production && !args.includes('--production')) {
    console.error('This is a production address. Add --production to measure it gently (at most 100 requests, one at a time).');
    process.exit(2);
  }
  const r = production ? await loadCheck({ base, requests: Math.min(100, opt('requests', 60)), concurrency: 1, delayMs: 600 }) : await loadCheck({ base, requests: opt('requests', 110), concurrency: opt('concurrency', 8) });
  console.log(JSON.stringify(r, null, 2));
  const ok = Object.keys(r.statuses).every((s) => s === '200') && r.p95 < opt('p95', 500);
  process.exit(ok ? 0 : 1);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
