// BIZOMAT WHS, Release W2, stream B: the hazardous chemicals register (docs/whs/design/design-w2.md, sections 3 C, 5.3 and
// 6.2). Entries that name an ERP product (identity, suppliers and safety data sheets read from the product master) or
// WHS-only entries holding the same fields themselves; places, label checks, control reviews, the register by site and
// its printable copy. Safety data sheets are written only through src/worker/erp/sds.ts.
//
//   GET  /c/:company/chemicals, POST /chemicals, GET/PATCH /chemicals/:id, places, discontinue, restore, link-product,
//   sds (through erp/sds.ts), GET /chemicals/register?siteId=
//
// Stub made by the W2 scaffold: every address answers 501, and its files (kind chemical) are found by nobody, until
// stream B builds it.
import { Hono } from 'hono';
import type { AppEnv } from '../env';
import { notFound } from '../lib/util';
import type { WhsAccess } from './access';
import type { FileTarget, W2FileKind } from './file-kinds';
import { stubRoutes } from './util';

export const chemicalRoutes = stubRoutes(new Hono<AppEnv>(), ['chemicals', 'chemicals/*']);

/** Files of a register entry (kind chemical): every person in the company reads them; WHS staff (registers) add them. */
export async function chemicalFileAccess(_db: D1Database, _a: WhsAccess, _kind: W2FileKind, _id: string, _write: boolean): Promise<FileTarget> {
  throw notFound('Record');
}
