// Shared steps of the Marketplace and Intelligence tests: registered companies, members by company role, the switches,
// staff with roles and two-factor sign-in, a supplier ready for review, and a scanned document.
import { env } from 'cloudflare:test';
import { expect } from 'vitest';
import { PASSWORD, signup, uniqueEmail, type Client } from './helpers';
import { abnValid } from '../src/worker/company/verify';
import { base32Decode, hotp, stepAt } from '../src/worker/platform/totp';

export function newAbn(): string {
  for (;;) {
    const n = String(10 + Math.floor(Math.random() * 89)) + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');
    if (abnValid(n)) return n;
  }
}

/** A registered company owned by c; its created_at is moved a week back (new companies' requests are held for review). */
export async function registered(c: Client, name = 'Mkt Works'): Promise<string> {
  const res = await c.req('POST', '/api/company/companies', {
    kind: 'business',
    name,
    legalName: `${name} Pty Ltd`,
    abn: newAbn(),
    acn: '',
    email: uniqueEmail('accounts'),
    phone: '(02) 9876 5432',
    addressLine1: '12 Example Street',
    addressLine2: '',
    suburb: 'Sydney',
    state: 'NSW',
    postcode: '2000',
    website: '',
  });
  const data = (await res.json()) as any;
  if (res.status !== 201) throw new Error(`create company ${res.status}: ${JSON.stringify(data)}`);
  await env.DB.prepare('UPDATE co_companies SET created_at = ? WHERE id = ?').bind(Date.now() - 7 * 86_400_000, data.company.id).run();
  return data.company.id as string;
}

/** person joins owner's company with the company role. */
export async function join(owner: Client, companyId: string, person: Client, role: 'admin' | 'manager' | 'employee' | 'read_only') {
  const inv = await owner.json('POST', `/api/company/c/${companyId}/invitations`, { email: person.email, role });
  await person.json('POST', `/api/company/invitations/${decodeURIComponent(inv.url.split('/join/')[1])}/accept`, {});
}

export async function flag(key: string, value: 'on' | 'off' = 'on', scope: 'global' | 'company' = 'global', scopeId = '') {
  await env.DB.prepare("INSERT OR REPLACE INTO feature_flags (key, scope, scope_id, value, reason, updated_by, updated_at) VALUES (?, ?, ?, ?, 'test switch', 'test', ?)").bind(key, scope, scopeId, value, Date.now()).run();
}

export async function marketplaceOn() {
  for (const k of ['marketplace_enabled', 'marketplace_public', 'marketplace_rfq', 'intelligence_enabled', 'intelligence_public']) await flag(k);
}

async function code(userId: string, secret: string) {
  await env.DB.prepare('UPDATE user_mfa SET last_step = 0 WHERE user_id = ?').bind(userId).run();
  return hotp(base32Decode(secret), stepAt(Date.now()));
}

export interface Staff extends Client {
  secret: string;
  reauth: () => Promise<void>;
}

/**
 * A member of BIZOMAT's staff with the roles (super_admin: a platform admin), enrolled in two-factor sign-in through the
 * console's own security routes and proved in this session.
 */
export async function staff(name: string, roles: string[]): Promise<Staff> {
  const c = await signup(name);
  const t = Date.now();
  for (const r of roles) {
    if (r === 'super_admin') await env.DB.prepare("INSERT INTO platform_admins (user_id, role, granted_by, granted_at) VALUES (?, 'admin', 'test', ?)").bind(c.userId, t).run();
    else await env.DB.prepare('INSERT INTO mkt_staff_roles (id, user_id, role, reason, granted_by, granted_at) VALUES (?, ?, ?, ?, NULL, ?)').bind(crypto.randomUUID(), c.userId, r, 'test grant', t).run();
  }
  const start = await c.json<{ secret: string }>('POST', '/api/mkt-admin/security/mfa/start', {});
  await c.json('POST', '/api/mkt-admin/security/mfa/confirm', { code: await code(c.userId, start.secret) });
  const reauth = async () => {
    await c.json('POST', '/api/mkt-admin/security/reauth', { password: PASSWORD, code: await code(c.userId, start.secret) });
  };
  return { ...c, secret: start.secret, reauth };
}

