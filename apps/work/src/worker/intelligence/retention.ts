// BIZOMAT Intelligence: survey retention (owner's brief "Phase 6: Industrial Marketplace Pilot Readiness", 26 Nov 2026;
// migration 0049; docs/intelligence/README.md, "Retention").
//
// Every survey states, in days, how long its answers are kept after it closes (30 to 1825); it cannot open without that.
// When the period has passed, the 15-minute run deletes every response and its answers (runSurveyRetention); a research
// approver may delete them earlier, once the survey has closed (deleteSurveyAnswers). What stays:
//   - the consent register (intel_consents): when consent was given or withdrawn, by version. It holds no answers and
//     is the evidence that each answer was given with consent;
//   - publications: their figures were worked out and frozen (results_json) before approval;
//   - the survey and its questions, with the date and number of responses deleted, and the history line.
// Nothing here reads ERP, Finance, CRM, Maintenance or WHS data.

import { now } from '../lib/util';
import { mktEventStmt } from '../marketplace/util';
import { today, type SurveyRow } from './surveys';

const DAY = 86_400_000;
export const RETENTION_MIN_DAYS = 30;
export const RETENTION_MAX_DAYS = 1825;

export interface RetentionRow extends SurveyRow {
  retention_days: number | null;
  answers_deleted_at: number | null;
  answers_deleted: number;
  answers_deleted_by: string | null;
}

/** The day the survey stopped taking answers: its closing date, or the day it was closed earlier by hand. */
export function closedOn(s: Pick<SurveyRow, 'closes_on' | 'closed_at'>): string {
  const byHand = s.closed_at ? today(s.closed_at) : null;
  return byHand && byHand < s.closes_on ? byHand : s.closes_on;
}

/** Whether the survey takes no more answers (closed by hand, or past its closing date). */
export function hasClosed(s: Pick<SurveyRow, 'status' | 'closes_on' | 'closed_at'>, at = now()): boolean {
  return s.status === 'closed' || (s.status === 'open' && s.closes_on < today(at));
}

/** The first day the answers may no longer be kept (YYYY-MM-DD), or null without a retention period. */
export function deleteFrom(s: Pick<RetentionRow, 'closes_on' | 'closed_at' | 'retention_days'>): string | null {
  if (!s.retention_days) return null;
  return today(Date.parse(`${closedOn(s)}T00:00:00Z`) + (s.retention_days + 1) * DAY);
}

/** The retention state, for staff screens and the dashboard. */
export function retentionDTO(s: RetentionRow) {
  return {
    retentionDays: s.retention_days,
    deleteFrom: deleteFrom(s),
    answersDeletedAt: s.answers_deleted_at,
    answersDeleted: s.answers_deleted,
  };
}

/**
 * Deletes every response to the survey and its answers (intel_answers go with their responses), in one batch with the
 * survey's record of it and the history line. Returns the number of responses deleted.
 */
export async function deleteSurveyAnswers(db: D1Database, s: RetentionRow, by: { userId: string | null; userName: string; kind: 'admin' | 'system' }, reason: string, at = now()): Promise<number> {
  const n = Number((await db.prepare('SELECT COUNT(*) AS n FROM intel_responses WHERE survey_id = ?').bind(s.id).first<{ n: number }>())?.n ?? 0);
  await db.batch([
    db.prepare('DELETE FROM intel_answers WHERE response_id IN (SELECT id FROM intel_responses WHERE survey_id = ?)').bind(s.id),
    db.prepare('DELETE FROM intel_responses WHERE survey_id = ?').bind(s.id),
    db.prepare("UPDATE intel_surveys SET status = 'closed', closed_at = COALESCE(closed_at, ?), answers_deleted_at = ?, answers_deleted = answers_deleted + ?, answers_deleted_by = ?, updated_at = ? WHERE id = ?").bind(at, at, n, by.userId, at, s.id),
    mktEventStmt(db, {
      companyId: null,
      area: 'research',
      actorId: by.userId,
      actorName: by.userName,
      actorKind: by.kind,
      action: 'survey.answers_deleted',
      entityType: 'survey',
      entityId: s.id,
      summary: `${n} response(s) to "${s.title}" deleted: ${reason}`.slice(0, 500),
      after: { responses: n, reason, retentionDays: s.retention_days, closedOn: closedOn(s) },
      at,
    }),
  ]);
  return n;
}

/** The 15-minute run: deletes the answers of every survey whose retention period has ended. Returns surveys done. */
export async function runSurveyRetention(db: D1Database, at = now()): Promise<number> {
  const rows = (
    await db
      .prepare("SELECT * FROM intel_surveys WHERE retention_days IS NOT NULL AND status IN ('open', 'closed') AND closes_on < ? AND EXISTS (SELECT 1 FROM intel_responses r WHERE r.survey_id = intel_surveys.id) ORDER BY closes_on LIMIT 20")
      .bind(today(at))
      .all<RetentionRow>()
  ).results;
  let done = 0;
  for (const s of rows) {
    const from = deleteFrom(s);
    if (!from || !hasClosed(s, at) || today(at) < from) continue;
    await deleteSurveyAnswers(db, s, { userId: null, userName: 'BIZOMAT (retention period ended)', kind: 'system' }, `the retention period of ${s.retention_days} days after ${closedOn(s)} ended`, at);
    done++;
  }
  return done;
}
