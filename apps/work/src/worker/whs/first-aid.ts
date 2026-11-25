// BIZOMAT WHS, Release W2, stream D: first aid (docs/whs/design/design-w2.md, sections 3 H and 6.4): a site's arrangements
// and needs assessment, first aiders (names, areas, shifts and contacts for everyone; their dates to WHS readers and the
// first aider), kits and kit checks on a phone (access.ts kitRights), and first aid treatment records, which are health
// information read only within access.ts treatmentScope (WHS readers see counts by month, without names).
//
//   GET /c/:company/first-aid, PUT /first-aid/sites/:siteId, first-aiders, kits, kit checks, treatments
//
// Stub made by the W2 scaffold: every address answers 501, and its files (kinds first_aider, fa_kit, kit_check and
// fa_treatment) are found by nobody, until stream D builds it.
import { Hono } from 'hono';
import type { AppEnv } from '../env';
import { notFound } from '../lib/util';
import type { WhsAccess } from './access';
import type { FileTarget, W2FileKind } from './file-kinds';
import { stubRoutes } from './util';

export const firstAidRoutes = stubRoutes(new Hono<AppEnv>(), ['first-aid', 'first-aid/*']);

/**
 * Files of first aid: a first aider's qualification document (first_aider: WHS readers and the first aider), a kit
 * (fa_kit: everyone) and a kit check's drawn signature (kit_check: everyone); a treatment's (fa_treatment: health
 * information, only within treatmentScope).
 */
export async function firstAidFileAccess(_db: D1Database, _a: WhsAccess, _kind: W2FileKind, _id: string, _write: boolean): Promise<FileTarget> {
  throw notFound('Record');
}