export const mk = (co: string, path = '') => `/api/marketplace/c/${co}${path}`;

/** Marks every pending document of the company scanned clean, as ClamAV would. */
export async function scanClean(companyId: string) {
  await env.DB.prepare("UPDATE company_evidence SET scan_status = 'clean', scanned_at = ? WHERE company_id = ? AND scan_status = 'pending'").bind(Date.now(), companyId).run();
}

export function pdf(name = 'doc.pdf', text = 'test document') {
  return new File([`%PDF-1.4\n% ${text}\n`], name, { type: 'application/pdf' });
}

export async function upload(c: Client, path: string, fields: Record<string, string>, file: File = pdf()) {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  f.set('file', file);
  return c.req('POST', path, f);
}

/** Registers the company as a supplier with a complete profile, one location and one capability, and submits it. */
export async function readySupplier(owner: Client, co: string, name: string, opts: { category?: string; state?: string; suburb?: string; submit?: boolean } = {}) {
  await owner.json('POST', mk(co, '/register'), { displayName: name, confirm: true });
  await owner.json('PUT', mk(co, '/profile'), { displayName: name, summary: `${name} makes precision parts for industry.`, description: 'Family business since 1990.', website: 'https://example.com', publicEmail: 'sales@example.com', primaryCategoryId: opts.category ?? 'machining', employees: '5-19' });
  await owner.json('POST', mk(co, '/locations'), { kind: 'factory', label: 'Main works', addressLine: '7 Secret Lane', suburb: opts.suburb ?? 'Wollongong', state: opts.state ?? 'NSW', postcode: '2500' });
  await owner.json('POST', mk(co, '/capabilities'), { categoryId: opts.category === 'metal-fabrication' ? 'welding' : 'cnc-milling', title: '5-axis CNC milling', materials: 'Aluminium, stainless steel', capacity: 'Up to 1 m', standards: 'AS 1100' });
  if (opts.submit !== false) await owner.json('POST', mk(co, '/submit'), {});
}

/** A staff member records a passed identity check and approves the supplier. */
export async function approve(admin: Staff, co: string) {
  await admin.json('POST', `/api/mkt-admin/suppliers/${co}/checks`, { checkType: 'abn_registry', result: 'passed', note: 'Looked up on ABN Lookup' });
  const r = await admin.json('POST', `/api/mkt-admin/suppliers/${co}/approve`, { note: 'Identity confirmed' });
  expect(r.supplier.status).toBe('approved');
}

export async function events(companyId: string) {
  return (await env.DB.prepare('SELECT action, actor_kind, actor_name, area FROM mkt_events WHERE company_id = ? ORDER BY created_at, rowid').bind(companyId).all<{ action: string; actor_kind: string; actor_name: string; area: string }>()).results;
}

export { signup, uniqueEmail };
export type { Client };

// CAD Automation's malware scanner (company/scan.ts), as in test/verification.test.ts: the client cad's credentials.
export const CAD_AUTH = `Basic ${btoa('cad:test-cad-status-secret')}`;
export const scanCall = async (path: 'next' | 'result', body?: unknown, auth = CAD_AUTH) => {
  const { SELF } = await import('cloudflare:test');
  return SELF.fetch(`http://example.com/api/id/scan/${path}`, { method: 'POST', headers: { Authorization: auth, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
};
export const sha256Of = async (bytes: Uint8Array) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map((b) => b.toString(16).padStart(2, '0')).join('');

/** Takes documents from the scan queue until `id` comes, answering `verdict` for it and clean for any other. */
export async function scanUntil(id: string, verdict: 'clean' | 'infected' | 'error') {
  for (let i = 0; i < 80; i++) {
    const r = await scanCall('next');
    if (r.status === 204) throw new Error(`document ${id} was never handed out`);
    const got = r.headers.get('X-Scan-Id')!;
    const sha = await sha256Of(new Uint8Array(await r.arrayBuffer()));
    const mine = got === id;
    const res = await scanCall('result', { id: got, sha256: sha, verdict: mine ? verdict : 'clean', signature: mine && verdict === 'infected' ? 'Eicar-Test-Signature' : '', engine: 'ClamAV' });
    expect(res.status).toBe(200);
    if (mine) return;
  }
  throw new Error('too many documents waiting');
}
