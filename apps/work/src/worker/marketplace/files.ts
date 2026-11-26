// Private documents of the Marketplace (supplier evidence, RFQ drawings and documents; docs/marketplace/README.md,
// "Private documents"). A document is a company_evidence row of the company that uploaded it, with its own purpose
// ('marketplace' or 'rfq'), kept in the private file store and scanned for malware before anyone may open it
// (company/scan.ts, which hands out every pending document whatever its purpose).
//
// No document has a permanent address. Whoever may open one asks for a link: it is for that signed-in person only, works
// once, within five minutes, and only the hash of its token is kept (mkt_file_links). Each link made, each download and
// each refused attempt is recorded in mkt_file_access.

import { Hono, type Context } from 'hono';
import type { AppEnv } from '../env';
import { HttpError, clientIp, newId, now, randomToken, sha256Hex } from '../lib/util';
import { rateLimit } from '../auth/rate-limit';
import { TYPES, bytesHex } from '../company/verification-routes';
import { assertScannedClean } from '../company/scan';

export const LINK_MS = 5 * 60_000;
/**
 * The free upload policy for Marketplace and RFQ documents (owner, 26 Nov 2026): at most 2 MB a file, and at most 10
 * documents a person keeps at a time (supplier documents and RFQ documents together; one removed no longer counts).
 * Registration evidence keeps its own rule (10 MB, verification-routes.ts).
 */
export const MAX_FILE_BYTES = 2 * 1024 * 1024;
export const MAX_FILES_PER_PERSON = 10;
const ACTIVE_UPLOADS_SQL = `SELECT COUNT(*) AS n FROM company_evidence d WHERE d.uploaded_by = ? AND d.purpose IN ('marketplace', 'rfq')
  AND (EXISTS (SELECT 1 FROM mkt_evidence m WHERE m.document_id = d.id AND m.company_id = d.company_id AND m.removed_at IS NULL)
    OR EXISTS (SELECT 1 FROM mkt_rfq_files f WHERE f.document_id = d.id AND f.removed_at IS NULL))`;
export type FileKind = 'evidence' | 'rfq';
export type FileRole = 'business' | 'buyer' | 'supplier' | 'staff';

export interface StoredDocument {
  documentId: string;
  name: string;
  type: string;
  size: number;
}

/**
 * Checks and stores an uploaded document for a company: PDF, PNG or JPEG (checked by its first bytes, whatever the name
 * says), up to 2 MB, within the person's 10 documents. Returns the statement that records it; the caller writes it with its own record in one batch.
 */
export async function storeDocument(c: Context<AppEnv>, companyId: string, purpose: 'marketplace' | 'rfq', file: File | string | null, userId: string): Promise<{ doc: StoredDocument; stmt: D1PreparedStatement }> {
  if (!file || typeof file === 'string') throw new HttpError(400, 'Choose a file');
  const f = file as File;
  if (f.size <= 0 || f.size > MAX_FILE_BYTES) throw new HttpError(400, `The file must be ${MAX_FILE_BYTES / 1024 / 1024} MB or smaller`, { code: 'FILE_TOO_LARGE' });
  const bytes = new Uint8Array(await f.arrayBuffer());
  const type = f.type;
  if (!TYPES[type] || !TYPES[type](bytes)) throw new HttpError(400, 'Upload a PDF, PNG or JPEG file (drawings as PDF)', { code: 'FILE_TYPE' });
  const active = Number((await c.env.DB.prepare(ACTIVE_UPLOADS_SQL).bind(userId).first<{ n: number }>())?.n ?? 0);
  if (active >= MAX_FILES_PER_PERSON) throw new HttpError(409, `You can keep up to ${MAX_FILES_PER_PERSON} Marketplace documents at a time. Remove one you no longer need first.`, { code: 'FILE_LIMIT' });
  const name = (f.name || 'document').replace(/[^\w .()-]+/g, '_').slice(0, 200) || 'document';
  const documentId = newId();
  const key = `evidence/${companyId}/${documentId}`;
  await c.env.FILES.put(key, bytes, { httpMetadata: { contentType: type } });
  const stmt = c.env.DB.prepare("INSERT INTO company_evidence (id, company_id, file_key, file_name, content_type, size, sha256, note, uploaded_by, uploaded_at, purpose) VALUES (?, ?, ?, ?, ?, ?, ?, '', ?, ?, ?)").bind(
    documentId,
    companyId,
    key,
    name,
    type,
    bytes.length,
    await bytesHex(bytes),
    userId,
    now(),
    purpose,
  );
  return { doc: { documentId, name, type, size: bytes.length }, stmt };
}

