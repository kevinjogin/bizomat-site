import { Hono } from 'hono';
import { getCookie, setCookie } from 'hono/cookie';
import type { AppEnv } from './env';
import { HttpError } from './lib/util';
import { isSecureEnv, requireAuth, resolveAuth, sessionCookieName } from './auth/session';
import { authRoutes } from './routes/auth';
import { ssoRoutes } from './auth/saml';
import { passwordResetRoutes } from './routes/password-reset';
import { twoFactorRoutes } from './auth/two-factor';
import { workspaceRoutes } from './routes/workspaces';
import { orgRoutes } from './routes/org';
import { accessRoutes } from './routes/access';
import { emailAdminRoutes, emailWebhookRoutes } from './routes/email';
import { financeRoutes } from './routes/finance';
import { reportRoutes } from './routes/reports';
import { adminEmailRoutes } from './routes/admin-email';
import { adminSignupRoutes } from './routes/admin-signup';
import { scheduleRoutes } from './routes/schedule';
import { boardRoutes } from './routes/boards';
import { itemRoutes } from './routes/items';
import { projectRoutes } from './routes/project';
import { transferRoutes } from './routes/transfer';
import { fileRoutes } from './routes/files';
import { meRoutes } from './routes/me';
import { notificationRoutes } from './routes/notifications';
import { dashboardRoutes } from './routes/dashboards';
import { documentRoutes } from './routes/documents';
import { goalRoutes } from './routes/goals';
import { searchRoutes } from './routes/search';
import { automationRoutes } from './routes/automations';
import { integrationRoutes } from './routes/integrations';
import { templateRoutes } from './routes/templates';
import { realtimeRoutes } from './routes/realtime';
import { folderRoutes } from './routes/folders';
import { adminRoutes } from './routes/admin';
import { adminCrmRoutes, adminFinRoutes } from './routes/admin-products';
import { requirePlatformAdmin, getPlatformRole } from './services/platform-admin';
import { bumpMetric, recordError } from './services/analytics';
import { COMPANY_MOUNT, CRM_MOUNT, ERP_MOUNT, FIN_MOUNT, MOUNT, SYSTEM_MOUNT, appOf, topOf, withBaseHref } from './mount';
import { systemRoutes } from './system/routes';
import { adminSystemRoutes } from './system/admin';
import { crmPublicRoutes, crmRoutes } from './crm';
import { finPublicRoutes, finRoutes } from './fin';
import { companyPublicRoutes, companyRoutes } from './company/routes';
import { companyVerificationRoutes } from './company/verification-routes';
import { membersRoutes, platformMembersRoutes } from './company/members-routes';
import { companyAdminRoutes } from './company/admin-console';
import { complianceGate } from './compliance/core';
import { memberAccessGate } from './company/members-gate';
import { flagOn } from './platform/flags';
import { userComplianceRoutes } from './compliance/routes';
import { idPublicRoutes } from './company/id-provider';
import { scanRoutes } from './company/scan';
import { maintenanceRoutes } from './maintenance';
import { erpRoutes } from './erp';
import { supplierPortalRoutes } from './erp/supplier-portal';
import { customerPortalRoutes } from './erp/customer-portal';
import { cadRoutes } from './cad/routes';
import { cadAdminRoutes } from './cad/admin';
import { drawingRoutes } from './cad/drawings';
import { whsRoutes } from './whs';
import { legalAdminRoutes as whsAdminRoutes } from './whs/legal';
import { billingRoutes } from './billing/routes';
import { billingWebhookRoutes } from './billing/webhook';
import { adminBillingRoutes } from './billing/admin';
import { platformRoutes } from './platform/routes';
import { consoleMfaGate } from './platform/security';
import { moduleGate } from './platform/module-gate';
import { moduleSwitchGate, tokenScopeGate, verificationGate } from './platform/context';
import { entitlementGate } from './billing/entitlements';
import { intelligencePublicRoutes, intelligenceRoutes, marketplacePublicRoutes, marketplaceRoutes, staffRoutes } from './marketplace';

export const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' wss: ws:",
  // Finance's live document preview shows the PDF it fetched, from a blob: address, in a frame on the page.
  "frame-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://accounts.google.com",
  "object-src 'none'",
].join('; ');

/**
 * The billing pages only (/c/<company>/billing): Stripe's embedded Checkout needs Stripe.js from js.stripe.com and its
 * frames (docs.stripe.com/security/guide). Every other page keeps CSP above. Links into billing load a full page so
 * this policy applies.
 */
