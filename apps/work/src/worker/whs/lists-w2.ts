// BIZOMAT WHS, Release W2 (the registers; migrations/0043_whs_registers.sql, design records in docs/whs/design/): every
// fixed list of the release with its plain-language labels, the register intervals with their sources, and the
// retention wording each record shows. Kinds are checked here, not in the database (a length check there), so later
// releases add to them without a migration. The lists reach the screens through GET /c/:company/me as `lists.registers`.
//
// Every legal reference here is Not verified in the product. Pinpoints use the Commonwealth numbering (WHS Act
// compilation 16, WHS Regulations compilation 28) and the ACT-approved model codes, as the research read them on 21 and
// 22 Nov 2026; a jurisdiction's own provision may differ. Nothing here decides whether a chemical is hazardous, whether
// material is asbestos or whether a plan, kit or consultation is adequate, and no retention rule deletes anything:
// BIZOMAT keeps every record.

// ------------------------------------------------------------------ reviews, copies given and label checks

/**
 * The records a review is recorded against (whs_reviews.entity_type), each with its entity_id: a chemical's register
 * entry; chemical_register and fa_arrangement the site's id; asbestos_register and asbestos_plan the register's id (a
 * plan is reviewed on the register that names it); emergency_plan the plan's id. Copies given and label checks follow
 * the same ids.
 */
export const REVIEW_KINDS = {
  chemical: 'Control review of a hazardous chemical',
  chemical_register: 'Hazardous chemicals register of a site',
  asbestos_register: 'Asbestos register',
  asbestos_plan: 'Asbestos management plan',
  emergency_plan: 'Emergency plan',
  fa_arrangement: 'First aid arrangements of a site',
} as const;
export type ReviewKind = keyof typeof REVIEW_KINDS;

/** Why a record was reviewed, by kind of record (whs_reviews.review_trigger). */
export const REVIEW_TRIGGERS_BY_KIND: Record<ReviewKind, Record<string, string>> = {
  chemical: {
    scheduled: 'At the company’s review interval',
    new_sds: 'A new safety data sheet',
    not_effective: 'A control does not control the risk',
    change: 'A change at the workplace or in the work',
    new_hazard: 'A new hazard or risk was found',
    consultation: 'Consultation showed a review is needed',
    hsr_request: 'A health and safety representative asked for it',
    health_monitoring: 'Health monitoring results',
    incident: 'After an incident',
    other: 'Other',
  },
  chemical_register: {
    scheduled: 'At the company’s review interval',
    introduced: 'A chemical was introduced',
    discontinued: 'A chemical was discontinued',
    other: 'Other',
  },
  asbestos_register: {
    scheduled: 'At the company’s review interval',
    control_reviewed: 'A control measure was reviewed',
    disturbed: 'Asbestos was removed, disturbed, sealed or enclosed',
    found: 'More asbestos was found',
    hsr_request: 'A health and safety representative asked for it',
    other: 'Other',
  },
  asbestos_plan: {
    scheduled: 'At the company’s review interval',
    register_reviewed: 'The asbestos register was reviewed',
    not_effective: 'A control does not control the risk',
    hsr_request: 'A health and safety representative asked for it',
    other: 'Other',
  },
  emergency_plan: {
    scheduled: 'At the company’s review interval',
    drill: 'After a drill or test',
    emergency: 'After an emergency or incident',
    change: 'A change to the workplace, the work or the people',
    emergency_service: 'A recommendation from an emergency service organisation',
    hsr_request: 'A health and safety representative asked for it',
    other: 'Other',
  },
  fa_arrangement: {
    scheduled: 'At the company’s review interval',
    change: 'A change to the work, the people or the site',
    incident: 'After an incident or a first aid treatment',
    other: 'Other',
  },
};

