#!/usr/bin/env node
// KEVOS® smoke test: checks every host and application path through the edge proxy. No dependencies (Node 22).
//
// Everything lives under bizomat.ai: the website at the root, CAD Automation under /cad, Project Management under
// /tasks (infrastructure/proxy/routes.mjs). www.bizomat.ai and the former domain kevos.com (www.kevos.com) answer 301
// to the same path on bizomat.ai. cados.kevos.com is CAD Automation's legacy hostname, kept for the integrations set
// up with it: since 4 Dec 2026 its DNS points at the KEVOS® app, whose proxy sends it to CAD Automation in the work
// Machine (the Fly app cados is stopped). work.kevos.com is retired (no DNS) and not checked.
//
// Production since 19 Dec 2026 (owner, 20 Dec 2026: keep it): kevos.com is the primary address, served by Cloudflare
// Workers (kevos-resources for the website, kevos-systems for /tasks, /erp and the other tools, kevos-solidworks-mcp
// for /cad and CAD's program paths). bizomat.ai answers 301 (308 for other methods) to the same path and query on
// kevos.com, except CAD Automation's paths, which it still serves for the connectors and computers set up with
// https://bizomat.ai/cad. www.kevos.com answers 301 to the same path on kevos.com (a redirect rule in the kevos.com
// zone). cados.kevos.com is served by kevos-solidworks-mcp. The Fly app `bizomat` no longer receives public traffic.
// Live mode checks that production; hosts and preview modes still check the Fly proxy (the compose stack in CI).
//
//   node infrastructure/smoke/smoke.mjs [base-url] [options]
//
//   base-url        live mode: the app's own address, where the proxy's health and readiness endpoints answer
//                   (default https://bizomat.fly.dev; the proxy answers /__proxy/* only there, so a public host such as
//                   https://bizomat.ai given here is replaced by the default for those checks)
//                   hosts mode: where the proxy answers (http://127.0.0.1:8080, the compose stack)
//   --mode M        live     the default: each public host by its real name, as a visitor reaches it (production on
//                            Cloudflare, above; the Fly proxy's own endpoints are skipped). Each public host's DNS is
//                            looked up first: a failed check on a host whose DNS is still waiting for a planned change
//                            (PENDING below) is reported BLOCKED with the addresses found, not FAIL
//                   hosts    every request goes to base-url with the public host's name in the Host header (the
//                            compose stack, a direct run); the default for a local base-url (localhost, 127.x, ::1,
//                            a private address, a name without a dot)
//                   preview  only when asked for: a cutover check on https://<app>.fly.dev while the app runs with
//                            BIZOMAT_PREVIEW_ROUTING=1 (off in production): the fly.dev host routes by path as
//                            bizomat.ai does; the legacy CAD hostname through the preview cookie (/__preview/cad);
//                            host-specific checks are tried with a Host header and only warn if the edge does not pass
//                            it through
//   --skip a,b      skip groups: dns (live), proxy (its own health and readiness), routing (public hosts and
//                   redirects), web, cad, work
//   --stub a,b      these backends are stand-ins (infrastructure/local/stub-upstream.mjs): check that requests
//                   reach them through the proxy with clean headers instead of checking the real app
//   --wait N        wait up to N seconds for /__proxy/health (and /__proxy/ready) first
//   --json          print the report as JSON as well
// Exit 0 when nothing failed or was blocked (warnings: pages not built yet, edge-dependent checks in preview mode);
// 1 when a check failed; 2 when nothing failed but a check is blocked by DNS or external configuration.

import dns from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import tls from 'node:tls';

// The Knowledge Centre (/learn/, owner 20 Nov 2026) holds every system's guide; the old /systems/*/guide/ answer 301 there.
// An entry with a fragment (/systems/#erp) is a section of a page: a browser never sends the fragment, so the page is
// requested without it (/systems/) and must hold the element the fragment names (id="erp").
const PAGES = ['/', '/systems/', '/systems/#erp', '/systems/#crm', '/systems/#finance', '/systems/#projects', '/systems/#engineering', '/systems/#manufacturing', '/systems/#whs', '/learn/', '/learn/#crm', '/learn/#procurement', '/learn/#workflows', '/learn/#workflow-procure-to-pay', '/resources/', '/tools/', '/reados/', '/engine-room/', '/privacy/', '/terms/', '/disclaimer/'];
// Pages that moved: the old address answers 301 to the new one (About and Proof of Work became the Engine Room; the
// design preview was retired, owner 14 Nov 2026; the product pages became the Systems pages). The Location must name
// the new address exactly, fragment included.
const MOVED = [['/about/', '/engine-room/'], ['/proof-of-work/', '/engine-room/'], ['/system-preview/', '/systems/#erp'], ['/erp-design-preview/', '/systems/#erp'],
  // The product pages became the Systems pages (owner, 14 Nov 2026).
  ['/products/', '/systems/'], ['/work/', '/systems/#projects'], ['/cad-automation/', '/systems/#engineering'], ['/crm-platform/', '/systems/#crm'], ['/crm-platform/guide/', '/learn/#crm'], ['/finance-platform/', '/systems/#finance'], ['/finance-platform/guide/', '/learn/#finance'],
  // The user guides moved into the Knowledge Centre (owner, 20 Nov 2026).
  ['/systems/erp/guide/', '/learn/#getting-started'], ['/systems/crm/guide/', '/learn/#crm'], ['/systems/finance/guide/', '/learn/#finance'], ['/systems/projects/guide/', '/learn/#projects'],
  ['/systems/engineering/guide/', '/learn/#cad-automation'], ['/systems/manufacturing/guide/', '/learn/#manufacturing'], ['/systems/whs/guide/', '/learn/#whs']];
const HSTS = /max-age=\d{7,}/;

// The app's own address: in live mode the proxy's health and readiness endpoints are checked there, because the proxy
// answers /__proxy/* only on its own address, never on a public host (routes.mjs, decide()).
const DEFAULT_APP = 'https://bizomat.fly.dev';
// The public hosts checked by their real names in live mode. Each is proxied by Cloudflare (19 Dec 2026), so its DNS
// must resolve; a host with `appHost` must also share that host's addresses (the same Cloudflare zone, proxied).
const LIVE_HOSTS = [
  { host: 'kevos.com' },
  { host: 'www.kevos.com' },
  { host: 'bizomat.ai' },
  { host: 'www.bizomat.ai', appHost: 'bizomat.ai' },
  { host: 'cados.kevos.com' },
];
// The host that stands for the platform in live mode: the primary address since 19 Dec 2026.
const LIVE_PRIMARY = 'kevos.com';
// Public hosts whose DNS still waits for a planned change (docs/BIZOMAT-DEPLOYMENT.md, section 6). While such a host's
// addresses are not its app's, its failed checks are reported BLOCKED with the addresses found, not FAIL; the checks
// themselves are unchanged and pass only once the host answers as intended. Never list kevos.com, bizomat.ai,
// www.kevos.com or cados.kevos.com: their DNS is in place, so a failure there is a fault.
const PENDING = {
  'www.bizomat.ai': 'Brevo\'s branded email subdomain; it moves only after Brevo has moved to another name and been tested',
};

