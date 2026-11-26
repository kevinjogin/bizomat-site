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
import type { AppEnv, Env } from '../env';
import { supplierRoutes } from './supplier';
import { rfqRoutes, expireRfqs } from './rfq';
import { reportRoutes } from './reports';
import { fileLinkRoutes, purgeLinks } from './files';
import { purgeSearchStats } from './monitor';
import { failStaleScans } from '../company/scan';

export const marketplaceRoutes = new Hono<AppEnv>();
marketplaceRoutes.route('/', fileLinkRoutes);
marketplaceRoutes.route('/', reportRoutes);
marketplaceRoutes.route('/', rfqRoutes);
marketplaceRoutes.route('/', supplierRoutes);

export { marketplacePublicRoutes } from './public';
export { staffRoutes } from './console';
export { participantRoutes as intelligenceRoutes } from '../intelligence/participant';
export { intelligencePublicRoutes } from '../intelligence/public';

/** The 15-minute run: requests past their expiry date, and document links a day after they expired. */
export async function runMarketplaceScheduled(env: Env, at: number) {
  await expireRfqs(env.DB, at).catch(() => 0);
  await purgeLinks(env.DB, at).catch(() => undefined);
  await purgeSearchStats(env.DB, at).catch(() => undefined);
  // a scan claim never answered on its last attempt is failed, never left "scanning" (company/scan.ts)
  await failStaleScans(env.DB, at).catch(() => 0);
}
