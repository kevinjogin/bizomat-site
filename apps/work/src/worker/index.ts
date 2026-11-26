import type { Env } from './env';
import { apiFailureMetric, createApp, withSecurityHeaders } from './app';
import { bumpMetric } from './services/analytics';
import { systemSvc } from './services/context';
import { notifyDueDates, retryFailedRuns, runScheduledAutomations } from './services/automations';
import { MOUNT, canonicalRedirect, crmCanonicalRedirect, mountOf, remount, suiteRedirect, unmount } from './mount';
import { backfillOwnCompanies } from './system/system';
import { processOutbox } from './services/email/outbox';
import { runCrmScheduled } from './crm';
import { financeHousekeeping, runFinanceScheduled } from './fin';
import { recheckPendingAbns } from './company/routes';
import { generateDue } from './maintenance/pm';
import { escalateOverdue } from './whs/actions';
import { registerReminders } from './whs/reminders';
import { runBillingScheduled } from './billing/admin';
import { alertFailures } from './platform/alerts';
import { syncAllCompanies } from './company/identity';
import { runScheduledVerification } from './company/verification';
import { runCompliance } from './compliance/core';
import { runExports } from './compliance/export';
import { runObjectReminders } from './erp/objects/alerts';
import { runDeletion } from './compliance/deletion';
import { bootstrapFounder } from './services/platform-admin';

export { BoardRoom } from './realtime/board-room';
import { runMarketplaceScheduled } from './marketplace';
import { runSurveyRetention } from './intelligence/retention';

const app = createApp();