/** A base-url on this computer or a private network: the compose stack or a direct run, checked in hosts mode. */
function isLocal(hostname) {
  const h = hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (h === 'localhost' || h.endsWith('.localhost') || (!h.includes('.') && !h.includes(':'))) return true;
  if (net.isIPv4(h)) {
    const [a, b] = h.split('.').map(Number);
    return a === 127 || a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
  }
  if (net.isIPv6(h)) return h === '::1' || /^f[cd]/.test(h);
  return false;
}

function parseArgs(argv) {
  const opts = { base: '', mode: '', skip: new Set(), stub: new Set(), wait: 0, json: false, note: '' };
  const rest = [...argv];
  while (rest.length) {
    const a = rest.shift();
    if (a === '--mode') opts.mode = rest.shift();
    else if (a === '--skip') for (const g of (rest.shift() || '').split(',')) opts.skip.add(g.trim());
    else if (a === '--stub') for (const g of (rest.shift() || '').split(',')) opts.stub.add(g.trim());
    else if (a === '--wait') opts.wait = Number(rest.shift() || 0);
    else if (a === '--json') opts.json = true;
    else if (a === '-h' || a === '--help') {
      process.stdout.write(`${readHelp()}\n`);
      process.exit(0);
    } else if (!a.startsWith('--')) opts.base = a;
    else throw new Error(`unknown option ${a}`);
  }
  // live is the default; a local base-url can only be the compose stack or a direct run (hosts); preview only when asked
  if (!opts.mode) opts.mode = opts.base && isLocal(new URL(opts.base).hostname) ? 'hosts' : 'live';
  if (!['hosts', 'preview', 'live'].includes(opts.mode)) throw new Error(`--mode must be live, hosts or preview`);
  let base = new URL(opts.base || (opts.mode === 'hosts' ? 'http://127.0.0.1:8080' : DEFAULT_APP));
  if (opts.mode === 'live' && LIVE_HOSTS.some((h) => h.host === base.hostname)) {
    opts.note = `${base.origin} is a public host, and the proxy answers its own endpoints only on the app's address: those checks go to ${DEFAULT_APP}`;
    base = new URL(DEFAULT_APP);
  }
  opts.baseUrl = base;
  return opts;
}

function readHelp() {
  return 'usage: node infrastructure/smoke/smoke.mjs [base-url] [--mode live|hosts|preview] [--skip groups] [--stub groups] [--wait seconds] [--json]';
}

const opts = parseArgs(process.argv.slice(2));
const base = opts.baseUrl;
const baseTls = base.protocol === 'https:';
const basePort = Number(base.port || (baseTls ? 443 : 80));

// ------------------------------------------------------------------------------------------- HTTP plumbing

/** Where a request for `host` goes in this mode: {connectHost, port, tls, servername, hostHeader}. */
function target(host) {
  if (opts.mode === 'live' && host !== base.hostname) return { connectHost: host, port: 443, tls: true, servername: host, hostHeader: host };
  return { connectHost: base.hostname, port: basePort, tls: baseTls, servername: base.hostname, hostHeader: host };
}

// The most of a body kept: /learn/ is every guide on one page (1.7 MB on 21 Nov 2026).
const MAX_BODY = 8_000_000;

function send(host, { method = 'GET', path = '/', headers = {}, body } = {}) {
  const t = target(host);
  return new Promise((resolve) => {
    const lib = t.tls ? https : http;
    const req = lib.request({
      host: t.connectHost.replace(/^\[|\]$/g, ''),
      port: t.port,
      servername: t.tls && !net.isIP(t.servername) ? t.servername : undefined,
      method,
      path,
      headers: { Host: t.hostHeader, 'User-Agent': 'bizomat-smoke/1', ...headers },
      agent: false,
      setHost: false,
      timeout: 20_000,
    });
    req.on('timeout', () => req.destroy(Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' })));
    req.on('response', (res) => {
      const chunks = [];
      let size = 0;
      res.on('data', (c) => {
        size += c.length;
        if (size <= MAX_BODY) chunks.push(c);
      });
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve({ status: res.statusCode, headers: res.headers, text, truncated: size > MAX_BODY, json: () => JSON.parse(text) });
      });
      res.on('error', (err) => resolve({ status: 0, error: err.code || err.message, headers: {}, text: '' }));
    });
    req.on('error', (err) => resolve({ status: 0, error: err.code || err.message, headers: {}, text: '' }));
    if (body !== undefined) req.end(body);
    else req.end();
  });
}

/** A WebSocket handshake: resolves the status code of the answer (101 when accepted). */
function wsHandshake(host, path, headers = {}) {
  const t = target(host);
  return new Promise((resolve) => {
    const opts2 = { host: t.connectHost.replace(/^\[|\]$/g, ''), port: t.port };
    const socket = t.tls ? tls.connect({ ...opts2, servername: net.isIP(t.servername) ? undefined : t.servername }) : net.connect(opts2);
    const done = (status, head = '') => {
      socket.destroy();
      resolve({ status, head });
    };
    socket.setTimeout(20_000, () => done(0));
    socket.on('error', () => done(0));
    socket.once(t.tls ? 'secureConnect' : 'connect', () => {
      const lines = [`GET ${path} HTTP/1.1`, `Host: ${t.hostHeader}`, 'Upgrade: websocket', 'Connection: Upgrade',
        'Sec-WebSocket-Version: 13', `Sec-WebSocket-Key: ${Buffer.from('bizomat-smoke-16').toString('base64')}`];
      for (const [k, v] of Object.entries(headers)) lines.push(`${k}: ${v}`);
      socket.write(`${lines.join('\r\n')}\r\n\r\n`);
    });
    let buf = '';
    socket.on('data', (c) => {
      buf += c.toString('latin1');
      const end = buf.indexOf('\r\n\r\n');
      if (end >= 0) done(Number(buf.split(' ')[1]) || 0, buf.slice(0, end));
    });
  });
}

// ------------------------------------------------------------------------------------------- reporting