export const BILLING_CSP = [
  "default-src 'self'",
  "script-src 'self' https://js.stripe.com https://*.js.stripe.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' wss: ws: https://api.stripe.com https://checkout.stripe.com https://*.link.com",
  "frame-src 'self' blob: https://js.stripe.com https://*.js.stripe.com https://hooks.stripe.com https://checkout.stripe.com https://*.link.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://accounts.google.com https://checkout.stripe.com",
  "object-src 'none'",
].join('; ');
export const BILLING_PAGE = /^\/c\/[^/]+\/billing(\/|$)/;

function applySecurityHeaders(headers: Headers, isApi: boolean) {
  headers.set('X-Content-Type-Options', 'nosniff');
  // A PDF shown inside the app (the document preview) may be framed by the same origin; nothing else is framed.
  if (!headers.has('X-Frame-Options')) headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  // The camera: this origin only, for the ERP's warehouse screen to read QR codes (BarcodeDetector), always after the
  // browser asks the person; typing a code works without it.
  if (!headers.has('Permissions-Policy')) headers.set('Permissions-Policy', 'camera=(self), microphone=(), geolocation=(), payment=()');
  headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  if (!headers.has('Content-Security-Policy')) headers.set('Content-Security-Policy', CSP);
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  if (isApi && !headers.has('Cache-Control')) headers.set('Cache-Control', 'no-store');
}

export const VERSION = '0.1.0';

/** The short-lived marker cookie of the session carry (below), per application. */
function carryCookie(base: string): string {
  // Inside the System (/system/crm, ...) the marker is the System's own (Path=/system).
  const mount = topOf(base);
  return mount === FIN_MOUNT ? 'fin_carry' : mount === COMPANY_MOUNT ? 'co_carry' : mount === SYSTEM_MOUNT ? 'sys_carry' : mount === ERP_MOUNT ? 'erp_carry' : 'crm_carry';
}

