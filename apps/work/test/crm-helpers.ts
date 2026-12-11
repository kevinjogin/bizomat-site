// Helpers for the BIZOMAT CRM suites: organisations, invitations and waiting for automations (they run after the
// response, in waitUntil).
import { env } from 'cloudflare:test';
import { expect } from 'vitest';
import type { Client } from './helpers';

export async function createOrg(c: Client, name = 'ABC Engineering', extra: Record<string, unknown> = {}): Promise<string> {
  const r = await c.json('POST', '/api/crm/orgs', { name, currency: 'AUD', timezone: 'Australia/Sydney', ...extra });
  return r.id as string;
}

/** Invite `invitee` into `orgId` with a role and accept with the token from the link. */
export async function joinOrg(owner: Client, orgId: string, invitee: Client, role: 'admin' | 'manager' | 'sales' | 'member' | 'viewer' = 'member') {
  const inv = await owner.json('POST', `/api/crm/orgs/${orgId}/invitations`, { email: invitee.email, role });
  const token = tokenOf(inv.inviteUrl);
  await invitee.json('POST', `/api/crm/invitations/${token}/accept`, {});
  return inv;
}

export function tokenOf(url: string): string {
  return decodeURIComponent(url.split('/join/')[1]);
}

/** Retry until the check passes (automations finish after the response). */
export async function eventually<T>(fn: () => Promise<T>, check: (v: T) => boolean, tries = 40): Promise<T> {
  let last: T | undefined;
  for (let i = 0; i < tries; i++) {
    last = await fn();
    if (check(last)) return last;
    await new Promise((r) => setTimeout(r, 50));
  }
  expect(check(last as T), `condition not met; last value: ${JSON.stringify(last)?.slice(0, 500)}`).toBe(true);
  return last as T;
}

export const q = (query: unknown) => `query=${encodeURIComponent(JSON.stringify(query))}`;

/**
 * Someone in a company's CRM without being in the company: a guest from before the owner's decision of 11 Dec 2026
 * (people join a company's tools only through its Members page, so the CRM's own invitations refuse it now). Written
 * straight into the members table, as such people already exist.
 */
export async function seedCrmGuest(orgId: string, guest: Client, role: 'admin' | 'manager' | 'sales' | 'member' | 'viewer' = 'member') {
  await env.DB.prepare('INSERT INTO crm_members (org_id, user_id, role, joined_at) VALUES (?, ?, ?, ?)').bind(orgId, guest.userId, role, Date.now()).run();
}