const results = [];
function record(level, group, name, detail = '') {
  // The checks' labels name bizomat.ai, the platform's address through the Fly proxy; in live mode they reach kevos.com.
  if (opts.mode === 'live' && ['web', 'cad', 'work'].includes(group)) name = name.replace(/\bbizomat\.ai(?=\/| |$)/g, LIVE_PRIMARY);
  results.push({ level, group, name, detail });
  const tag = { pass: 'PASS', warn: 'WARN', fail: 'FAIL', blocked: 'BLOCKED', skip: 'SKIP' }[level];
  process.stdout.write(`${tag.padEnd(7)}  ${group.padEnd(7)}  ${name}${detail ? `  (${detail})` : ''}\n`);
}
const pass = (g, n, d) => record('pass', g, n, d);
const fail = (g, n, d) => record('fail', g, n, d);
const blocked = (g, n, d) => record('blocked', g, n, d);
const warn = (g, n, d) => record('warn', g, n, d);
const skip = (g, n, d) => record('skip', g, n, d);
const describe = (r) => (r.status ? `HTTP ${r.status}` : `no answer: ${r.error}`);

// ------------------------------------------------------------------------------------------- DNS (live mode)

const lookups = new Map();
const blockedHosts = new Set();
/** Every address a name resolves to, as a request would connect: {list} or {error}. Each name once per run. */
function addressesOf(name) {
  if (!lookups.has(name)) {
    lookups.set(name, dns.promises.lookup(name, { all: true }).then(
      (found) => ({ list: [...new Set(found.map((a) => a.address))] }),
      (err) => ({ error: err.code || err.message }),
    ));
  }
  return lookups.get(name);
}

/** Live mode: whether a public host's DNS points at the app that serves it, {ok: true|false|null, appHost, detail};
 * null for a host this run does not reach by its real name. */
async function dnsOf(host) {
  if (opts.mode !== 'live') return null;
  const entry = LIVE_HOSTS.find((h) => h.host === host);
  if (!entry) return null;
  const appHost = entry.appHost || '';
  const got = await addressesOf(host);
  if (got.error) return { ok: false, appHost, detail: `${host} does not resolve (${got.error})` };
  if (!appHost) return { ok: true, appHost, detail: `${host} resolves to ${got.list.join(', ')}` };
  const want = await addressesOf(appHost);
  if (want.error) return { ok: null, appHost, detail: `${appHost} does not resolve (${want.error}), so ${host} cannot be compared with it` };
  const ok = got.list.some((a) => want.list.includes(a));
  return { ok, appHost, detail: `${host} resolves to ${got.list.join(', ')}${ok ? `, the address of ${appHost}` : `, not to ${appHost} (${want.list.join(', ')})`}` };
}

/**
 * Runs one check. `host` (live mode) is the public host the check reaches by its real name: when the check fails and
 * that host's DNS does not point at its app, the result says so; for a host in PENDING it is BLOCKED (DNS or external
 * configuration, waiting for a planned change), for any other host it stays FAIL.
 */
async function check(group, name, fn, { soft = false, host = '' } = {}) {
  if (opts.skip.has(group)) return;
  let failure;
  try {
    const out = await fn();
    if (out === true) return pass(group, name);
    if (out && out.skip) return skip(group, name, out.skip);
    if (out && out.warn) return warn(group, name, out.warn);
    failure = out && out.fail ? out.fail : 'failed';
  } catch (err) {
    failure = String(err.message || err);
  }
  if (soft) return warn(group, name, `${failure}; the edge may not pass this Host through before DNS`);
  const d = host ? await dnsOf(host) : null;
  if (!d || d.ok !== false) return fail(group, name, failure);
  const detail = failure === d.detail ? failure : `${failure}; ${d.detail}`;
  if (PENDING[host]) {
    blockedHosts.add(host);
    return blocked(group, name, detail);
  }
  return fail(group, name, d.appHost ? `${detail}: its DNS should point at ${d.appHost}` : detail);
}

// ------------------------------------------------------------------------------------------- checks

const previewCookie = {};
async function previewSwitch(backend) {
  if (opts.mode !== 'preview') return '';
  if (previewCookie[backend] !== undefined) return previewCookie[backend];
  const r = await send(base.hostname, { path: `/__preview/${backend}` });
  const set = [].concat(r.headers['set-cookie'] || []).find((c) => c.startsWith('bizomat_preview='));
  previewCookie[backend] = r.status === 303 && set ? set.split(';')[0] : '';
  return previewCookie[backend];
}

/** The host that stands for the platform in this mode: kevos.com in live mode (production on Cloudflare since
 * 19 Dec 2026), the fly.dev host in preview mode, bizomat.ai through the Fly proxy in hosts mode. */
const platformHost = () => (opts.mode === 'preview' ? base.hostname : opts.mode === 'live' ? LIVE_PRIMARY : 'bizomat.ai');

/** A request to bizomat.ai (preview mode: the fly.dev host): the website, /cad/... and /tasks/... by path. */
function onPlatform(req = {}) {
  return send(platformHost(), req);
}

/** A request to a legacy hostname whose app answers at the root (cados.kevos.com; preview mode: the fly.dev host with
 * the preview cookie for that backend). */
async function onOldHost(backend, host, req = {}) {
  if (opts.mode !== 'preview') return send(host, req);
  const cookie = await previewSwitch(backend);
  if (!cookie) return { status: 0, error: 'preview switch did not answer with a cookie (BIZOMAT_PREVIEW_ROUTING=1?)', headers: {}, text: '' };
  return send(base.hostname, { ...req, headers: { ...(req.headers || {}), Cookie: cookie } });
}

const json = (r) => {
  try {
    return r.json();
  } catch {
    return null;
  }
};

/** A page entry as a browser uses it: the path it requests (never the fragment) and the id it then scrolls to. */
function splitFragment(entry) {
  const at = entry.indexOf('#');
  return at < 0 ? { path: entry, id: '' } : { path: entry.slice(0, at), id: decodeURIComponent(entry.slice(at + 1)) };
}

/** Whether the HTML holds an element with this id (quoted or not). */
function hasId(html, id) {
  const e = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\sid=(?:"${e}"|'${e}'|${e}(?=[\\s/>]))`).test(html);
}

/** Whether a redirect's Location (relative, or absolute on the platform's host) names `to` exactly: path, query and
 * fragment. */
function locationIs(location, to) {
  const own = `https://${platformHost()}`;
  try {
    const got = new URL(location, own);
    return (got.origin === own || got.origin === 'https://bizomat.ai') && got.href === new URL(to, got.origin).href;
  } catch {
    return false;
  }
}

/** Each page once per run: several entries are sections of the same page (/systems/, /learn/). */
const pages = new Map();
function page(path) {
  if (!pages.has(path)) pages.set(path, onPlatform({ path, headers: { Accept: 'text/html' } }));
  return pages.get(path);
}

async function waitForProxy() {
  if (!opts.wait) return;
  const until = Date.now() + opts.wait * 1000;
  for (;;) {
    const h = await send(base.hostname, { path: '/__proxy/health' });
    const r = h.status === 200 ? await send(base.hostname, { path: '/__proxy/ready' }) : h;
    if (r.status === 200) return;
    if (Date.now() > until) return;
    await new Promise((res) => setTimeout(res, 3000));
  }
}