export function createApp() {
  const app = new Hono<AppEnv>();

  app.onError((err, c) => {
    if (err instanceof HttpError) {
      const res = c.json({ error: err.message, details: err.details ?? undefined }, err.status as 400);
      if (err.status === 429 && (err.details as any)?.retryAfter) res.headers.set('Retry-After', String((err.details as any).retryAfter));
      return res;
    }
    console.error('Unhandled error', err);
    const url = new URL(c.req.url);
    const p = recordError(c.env.DB, { method: c.req.method, path: url.pathname, status: 500, error: err });
    try {
      c.executionCtx.waitUntil(p);
    } catch {
      void p;
    }
    return c.json({ error: 'Internal server error' }, 500);
  });

  // No CORS: the API is same-origin only. Cross-origin preflights are refused.
  app.options('/api/*', (c) => c.body(null, 403));

  // The website's server asks every minute whether the new UI is on for everyone (flag new_ui_enabled, global value
  // only; src/node/server.ts in the website). No session, no personal data.
  app.get('/api/ui/public', async (c) => {
    c.header('Cache-Control', 'no-store');
    let newUi = false;
    try {
      newUi = await flagOn(c.env.DB, 'new_ui_enabled');
    } catch {
      newUi = false;
    }
    return c.json({ newUi });
  });

  app.get('/api/health', async (c) => {
    let db = 'ok';
    try {
      await c.env.DB.prepare('SELECT 1').first();
    } catch {
      db = 'error';
    }
    return c.json({ status: db === 'ok' ? 'ok' : 'degraded', db, version: VERSION, environment: c.env.ENVIRONMENT, time: new Date().toISOString() }, db === 'ok' ? 200 : 503);
  });

  app.route('/api/auth', authRoutes);
  // Forgotten password (R7; flag self_service_password_reset, off): answers 404 until it is switched on.
  app.route('/api/auth', passwordResetRoutes);
  // Two-factor sign-in for everyone (batch 2; flag account_two_factor, off): enrolment in Settings, Security.
  app.route('/api/auth/two-factor', twoFactorRoutes);
  // SAML single sign-on per company (catalogue 4, 10 Dec 2026; flag sso_saml, off): src/worker/auth/saml.ts
  app.route('/api/auth/sso', ssoRoutes);
  // CRM invitation previews and calendar feeds: no session, the token in the address is the secret.
  app.route('/api/crm-public', crmPublicRoutes);
  // Finance invitation previews: no session, the token in the address is the secret.
  app.route('/api/fin-public', finPublicRoutes);
  // Company confirmation links and invitation previews: no session, the token in the address is the secret.
  app.route('/api/company-public', companyPublicRoutes);
  // BIZOMAT sign-in for other BIZOMAT applications: their servers swap codes and read the account
  // (src/worker/company/id-provider.ts).
  // CAD Automation's malware scanner fetches verification documents and returns verdicts (company/scan.ts).
  app.route('/api/id/scan', scanRoutes);
  app.route('/api/id', idPublicRoutes);

  // Sessions from before the CRM (or Finance) existed have their cookie on /tasks only (or /tasks and /crm). A CRM or
  // Finance page without a cookie comes here (under /tasks, where that cookie is sent): with a valid session, the same
  // cookie is written for every path and the browser goes back; without one, to that app's sign-in page. A short marker
  // cookie stops any loop.
  const carry = async (c: any) => {
    const to = c.req.query('to') ?? '';
    const target = /^\/finance(\/|\?|$)/.test(to) ? FIN_MOUNT : /^\/company(\/|\?|$)/.test(to) ? COMPANY_MOUNT : /^\/system(\/|\?|$)/.test(to) ? SYSTEM_MOUNT : /^\/erp(\/|\?|$)/.test(to) ? ERP_MOUNT : CRM_MOUNT;
    const pattern = new RegExp(`^${target}(\\/[^\\\\\\r\\n]*)?(\\?[^\\r\\n]*)?$`);
    const safe = pattern.test(to) && !to.startsWith('//') ? to : `${target}/`;
    const marker = `${carryCookie(target)}=1; Path=${target}; Max-Age=60; HttpOnly; SameSite=Lax${isSecureEnv(c.env) ? '; Secure' : ''}`;
    const auth = c.env.BASE_PATH === MOUNT ? await resolveAuth(c) : null;
    const token = getCookie(c, sessionCookieName(c.env));
    if (auth?.session && token) {
      setCookie(c, sessionCookieName(c.env), token, { httpOnly: true, secure: isSecureEnv(c.env), sameSite: 'Lax', path: '/', expires: new Date(auth.session.expiresAt) });
      const res = c.redirect(safe, 302);
      res.headers.append('Set-Cookie', marker);
      return res;
    }
    const inner = safe.slice(target.length) || '/';
    const res = c.redirect(`${target}/login${inner && inner !== '/' ? `?next=${encodeURIComponent(inner)}` : ''}`, 302);
    res.headers.append('Set-Cookie', marker);
    return res;
  };
  app.get('/api/crm-carry', carry);
  app.get('/api/app-carry', carry);
  // Provider callbacks: no session, their own authentication (src/worker/routes/email.ts).
  app.route('/api/email-webhooks', emailWebhookRoutes);
  // Stripe's webhook: no session, Stripe's signature (src/worker/billing/webhook.ts).
  app.route('/api/billing/stripe-webhook', billingWebhookRoutes);
  // BIZOMAT Marketplace and Intelligence for everyone: no session, GET only, published records only (src/worker/marketplace).
  app.route('/api/marketplace-public', marketplacePublicRoutes);
  app.route('/api/intelligence-public', intelligencePublicRoutes);

  // Everything below requires authentication.
  const api = new Hono<AppEnv>();
  api.use('*', requireAuth);
  // Company context (Stage 1, R4): an API token limited to one company stays in it, and every module's switch is
  // enforced on the server (platform/context.ts).
  api.use('*', tokenScopeGate);
  api.use('*', moduleSwitchGate);
  // Company members (flag company_members_v2, off): suspension, module access, role rules, scope, sensitive fields.
  api.use('*', memberAccessGate);
  api.use('*', verificationGate);
  // The company rule for people in no registered company (R7; acts only while company_registration_required is on).
  api.use('*', complianceGate);
  // Billing: writes to a registered company's paid tools need an active subscription when enforcement is on (off by
  // default; src/worker/billing/entitlements.ts). Reads always pass.
  api.use('*', entitlementGate);
  api.route('/', userComplianceRoutes);
  api.route('/', workspaceRoutes);
  api.route('/', orgRoutes);
  api.route('/', accessRoutes);
  api.route('/', emailAdminRoutes);
  api.route('/', financeRoutes);
  api.route('/', reportRoutes);
  api.route('/', scheduleRoutes);
  api.route('/', boardRoutes);
  api.route('/', itemRoutes);
  api.route('/', projectRoutes);
  api.route('/', transferRoutes);
  api.route('/', fileRoutes);
  api.route('/', meRoutes);
  api.route('/', notificationRoutes);
  api.route('/', dashboardRoutes);
  api.route('/', documentRoutes);
  api.route('/', goalRoutes);
  api.route('/', searchRoutes);
  api.route('/', automationRoutes);
  api.route('/', integrationRoutes);
  api.route('/', templateRoutes);
  api.route('/', folderRoutes);
  // BIZOMAT CRM (src/worker/crm): its own organisations, members and records, the same accounts and sessions.
  api.route('/crm', crmRoutes);
  // BIZOMAT Finance (src/worker/fin): personal, household and business workspaces, the same accounts and sessions.
  api.route('/fin', finRoutes);
  // BIZOMAT company accounts, the control centre at /company (src/worker/company).
  api.route('/company', companyRoutes);
  // Verification and requests to join (Stage 1, R6; every part behind a flag that ships off).
  api.route('/company', companyVerificationRoutes);
  // Company members, roles and ownership transfer (flag company_members_v2, off): company/members-routes.ts.
  api.route('/company', membersRoutes);
  // The Company Admin console (flag company_admin_console; docs/platform/company-admin.md).
  api.route('/company', companyAdminRoutes);
  // BIZOMAT System, every tool in one place by company, at /system (src/worker/system).
  api.route('/system', systemRoutes);
  // BIZOMAT ERP's Asset Management and Maintenance, Stage 1 (src/worker/maintenance): assets, requests, work orders.
  // Module switches (Admin Control Centre, src/worker/platform): on unless a platform admin switched one off.
  api.use('/maintenance/c/:company/*', moduleGate('maintenance'));
  api.route('/maintenance', maintenanceRoutes);
  // BIZOMAT ERP, Release 1 (src/worker/erp): products, variants, revisions and change control, bills of materials,
  // engineering documents and the supplier master.
  api.route('/erp', erpRoutes);
  // The supplier portal (flag supplier_portal, off): a supplier's own people, signed in, see only that supplier's orders
  // and requests in one company (src/worker/erp/supplier-portal.ts). Never company members; browser sessions only.
  api.route('/supplier-portal', supplierPortalRoutes);
  // The customer portal (flag customer_portal, off): a customer's own people see only that customer's orders, deliveries
  // and invoices in one company (src/worker/erp/customer-portal.ts). Never company members; browser sessions only.
  api.route('/customer-portal', customerPortalRoutes);
  // CAD Automation inside the ERP (flag cad_in_erp, off): src/worker/cad, docs/cad/README.md.
  api.route('/erp', cadRoutes);
  api.route('/erp', drawingRoutes);
  // BIZOMAT WHS, Release 1 (src/worker/whs): hazards, risk assessments, incidents, investigations, regulatory
  // notification records and actions, with the jurisdiction packs.
  api.use('/whs/c/:company/*', moduleGate('whs'));
  api.route('/whs', whsRoutes);
  api.route('/billing', billingRoutes);
  // BIZOMAT Marketplace (flags marketplace_enabled, marketplace_rfq; off): a company's supplier record, its requests for
  // quotation and the ones it receives. Free: the billing gate never applies here (billing/entitlements.ts).
  api.route('/marketplace', marketplaceRoutes);
  // BIZOMAT Intelligence (flag intelligence_enabled; off): voluntary surveys.
  api.route('/intelligence', intelligenceRoutes);
  // The Marketplace and Intelligence staff console: staff roles, two-factor sign-in (src/worker/marketplace/staff.ts).
  api.route('/mkt-admin', staffRoutes);
  // Founder admin API: authenticated session + platform-admin role, enforced server-side.
  const admin = new Hono<AppEnv>();
  admin.use('*', requirePlatformAdmin);
  // Two-factor sign-in: required for every console request once the admin has enrolled (src/worker/platform/security.ts).
  admin.use('*', consoleMfaGate);
  admin.route('/', adminRoutes);
  admin.route('/', adminEmailRoutes);
  admin.route('/', adminSignupRoutes);
  // The same super admins, for the CRM and Finance (src/worker/routes/admin-products.ts).
  admin.route('/crm', adminCrmRoutes);
  admin.route('/fin', adminFinRoutes);
  // The System console: every account and company, activity across the tools (src/worker/system/admin.ts).
  admin.route('/system', adminSystemRoutes);
  // BIZOMAT WHS jurisdiction packs: drafts, review, activation and verification of legal rules (src/worker/whs/legal.ts).
  admin.route('/whs', whsAdminRoutes);
  admin.route('/billing', adminBillingRoutes);
  // The Admin Control Centre: feature flags, the kill switch, rollout stages and two-factor sign-in (Stage 1, R2).
  // A platform admin's recovery transfer of a company's ownership (two-factor sign-in and a fresh password and code).
  admin.route('/platform/members', platformMembersRoutes);
  admin.route('/platform/cad', cadAdminRoutes);
  admin.route('/platform', platformRoutes);
  api.route('/admin', admin);
  app.route('/api/live', realtimeRoutes);
  app.route('/api', api);

  app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404));

  // Static SPA. Navigations to app pages without a session are redirected to
  // /login server-side; data is never embedded in HTML.
  app.get('*', async (c) => {
    const url = new URL(c.req.url);
    const isNavigation = (c.req.header('Accept') ?? '').includes('text/html');
    // The tool this page is: under the System (/system/crm, ...) the same as at its own address (/crm).
    const tool = appOf(c.env.BASE_PATH ?? '');
    const otherApp = !!c.env.BASE_PATH && c.env.BASE_PATH !== MOUNT;
    const publicPaths = ['/login', '/signup', '/reset-password', '/invite/', '/privacy', '/verify-email', ...(otherApp ? ['/join/'] : []), ...(tool === COMPANY_MOUNT ? ['/confirm-email'] : []), ...(tool === FIN_MOUNT ? ['/view/'] : [])];
    const isPublic = publicPaths.some((p) => url.pathname === p || url.pathname.startsWith(p)) || /\.[a-z0-9]+$/i.test(url.pathname);
    if (isNavigation) {
      const hasCookie = !!getCookie(c, sessionCookieName(c.env));
      const auth = hasCookie ? await resolveAuth(c) : null;
      // Aggregate page-view counters only (no identifiers, no cookies).
      const pv = bumpMetric(c.env.DB, auth ? 'pageview_authenticated' : 'pageview_anonymous');
      try {
        c.executionCtx.waitUntil(pv);
      } catch {
        void pv;
      }
      if (!auth && !isPublic && otherApp && !hasCookie && !getCookie(c, carryCookie(c.env.BASE_PATH ?? ''))) {
        // Maybe signed in with a cookie from before this app existed: see the carry above.
        return c.redirect(`${MOUNT}/api/${c.env.BASE_PATH === CRM_MOUNT ? 'crm' : 'app'}-carry?to=${encodeURIComponent(c.env.BASE_PATH + url.pathname + url.search)}`, 302);
      }
      if (!auth && !isPublic) {
        const next = url.pathname + url.search;
        return c.redirect(`/login${next && next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`, 302);
      }
      // The admin area is not even served to non-admins.
      if (auth && (url.pathname === '/admin' || url.pathname.startsWith('/admin/'))) {
        const role = auth.kind === 'session' ? await getPlatformRole(c.env.DB, auth.user.id) : null;
        if (!role) return c.text('Not found', 404);
      }
    }
    const res = await c.env.ASSETS.fetch(new Request(new URL(url.pathname, url.origin).toString(), { headers: c.req.raw.headers }));
    const out = new Response(res.body, res);
    if (url.pathname.startsWith('/assets/')) out.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    // A customer's online document: never indexed, never cached.
    if (tool === FIN_MOUNT && url.pathname.startsWith('/view/')) out.headers.set('X-Robots-Tag', 'noindex, nofollow');
    else if ((out.headers.get('Content-Type') ?? '').includes('text/html')) out.headers.set('Cache-Control', 'no-cache');
    // A billing page: Stripe's embedded Checkout may load (BILLING_CSP above), and wallets may be offered in its frame.
    if (BILLING_PAGE.test(url.pathname) && (out.headers.get('Content-Type') ?? '').includes('text/html')) {
      out.headers.set('Content-Security-Policy', BILLING_CSP);
      out.headers.set('Permissions-Policy', 'camera=(self), microphone=(), geolocation=(), payment=(self "https://js.stripe.com" "https://checkout.stripe.com")');
    }
    // The client builds its addresses from <base href>: "/" here, "/tasks/" under bizomat.ai (src/worker/mount.ts).
    return withBaseHref(out, c.env.BASE_PATH ?? '');
  });

  return app;
}

/** Count failing API responses per day (aggregate only). */
export function apiFailureMetric(req: Request, status: number): string | null {
  const path = new URL(req.url).pathname;
  if (!path.startsWith('/api/') || status < 400) return null;
  if (status === 401 && (path === '/api/auth/me' || path === '/api/heartbeat')) return null; // signed-out page loads, not failures
  if (status === 401 && path === '/api/auth/login') return null; // counted once as auth_login_failed
  if (status >= 500) return 'api_5xx';
  if (status === 429) return 'api_429';
  if (status === 401) return 'api_401';
  if (status === 403) return 'api_403';
  return 'api_4xx';
}

export async function withSecurityHeaders(res: Response, req: Request): Promise<Response> {
  if (res.status === 101) return res;
  const out = new Response(res.body, res);
  applySecurityHeaders(out.headers, new URL(req.url).pathname.startsWith('/api/'));
  return out;
}