/** What a copy was given for (whs_copies_given.purpose). BIZOMAT records that a person gave the copy; it sends nothing. */
export const COPY_PURPOSES = {
  before_work: 'Before work at the workplace',
  demolition: 'Before demolition or refurbishment',
  handover: 'Handed over to the next person with management or control',
  request: 'On request',
  emergency_service: 'To an emergency service organisation',
  other: 'Other',
} as const;
/** The records a copy may be given of (whs_copies_given.entity_type). */
export const COPY_KINDS = { asbestos_register: 'Asbestos register', asbestos_plan: 'Asbestos management plan', emergency_plan: 'Emergency plan' } as const;
export const COPY_METHODS = { by_hand: 'By hand', email: 'By email', post: 'By post', other: 'Other' } as const;

/** The result of a label or sign check (whs_label_checks.result). */
export const LABEL_RESULTS = { in_place: 'In place and readable', fixed: 'Missing or unreadable: fixed', missing: 'Missing or unreadable: still to fix' } as const;
/** The records a label check is recorded against (whs_label_checks.entity_type). */
export const LABEL_KINDS = { chemical: 'Hazardous chemical containers', asbestos_item: 'Asbestos label or sign' } as const;

// ------------------------------------------------------------------ the notifiable incident record

/** What followed a notice (whs_notice_followups.kind). BIZOMAT records what a person did; it sends nothing. */
export const NOTICE_FOLLOWUPS = {
  written_requested: 'The regulator asked for written notice',
  written_not_needed: 'The regulator said no written notice is needed',
  written_sent: 'Written notice sent',
  acknowledged: 'Details or acknowledgement received from the regulator',
  other_business: 'Another business that shares the duty was notified',
  principal_contractor: 'The principal contractor was told',
  other: 'Other',
} as const;

/** How notice was given, worked out from the submission's method (never stored twice). */
export const NOTICE_GIVEN = { phone: 'By telephone', writing: 'In writing', notes: 'As the submission’s notes say' } as const;
export const noticeGiven = (method: string | null | undefined): keyof typeof NOTICE_GIVEN | null =>
  !method ? null : method === 'phone' ? 'phone' : method === 'online' || method === 'email' ? 'writing' : 'notes';

/** How the incident site was released (whs_incident_preservation.released_how). */
export const RELEASED_HOW = {
  inspector_attended: 'An inspector attended and released it',
  inspector_directed: 'An inspector said it could be released',
  regulator_advised: 'The regulator said it could be released',
  other: 'Other',
} as const;

/** How a person was involved in an incident (whs_incident_people.involvement). */
export const INVOLVEMENT = { injured: 'Injured', ill: 'Made ill', exposed: 'Exposed' } as const;
/** Who a person of an incident works for (whs_incident_people.employer). */
export const EMPLOYER_KINDS = {
  company: 'This company',
  contractor: 'A contractor',
  labour_hire: 'A labour hire business',
  visitor: 'A visitor or member of the public',
  other: 'Other',
} as const;

/**
 * The company's own code lists for the optional national coding of injuries (whs_code_lists.list). BIZOMAT seeds no
 * codes: the national lists were not read and may be licensed, so a company enters the ones it uses.
 */
export const CODE_LISTS = {
  nature: 'Nature of injury or disease',
  location: 'Bodily location',
  mechanism: 'Mechanism of incident',
  agency: 'Agency of injury or disease',
  breakdown: 'Breakdown agency',
} as const;

/** The jurisdiction fields of a person of an incident, shown only where a pack rule of kind record_fields names them. */
export const PERSON_FIELDS = {
  address: 'Address',
  age_at_injury: 'Age at the time of the injury',
  occupation: 'Occupation',
  industry: 'Industry',
  insurer_reported_on: 'Date reported to the insurer',
} as const;

// ------------------------------------------------------------------ hazardous chemicals

