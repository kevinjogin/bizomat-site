// BIZOMAT WHS, Release W2 (the registers): the kinds of photo and document the new registers keep in whs_files, each
// dispatched to the access function of the stream that owns its record (index.ts fileAccess calls w2FileAccess). Every
// check is the record's own visibility rule, worked out on the server:
//   - register files (chemical, asbestos_register, asbestos_item, emergency_plan, drill, fa_kit, kit_check, talk) for
//     every person in the company, added by the registers' keepers (and, for a drill or a kit check, by the people the
//     record's rights name: access.ts drillRights, kitRights);
//   - a first aider's qualification document (first_aider) for WHS readers and the first aider;
//   - a consultation's (consultation) within access.ts consultationScope;
//   - health information (fa_treatment, health_need, person_health) only to its readers (treatmentScope, health
//     officers, the person): its history lines never name the file, and the company export never holds it.
import type { WhsAccess } from './access';
import type { WhsEntity } from './util';
import { asbestosFileAccess } from './asbestos';
import { chemicalFileAccess } from './chemicals';
import { consultationFileAccess } from './consultation';
import { emergencyFileAccess } from './emergency';
import { firstAidFileAccess } from './first-aid';
import { healthNeedFileAccess } from './health-needs';
import { incidentPersonFileAccess } from './incident-records';

export const W2_FILE_KINDS = ['chemical', 'asbestos_register', 'asbestos_item', 'emergency_plan', 'drill', 'first_aider', 'fa_kit', 'kit_check', 'consultation', 'talk', 'fa_treatment', 'health_need', 'person_health'] as const;
export type W2FileKind = (typeof W2_FILE_KINDS)[number];

/** The kinds that are health information: their history lines say only that a confidential document was added or removed. */
export const HEALTH_FILE_KINDS: readonly string[] = ['health', 'fa_treatment', 'health_need', 'person_health'];

/** The record a file belongs to, as fileAccess answers it: its label for messages, the history's entity, and whether it is closed. */
export interface FileTarget {
  label: string;
  entity: WhsEntity;
  locked: boolean;
}

/**
 * Whether the person may see (and, with `write`, add to) the record of a file: the record's own rule. A record the
 * person may not see answers 404 (notFound), a record they see but may not add to 403.
 */
export type FileAccessFn = (db: D1Database, a: WhsAccess, kind: W2FileKind, id: string, write: boolean) => Promise<FileTarget>;

const ACCESS: Record<W2FileKind, FileAccessFn> = {
  chemical: chemicalFileAccess,
  asbestos_register: asbestosFileAccess,
  asbestos_item: asbestosFileAccess,
  emergency_plan: emergencyFileAccess,
  drill: emergencyFileAccess,
  first_aider: firstAidFileAccess,
  fa_kit: firstAidFileAccess,
  kit_check: firstAidFileAccess,
  fa_treatment: firstAidFileAccess,
  health_need: healthNeedFileAccess,
  consultation: consultationFileAccess,
  talk: consultationFileAccess,
  person_health: incidentPersonFileAccess,
};

export const isW2FileKind = (kind: unknown): kind is W2FileKind => typeof kind === 'string' && (W2_FILE_KINDS as readonly string[]).includes(kind);

export function w2FileAccess(db: D1Database, a: WhsAccess, kind: W2FileKind, id: string, write: boolean): Promise<FileTarget> {
  return ACCESS[kind](db, a, kind, id, write);
}

/** The W2 records that take notes and consultation comments (POST /c/:company/comments), checked by w2FileAccess. */
export const W2_COMMENT_KINDS = ['chemical', 'asbestos_register', 'asbestos_item', 'emergency_plan', 'drill', 'fa_kit', 'consultation', 'talk'] as const satisfies readonly W2FileKind[];
