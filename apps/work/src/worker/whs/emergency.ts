// BIZOMAT WHS, Release W2, stream C: emergency plans and drills (docs/whs/design/design-w2.md, sections 3 E and 6.3): one
// active plan per site and area, its procedures checklist, coordinator, wardens and contacts, equipment (Maintenance
// assets, read only) and document (a Controlled document, read only); drills and tests recorded on a phone by WHS
// staff, the coordinator or a warden of the plan (access.ts drillRights), each sent once; reviews and copies given.
//
//   GET /c/:company/emergency, POST /emergency, GET/PATCH /emergency/:id, activate, retire, people, equipment, drills;
//   GET/PATCH /c/:company/drills/:id
//
// Stub made by the W2 scaffold: every address answers 501, and its files (kinds emergency_plan and drill) are found by
// nobody, until stream C builds it.
import { Hono } from 'hono';
import type { AppEnv } from '../env';
import { notFound } from '../lib/util';
import type { WhsAccess } from './access';
import type { FileTarget, W2FileKind } from './file-kinds';
import { stubRoutes } from './util';

export const emergencyRoutes = stubRoutes(new Hono<AppEnv>(), ['emergency', 'emergency/*', 'drills/*']);

/** Files of an emergency plan or a drill: every person in the company reads them; WHS staff, the coordinator or a warden add them. */
export async function emergencyFileAccess(_db: D1Database, _a: WhsAccess, _kind: W2FileKind, _id: string, _write: boolean): Promise<FileTarget> {
  throw notFound('Record');
}