/** Live mode: each public host's DNS, before the checks that reach it by name. */
async function dnsChecks() {
  if (opts.mode !== 'live') return;
  for (const { host } of LIVE_HOSTS) {
    const d = await dnsOf(host);
    const name = d.appHost ? `${host} shares the addresses of ${d.appHost} (proxied in the same zone)` : `${host} resolves`;
    await check('dns', name, async () => d.ok === true || { fail: d.detail }, { host });
  }
}

/** The proxy's own endpoints, on the app's address (live mode: bizomat.fly.dev), never on a public host. */
async function proxyChecks() {
  if (opts.mode === 'live') return skip('proxy', 'the Fly proxy\'s own endpoints', 'production is served by Cloudflare Workers since 19 Dec 2026; the proxy is checked in hosts mode');
  await check('proxy', `/__proxy/health answers on ${base.host}`, async () => {
    const r = await send(base.hostname, { path: '/__proxy/health' });
    return (r.status === 200 && json(r)?.ok === true) || { fail: describe(r) };
  });
  await check('proxy', `/__proxy/ready on ${base.host}: every backend answers its health check`, async () => {
    const r = await send(base.hostname, { path: '/__proxy/ready' });
    if (r.status === 200) return true;
    let detail = describe(r);
    try {
      const down = Object.entries(r.json().upstreams || {}).filter(([, v]) => !v.ok).map(([k, v]) => `${k}: ${v.status || v.error}`);
      if (down.length) detail += `; down: ${down.join(', ')}`;
    } catch { /* not JSON */ }
    return { fail: detail };
  });
}

/** Live mode: the public hosts and redirects of production on Cloudflare (19 Dec 2026). */
async function liveRoutingChecks() {
  const moves = [
    ['bizomat.ai', '/tools/?smoke=1&x=%2F', 'GET', 301],
    ['bizomat.ai', '/', 'HEAD', 301],
    ['bizomat.ai', '/erp/login', 'GET', 301],
    ['bizomat.ai', '/api/contact', 'POST', 308],
    ['www.kevos.com', '/engine-room/?smoke=1', 'GET', 301],
  ];
  for (const [host, path, method, status] of moves) {
    await check('routing', `${method} ${host}${path} -> ${status} https://${LIVE_PRIMARY}${path}`, async () => {
      const r = await send(host, { path, method, ...(method === 'POST' ? { headers: { 'Content-Type': 'application/json' }, body: '{}' } : {}) });
      if (r.status !== status) return { fail: `${describe(r)} ${r.headers.location || ''}` };
      return r.headers.location === `https://${LIVE_PRIMARY}${path}` || { fail: `Location ${r.headers.location}` };
    }, { host });
  }
  // CAD Automation stays served at bizomat.ai/cad for the connectors and computers set up with that address.
  await check('routing', 'bizomat.ai/cad is still served there, not redirected (/cad/healthz; /cad/mcp 401)', async () => {
    const h = await send('bizomat.ai', { path: '/cad/healthz' });
    if (h.status !== 200 || json(h)?.ok !== true) return { fail: `/cad/healthz: ${describe(h)} ${h.headers.location || ''}` };
    const m = await send('bizomat.ai', { method: 'POST', path: '/cad/mcp', headers: MCP_HEADERS, body: MCP_INIT });
    return m.status === 401 || { fail: `/cad/mcp: ${describe(m)}` };
  }, { host: 'bizomat.ai' });
  await check('routing', 'www.bizomat.ai redirects, path and query kept', async () => {
    const path = '/engine-room/?smoke=1';
    const r = await send('www.bizomat.ai', { path });
    const ok = [`https://bizomat.ai${path}`, `https://${LIVE_PRIMARY}${path}`];
    return ([301, 308].includes(r.status) && ok.includes(r.headers.location)) || { fail: `${describe(r)} ${r.headers.location || ''}` };
  }, { host: 'www.bizomat.ai' });
  await check('routing', `POST ${LIVE_PRIMARY}/api/contact is answered by the website, not redirected`, async () => {
    const r = await send(LIVE_PRIMARY, { method: 'POST', path: '/api/contact', headers: { 'Content-Type': 'application/json', Origin: `https://${LIVE_PRIMARY}` }, body: '{}' });
    if (!r.status) return { fail: describe(r) };
    return ![301, 307, 308, 404, 502, 503, 504].includes(r.status) || { fail: describe(r) };
  }, { host: LIVE_PRIMARY });
}

/** Public hosts and redirects: what a visitor's browser sees, by host name. */
async function routingChecks() {
  if (opts.mode === 'live') return liveRoutingChecks();
  const hostDependent = opts.mode === 'preview';
  if (opts.mode !== 'live') {
    await check('routing', 'an unknown host gets 421', async () => {
      const r = await send('unknown.invalid', { path: '/' });
      return r.status === 421 || { fail: describe(r) };
    }, { soft: hostDependent });
    await check('routing', 'no subdomains: cad.bizomat.ai and work.bizomat.ai get 421', async () => {
      for (const host of ['cad.bizomat.ai', 'work.bizomat.ai']) {
        const r = await send(host, { path: '/' });
        if (r.status !== 421) return { fail: `${host}: ${describe(r)}` };
      }
      return true;
    }, { soft: hostDependent });
  }
  await check('routing', 'www.bizomat.ai redirects to the apex, path and query kept', async () => {
    for (const path of ['/engine-room/?smoke=1', '/cad/docs?smoke=1']) {
      const r = await send('www.bizomat.ai', { path });
      if (r.status !== 301 || r.headers.location !== `https://bizomat.ai${path}`) return { fail: `${path}: ${describe(r)} ${r.headers.location || ''}` };
    }
    return true;
  }, { soft: hostDependent, host: 'www.bizomat.ai' });
  for (const [from, to] of [['/CAD/docs?smoke=1', '/cad/docs?smoke=1'], ['/Tasks', '/tasks']]) {
    await check('routing', `${from} on bizomat.ai answers 301 to ${to}`, async () => {
      const r = await onPlatform({ path: from });
      return (r.status === 301 && r.headers.location === to) || { fail: `${describe(r)} ${r.headers.location || ''}` };
    }, { host: 'bizomat.ai' });
  }
  // The former domain kevos.com: every address answers 301 to the same path and query on bizomat.ai, with HSTS (the
  // proxy's rule in routes.mjs, which kevos.com reaches once its DNS points at the KEVOS® app: the approved plan).
  const moves = [
    ['kevos.com', '/tools/?smoke=1&x=%2F', 'GET', '/tools/?smoke=1&x=%2F'],
    ['kevos.com', '/reados/', 'GET', '/reados/'],
    ['kevos.com', '/insights/some-old-post/', 'GET', '/insights/some-old-post/'],
    ['kevos.com', '/', 'HEAD', '/'],
    ['www.kevos.com', '/engine-room/', 'GET', '/engine-room/'],
    // kevos.com/cad/ was the CAD Automation page; on bizomat.ai /cad is the application itself
    ['kevos.com', '/cad/?smoke=1', 'GET', '/systems/?smoke=1#engineering'],
  ];
  for (const [host, path, method, to] of moves) {
    await check('routing', `${method} ${host}${path} -> 301 https://bizomat.ai${to}`, async () => {
      const r = await send(host, { path, method });
      if (r.status !== 301) return { fail: describe(r) };
      if (r.headers.location !== `https://bizomat.ai${to}`) return { fail: `Location ${r.headers.location}` };
      if (opts.mode !== 'preview' && !HSTS.test(r.headers['strict-transport-security'] || '')) return { fail: 'no HSTS on the redirect' };
      return true;
    }, { soft: hostDependent, host });
  }
  if (opts.stub.has('web')) return; // the stand-in's own kevos.com checks are in webChecks
  // Kept for now (owner, 22 Nov 2026): kevos.com/api/* is passed to the website, not redirected, until the contact
  // form's and other callers' use of it has been looked into.
  await check('routing', 'POST kevos.com/api/contact is passed to the website, not redirected (old cached forms)', async () => {
    const r = await send('kevos.com', { method: 'POST', path: '/api/contact', headers: { 'Content-Type': 'application/json', Origin: 'https://kevos.com' }, body: '{}' });
    if (!r.status) return { fail: describe(r) };
    if ([301, 308, 421, 502, 503, 504].includes(r.status)) return { fail: `${describe(r)}: not answered by web` };
    return true;
  }, { soft: opts.mode === 'preview', host: 'kevos.com' });
}

