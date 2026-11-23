// BIZOMAT WHS, Release W2, stream D: health information people share for emergencies, only with their consent
// (docs/whs/design/design-w2.md, sections 4.3 and 6.4): help needed to evacuate (read by the person, health officers and
// the named wardens of the chosen sites) and first aid needs (the person, health officers and the active first aiders of
// the chosen sites), within access.ts healthNeedScope. Withdrawing consent clears the text at once and is final. Never in
// alerts, My Work, history values, search or the company export.
//
//   GET, POST /c/:company/health-needs/mine; PATCH /health-needs/:id; POST /health-needs/:id/withdraw;
//   GET /c/:company/health-needs (health officers, wardens, first aiders); POST /health-needs (health officers)
//
// Stub made by the W2 scaffold: every address answers 501, and its files (kind health_need: a written consent) are
// found by nobody, until stream D builds it.
import { Hono } from 'hono';
import type { AppEnv } from '../env';
import { notFound } from '../lib/util';
import type { WhsAccess } from './access';
import type { FileTarget, W2FileKind } from './file-kinds';
import { stubRoutes } from './util';

export const healthNeedRoutes = stubRoutes(new Hono<AppEnv>(), ['health-needs', 'health-needs/*']);

/** A written consent of a shared health need (kind health_need): health officers only. */
export async function healthNeedFileAccess(_db: D1Database, _a: WhsAccess, _kind: W2FileKind, _id: string, _write: boolean): Promise<FileTarget> {
  throw notFound('Record');
}
