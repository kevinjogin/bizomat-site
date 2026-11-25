// BIZOMAT WHS, Release W2 (the registers): helpers the streams share. A batch whose guard or database trigger refuses
// answers 409 with plain words (never 500); people, sites, suppliers and Controlled documents named on a record must be
// the company's own; a record of the past is never dated after today.
import type { Context } from 'hono';
import type { ZodType } from 'zod';
import { HttpError } from '../lib/util';
import type { WhsAccess } from './access';
import { assertPerson } from './access';
import { doneRepeated, guardFailed, secondGuardFailed } from './util';

/** The words a refusing trigger of migration 0044 gives (after its prefix), else null. */
export function triggerMessage(e: unknown): string | null {
  const m = /(?:WHS_PROTECTED|WHS_AUDIT|ERP_SDS): ([^\n]*?)(?:: SQLITE_CONSTRAINT.*)?$/m.exec(String((e as Error)?.message ?? e));
  return m ? m[1].trim() : null;
}

export interface RunOptions {
  /** The words for a failIfStmt guard that held (guardFailed). */
  guard?: string;
  /** The words for a failIfSecondStmt guard that held. */
  second?: string;
  /** The words for a once-only key already written (doneRepeated). */
  repeated?: string;
  /** The words for a UNIQUE index refusal, by a part of the index's message (such as "whs_talk_attendees"). */
  unique?: Record<string, string>;
}

/**
 * Runs `stmts` as one transaction. A failIfStmt guard, a once-only key, a UNIQUE index named in `unique` or a refusing
 * trigger answers 409 with its words; anything else is thrown as it was.
 */
export async function runW2(db: D1Database, stmts: D1PreparedStatement[], o: RunOptions = {}): Promise<D1Result[]> {
  try {
    return await db.batch(stmts);
  } catch (e) {
    throw w2Error(e, o);
  }
}

export function w2Error(e: unknown, o: RunOptions = {}): unknown {
  if (e instanceof HttpError) return e;
  if (o.guard && guardFailed(e)) return new HttpError(409, o.guard);
  if (o.second && secondGuardFailed(e)) return new HttpError(409, o.second);
  if (o.repeated && doneRepeated(e)) return new HttpError(409, o.repeated);
  const msg = String((e as Error)?.message ?? e);
  if (o.unique && /UNIQUE constraint failed/i.test(msg)) {
    for (const [part, words] of Object.entries(o.unique)) if (msg.includes(part)) return new HttpError(409, words);
  }
  const t = triggerMessage(e);
  if (t) return new HttpError(409, t[0].toUpperCase() + t.slice(1));
  return e;
}

/** The name of a person of the company, checked (400 otherwise): the name frozen on a record. */
export async function memberName(db: D1Database, a: WhsAccess, userId: string, label: string): Promise<string> {
  await assertPerson(db, a, userId, label);
  const u = await db.prepare('SELECT name, email FROM users WHERE id = ?').bind(userId).first<{ name: string | null; email: string }>();
  return (u?.name || u?.email || 'Unknown').slice(0, 200);
}

/**
 * A person named on a record: a member of the company (their account and frozen name) or, for someone without an
 * account, a typed name. Exactly one is needed unless `optional`.
 */
export async function personOrName(db: D1Database, a: WhsAccess, userId: string | null | undefined, name: string | null | undefined, label: string, optional = false): Promise<{ userId: string | null; name: string }> {
  if (userId) return { userId, name: await memberName(db, a, userId, label) };
  const n = (name ?? '').trim();
  if (!n) {
    if (optional) return { userId: null, name: '' };
    throw new HttpError(400, `${label}: choose a person in this company or type the name of someone without an account`);
  }
  return { userId: null, name: n.slice(0, 200) };
}

