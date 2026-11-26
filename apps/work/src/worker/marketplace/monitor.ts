// BIZOMAT Marketplace: public search monitoring (owner's brief "Phase 6: Industrial Marketplace Pilot Readiness",
// 26 Nov 2026; migration 0049; docs/marketplace/README.md, "Monitoring").
//
// The public Marketplace and research routes count themselves: one row per hour and route in mkt_search_stats, with
// the number of requests, server errors (5xx), slow answers (one second or more), and the total and longest time. No
// address, no search words, no person and nothing about who asked is kept. The staff console's Monitoring panel and the
// dashboard read the last 24 hours and say what needs attention. Rows older than 90 days are deleted by the 15-minute run.
//
// Counting never slows or breaks an answer: it is written after the answer is ready (waitUntil where the runtime has it)
// and a failed write is ignored.

import type { Context, MiddlewareHandler } from 'hono';
import type { AppEnv } from '../env';
import { HttpError, now } from '../lib/util';

export const MONITORED_ROUTES = ['status', 'categories', 'search', 'listings', 'profile', 'research'] as const;
export type MonitoredRoute = (typeof MONITORED_ROUTES)[number];

/** An answer that took this long or longer counts as slow. */
export const SLOW_MS = 1000;
/** What needs attention: more than this share of server errors or slow answers, once there are enough requests. */
export const ATTENTION = { minRequests: 20, errorRate: 0.02, slowRate: 0.05 } as const;
const HOUR = 3_600_000;
const KEEP_DAYS = 90;

const routeOf = (path: string): MonitoredRoute | null => {
  if (/\/intelligence-public\//.test(path)) return 'research';
  if (/\/marketplace-public\/status$/.test(path)) return 'status';
  if (/\/marketplace-public\/categories$/.test(path)) return 'categories';
  if (/\/marketplace-public\/suppliers$/.test(path)) return 'search';
  if (/\/marketplace-public\/listings$/.test(path)) return 'listings';
  if (/\/marketplace-public\/suppliers\/[^/]+$/.test(path)) return 'profile';
  return null;
};

export function recordStmt(db: D1Database, route: MonitoredRoute, status: number, ms: number, at = now()) {
  const bucket = Math.floor(at / HOUR) * HOUR;
  const took = Math.max(0, Math.round(ms));
  return db
    .prepare(
      `INSERT INTO mkt_search_stats (bucket, route, requests, errors, slow, total_ms, max_ms) VALUES (?, ?, 1, ?, ?, ?, ?)
       ON CONFLICT (bucket, route) DO UPDATE SET requests = requests + 1, errors = errors + excluded.errors, slow = slow + excluded.slow,
         total_ms = total_ms + excluded.total_ms, max_ms = MAX(max_ms, excluded.max_ms)`,
    )
    .bind(bucket, route, status >= 500 ? 1 : 0, took >= SLOW_MS ? 1 : 0, took, took);
}

function later(c: Context<AppEnv>, p: Promise<unknown>) {
  const safe = p.catch(() => undefined);
  try {
    c.executionCtx.waitUntil(safe);
  } catch {
    // no execution context (tests calling the app directly): the write simply runs on its own
  }
}

/** Middleware for the public routers: counts each answer once it is ready. */
export const monitorPublic: MiddlewareHandler<AppEnv> = async (c, next) => {
  const route = routeOf(c.req.path);
  if (!route) return next();
  const t0 = performance.now();
  let status = 500;
  try {
    await next();
    status = c.res.status;
  } catch (e) {
    status = e instanceof HttpError ? e.status : 500;
    throw e;
  } finally {
    later(c, recordStmt(c.env.DB, route, status, performance.now() - t0).run());
  }
};

export interface RouteHealth {
  route: MonitoredRoute;
  requests: number;
  errors: number;
  slow: number;
  averageMs: number | null;
  maxMs: number;
}

/** The last `hours` hours by route, the hourly series, and what needs attention. */
export async function searchHealth(db: D1Database, at = now(), hours = 24) {
  const from = Math.floor(at / HOUR) * HOUR - (hours - 1) * HOUR;
  const rows = (await db.prepare('SELECT bucket, route, requests, errors, slow, total_ms, max_ms FROM mkt_search_stats WHERE bucket >= ? ORDER BY bucket').bind(from).all<{ bucket: number; route: MonitoredRoute; requests: number; errors: number; slow: number; total_ms: number; max_ms: number }>()).results;
  const routes: RouteHealth[] = MONITORED_ROUTES.map((route) => {
    const r = rows.filter((x) => x.route === route);
    const requests = r.reduce((a, x) => a + Number(x.requests), 0);
    const total = r.reduce((a, x) => a + Number(x.total_ms), 0);
    return { route, requests, errors: r.reduce((a, x) => a + Number(x.errors), 0), slow: r.reduce((a, x) => a + Number(x.slow), 0), averageMs: requests ? Math.round(total / requests) : null, maxMs: r.reduce((a, x) => Math.max(a, Number(x.max_ms)), 0) };
  });
  const attention: string[] = [];
  for (const r of routes) {
    if (r.errors && (r.requests < ATTENTION.minRequests || r.errors / r.requests > ATTENTION.errorRate)) attention.push(`${r.route}: ${r.errors} server error(s) in ${r.requests} request(s)`);
    if (r.requests >= ATTENTION.minRequests && r.slow / r.requests > ATTENTION.slowRate) attention.push(`${r.route}: ${r.slow} of ${r.requests} answers took ${SLOW_MS} ms or more`);
  }
  const series = [...new Set(rows.map((x) => Number(x.bucket)))].map((bucket) => {
    const r = rows.filter((x) => Number(x.bucket) === bucket);
    return { hour: new Date(bucket).toISOString(), requests: r.reduce((a, x) => a + Number(x.requests), 0), errors: r.reduce((a, x) => a + Number(x.errors), 0), slow: r.reduce((a, x) => a + Number(x.slow), 0) };
  });
  return { hours, from: new Date(from).toISOString(), slowMs: SLOW_MS, routes, series, attention };
}

/** The 15-minute run: counts older than 90 days are deleted. */
export async function purgeSearchStats(db: D1Database, at = now()) {
  await db.prepare('DELETE FROM mkt_search_stats WHERE bucket < ?').bind(at - KEEP_DAYS * 86_400_000).run();
}
