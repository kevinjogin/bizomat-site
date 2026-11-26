// The Marketplace and Intelligence staff console (Phase 4; docs/marketplace/README.md, "Staff console"): who on
// BIZOMAT's side may do what, enforced on the server for every request under /api/mkt-admin.
//
// Least privilege. Super Admin is a platform admin (platform_admins: founder or admin) and may do everything here,
// including granting the other roles. The other roles are granted to named accounts by a Super Admin, with a reason
// (mkt_staff_roles; never a shared account: one grant names one person). Everyone else gets 404, so the console cannot be
// told apart from an address that does not exist.
//
// Every console request needs two-factor sign-in: an authenticator app enrolled (user_mfa, the same as the ERP console)
// and proved in this session. Enrolment and the proof are at /api/mkt-admin/security (platform/security.ts, reused).
// Sensitive actions (opening a private document, identified survey responses, granting a role) are also recorded.

import type { Context, MiddlewareHandler } from 'hono';
import type { AppEnv } from '../env';
import { HttpError } from '../lib/util';
import { rateLimit } from '../auth/rate-limit';
import { getPlatformRole } from '../services/platform-admin';
import { requireMfa } from '../platform/security';

export const STAFF_ROLES = ['marketplace_admin', 'verification_reviewer', 'research_editor', 'research_approver', 'support_officer', 'auditor'] as const;
export type StaffRole = (typeof STAFF_ROLES)[number] | 'super_admin';
export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  super_admin: 'Super Admin',
  marketplace_admin: 'Marketplace Admin',
  verification_reviewer: 'Verification Reviewer',
  research_editor: 'Research Editor',
  research_approver: 'Research Approver',
  support_officer: 'Support Officer',
  auditor: 'Read-only Auditor',
};

const ALL: StaffRole[] = ['super_admin', ...STAFF_ROLES];
const MKT: StaffRole[] = ['marketplace_admin'];

/** Every permission of the console and the roles that hold it (Super Admin holds every one). */
export const PERMISSIONS = {
  'dashboard.view': ALL,
  'suppliers.view': [...MKT, 'verification_reviewer', 'support_officer', 'auditor'],
  'suppliers.decide': MKT,
  'evidence.open': [...MKT, 'verification_reviewer'],
  'checks.record': [...MKT, 'verification_reviewer'],
  'listings.moderate': MKT,
  'categories.manage': MKT,
  'rfqs.view': [...MKT, 'support_officer', 'auditor'],
  'rfqs.moderate': MKT,
  'rfq_documents.open': [...MKT, 'support_officer'],
  'complaints.view': [...MKT, 'support_officer', 'auditor'],
  'complaints.handle': [...MKT, 'support_officer'],
  'notifications.view': [...MKT, 'support_officer', 'auditor'],
  'notifications.manage': [...MKT],
  'notifications.retry': [...MKT, 'support_officer'],
  'access_log.view': [...MKT, 'support_officer', 'auditor'],
  'organisations.view': [...MKT, 'support_officer', 'auditor'],
  'research.view': ['research_editor', 'research_approver', 'auditor'],
  'sources.edit': ['research_editor'],
  'sources.review': ['research_approver'],
  'surveys.edit': ['research_editor'],
  'surveys.export': ['research_editor', 'research_approver'],
  'responses.identified': ['research_approver'],
  'responses.delete': ['research_approver'],
  'consents.view': ['research_approver', 'auditor'],
  'publications.edit': ['research_editor'],
  'publications.review': ['research_approver'],
  'publications.approve': ['research_approver'],
  'audit.search': [...MKT, 'auditor'],
  'flags.view': ALL,
  'staff.manage': [],
} as const satisfies Record<string, readonly StaffRole[]>;
export type StaffPermission = keyof typeof PERMISSIONS;

export interface StaffAccess {
  userId: string;
  userName: string;
  roles: StaffRole[];
}

export function staffCan(roles: StaffRole[], p: StaffPermission): boolean {
  if (roles.includes('super_admin')) return true;
  return roles.some((r) => (PERMISSIONS[p] as readonly StaffRole[]).includes(r));
}

export const staffPermissions = (roles: StaffRole[]) => Object.fromEntries((Object.keys(PERMISSIONS) as StaffPermission[]).map((p) => [p, staffCan(roles, p)])) as Record<StaffPermission, boolean>;

export async function staffRolesOf(db: D1Database, userId: string): Promise<StaffRole[]> {
  const roles: StaffRole[] = [];
  if (await getPlatformRole(db, userId)) roles.push('super_admin');
  const rows = await db
    .prepare('SELECT s.role FROM mkt_staff_roles s JOIN users u ON u.id = s.user_id WHERE s.user_id = ? AND s.revoked_at IS NULL AND u.disabled_at IS NULL')
    .bind(userId)
    .all<{ role: StaffRole }>()
    .catch(() => ({ results: [] as { role: StaffRole }[] }));
  for (const r of rows.results) if (!roles.includes(r.role)) roles.push(r.role);
  return roles;
}

/** The console's gate: a signed-in browser session of someone with a staff role, else 404; then two-factor sign-in. */
export const staffGate: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (c.get('authKind') !== 'session') throw new HttpError(404, 'Not found');
  const user = c.get('user');
  const roles = await staffRolesOf(c.env.DB, user.id);
  if (!roles.length) throw new HttpError(404, 'Not found');
  await rateLimit(c.env.DB, `mkt-admin:${user.id}`, 600, 60_000);
  (c as any).__staff = { userId: user.id, userName: user.name, roles } satisfies StaffAccess;
  const path = new URL(c.req.url).pathname.replace(/^.*?\/api\/mkt-admin/, '');
  // Enrolling and proving the second factor, and the person's own roles, stay open.
  if (path === '/me' || path.startsWith('/security')) return next();
  return requireMfa(c, next);
};

export function staffOf(c: Context<AppEnv>): StaffAccess {
  const s = (c as any).__staff as StaffAccess | undefined;
  if (!s) throw new HttpError(404, 'Not found');
  return s;
}

/** The staff member, who must hold the permission (403 with the permission's name otherwise). */
export function requireStaff(c: Context<AppEnv>, p: StaffPermission): StaffAccess {
  const s = staffOf(c);
  if (!staffCan(s.roles, p)) throw new HttpError(403, 'Your BIZOMAT staff role does not allow this.', { code: 'STAFF_ROLE_FORBIDS', permission: p });
  return s;
}

/** A staff member who works in the business concerned may not decide about it (conflict of interest). */
export async function assertNoConflict(db: D1Database, s: StaffAccess, companyId: string) {
  const member = await db.prepare('SELECT 1 FROM co_members WHERE company_id = ? AND user_id = ?').bind(companyId, s.userId).first();
  if (member) throw new HttpError(403, 'You work in this business, so another member of staff must decide about it.', { code: 'CONFLICT_OF_INTEREST' });
}
