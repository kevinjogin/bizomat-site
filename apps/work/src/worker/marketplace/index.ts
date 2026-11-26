// BIZOMAT Marketplace and Intelligence (docs/marketplace/README.md, docs/intelligence/README.md): the routers that
// src/worker/app.ts mounts. Free for every business: nothing here is billed, and no payment, commission or settlement is
// taken; buyers and suppliers contract, invoice and pay each other directly.
//
//   /api/marketplace            signed in: a company's supplier record and RFQs, reports, document links
//   /api/marketplace-public     no session: the public supplier search and profiles
//   /api/mkt-admin              BIZOMAT staff console (staff roles, two-factor sign-in)
//   /api/intelligence           signed in: voluntary surveys
//   /api/intelligence-public    no session: approved research publications
import { Hono } from 'hono';
import { z } from 'zod';
import { body, now } from '../lib/util';
import { NOTIFY_CATEGORIES, NOTIFY_CATEGORY_KEYS } from './notify-settings';
import type { AppEnv, Env } from '../env';
import { supplierRoutes } from './supplier';
import { rfqRoutes, expireRfqs } from './rfq';
import { reportRoutes } from './reports';
import { fileLinkRoutes, purgeLinks } from './files';
import { purgeSearchStats } from './monitor';
import { runReminders } from './remind';
import { failStaleScans } from '../company/scan';

export const marketplaceRoutes = new Hono<AppEnv>();
marketplaceRoutes.route('/', fileLinkRoutes);
marketplaceRoutes.route('/', reportRoutes);
marketplaceRoutes.route('/', rfqRoutes);
marketplaceRoutes.route('/', supplierRoutes);

// A person's own choice of Marketplace emails, by category (notify-settings.ts). In-app alerts always arrive.
marketplaceRoutes.get('/notification-preferences', async (c) => {
  const user = c.get('user');
  const off = await c.env.DB.prepare('SELECT category FROM mkt_notification_prefs WHERE user_id = ? AND email = 0').bind(user.id).all<{ category: string }>();
  const no = new Set(off.results.map((r) => r.category));
  return c.json({ categories: NOTIFY_CATEGORY_KEYS.map((k) => ({ key: k, label: NOTIFY_CATEGORIES[k].label, email: !no.has(k) })) });
});
marketplaceRoutes.put('/notification-preferences', async (c) => {
  const user = c.get('user');
  const input = await body(c, z.object({ categories: z.array(z.object({ key: z.enum(NOTIFY_CATEGORY_KEYS as [string, ...string[]]), email: z.boolean() })).max(NOTIFY_CATEGORY_KEYS.length) }));
  const t = now();
  if (input.categories.length) {
    await c.env.DB.batch(input.categories.map((x) => c.env.DB.prepare('INSERT INTO mkt_notification_prefs (user_id, category, email, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT (user_id, category) DO UPDATE SET email = excluded.email, updated_at = excluded.updated_at').bind(user.id, x.key, x.email ? 1 : 0, t)));
  }
  return c.json({ ok: true });
});

export { marketplacePublicRoutes } from './public';
export { staffRoutes } from './console';
export { participantRoutes as intelligenceRoutes } from '../intelligence/participant';
export { intelligencePublicRoutes } from '../intelligence/public';

/** The 15-minute run: requests past their expiry date, and document links a day after they expired. */
export async function runMarketplaceScheduled(env: Env, at: number) {
  await expireRfqs(env.DB, at, env).catch(() => 0);
  await runReminders(env, at).catch(() => undefined);
  await purgeLinks(env.DB, at).catch(() => undefined);
  await purgeSearchStats(env.DB, at).catch(() => undefined);
  // a scan claim never answered on its last attempt is failed, never left "scanning" (company/scan.ts)
  await failStaleScans(env.DB, at).catch(() => 0);
}