async function webChecks() {
  if (opts.stub.has('web')) {
    await stubChecks('web', 'bizomat.ai', '/__stub/echo');
    await check('web', 'POST to kevos.com outside /api is 308 to bizomat.ai', async () => {
      const r = await send('kevos.com', { method: 'POST', path: '/__stub/echo', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      return (r.status === 308 && r.headers.location === 'https://bizomat.ai/__stub/echo') || { fail: describe(r) };
    }, { soft: opts.mode === 'preview' });
    await check('web', 'POST kevos.com/api/... is proxied, not redirected', async () => {
      const r = await send('kevos.com', { method: 'POST', path: '/api/contact', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      return (r.headers['x-bizomat-stub'] === 'web') || { fail: `${describe(r)} did not reach web` };
    }, { soft: opts.mode === 'preview' });
    return;
  }
  for (const [from, to] of MOVED) {
    await check('web', `${from} moved to ${to}`, async () => {
      const r = await onPlatform({ path: from, headers: { Accept: 'text/html' } });
      const location = r.headers.location || '';
      return (r.status === 301 && locationIs(location, to)) || { fail: `${describe(r)} ${location}` };
    });
  }
  for (const entry of PAGES) {
    const { path, id } = splitFragment(entry);
    await check('web', id ? `page ${entry} (${path} has id="${id}")` : `page ${entry}`, async () => {
      const r = await page(path);
      if (r.status === 200) {
        if (!/<html/i.test(r.text)) return { fail: 'not an HTML page' };
        if (id && !hasId(r.text, id)) return { fail: `no element with id="${id}"${r.truncated ? ` in its first ${MAX_BODY} bytes` : ''}` };
        return true;
      }
      if (r.status === 404) return { warn: '404: not built yet' };
      return { fail: describe(r) };
    });
  }
  // The retired design preview: none of its old files is served (every address under it answers 301 to /systems/#erp).
  await check('web', 'the retired design preview serves nothing (/system-preview/assets/...: 301 to /systems/#erp)', async () => {
    const r = await onPlatform({ path: '/system-preview/assets/index.js' });
    return (r.status === 301 && locationIs(r.headers.location || '', '/systems/#erp')) || { fail: `${describe(r)} ${r.headers.location || ''}` };
  });
  await check('web', 'security headers on /', async () => {
    const r = await onPlatform({ path: '/', headers: { Accept: 'text/html' } });
    if (r.status !== 200) return { fail: describe(r) };
    const h = r.headers;
    const missing = [];
    if (opts.mode !== 'preview' && !HSTS.test(h['strict-transport-security'] || '')) missing.push('Strict-Transport-Security');
    if ((h['x-content-type-options'] || '').toLowerCase() !== 'nosniff') missing.push('X-Content-Type-Options');
    if (!h['content-security-policy']) missing.push('Content-Security-Policy');
    if (!/deny|sameorigin/i.test(h['x-frame-options'] || '') && !/frame-ancestors/.test(h['content-security-policy'] || '')) missing.push('X-Frame-Options or frame-ancestors');
    if (!h['referrer-policy']) missing.push('Referrer-Policy');
    return missing.length === 0 || { fail: `missing ${missing.join(', ')}` };
  });
  await check('web', 'paths that only look like the applications\' are the website\'s', async () => {
    for (const path of ['/cadence', '/tasksfoo', '/.well-known/security.txt']) {
      const r = await onPlatform({ path, headers: { Accept: 'text/html' } });
      // the website answers (a page or its 404); CAD Automation would redirect into /cad, Project Management into /tasks
      if (r.status === 0 || r.status >= 500 || /^\/(cad|tasks)(\/|$)/.test(r.headers.location || '')) return { fail: `${path}: ${describe(r)} ${r.headers.location || ''}` };
    }
    return true;
  });
}

const MCP_INIT = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'bizomat-smoke', version: '1' } } });
const MCP_HEADERS = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };

async function cadChecks() {
  if (opts.stub.has('cad')) {
    await stubChecks('cad', 'bizomat.ai', '/cad/__stub/echo');
    await stubChecks('cad', 'cados.kevos.com', '/__stub/echo');
    return;
  }
  // bizomat.ai/cad (preview mode: the fly.dev host, by path)
  await check('cad', 'bizomat.ai/cad/healthz', async () => {
    const r = await onPlatform({ path: '/cad/healthz' });
    return (r.status === 200 && json(r)?.ok === true) || { fail: describe(r) };
  });
  await check('cad', 'bizomat.ai/cad/ is the app, with its page policy and links under /cad', async () => {
    const r = await onPlatform({ path: '/cad/', headers: { Accept: 'text/html' } });
    if (r.status !== 200 || !/text\/html/.test(r.headers['content-type'] || '')) return { fail: describe(r) };
    if (!/script-src 'self'/.test(r.headers['content-security-policy'] || '')) return { fail: 'no page policy (Content-Security-Policy)' };
    // the stylesheet's version query changes with CAD releases (?v=kevos2 on Fly, none on Cloudflare on 20 Dec 2026)
    if (!/href="\/cad\/ui\/cados\.css(?:\?[^"]*)?"/.test(r.text)) return { fail: 'its links do not name /cad' };
    return true;
  });
  await check('cad', 'bizomat.ai/cad/login: the sign-in page', async () => {
    const r = await onPlatform({ path: '/cad/login', headers: { Accept: 'text/html' } });
    return (r.status === 200 && /text\/html/.test(r.headers['content-type'] || '')) || { fail: describe(r) };
  });
  await check('cad', 'bizomat.ai/cad/mcp without a token: 401 naming the metadata at the root of the host (RFC 9728)', async () => {
    const r = await onPlatform({ method: 'POST', path: '/cad/mcp', headers: MCP_HEADERS, body: MCP_INIT });
    if (r.status !== 401) return { fail: describe(r) };
    return /resource_metadata="https:\/\/[^/"]+\/\.well-known\/oauth-protected-resource\/cad\/mcp"/.test(r.headers['www-authenticate'] || '') || { fail: `WWW-Authenticate ${r.headers['www-authenticate']}` };
  });
  await check('cad', 'bizomat.ai/.well-known/oauth-protected-resource/cad/mcp and the issuer\'s metadata', async () => {
    const pr = await onPlatform({ path: '/.well-known/oauth-protected-resource/cad/mcp' });
    const j = json(pr);
    if (pr.status !== 200 || !j || !String(j.resource).endsWith('/cad/mcp') || !Array.isArray(j.authorization_servers)) return { fail: `${describe(pr)} ${j && j.resource}` };
    const md = await onPlatform({ path: '/.well-known/oauth-authorization-server/cad' });
    const m = json(md);
    return (md.status === 200 && m && String(m.issuer).endsWith('/cad') && String(m.token_endpoint).endsWith('/cad/oauth/token')) || { fail: `${describe(md)} ${m && m.issuer}` };
  });
  await check('cad', 'bizomat.ai root program paths reach CAD Automation (/healthz, /mcp)', async () => {
    const h = await onPlatform({ path: '/healthz' });
    if (h.status !== 200 || json(h)?.ok !== true || json(h)?.service === 'web') return { fail: `/healthz: ${describe(h)}` };
    const m = await onPlatform({ method: 'POST', path: '/mcp', headers: MCP_HEADERS, body: MCP_INIT });
    return m.status === 401 || { fail: `/mcp: ${describe(m)}` };
  });
  // cados.kevos.com, CAD Automation's legacy hostname, kept for the integrations set up with it (AI connectors
  // registered with https://cados.kevos.com/mcp, older add-ins): programs at its root with its own address, pages moved
  // to bizomat.ai/cad. In production the KEVOS® app's proxy sends it to CAD Automation (since 4 Dec 2026).
  const old = 'cados.kevos.com';
  const label = `legacy CAD hostname ${old}`;
  const own = opts.mode !== 'preview'; // through the preview cookie the app sees the fly.dev host, not cados.kevos.com
  await check('cad', `${label}: /healthz`, async () => {
    const r = await onOldHost('cad', old, { path: '/healthz' });
    return (r.status === 200 && json(r)?.ok === true) || { fail: describe(r) };
  }, { host: old });
  await check('cad', `${label}: /mcp without a token: 401${own ? ' naming its own metadata' : ''}`, async () => {
    const r = await onOldHost('cad', old, { method: 'POST', path: '/mcp', headers: MCP_HEADERS, body: MCP_INIT });
    if (r.status !== 401) return { fail: describe(r) };
    const want = own ? `resource_metadata="https://${old}/.well-known/oauth-protected-resource/mcp"` : 'resource_metadata=';
    return (r.headers['www-authenticate'] || '').includes(want) || { fail: `WWW-Authenticate ${r.headers['www-authenticate']}` };
  }, { host: old });
  await check('cad', `${label}: /.well-known/oauth-protected-resource/mcp`, async () => {
    const r = await onOldHost('cad', old, { path: '/.well-known/oauth-protected-resource/mcp' });
    const j = json(r);
    if (r.status !== 200 || !j || !Array.isArray(j.authorization_servers)) return { fail: describe(r) };
    return (own ? j.resource === `https://${old}/mcp` : String(j.resource).endsWith('/mcp')) || { fail: `resource ${j.resource}` };
  }, { host: old });
  const live = opts.mode === 'live';
  await check('cad', live ? `${label}: its sign-in page answers (on its own host, or 301 into https://${LIVE_PRIMARY}/cad)` : own ? `${label}: pages answer 301 to https://bizomat.ai/cad` : `${label}: sign-in page (preview: the app at the root)`, async () => {
    const r = await onOldHost('cad', old, { path: '/login', headers: { Accept: 'text/html' } });
    // Since 19 Dec 2026 kevos-solidworks-mcp serves cados.kevos.com as an alias host (OPENSKETCH_ALIAS_HOSTS)
    if (live) return (r.status === 200 && /text\/html/.test(r.headers['content-type'] || '')) || (r.status === 301 && r.headers.location === `https://${LIVE_PRIMARY}/cad/login`) || { fail: `${describe(r)} ${r.headers.location || ''}` };
    if (own) return (r.status === 301 && r.headers.location === 'https://bizomat.ai/cad/login') || { fail: `${describe(r)} ${r.headers.location || ''}` };
    return (r.status === 200 && /text\/html/.test(r.headers['content-type'] || '')) || { fail: describe(r) };
  }, { host: old });
}