/** Why a register entry has no full entry (whs_chemicals.exception), with the reason given. */
export const CHEMICAL_EXCEPTIONS = {
  in_transit: 'In transit',
  consumer: 'A consumer product, in a quantity and way a household would use it',
} as const;
export const CHEMICAL_STATUS = { active: 'In the register', discontinued: 'Discontinued' } as const;
export const SDS_STATUS = { current: 'Current', superseded: 'Superseded' } as const;
/** The product master's hazard flag: NULL not stated, 0 no, 1 yes (erp_products.hazchem). */
export const HAZCHEM = { yes: 'Hazardous chemical', no: 'Not a hazardous chemical', not_stated: 'Not stated' } as const;
/** The register's list views. */
export const CHEMICAL_VIEWS = {
  'no-sds': 'No current safety data sheet',
  'old-sds': 'Safety data sheet older than the company’s set age',
  'no-ra': 'No linked risk assessment',
  'review-due': 'Control review due',
  recent: 'Added or changed recently',
  'unlisted-stock': 'Stock held where the register names no place',
} as const;

// ------------------------------------------------------------------ asbestos

export const ASBESTOS_STATUS = { present: 'Present', sealed: 'Sealed', enclosed: 'Enclosed', removed: 'Removed' } as const;
export const ASBESTOS_BASIS = { identified: 'Identified', assumed: 'Assumed' } as const;
export const ASBESTOS_FRIABLE = { friable: 'Friable', non_friable: 'Non-friable', unknown: 'Not known' } as const;
export const ASBESTOS_CONDITIONS = { good: 'Good', fair: 'Fair', poor: 'Poor', damaged: 'Damaged', unknown: 'Not known' } as const;
export const ASBESTOS_HELD_BY = { company: 'This company', other: 'Another person with management or control' } as const;
export const BUILT_BY_2003 = { yes: 'Built before 31 December 2003', no: 'Built on or after 31 December 2003', unknown: 'Not known' } as const;
export const ASBESTOS_REGISTER_STATUS = { active: 'In use', handed_over: 'Handed over', archived: 'Archived' } as const;
/** The plans an asbestos register may name (Controlled documents, read only). */
export const ASBESTOS_PLANS = { amp: 'Asbestos management plan', noa: 'Naturally occurring asbestos management plan' } as const;

// ------------------------------------------------------------------ emergency plans

export const PLAN_STATUS = { draft: 'Draft', active: 'In use', retired: 'Retired' } as const;
/** The people named in an emergency plan (whs_plan_people.role). */
export const PLAN_ROLES = {
  chief_warden: 'Chief warden',
  deputy_warden: 'Deputy warden',
  warden: 'Warden',
  contact: 'Emergency contact',
} as const;
/** The plan roles that make a member a warden of the plan's site (they read the help to evacuate shared for it). */
export const WARDEN_ROLES: readonly (keyof typeof PLAN_ROLES)[] = ['chief_warden', 'deputy_warden', 'warden'];
/** The emergency procedures checklist of a plan (whs_emergency_plans.procedures_json keys). */
export const PLAN_PROCEDURES = {
  response: 'Responding to an emergency',
  evacuation: 'Evacuation procedures',
  notify_services: 'Notifying emergency service organisations at the earliest opportunity',
  medical: 'Medical treatment and assistance',
  communication: 'Communication between the person coordinating the response and everyone at the workplace',
} as const;
/** What a plan took into account (whs_emergency_plans.considered_json keys). */
export const PLAN_CONSIDERED = {
  work_hazards: 'The nature of the work and its hazards',
  size_location: 'The size and location of the workplace',
  people: 'The number and composition of the workers and other people at the workplace',
} as const;
/** Kinds of drill or test (whs_drills.kind). */
export const DRILL_KINDS = {
  evacuation: 'Evacuation drill',
  shelter: 'Shelter in place',
  alarm_test: 'Alarm test',
  equipment_test: 'Emergency equipment test',
  desktop: 'Desktop exercise',
  other: 'Other',
} as const;

// ------------------------------------------------------------------ first aid and health information