/** A site of the company (400 otherwise). Returns its name. */
export async function assertSite(db: D1Database, companyId: string, siteId: string, label = 'The site'): Promise<string> {
  const s = await db.prepare('SELECT name FROM mt_sites WHERE company_id = ? AND id = ?').bind(companyId, siteId).first<{ name: string }>();
  if (!s) throw new HttpError(400, `${label} must be one of this company’s sites`);
  return s.name;
}

/** A supplier of the company (400 otherwise). Returns its name. */
export async function assertSupplier(db: D1Database, companyId: string, supplierId: string, label = 'The supplier'): Promise<string> {
  const s = await db.prepare('SELECT legal_name FROM erp_suppliers WHERE company_id = ? AND id = ?').bind(companyId, supplierId).first<{ legal_name: string }>();
  if (!s) throw new HttpError(400, `${label} must be one of this company’s suppliers`);
  return s.legal_name;
}

/**
 * A Controlled document of the company that everyone in it may open ("Who may read it": Anyone or Everyone in the
 * company), so a register or plan never points every member at a document they could not read.
 */
export async function assertSharedDoc(db: D1Database, companyId: string, docId: string, label = 'The document'): Promise<{ number: string; title: string; status: string }> {
  const d = await db
    .prepare("SELECT number, title, status, COALESCE(json_extract(data_json, '$.confidentiality'), 'internal') AS who FROM erp_objects WHERE company_id = ? AND id = ? AND object = 'doc_controlled'")
    .bind(companyId, docId)
    .first<{ number: string; title: string; status: string; who: string }>();
  if (!d) throw new HttpError(400, `${label} must be one of this company’s Controlled documents`);
  if (d.who !== 'public' && d.who !== 'internal') throw new HttpError(400, `${label} must be readable by everyone in the company: set its "Who may read it" to Everyone in the company or Anyone in Controlled documents`);
  return { number: d.number, title: d.title, status: d.status };
}

/** A record of the past: refused when dated after today (the person's own date). */
export function notFuture(date: string | null | undefined, today: string, label: string) {
  if (date && date > today) throw new HttpError(400, `${label} cannot be after today`);
}

/** A once-only client key (a phone that sends twice): 8 to 80 characters. */
export const clientKeyOf = (v: unknown): string | null => (typeof v === 'string' && v.trim().length >= 8 && v.trim().length <= 80 ? v.trim() : null);

/** A request body that may be left out (an empty body reads as {}), checked as body() checks it. */
export async function optionalBody<T>(c: Context, schema: ZodType<T>): Promise<T> {
  const text = await c.req.text().catch(() => '');
  let raw: unknown = {};
  if (text.trim()) {
    try {
      raw = JSON.parse(text);
    } catch {
      throw new HttpError(400, 'Request body must be valid JSON');
    }
  }
  const r = schema.safeParse(raw);
  if (!r.success) throw new HttpError(400, 'Invalid request', r.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })));
  return r.data;
}

/** The jurisdiction packs of a site by id (au-nsw, au-vic, ...), for the retention words of its records. */
export async function sitePacks(db: D1Database, companyId: string, siteId: string | null | undefined): Promise<string[]> {
  if (!siteId) return [];
  const rows = await db.prepare('SELECT sp.pack_id FROM whs_site_packs sp JOIN whs_packs p ON p.id = sp.pack_id WHERE sp.company_id = ? AND sp.site_id = ? ORDER BY p.sort').bind(companyId, siteId).all<{ pack_id: string }>();
  return rows.results.map((r) => r.pack_id);
}

/** A whole number of the next sequence in a list (MAX + 1), for lists kept unique by (parent, seq). */
export async function nextSeq(db: D1Database, table: string, parentColumn: string, companyId: string, parentId: string): Promise<number> {
  const r = await db.prepare(`SELECT COALESCE(MAX(seq), 0) + 1 AS n FROM ${table} WHERE company_id = ? AND ${parentColumn} = ?`).bind(companyId, parentId).first<{ n: number }>();
  return Number(r?.n ?? 1);
}