export function accessStmt(db: D1Database, e: { fileId: string; fileKind: FileKind; companyId: string | null; userId: string | null; role: FileRole | 'unknown'; action: 'link' | 'download' | 'denied'; detail?: string; ip?: string | null }) {
  return db
    .prepare('INSERT INTO mkt_file_access (id, file_id, file_kind, company_id, user_id, actor_role, action, detail, ip, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(newId(), e.fileId.slice(0, 64), e.fileKind, e.companyId, e.userId, e.role, e.action, (e.detail ?? '').slice(0, 300), e.ip ?? null, now());
}

/** Records a refused attempt to reach a document, then answers 404 (the document's existence is not revealed). */
export async function deny(c: Context<AppEnv>, fileId: string, fileKind: FileKind, companyId: string | null, detail: string): Promise<never> {
  await accessStmt(c.env.DB, { fileId, fileKind, companyId, userId: c.get('user')?.id ?? null, role: 'unknown', action: 'denied', detail, ip: clientIp(c) })
    .run()
    .catch(() => undefined);
  throw new HttpError(404, 'Document not found');
}

/**
 * A link to a document the caller may open (the caller has checked that). Refused before the malware scan has passed.
 * The address is relative to the ERP (/erp/api/marketplace/files/<token>).
 */
export async function makeLink(c: Context<AppEnv>, f: { fileId: string; fileKind: FileKind; companyId: string | null; role: FileRole; scanStatus: string; detail?: string }) {
  assertScannedClean({ scan_status: f.scanStatus });
  const user = c.get('user');
  await rateLimit(c.env.DB, `mkt-file-link:${user.id}`, 120, 3_600_000);
  const token = randomToken(32);
  const t = now();
  await c.env.DB.batch([
    c.env.DB.prepare('INSERT INTO mkt_file_links (token_hash, file_id, file_kind, user_id, actor_role, company_id, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(await sha256Hex(token), f.fileId, f.fileKind, user.id, f.role, f.companyId, t + LINK_MS, t),
    accessStmt(c.env.DB, { fileId: f.fileId, fileKind: f.fileKind, companyId: f.companyId, userId: user.id, role: f.role, action: 'link', detail: f.detail, ip: clientIp(c) }),
  ]);
  return { url: `/api/marketplace/files/${encodeURIComponent(token)}`, expiresAt: t + LINK_MS };
}

/** GET /api/marketplace/files/:token: the document, once, for the person the link was made for. */
export const fileLinkRoutes = new Hono<AppEnv>();

fileLinkRoutes.get('/files/:token', async (c) => {
  if (c.get('authKind') !== 'session') throw new HttpError(404, 'Document not found');
  const db = c.env.DB;
  const user = c.get('user');
  const token = c.req.param('token');
  if (!token || token.length > 100) throw new HttpError(404, 'Document not found');
  const hash = await sha256Hex(token);
  const link = await db.prepare('SELECT * FROM mkt_file_links WHERE token_hash = ?').bind(hash).first<{ token_hash: string; file_id: string; file_kind: FileKind; user_id: string; actor_role: FileRole; company_id: string | null; expires_at: number; used_at: number | null }>();
  const t = now();
  if (!link || link.user_id !== user.id || link.used_at || link.expires_at < t) {
    await accessStmt(db, { fileId: link?.file_id ?? 'unknown', fileKind: link?.file_kind ?? 'rfq', companyId: link?.company_id ?? null, userId: user.id, role: 'unknown', action: 'denied', detail: !link ? 'Unknown link' : link.user_id !== user.id ? 'A link made for someone else' : link.used_at ? 'A link already used' : 'An expired link', ip: clientIp(c) }).run();
    throw new HttpError(404, 'This link has expired or was already used. Open the document again from its page.', { code: 'LINK_EXPIRED' });
  }
  // Used once: the first request takes it.
  const took = await db.prepare('UPDATE mkt_file_links SET used_at = ? WHERE token_hash = ? AND used_at IS NULL').bind(t, hash).run();
  if (!took.meta.changes) throw new HttpError(404, 'This link was already used.', { code: 'LINK_EXPIRED' });
  const doc =
    link.file_kind === 'evidence'
      ? await db.prepare("SELECT d.file_key, d.file_name, d.content_type, d.scan_status FROM mkt_evidence m JOIN company_evidence d ON d.id = m.document_id AND d.company_id = m.company_id WHERE m.id = ? AND m.company_id = ? AND d.purpose = 'marketplace'").bind(link.file_id, link.company_id).first<{ file_key: string; file_name: string; content_type: string; scan_status: string }>()
      : await db.prepare("SELECT d.file_key, d.file_name, d.content_type, d.scan_status FROM mkt_rfq_files f JOIN company_evidence d ON d.id = f.document_id WHERE f.id = ? AND f.company_id = ? AND f.removed_at IS NULL AND d.purpose = 'rfq'").bind(link.file_id, link.company_id).first<{ file_key: string; file_name: string; content_type: string; scan_status: string }>();
  if (!doc) throw new HttpError(404, 'Document not found');
  assertScannedClean(doc);
  const obj = await c.env.FILES.get(doc.file_key);
  if (!obj) throw new HttpError(404, 'Document not found');
  await accessStmt(db, { fileId: link.file_id, fileKind: link.file_kind, companyId: link.company_id, userId: user.id, role: link.actor_role, action: 'download', ip: clientIp(c) }).run();
  return new Response(obj.body, {
    headers: {
      'Content-Type': doc.content_type,
      'Content-Disposition': `attachment; filename="${doc.file_name.replaceAll('"', '')}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
      'Referrer-Policy': 'no-referrer',
    },
  });
});

/** Old links are removed by the 15-minute run (a day after they expire). */
export async function purgeLinks(db: D1Database, at = now()) {
  await db.prepare('DELETE FROM mkt_file_links WHERE expires_at < ?').bind(at - 86_400_000).run();
}