/** The needs assessment of a site's first aid arrangements (whs_fa_arrangements.assessment_json keys). */
export const FA_ASSESSMENT = {
  workers: 'The workers and their shifts',
  work_hazards: 'The work and its hazards',
  injuries: 'Injuries and illnesses in the last 12 months',
  distance: 'Distance to medical services',
  first_aiders: 'First aiders needed',
  kits: 'Kits and modules needed',
  facilities: 'Facilities needed, such as a first aid room',
} as const;
export const FIRST_AIDER_STATUS = { active: 'Appointed', ended: 'Ended' } as const;
/** Kinds of first aid kit (whs_fa_kits.kind). */
export const KIT_KINDS = {
  workplace: 'Workplace kit',
  portable: 'Portable kit',
  vehicle: 'Vehicle kit',
  remote: 'Remote or isolated work kit',
  other: 'Other',
} as const;
export const KIT_STATUS = { active: 'In use', retired: 'Retired' } as const;
/** Why a kit was checked (whs_fa_kit_checks.reason). */
export const KIT_CHECK_REASONS = { scheduled: 'At its check interval', after_use: 'After a use', other: 'Other' } as const;
/** Where a person went after first aid (whs_fa_treatments.referred). */
export const REFERRALS = {
  none: 'Back to work',
  rest: 'Rested, then back to work',
  home: 'Went home',
  doctor: 'Referred to a doctor',
  hospital: 'Went to hospital',
  ambulance: 'Ambulance called',
  other: 'Other',
} as const;
export const WORK_RELATED = { yes: 'Caused by work', no: 'Not caused by work', unknown: 'Not known' } as const;
/** Health information a person shares for emergencies, only with their consent (whs_health_needs.kind). */
export const HEALTH_NEED_KINDS = { evacuation: 'Help needed to evacuate', first_aid: 'A first aid need in an emergency' } as const;
/** How consent was given (whs_health_needs.consent_how). */
export const CONSENT_HOW = { in_app: 'Given in the app by the person', in_writing: 'In writing', verbal: 'By word' } as const;
export const HEALTH_NEED_STATUS = { active: 'Shared', withdrawn: 'Consent withdrawn' } as const;

// ------------------------------------------------------------------ consultation and safety talks

/** How a consultation was held (whs_consultations.method). */
export const CONSULT_METHODS = {
  meeting: 'Meeting',
  toolbox: 'Toolbox or safety talk',
  one_to_one: 'One to one',
  survey: 'Survey or questionnaire',
  hsr: 'With the health and safety representative',
  notice: 'Notice board or written',
  online: 'Email or online',
  other: 'Other',
} as const;
/** The part a person took in a consultation (whs_consultation_people.part). */
export const CONSULT_PARTS = {
  worker: 'Worker',
  hsr: 'Health and safety representative',
  supervisor: 'Supervisor',
  manager: 'Manager',
  contractor: 'Contractor',
  other: 'Other',
} as const;
export const TALK_STATUS = { open: 'Open for sign-on', closed: 'Closed' } as const;
export const SIGN_ON_HOW = { self: 'Signed on themself', added: 'Added by the presenter' } as const;

// ------------------------------------------------------------------ register intervals

/**
 * The review and check intervals of the registers, in whole months (1 to 120). Each is a company setting
 * (whs_settings.registers_json), pre-filled with BIZOMAT's suggestion and the Not verified reference it comes from. A
 * due date is the company's own setting, never a legal deadline.
 */