// work.kevos.com is a retired hostname (owner, 22 Nov 2026; it had no DNS record on 22 Nov): Project Management is
// checked at bizomat.ai/tasks and inside the ERP only. The application itself is unchanged.
async function workChecks() {
  if (opts.stub.has('work')) {
    await stubChecks('work', 'bizomat.ai', '/tasks/__stub/echo');
    await stubChecks('work', 'bizomat.ai', '/crm/__stub/echo');
    await stubChecks('work', 'bizomat.ai', '/finance/__stub/echo');
    await stubChecks('work', 'bizomat.ai', '/company/__stub/echo');
    await stubChecks('work', 'bizomat.ai', '/system/__stub/echo');
    await stubChecks('work', 'bizomat.ai', '/erp/__stub/echo');
    await check('work', 'WebSocket upgrade under bizomat.ai/tasks reaches work through the proxy', async () => {
      const r = await wsHandshake(platformHost(), '/tasks/__stub/ws');
      return r.status === 101 || { fail: `HTTP ${r.status}` };
    });
    return;
  }
  // bizomat.ai/tasks (preview mode: the fly.dev host, by path)
  await check('work', 'bizomat.ai/tasks/api/health', async () => {
    const r = await onPlatform({ path: '/tasks/api/health' });
    return r.status === 200 || { fail: describe(r) };
  });
  // One system (14 Nov 2026): every tool's pages open inside KEVOS® ERP, at /erp/<tool>; the API stays.
  await check('work', 'bizomat.ai/tasks/login (the website\'s Sign in) opens the ERP\'s sign-in page', async () => {
    const r = await onPlatform({ path: '/tasks/login', headers: { Accept: 'text/html' } });
    return (r.status === 302 && r.headers.location === '/erp/login') || { fail: `${describe(r)} ${r.headers.location || ''}` };
  });
  await check('work', 'bizomat.ai/erp/tasks/login: Project Management inside the ERP, its files under /erp/tasks/', async () => {
    const r = await onPlatform({ path: '/erp/tasks/login', headers: { Accept: 'text/html' } });
    if (r.status !== 200 || !/text\/html/.test(r.headers['content-type'] || '')) return { fail: describe(r) };
    return r.text.includes('<base href="/erp/tasks/">') || { fail: 'no <base href="/erp/tasks/"> in the page' };
  });
  await check('work', 'bizomat.ai/tasks pages open inside the ERP (302 to /erp/tasks/...)', async () => {
    const r = await onPlatform({ path: '/tasks/w/smoke/home', headers: { Accept: 'text/html' } });
    return (r.status === 302 && r.headers.location === '/erp/tasks/w/smoke/home') || { fail: `${describe(r)} ${r.headers.location || ''}` };
  });
  await check('work', 'bizomat.ai/erp/tasks: a page without a session goes through /tasks (a session there carries over)', async () => {
    const r = await onPlatform({ path: '/erp/tasks/w/smoke/home', headers: { Accept: 'text/html' } });
    return (r.status === 302 && (r.headers.location || '').startsWith('/tasks/api/app-carry?to=')) || { fail: `${describe(r)} ${r.headers.location || ''}` };
  });
  await check('work', 'bizomat.ai/tasks private API without a session: 401', async () => {
    const r = await onPlatform({ path: '/tasks/api/workspaces', headers: { Accept: 'application/json' } });
    return r.status === 401 || { fail: describe(r) };
  });
  await check('work', 'bizomat.ai/erp maintenance API without a session: 401', async () => {
    const r = await onPlatform({ path: '/erp/api/maintenance/companies', headers: { Accept: 'application/json' } });
    return r.status === 401 || { fail: describe(r) };
  });
  await check('work', 'bizomat.ai/tasks WebSocket upgrade without a session is refused', async () => {
    const r = await wsHandshake(platformHost(), '/tasks/api/live/boards/smoke-test', { Origin: `https://${platformHost()}` });
    if (r.status === 101) return { fail: 'accepted without a session' };
    return [401, 403, 404, 426].includes(r.status) || { fail: `HTTP ${r.status}` };
  });
  // bizomat.ai/crm: KEVOS® CRM, served by the same app (work) under its own path
  await check('work', 'bizomat.ai/crm/api/health (the same app)', async () => {
    const r = await onPlatform({ path: '/crm/api/health' });
    return r.status === 200 || { fail: describe(r) };
  });
  await check('work', 'bizomat.ai/crm/login opens inside the ERP (302 to /erp/crm/login)', async () => {
    const r = await onPlatform({ path: '/crm/login', headers: { Accept: 'text/html' } });
    return (r.status === 302 && r.headers.location === '/erp/crm/login') || { fail: `${describe(r)} ${r.headers.location || ''}` };
  });
  await check('work', 'bizomat.ai/erp/crm/login: the CRM inside the ERP, its files under /erp/crm/', async () => {
    const r = await onPlatform({ path: '/erp/crm/login', headers: { Accept: 'text/html' } });
    if (r.status !== 200) return { fail: describe(r) };
    return (r.text.includes('<base href="/erp/crm/">') && r.text.includes('<title>KEVOS® ERP</title>')) || { fail: 'no <base href="/erp/crm/"> or ERP title in the page' };
  });
  await check('work', 'bizomat.ai/erp/crm: a page without a session goes through /tasks (a session there carries over)', async () => {
    const r = await onPlatform({ path: '/erp/crm/o/smoke/overview', headers: { Accept: 'text/html' } });
    return (r.status === 302 && (r.headers.location || '').startsWith('/tasks/api/app-carry?to=')) || { fail: `${describe(r)} ${r.headers.location || ''}` };
  });
  await check('work', 'bizomat.ai/crm private API without a session: 401', async () => {
    const r = await onPlatform({ path: '/crm/api/crm/orgs', headers: { Accept: 'application/json' } });
    return r.status === 401 || { fail: describe(r) };
  });
  // bizomat.ai/finance: KEVOS® Finance, served by the same app (work) under its own path
  await check('work', 'bizomat.ai/finance/api/health (the same app)', async () => {
    const r = await onPlatform({ path: '/finance/api/health' });
    return r.status === 200 || { fail: describe(r) };
  });
  await check('work', 'bizomat.ai/finance/login opens inside the ERP (302 to /erp/finance/login)', async () => {
    const r = await onPlatform({ path: '/finance/login', headers: { Accept: 'text/html' } });
    return (r.status === 302 && r.headers.location === '/erp/finance/login') || { fail: `${describe(r)} ${r.headers.location || ''}` };
  });
  await check('work', 'bizomat.ai/erp/finance/login: Finance inside the ERP, its files under /erp/finance/', async () => {
    const r = await onPlatform({ path: '/erp/finance/login', headers: { Accept: 'text/html' } });
    if (r.status !== 200) return { fail: describe(r) };
    return (r.text.includes('<base href="/erp/finance/">') && r.text.includes('<title>KEVOS® ERP</title>')) || { fail: 'no <base href="/erp/finance/"> or ERP title in the page' };
  });
  await check('work', 'bizomat.ai/erp/finance: a page without a session goes through /tasks (a session there carries over)', async () => {
    const r = await onPlatform({ path: '/erp/finance/o/smoke/dashboard', headers: { Accept: 'text/html' } });
    return (r.status === 302 && (r.headers.location || '').startsWith('/tasks/api/app-carry?to=')) || { fail: `${describe(r)} ${r.headers.location || ''}` };
  });
  await check('work', 'bizomat.ai/finance private API without a session: 401', async () => {
    const r = await onPlatform({ path: '/finance/api/fin/orgs', headers: { Accept: 'application/json' } });
    return r.status === 401 || { fail: describe(r) };
  });
  // bizomat.ai/company: KEVOS® company accounts and their control centre, served by the same app (work)
  await check('work', 'bizomat.ai/company/api/health (the same app)', async () => {
    const r = await onPlatform({ path: '/company/api/health' });
    return r.status === 200 || { fail: describe(r) };
  });
  await check('work', 'bizomat.ai/company/login opens inside the ERP (302 to /erp/company/login)', async () => {
    const r = await onPlatform({ path: '/company/login', headers: { Accept: 'text/html' } });
    return (r.status === 302 && r.headers.location === '/erp/company/login') || { fail: `${describe(r)} ${r.headers.location || ''}` };
  });
  await check('work', 'bizomat.ai/erp/company/login: the company area inside the ERP, its files under /erp/company/', async () => {
    const r = await onPlatform({ path: '/erp/company/login', headers: { Accept: 'text/html' } });
    if (r.status !== 200) return { fail: describe(r) };
    return (r.text.includes('<base href="/erp/company/">') && r.text.includes('<title>KEVOS® ERP</title>')) || { fail: 'no <base href="/erp/company/"> or ERP title in the page' };
  });
  await check('work', 'bizomat.ai/erp/company: a page without a session goes through /tasks (a session there carries over)', async () => {
    const r = await onPlatform({ path: '/erp/company/c/smoke', headers: { Accept: 'text/html' } });
    return (r.status === 302 && (r.headers.location || '').startsWith('/tasks/api/app-carry?to=')) || { fail: `${describe(r)} ${r.headers.location || ''}` };
  });
  await check('work', 'bizomat.ai/company private API without a session: 401', async () => {
    const r = await onPlatform({ path: '/company/api/company/mine', headers: { Accept: 'application/json' } });
    return r.status === 401 || { fail: describe(r) };
  });
  // bizomat.ai/erp: KEVOS® ERP, one shell over every tool, served by the same app (work); /system-preview/ is
  // the website's, retired (checked with the moved pages above)
  await check('work', 'bizomat.ai/erp/api/health (the same app)', async () => {
    const r = await onPlatform({ path: '/erp/api/health' });
    return r.status === 200 || { fail: describe(r) };
  });
  await check('work', 'bizomat.ai/erp/login: KEVOS® ERP, its files under /erp/ (<base href>)', async () => {
    const r = await onPlatform({ path: '/erp/login', headers: { Accept: 'text/html' } });
    if (r.status !== 200) return { fail: describe(r) };
    return (r.text.includes('<base href="/erp/">') && r.text.includes('<title>KEVOS® ERP</title>')) || { fail: 'no <base href="/erp/"> or ERP title in the page' };
  });
  await check('work', 'bizomat.ai/erp: a page without a session goes through /tasks (a session there carries over)', async () => {
    const r = await onPlatform({ path: '/erp/smoke', headers: { Accept: 'text/html' } });
    return (r.status === 302 && (r.headers.location || '').startsWith('/tasks/api/app-carry?to=')) || { fail: `${describe(r)} ${r.headers.location || ''}` };
  });
  await check('work', 'bizomat.ai/erp private API without a session: 401', async () => {
    const r = await onPlatform({ path: '/erp/api/system/me', headers: { Accept: 'application/json' } });
    return r.status === 401 || { fail: describe(r) };
  });
  await check('work', 'bizomat.ai/system (the workspace\'s earlier address) leads to /erp', async () => {
    const r = await onPlatform({ path: '/system/c/smoke/home', headers: { Accept: 'text/html' } });
    return (r.status === 302 && r.headers.location === '/erp/c/smoke/home') || { fail: `${describe(r)} ${r.headers.location || ''}` };
  });
}