export async function runMaintenance(env: Env, at: number, waitUntil?: (p: Promise<unknown>) => void) {
  const svc = systemSvc(env, waitUntil);
  const results: Record<string, unknown> = {};
  // Each step on its own: one that fails never stops the others (before R2 the first three were not wrapped, so an error
  // there skipped every later step, email included).
  const step = async (name: string, fn: () => Promise<unknown>) => {
    try {
      results[name] = await fn();
    } catch (e) {
      results[name] = { error: e instanceof Error ? e.message.slice(0, 200) : 'failed' };
    }
  };
  await step('scheduled', () => runScheduledAutomations(svc, at));
  // Marketplace: requests past their expiry date; old document links (src/worker/marketplace).
  await step('marketplace', () => runMarketplaceScheduled(env, at));
  // Intelligence: survey answers past their retention period are deleted (the consent register stays).
  await step('surveyRetention', () => runSurveyRetention(env.DB, at));
  await step('retried', () => retryFailedRuns(svc, at));
  await step('dueNotifications', () => notifyDueDates(svc, at));
  // CRM: scheduled automations (overdue activities, deals close to their expected close date).
  try {
    results.crm = await runCrmScheduled(env, at, waitUntil);
  } catch (e) {
    results.crm = { error: e instanceof Error ? e.message : 'failed' };
  }
  // Finance: recurring records, reminders, budget warnings, monthly summaries and scheduled reports.
  try {
    results.finance = await runFinanceScheduled(env, at, waitUntil);
  } catch (e) {
    results.finance = { error: e instanceof Error ? e.message : 'failed' };
  }
  // Maintenance: preventive maintenance work orders that have come due, in every company (idempotent: one work order per
  // schedule and due occurrence, however often or concurrently this runs).
  try {
    const pm = await generateDue(env.DB, { today: new Date(at).toISOString().slice(0, 10), actorId: null });
    results.maintenancePm = { made: pm.made.length, skipped: pm.skipped };
  } catch (e) {
    results.maintenancePm = { error: e instanceof Error ? e.message : 'failed' };
  }
  // The modules framework: due-date reminders and workflow escalations, each once (src/worker/erp/objects/alerts.ts).
  await step('erpModules', () => runObjectReminders(env, new Date(at).toISOString().slice(0, 10), at));
  // WHS: overdue actions escalated once each, in the app, to the responsible person and the WHS managers.
  try {
    results.whs = { overdueEscalated: await escalateOverdue(env, new Date(at).toISOString().slice(0, 10)) };
  } catch (e) {
    results.whs = { error: e instanceof Error ? e.message : 'failed' };
  }
  // WHS registers (Release W2): reviews, kit checks, drills, qualifications and the rest due, once per due date and
  // person, in the app (email copies only while whs_reminder_emails is on for the company).
  await step('whsRegisters', () => registerReminders(env, new Date(at).toISOString().slice(0, 10)));
  // Billing: Stripe events still to process, seat counts against the members, and records not read from Stripe for a
  // day (src/worker/billing/admin.ts). Nothing at all while billing is not configured.
  try {
    results.billing = await runBillingScheduled(env);
  } catch (e) {
    results.billing = { error: e instanceof Error ? e.message.slice(0, 200) : 'failed' };
  }
  // Companies: ABNs not yet looked up on the Australian Business Register (only when ABR_GUID is set), a few a run.
  try {
    results.companies = { abnsChecked: await recheckPendingAbns(env, 5) };
  } catch (e) {
    results.companies = { error: e instanceof Error ? e.message : 'failed' };
  }
  // The registry of every company (Stage 1, R3): put right anything a write missed, and mark companies whose source is gone.
  // The first founder from PLATFORM_ADMIN_BOOTSTRAP, only while there is none (R7).
  await step('founder', () => bootstrapFounder(env));
  await step('companyRegistry', () => syncAllCompanies(env.DB, at));
  // Registration checks due (first checks and the 30-day re-check), only while scheduled re-verification is on (R6).
  await step('verification', () => runScheduledVerification(env, at));
  // Existing users (R7): deliveries, deadlines, reminders, suspension and restoring; exports; deletion. Each acts only
  // while its flag is on (exports always: a person may export at any time).
  await step('compliance', () => runCompliance(env, at));
  await step('exports', () => runExports(env, at));
  await step('deletion', () => runDeletion(env, at));
  // BIZOMAT System: a company of their own for every account that has none yet (system/system.ts), a batch a run.
  try {
    // Every account has its own company in the System (migration 0017 made them for the accounts that existed then).
    let made = 0;
    for (let i = 0; i < 10; i++) {
      const n = await backfillOwnCompanies(env.DB, 500);
      made += n;
      if (n < 500) break;
    }
    results.system = { ownCompaniesMade: made };
  } catch (e) {
    results.system = { error: e instanceof Error ? e.message : 'failed' };
  }
  // Platform admins are emailed about any step that failed above (once a day per step; src/worker/platform/alerts.ts).
  try {
    results.alerts = await alertFailures(env, results, at);
  } catch (e) {
    results.alerts = { error: e instanceof Error ? e.message.slice(0, 200) : 'failed' };
  }
  // Email: hand queued and delayed messages to the provider, within the daily limit.
  try {
    results.email = await processOutbox(env, { max: 100 });
  } catch (e) {
    results.email = { error: e instanceof Error ? e.message : 'failed' };
  }
  // Housekeeping & retention. Uses the wall clock (not the schedule time) so a
  // delayed or replayed schedule can never end still-valid sessions.
  //  * sessions are kept as login history for 365 days after they end;
  //  * ended sessions lose their token hash (credential-derived data);
  //  * IP addresses are removed from sessions after 30 days;
  //  * sanitised error records are kept for 90 days;
  //  * activity events, daily activity and daily counters are kept indefinitely.
  const wall = Date.now();
  const DAY = 86_400_000;
  await env.DB.batch([
    env.DB.prepare("UPDATE sessions SET ended_at = expires_at, end_reason = 'expired' WHERE ended_at IS NULL AND expires_at < ?").bind(wall),
    env.DB.prepare("UPDATE sessions SET token_hash = 'ended:' || id WHERE ended_at IS NOT NULL AND token_hash NOT LIKE 'ended:%'"),
    env.DB.prepare('UPDATE sessions SET ip = NULL WHERE ip IS NOT NULL AND created_at < ?').bind(wall - 30 * DAY),
    env.DB.prepare('DELETE FROM sessions WHERE ended_at IS NOT NULL AND ended_at < ?').bind(wall - 365 * DAY),
    env.DB.prepare('DELETE FROM app_errors WHERE created_at < ?').bind(wall - 90 * DAY),
    env.DB.prepare('DELETE FROM oauth_states WHERE expires_at < ?').bind(wall),
    env.DB.prepare('DELETE FROM rate_limits WHERE window_start < ?').bind(wall - DAY),
    // CRM: read notifications are kept 180 days; automation runs (the execution history) 180 days.
    env.DB.prepare('DELETE FROM crm_notifications WHERE read_at IS NOT NULL AND read_at < ?').bind(wall - 180 * DAY),
    env.DB.prepare('DELETE FROM crm_automation_runs WHERE created_at < ?').bind(wall - 180 * DAY),
    // Finance: read notifications are kept 180 days.
    ...financeHousekeeping(env.DB, wall),
    // Email bodies are kept 30 days for diagnostics, then cleared; the delivery record stays.
    env.DB.prepare("UPDATE email_outbox SET html = '', text = '' WHERE created_at < ? AND status NOT IN ('queued','deferred','sending') AND (html != '' OR text != '')").bind(wall - 30 * DAY),
    env.DB.prepare("INSERT INTO system_kv (key, value, updated_at) VALUES ('last_maintenance', ?1, ?2) ON CONFLICT(key) DO UPDATE SET value = ?1, updated_at = ?2").bind(JSON.stringify({ at: wall, ...results }), wall),
  ]);
  return results;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    // Under https://bizomat.ai/tasks the app sees its own paths; elsewhere it answers at the root of its host.
    const base = mountOf(new URL(request.url));
    if (!base) {
      const moved = canonicalRedirect(request, env);
      if (moved) return withSecurityHeaders(moved, request);
    }
    if (base && base !== MOUNT) {
      const moved = crmCanonicalRedirect(request, env, base);
      if (moved) return withSecurityHeaders(moved, request);
    }
    // One system: a tool's page at its own address opens inside BIZOMAT System (/system/<tool>/...).
    const inSystem = suiteRedirect(request, base);
    if (inSystem) return withSecurityHeaders(inSystem, request);
    const inner = base ? unmount(request, base) : request;
    const res = await app.fetch(inner, { ...env, BASE_PATH: base }, ctx);
    const metric = apiFailureMetric(inner, res.status);
    if (metric) ctx.waitUntil(bumpMetric(env.DB, metric));
    return remount(await withSecurityHeaders(res, inner), base);
  },
  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(
      runMaintenance(env, controller.scheduledTime, (p) => ctx.waitUntil(p)).then(
        (r) => console.log('maintenance', JSON.stringify(r)),
        (e) => console.error('maintenance failed', e),
      ),
    );
  },
} satisfies ExportedHandler<Env>;