export const REGISTER_INTERVALS = {
  drillMonths: { label: 'Emergency drills', months: 12, source: 'Work environment and facilities code, Appendix B (Not verified)' },
  emergencyPlanReviewMonths: { label: 'Emergency plan review', months: 12, source: 'BIZOMAT’s suggestion; WHS Regulations r 43(2) (the plan is maintained; Not verified)' },
  chemicalReviewMonths: { label: 'Hazardous chemical control review', months: 60, source: 'WHS Regulations r 352(d) (Not verified)' },
  chemicalRegisterReviewMonths: { label: 'Hazardous chemicals register review', months: 12, source: 'BIZOMAT’s suggestion; WHS Regulations r 346(1)(b) (Not verified)' },
  sdsAgeMonths: { label: 'Age of a safety data sheet to look at again', months: 60, source: 'Noted by the SafeWork SA register template; not a legal rule' },
  asbestosRegisterReviewMonths: { label: 'Asbestos register review', months: 60, source: 'Asbestos code of practice (Not verified)' },
  asbestosPlanReviewMonths: { label: 'Asbestos management plan review', months: 60, source: 'WHS Regulations r 430 (Not verified)' },
  kitCheckMonths: { label: 'First aid kit check', months: 12, source: 'First aid code s 3.1 (Not verified)' },
  cprMonths: { label: 'First aider CPR refresher', months: 12, source: 'First aid code s 3.5 (Not verified)' },
  firstAidRenewalMonths: { label: 'First aid qualification renewal', months: 36, source: 'First aid code s 3.5 (Not verified)' },
  arrangementReviewMonths: { label: 'First aid arrangements review', months: 12, source: 'BIZOMAT’s suggestion' },
  healthNeedReviewMonths: { label: 'Health information for emergencies: ask the person again', months: 12, source: 'BIZOMAT’s suggestion' },
} as const;
export type RegisterInterval = keyof typeof REGISTER_INTERVALS;
export type RegisterIntervals = Record<RegisterInterval, number>;

/** The company's intervals from whs_settings.registers_json: each a whole number from 1 to 120, else the suggestion. */
export function intervalsOf(json: string | null | undefined): RegisterIntervals {
  let saved: Record<string, unknown> = {};
  try {
    const v = JSON.parse(json || '{}');
    if (v && typeof v === 'object' && !Array.isArray(v)) saved = v as Record<string, unknown>;
  } catch {
    saved = {};
  }
  const out = {} as RegisterIntervals;
  for (const k of Object.keys(REGISTER_INTERVALS) as RegisterInterval[]) {
    const n = saved[k];
    out[k] = typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 120 ? n : REGISTER_INTERVALS[k].months;
  }
  return out;
}

/** A YYYY-MM-DD date `months` whole months later (the last day of the month when the day does not exist). */
export function addMonths(date: string, months: number): string {
  const y = Number(date.slice(0, 4));
  const m = Number(date.slice(5, 7)) - 1 + months;
  const d = Number(date.slice(8, 10));
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(d, last))).toISOString().slice(0, 10);
}

// ------------------------------------------------------------------ retention: what each record shows

/** The kinds of record that show how long the law read would have them kept. */
export type RetentionKind =
  | 'notifiable_incident'
  | 'chemical'
  | 'sds'
  | 'asbestos_register'
  | 'asbestos_item'
  | 'emergency_plan'
  | 'drill'
  | 'fa_arrangement'
  | 'first_aider'
  | 'fa_kit'
  | 'kit_check'
  | 'consultation'
  | 'talk'
  | 'fa_treatment'
  | 'health_need'
  | 'person_health';

interface RetentionRule {
  /** The pinpoint in the Commonwealth numbering (Act and Regulations) or the ACT-approved code. */
  reference: string;
  /** Years from the start event; null: no period found in the law read. */
  years: number | null;
  /** The start event, said plainly, for "Held" while it is not recorded. */
  startsWhen?: string;
  /** The packs whose own provision the research read (else "this jurisdiction's provision not checked"). */
  checkedIn: readonly string[];
  /** Health information: the WHS laws read set no period; health records laws were not researched. */
  health?: boolean;
}

const ACT_REGS: readonly string[] = ['au-cth', 'au-act'];
const ACT_CODES: readonly string[] = ['au-act'];

