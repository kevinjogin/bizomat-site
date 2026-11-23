// BIZOMAT WHS, Release W2, stream A: the notifiable incident record (docs/whs/design/design-w2.md, sections 3 I and 6.1):
// the notice's telephone details and what followed it, the site preservation record, and the people of an incident with
// their jurisdiction fields and, for health officers only, their health details.
//
//   GET  /c/:company/incidents/:id/record
//   POST /c/:company/incidents/:id/notification/:notice/followups
//   PUT  /c/:company/incidents/:id/preservation
//   POST /c/:company/incidents/:id/people, PATCH .../people/:pid, POST .../people/:pid/remove
//   GET, PUT /c/:company/incidents/:id/people/:pid/health      (health officers)
//   GET  /c/:company/incident-records, /incident-records/injury-register, /incident-records/coding
//
// Stub made by the W2 scaffold: every address answers 501, and its files (kind person_health) are found by nobody,
// until stream A builds it.
import { Hono } from 'hono';
import type { AppEnv } from '../env';
import { notFound } from '../lib/util';
import type { WhsAccess } from './access';
import type { FileTarget, W2FileKind } from './file-kinds';
import { stubRoutes } from './util';

export const incidentRecordRoutes = stubRoutes(new Hono<AppEnv>(), [
  'incidents/:id/record',
  'incidents/:id/notification/:notice/followups',
  'incidents/:id/preservation',
  'incidents/:id/people',
  'incidents/:id/people/*',
  'incident-records',
  'incident-records/*',
]);

/** Files of a person of an incident's health details (kind person_health): health officers only. */
export async function incidentPersonFileAccess(_db: D1Database, _a: WhsAccess, _kind: W2FileKind, _id: string, _write: boolean): Promise<FileTarget> {
  throw notFound('Record');
}
