// BIZOMAT WHS, Release W2, stream D: consultation records and safety talks (docs/whs/design/design-w2.md, sections 3 K and
// 6.4). Consultations within access.ts consultationScope (participants; displayed ones for everyone; confidential ones
// for confidential readers and participants), their actions with source consultation; safety talks with members
// signing themselves on from a phone, the presenter's rights (access.ts talkRights), closed talks kept as they are.
//
//   GET /c/:company/consultations, POST, GET/PATCH /consultations/:id, people;
//   GET /c/:company/talks, POST, GET/PATCH /talks/:id, sign-on, attendees, close
//
// Stub made by the W2 scaffold: every address answers 501, and its files (kinds consultation and talk) are found by
// nobody, until stream D builds it.
import { Hono } from 'hono';
import type { AppEnv } from '../env';
import { notFound } from '../lib/util';
import type { WhsAccess } from './access';
import type { FileTarget, W2FileKind } from './file-kinds';
import { stubRoutes } from './util';

export const consultationRoutes = stubRoutes(new Hono<AppEnv>(), ['consultations', 'consultations/*', 'talks', 'talks/*']);

/** Files of a consultation (within consultationScope) or a talk (everyone in the company). */
export async function consultationFileAccess(_db: D1Database, _a: WhsAccess, _kind: W2FileKind, _id: string, _write: boolean): Promise<FileTarget> {
  throw notFound('Record');
}