export const RETENTION: Record<RetentionKind, RetentionRule> = {
  notifiable_incident: { reference: 'WHS Act s 38(7)', years: 5, startsWhen: 'the period runs from the day notice is given, once the submission is recorded', checkedIn: ACT_REGS },
  chemical: { reference: 'WHS Regulations r 346(1)(b)', years: null, checkedIn: ACT_REGS },
  sds: { reference: 'WHS Regulations r 346(1)(b)', years: null, checkedIn: ACT_REGS },
  asbestos_register: { reference: 'WHS Regulations r 425(2)', years: null, checkedIn: ACT_REGS },
  asbestos_item: { reference: 'WHS Regulations r 425(2)', years: null, checkedIn: ACT_REGS },
  emergency_plan: { reference: 'WHS Regulations r 43(2)', years: null, checkedIn: ACT_REGS },
  drill: { reference: 'WHS Regulations r 43(2)', years: null, checkedIn: ACT_REGS },
  fa_arrangement: { reference: 'WHS Regulations r 42', years: null, checkedIn: ACT_REGS },
  first_aider: { reference: 'WHS Regulations r 42', years: null, checkedIn: ACT_REGS },
  fa_kit: { reference: 'First aid code s 3.1', years: null, checkedIn: ACT_CODES },
  kit_check: { reference: 'First aid code s 3.1', years: null, checkedIn: ACT_CODES },
  consultation: { reference: 'Consultation code s 3.6', years: null, checkedIn: ACT_CODES },
  talk: { reference: 'Consultation code s 3.6', years: null, checkedIn: ACT_CODES },
  fa_treatment: { reference: '', years: null, checkedIn: ACT_CODES, health: true },
  health_need: { reference: '', years: null, checkedIn: ACT_CODES, health: true },
  person_health: { reference: '', years: null, checkedIn: ACT_REGS, health: true },
};

/** The packs based on the model WHS laws (their pinpoints follow the model numbering, not checked one by one). */
const HARMONISED: readonly string[] = ['au-cth', 'au-act', 'au-nsw', 'au-qld', 'au-sa', 'au-tas', 'au-wa', 'au-nt'];

export interface Retention {
  /** The words the record shows. */
  text: string;
  /** The earliest date the law read would allow disposal (YYYY-MM-DD), when there is one. */
  until: string | null;
  /** The period's start event is not recorded yet: the record is held. */
  held: boolean;
  /** The reference as shown (always Not verified), or null where none is shown (Victoria, other countries). */
  reference: string | null;
  /** BIZOMAT's own rule, said beside it. */
  keeps: string;
}

