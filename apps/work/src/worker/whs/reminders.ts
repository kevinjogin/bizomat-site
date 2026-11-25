// BIZOMAT WHS, Release W2, stream A: register reminders (docs/whs/design/design-w2.md, section 6.1). One pass per company
// over every register: due dates from the latest review or check and the company's interval (whs_settings.registers_json,
// lists-w2.ts REGISTER_INTERVALS); in-app alerts of kinds review_due, kit_check_due, drill_due, qualification_due,
// sds_review and health_info_review, each once per due date and person (dedupe key reg:<entity>:<id>:<due date>);
// titles carry a number and a short title, never health information; email copies only while whs_reminder_emails is
// on for the company (platform/flags.ts, off), never for the example company. Called by the 15-minute run
// (src/worker/index.ts) and when the WHS dashboard opens (index.ts).
//
// Stub made by the W2 scaffold: it makes no reminder until stream A builds it.
import type { Env } from '../env';

/** The flag that sends email copies of register reminders (ships off). */
export const WHS_REMINDER_EMAIL_FLAG = 'whs_reminder_emails';

export interface ReminderResult {
  companies: number;
  made: number;
  emailed: number;
}

/** Makes the register reminders due on `today` (YYYY-MM-DD), in every company or in one. Idempotent. */
export async function registerReminders(_env: Env, _today: string, _companyId?: string): Promise<ReminderResult> {
  return { companies: 0, made: 0, emailed: 0 };
}
