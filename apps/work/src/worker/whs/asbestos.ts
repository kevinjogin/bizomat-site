// BIZOMAT WHS, Release W2, stream C: asbestos registers (docs/whs/design/design-w2.md, sections 3 A and 6.3): a register
// per site and building, kept by this company or by another person with management or control; its entries, or a dated
// statement that no asbestos is identified (never both); status, removal, labels, reviews, copies given, handover and
// the management plans as Controlled documents (read only). BIZOMAT never decides whether material is asbestos.
//
//   GET /c/:company/asbestos, POST /asbestos, GET/PATCH /asbestos/:id, statement, items, status, plan, handover, archive
//
// Stub made by the W2 scaffold: every address answers 501, and its files (kinds asbestos_register and asbestos_item)
// are found by nobody, until stream C builds it.
import { Hono } from 'hono';
import type { AppEnv } from '../env';
import { notFound } from '../lib/util';
import type { WhsAccess } from './access';
import type { FileTarget, W2FileKind } from './file-kinds';
import { stubRoutes } from './util';

export const asbestosRoutes = stubRoutes(new Hono<AppEnv>(), ['asbestos', 'asbestos/*']);

/** Files of an asbestos register or entry: every person in the company reads them; WHS staff (registers) add them. */
export async function asbestosFileAccess(_db: D1Database, _a: WhsAccess, _kind: W2FileKind, _id: string, _write: boolean): Promise<FileTarget> {
  throw notFound('Record');
}