export const KEEPS_EVERYTHING = 'BIZOMAT keeps every record: nothing is deleted automatically.';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** 22 Nov 2031, from 2031-11-22. */
export const longDate = (iso: string) => `${Number(iso.slice(8, 10))} ${MONTH_NAMES[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;

/**
 * The retention words of one record, for the jurisdiction packs of its site. `start` is the start event's date
 * (YYYY-MM-DD: for a notifiable incident, the day notice was given), or null while it is not recorded.
 *
 * - "Kept at least until 22 Nov 2031 (Not verified: WHS Act s 38(7))"
 * - "Held: the period runs from the day notice is given, once the submission is recorded (Not verified: ...)"
 * - "No period found in the law read (Not verified: WHS Regulations r 43(2))"
 * - health information: "No period found in the WHS laws read; health records laws may set one (not researched)"
 * - a pack whose own provision was not read: "model WHS Act s 38(7); this jurisdiction's provision not checked"
 * - Victoria: no model-law reference at all (its OHS laws were not researched); other countries likewise.
 */
export function retentionOf(kind: RetentionKind, o: { start?: string | null; packs?: readonly string[] } = {}): Retention {
  const rule = RETENTION[kind];
  const packs = o.packs ?? [];
  const keeps = KEEPS_EVERYTHING;
  if (rule.health) {
    return { text: 'No period found in the WHS laws read; health records laws may set one (not researched)', until: null, held: false, reference: null, keeps };
  }
  const harmonised = packs.filter((p) => HARMONISED.includes(p));
  if (packs.length && !harmonised.length) {
    const text = packs.includes('au-vic') ? 'Not researched for Victoria: its OHS laws were not read, so no period is shown' : 'Not researched for this jurisdiction: no period is shown';
    return { text, until: null, held: false, reference: null, keeps };
  }
  const checked = harmonised.length ? harmonised.some((p) => rule.checkedIn.includes(p)) : true;
  const reference = !harmonised.length ? `${rule.reference} (model numbering; no jurisdiction is set)` : checked ? rule.reference : `model ${rule.reference}; this jurisdiction’s provision not checked`;
  const ref = `(Not verified: ${reference})`;
  if (rule.years === null) return { text: `No period found in the law read ${ref}`, until: null, held: false, reference, keeps };
  if (!o.start) return { text: `Held: ${rule.startsWhen ?? 'the period’s start is not recorded yet'} ${ref}`, until: null, held: true, reference, keeps };
  const until = addMonths(o.start, rule.years * 12);
  return { text: `Kept at least until ${longDate(until)} ${ref}`, until, held: false, reference, keeps };
}

// ------------------------------------------------------------------ the lists the screens read

/** Merged into LISTS (index.ts) as `registers`, so the screens keep no copies. */
export const REGISTER_LISTS = {
  reviewKinds: REVIEW_KINDS,
  reviewTriggers: REVIEW_TRIGGERS_BY_KIND,
  copyKinds: COPY_KINDS,
  copyPurposes: COPY_PURPOSES,
  copyMethods: COPY_METHODS,
  labelKinds: LABEL_KINDS,
  labelResults: LABEL_RESULTS,
  noticeFollowups: NOTICE_FOLLOWUPS,
  noticeGiven: NOTICE_GIVEN,
  releasedHow: RELEASED_HOW,
  involvement: INVOLVEMENT,
  employerKinds: EMPLOYER_KINDS,
  codeLists: CODE_LISTS,
  personFields: PERSON_FIELDS,
  chemicalExceptions: CHEMICAL_EXCEPTIONS,
  chemicalStatus: CHEMICAL_STATUS,
  chemicalViews: CHEMICAL_VIEWS,
  sdsStatus: SDS_STATUS,
  hazchem: HAZCHEM,
  asbestosStatus: ASBESTOS_STATUS,
  asbestosBasis: ASBESTOS_BASIS,
  asbestosFriable: ASBESTOS_FRIABLE,
  asbestosConditions: ASBESTOS_CONDITIONS,
  asbestosHeldBy: ASBESTOS_HELD_BY,
  builtBy2003: BUILT_BY_2003,
  asbestosRegisterStatus: ASBESTOS_REGISTER_STATUS,
  asbestosPlans: ASBESTOS_PLANS,
  planStatus: PLAN_STATUS,
  planRoles: PLAN_ROLES,
  wardenRoles: WARDEN_ROLES,
  planProcedures: PLAN_PROCEDURES,
  planConsidered: PLAN_CONSIDERED,
  drillKinds: DRILL_KINDS,
  faAssessment: FA_ASSESSMENT,
  firstAiderStatus: FIRST_AIDER_STATUS,
  kitKinds: KIT_KINDS,
  kitStatus: KIT_STATUS,
  kitCheckReasons: KIT_CHECK_REASONS,
  referrals: REFERRALS,
  workRelated: WORK_RELATED,
  healthNeedKinds: HEALTH_NEED_KINDS,
  consentHow: CONSENT_HOW,
  healthNeedStatus: HEALTH_NEED_STATUS,
  consultMethods: CONSULT_METHODS,
  consultParts: CONSULT_PARTS,
  talkStatus: TALK_STATUS,
  signOnHow: SIGN_ON_HOW,
  intervals: REGISTER_INTERVALS,
  keepsEverything: KEEPS_EVERYTHING,
};
