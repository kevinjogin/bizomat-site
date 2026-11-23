// BIZOMAT WHS, Release W2: the example company's register records (docs/whs/design/design-w2.md, section 9), made
// through the app's own API from system/example.ts, at the end of its Health and Safety part. Every name is invented and
// marked "(example)"; nothing sends email; no shared health information (it would attribute a health need to the real
// account holder). Each stream makes its own records in its own file; a stream's file that is still a stub makes none.
import { incidentExamples } from './incidents';
import { chemicalExamples } from './chemicals';
import { asbestosEmergencyExamples } from './asbestos-emergency';
import { firstAidConsultationExamples } from './first-aid-consultation';

/** The app's own API, signed in as the example's owner (system/example.ts withApi): the answer's JSON, or it throws. */
export type ExampleApi = <T = any>(step: string, method: string, path: string, body?: unknown) => Promise<T>;

export interface WhsExampleContext {
  api: ExampleApi;
  companyId: string;
  user: { id: string; name: string };
  /** YYYY-MM-DD, `offset` days from today (UTC). */
  d: (offset: number) => string;
  /** A time in ms, `offset` days from today at `hour` (UTC; hours may be fractional). */
  at: (offset: number, hour: number) => number;
  /** WHS addresses: `/api/whs/c/<company><path>`. */
  w: (path: string) => string;
  /** ERP addresses: `/api/erp/c/<company><path>`. */
  e: (path: string) => string;
  /** Makes a record of the modules framework (a Controlled document doc_controlled, a Training course tr_course): its id. */
  makeObject: (object: string, data: Record<string, unknown>, lines?: unknown[]) => Promise<string>;
  /** Moves a modules framework record through one of its steps (submit, approve). */
  stepObject: (object: string, id: string, step: string, note?: string) => Promise<unknown>;
  /** Records the example made before the WHS registers, which the registers' examples point at. */
  refs: {
    /** The Maintenance site "Riverside workshop" (in New South Wales in WHS). */
    siteId: string;
    /** The ERP Inventory warehouse "Workshop store" and its "Main store" location. */
    warehouseId: string;
    storeLocationId: string;
    /** The press brake (MC-0107), a Maintenance asset. */
    pressBrakeId: string;
    /** The hazard at the press brake (HZ-), the hand-cut injury (INC-) and its notification record. */
    hazardId: string;
    injuryId: string;
    noticeId: string;
    /** The Training course "First aid (example)". */
    firstAidCourseId: string;
  };
}

/** Makes the registers' example records, stream by stream. */
export async function whsRegisterExamples(x: WhsExampleContext): Promise<void> {
  await incidentExamples(x);
  await chemicalExamples(x);
  await asbestosEmergencyExamples(x);
  await firstAidConsultationExamples(x);
}