/** Stand-in backend: the request arrives with the Host and the path kept and one client IP in every header. */
async function stubChecks(backend, host, path) {
  const onPlatformHost = host === 'bizomat.ai';
  await check(backend, `${host}${path} reaches the ${backend} stand-in with clean forwarding headers`, async () => {
    const req = {
      path: `${path}?x=1`,
      headers: { 'X-Forwarded-For': '6.6.6.6', 'CF-Connecting-IP': '6.6.6.6', 'Fly-Client-IP': '6.6.6.6', 'X-Real-IP': '6.6.6.6', 'X-Bizomat-Smoke': '1' },
    };
    const r = onPlatformHost ? await onPlatform(req) : await onOldHost(backend, host, req);
    if (r.status !== 200) return { fail: describe(r) };
    const e = r.json();
    if (e.stub !== backend) return { fail: `reached ${e.stub}` };
    const h = e.headers;
    const ip = h['x-forwarded-for'];
    const problems = [];
    if (!ip || ip.includes(',') || ip === '6.6.6.6') problems.push(`X-Forwarded-For ${ip}`);
    for (const k of ['cf-connecting-ip', 'fly-client-ip', 'x-real-ip']) if (h[k] !== ip) problems.push(`${k} ${h[k]}`);
    if (h['x-bizomat-smoke'] !== undefined) problems.push('X-Bizomat-* passed through');
    const wantHost = opts.mode === 'preview' ? base.hostname : host;
    if (h.host !== wantHost) problems.push(`Host ${h.host}`);
    if (e.url !== `${path}?x=1`) problems.push(`path ${e.url}`);
    return problems.length === 0 || { fail: problems.join('; ') };
  });
}

// ------------------------------------------------------------------------------------------- run

await waitForProxy();
const where = opts.mode === 'live' ? `public hosts by their real names (production on Cloudflare, primary ${LIVE_PRIMARY})` : base.origin;
process.stdout.write(`KEVOS® smoke test: ${where} (mode ${opts.mode}${opts.stub.size ? `, stand-ins: ${[...opts.stub].join(', ')}` : ''})\n`);
if (opts.note) process.stdout.write(`Note: ${opts.note}\n`);
if (opts.mode === 'preview') {
  // Preview mode checks a cutover: the app must run with BIZOMAT_PREVIEW_ROUTING=1 (production runs without it)
  const r = await send(base.hostname, { path: '/__preview/clear' });
  if (r.status !== 303) {
    process.stdout.write(`Preview routing is off on ${base.host} (/__preview/clear: ${describe(r)}). Preview mode needs BIZOMAT_PREVIEW_ROUTING=1; for production run live mode, the default.\n`);
    process.exit(1);
  }
}
if (!opts.skip.has('dns')) await dnsChecks();
if (!opts.skip.has('proxy')) await proxyChecks();
if (!opts.skip.has('routing')) await routingChecks();
if (!opts.skip.has('web')) await webChecks();
if (!opts.skip.has('cad')) await cadChecks();
if (!opts.skip.has('work')) await workChecks();

const count = (l) => results.filter((r) => r.level === l).length;
process.stdout.write(`\n${count('pass')} passed, ${count('warn')} warnings, ${count('fail')} failed, ${count('blocked')} blocked by DNS or external configuration, ${count('skip')} skipped\n`);
if (count('blocked')) {
  process.stdout.write('\nBlocked by DNS or external configuration (docs/BIZOMAT-DEPLOYMENT.md, section 6). The checks are unchanged and\npass only once the host answers as intended:\n');
  for (const host of blockedHosts) process.stdout.write(`  ${host}: ${PENDING[host]}. ${(await dnsOf(host)).detail}\n`);
}
if (opts.json) process.stdout.write(`${JSON.stringify({ base: base.origin, mode: opts.mode, results }, null, 2)}\n`);
process.exit(count('fail') ? 1 : count('blocked') ? 2 : 0);
