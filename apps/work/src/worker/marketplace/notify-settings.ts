// Marketplace notifications: categories, the staff's settings and people's own choices (owner's task "Marketplace
// transactional email notifications", 26 Nov 2026; docs/marketplace/README.md, "Notifications").
//
// Every Marketplace event is transactional (it is about a record the person works on) and belongs to one category. The
// in-app alert always arrives. Whether an email copy is sent depends, in order, on: the switch marketplace_email for the
// company; the staff setting for the category; the person's own choice for the category; the person's account and
// membership; the daily limits; and the email being set up on this service (notify.ts). Newsletters and marketing are
// never sent through this path.

import { now } from '../lib/util';

export const NOTIFY_CATEGORIES = {
  rfq_invitations: { label: 'Requests for quotation you are invited to, and their reply reminders', side: 'supplier' },
  rfq_responses: { label: 'Suppliers’ answers to your requests: accepted, declined, questions, quotations', side: 'buyer' },
  rfq_messages: { label: 'Messages and clarifications from buyers', side: 'supplier' },
  rfq_status: { label: 'A request cancelled, closed, expired or decided', side: 'both' },
  supplier_account: { label: 'Your supplier application and profile: received, more information needed, approved, rejected, suspended', side: 'supplier' },
  evidence_expiry: { label: 'Supplier documents about to expire', side: 'supplier' },
} as const;
export type NotifyCategory = keyof typeof NOTIFY_CATEGORIES;
export const NOTIFY_CATEGORY_KEYS = Object.keys(NOTIFY_CATEGORIES) as NotifyCategory[];

/** The category of an event kind (unknown kinds count as status changes, so they are never left without a switch). */
export function categoryOf(kind: string): NotifyCategory {
  if (kind === 'rfq_invitation' || kind === 'rfq_reply_reminder') return 'rfq_invitations';
  if (['rfq_accepted', 'rfq_declined', 'rfq_question', 'rfq_quote', 'rfq_quote_revised', 'rfq_quote_withdrawn', 'rfq_reply_due', 'rfq_sent'].includes(kind)) return 'rfq_responses';
  if (kind === 'rfq_clarification') return 'rfq_messages';
  if (kind.startsWith('supplier_') || kind === 'listing_removed') return 'supplier_account';
  if (kind === 'evidence_expiry') return 'evidence_expiry';
  return 'rfq_status';
}

/** The one line an email adds under its title: it describes the event's kind, never the record's content. */
export const EMAIL_LINE: Record<NotifyCategory, string> = {
  rfq_invitations: 'Sign in to BIZOMAT ERP to read the request and its documents. Requests and quotations are free.',
  rfq_responses: 'Sign in to BIZOMAT ERP to see the supplier’s answer on your request.',
  rfq_messages: 'Sign in to BIZOMAT ERP to read the message on the request.',
  rfq_status: 'Sign in to BIZOMAT ERP to see the request.',
  supplier_account: 'Sign in to BIZOMAT ERP to see your supplier profile and BIZOMAT’s note.',
  evidence_expiry: 'Sign in to BIZOMAT ERP to add a current copy of the document.',
};

export interface NotifySettings {
  /** Staff switch per category: false means no email copies of that category (in-app alerts still go). */
  categories: Record<NotifyCategory, boolean>;
  limits: { perPersonPerDay: number; perCompanyPerDay: number; platformPerDay: number };
  reminders: { replyByDays: number; evidenceExpiryDays: number[] };
}

export const DEFAULT_SETTINGS: NotifySettings = {
  categories: Object.fromEntries(NOTIFY_CATEGORY_KEYS.map((k) => [k, true])) as Record<NotifyCategory, boolean>,
  limits: { perPersonPerDay: 20, perCompanyPerDay: 60, platformPerDay: 120 },
  reminders: { replyByDays: 2, evidenceExpiryDays: [30, 7] },
};
/** The outbox's daily total for the whole platform (services/email/outbox.ts): Marketplace stays below it. */
export const PLATFORM_EMAIL_CEILING = 250;

const KEY = 'mkt:notify-settings';

export async function notifySettings(db: D1Database): Promise<NotifySettings> {
  const row = await db.prepare('SELECT value FROM system_kv WHERE key = ?').bind(KEY).first<{ value: string }>().catch(() => null);
  if (!row) return DEFAULT_SETTINGS;
  try {
    const v = JSON.parse(row.value) as Partial<NotifySettings>;
    return {
      categories: { ...DEFAULT_SETTINGS.categories, ...(v.categories ?? {}) },
      limits: { ...DEFAULT_SETTINGS.limits, ...(v.limits ?? {}) },
      reminders: { ...DEFAULT_SETTINGS.reminders, ...(v.reminders ?? {}) },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveNotifySettings(db: D1Database, s: NotifySettings, at = now()) {
  await db.prepare('INSERT INTO system_kv (key, value, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(key) DO UPDATE SET value = ?2, updated_at = ?3').bind(KEY, JSON.stringify(s), at).run();
}

/** The people (of those given) who turned email off for this category. */
export async function emailOptedOut(db: D1Database, userIds: string[], category: NotifyCategory): Promise<Set<string>> {
  if (!userIds.length) return new Set();
  const rows = await db
    .prepare(`SELECT user_id FROM mkt_notification_prefs WHERE category = ? AND email = 0 AND user_id IN (${userIds.map(() => '?').join(', ')})`)
    .bind(category, ...userIds)
    .all<{ user_id: string }>();
  return new Set(rows.results.map((r) => r.user_id));
}
