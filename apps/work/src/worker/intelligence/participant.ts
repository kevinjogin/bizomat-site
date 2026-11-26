// BIZOMAT Intelligence, Phase 3: taking part in a survey (docs/intelligence/README.md, "Surveys"). Under
// /api/intelligence (signed in, browser sessions only; flag intelligence_enabled):
//
//   GET  /surveys                    open surveys, with whether I have answered
//   GET  /surveys/:id                a survey, its purpose, what is collected and why, the consent text and my answers
//   POST /surveys/:id/responses      answer, with consent to this consent version (marketing consent is separate)
//   POST /surveys/:id/withdraw       withdraw: my answers are deleted, the consent register keeps the withdrawal
//   POST /surveys/:id/marketing      give or withdraw the separate, optional marketing consent
//
// Taking part is voluntary and never a condition of using BIZOMAT: nothing outside these routes reads whether someone
// answered. Identified responses are open only to Research Approvers in the staff console.

import { Hono, type Context } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, newId, now } from '../lib/util';
import { rateLimit } from '../auth/rate-limit';
import { flagOn } from '../platform/flags';
import { mktEventStmt } from '../marketplace/util';
import { acceptingAnswers, optionsOf, validateAnswers, type QuestionRow, type SurveyRow } from './surveys';
import { deleteFrom, type RetentionRow } from './retention';

export const participantRoutes = new Hono<AppEnv>();

async function gate(c: Context<AppEnv>) {
  if (c.get('authKind') !== 'session') throw new HttpError(403, 'Surveys are answered from a signed-in browser session.');
  if (!(await flagOn(c.env.DB, 'intelligence_enabled').catch(() => false))) throw new HttpError(404, 'BIZOMAT research surveys are not open yet.', { code: 'INTELLIGENCE_OFF' });
}

async function openSurvey(db: D1Database, id: string): Promise<SurveyRow> {
  const s = await db.prepare("SELECT * FROM intel_surveys WHERE id = ? AND status IN ('open', 'closed')").bind(id).first<SurveyRow>();
  if (!s) throw new HttpError(404, 'Survey not found');
  return s;
}

const questionDTO = (q: QuestionRow) => ({ id: q.id, kind: q.kind, text: q.text, help: q.help, neededFor: q.needed_for, required: !!q.required, options: optionsOf(q), min: q.min_value, max: q.max_value });

participantRoutes.get('/surveys', async (c) => {
  await gate(c);
  const user = c.get('user');
  const rows = await c.env.DB
    .prepare("SELECT s.id, s.title, s.purpose, s.opens_on, s.closes_on, s.status, r.submitted_at, r.withdrawn_at FROM intel_surveys s LEFT JOIN intel_responses r ON r.survey_id = s.id AND r.user_id = ? WHERE s.status = 'open' ORDER BY s.closes_on")
    .bind(user.id)
    .all<any>();
  return c.json({
    surveys: rows.results.filter((s) => acceptingAnswers(s as SurveyRow)).map((s) => ({ id: s.id, title: s.title, purpose: s.purpose, closesOn: s.closes_on, answered: !!s.submitted_at && !s.withdrawn_at })),
    note: 'Taking part is voluntary. It is never a condition of using BIZOMAT.',
  });
});

participantRoutes.get('/surveys/:id', async (c) => {
  await gate(c);
  const db = c.env.DB;
  const user = c.get('user');
  const s = await openSurvey(db, c.req.param('id'));
  const [qs, mine, marketing] = await Promise.all([
    db.prepare('SELECT * FROM intel_questions WHERE survey_id = ? ORDER BY position').bind(s.id).all<QuestionRow>(),
    db.prepare('SELECT * FROM intel_responses WHERE survey_id = ? AND user_id = ?').bind(s.id, user.id).first<any>(),
    db.prepare("SELECT action FROM intel_consents WHERE survey_id = ? AND user_id = ? AND kind = 'marketing' ORDER BY created_at DESC LIMIT 1").bind(s.id, user.id).first<{ action: string }>(),
  ]);
  const answers = mine && !mine.withdrawn_at ? (await db.prepare('SELECT question_id, value_text FROM intel_answers WHERE response_id = ?').bind(mine.id).all<{ question_id: string; value_text: string }>()).results : [];
  return c.json({
    survey: { id: s.id, title: s.title, purpose: s.purpose, dataUse: s.data_use, retention: s.retention, retentionDays: (s as RetentionRow).retention_days ?? null, deleteFrom: deleteFrom(s as RetentionRow), opensOn: s.opens_on, closesOn: s.closes_on, accepting: acceptingAnswers(s), consentVersion: s.consent_version, consentText: s.consent_text, marketingQuestion: s.marketing_question, minGroup: s.min_group },
    questions: qs.results.map(questionDTO),
    response: mine ? { submittedAt: mine.submitted_at, withdrawnAt: mine.withdrawn_at, consentVersion: mine.consent_version, answers: answers.map((a) => ({ questionId: a.question_id, value: a.value_text })) } : null,
    marketingConsent: marketing?.action === 'given',
  });
});

const responseSchema = z.object({
  consent: z.literal(true, { message: 'Taking part needs your consent' }),
  consentVersion: z.number().int().min(1),
  marketingConsent: z.boolean().default(false),
  companyId: z.string().max(64).nullable().default(null),
  answers: z.array(z.object({ questionId: z.string().max(64), value: z.union([z.string().max(2000), z.number(), z.boolean(), z.array(z.string().max(200)).max(50), z.null()]) })).max(100),
});

participantRoutes.post('/surveys/:id/responses', async (c) => {
  await gate(c);
  const db = c.env.DB;
  const user = c.get('user');
  await rateLimit(db, `intel-response:${user.id}`, 20, 3_600_000);
  const s = await openSurvey(db, c.req.param('id'));
  if (!acceptingAnswers(s)) throw new HttpError(409, 'This survey is not taking answers.', { code: 'SURVEY_CLOSED' });
  const input = await body(c, responseSchema);
  if (input.consentVersion !== s.consent_version) throw new HttpError(409, 'The consent text has changed. Read it again before answering.', { code: 'CONSENT_CHANGED' });
  if (input.marketingConsent && !s.marketing_question) throw new HttpError(400, 'This survey asks nothing about marketing.');
  if (input.companyId && !(await db.prepare('SELECT 1 FROM co_members WHERE company_id = ? AND user_id = ?').bind(input.companyId, user.id).first())) throw new HttpError(404, 'Company not found');
  const qs = (await db.prepare('SELECT * FROM intel_questions WHERE survey_id = ? ORDER BY position').bind(s.id).all<QuestionRow>()).results;
  const rows = validateAnswers(qs, input.answers);
  const prior = await db.prepare('SELECT id, withdrawn_at FROM intel_responses WHERE survey_id = ? AND user_id = ?').bind(s.id, user.id).first<{ id: string; withdrawn_at: number | null }>();
  if (prior && !prior.withdrawn_at) throw new HttpError(409, 'You have answered this survey. Withdraw first to answer again.', { code: 'ALREADY_ANSWERED' });
  const t = now();
  const id = prior?.id ?? newId();
  const stmts: D1PreparedStatement[] = [];
  if (prior) stmts.push(db.prepare('UPDATE intel_responses SET respondent_company_id = ?, consent_version = ?, consented_at = ?, submitted_at = ?, withdrawn_at = NULL WHERE id = ?').bind(input.companyId, s.consent_version, t, t, id));
  else stmts.push(db.prepare('INSERT INTO intel_responses (id, survey_id, user_id, respondent_company_id, consent_version, consented_at, submitted_at) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, s.id, user.id, input.companyId, s.consent_version, t, t));
  for (const r of rows) stmts.push(db.prepare('INSERT INTO intel_answers (response_id, question_id, value_text, value_num) VALUES (?, ?, ?, ?)').bind(id, r.questionId, r.text, r.num));
  stmts.push(db.prepare("INSERT INTO intel_consents (id, survey_id, user_id, kind, action, consent_version, created_at) VALUES (?, ?, ?, 'participation', 'given', ?, ?)").bind(newId(), s.id, user.id, s.consent_version, t));
  if (input.marketingConsent) stmts.push(db.prepare("INSERT INTO intel_consents (id, survey_id, user_id, kind, action, consent_version, created_at) VALUES (?, ?, ?, 'marketing', 'given', ?, ?)").bind(newId(), s.id, user.id, s.consent_version, t));
  stmts.push(mktEventStmt(db, { companyId: null, area: 'research', actorId: user.id, actorName: '', actorKind: 'participant', action: 'survey.answered', entityType: 'survey', entityId: s.id, summary: `A response was submitted to "${s.title}"`, at: t }));
  await db.batch(stmts);
  return c.json({ ok: true, submittedAt: t }, 201);
});

participantRoutes.post('/surveys/:id/withdraw', async (c) => {
  await gate(c);
  const db = c.env.DB;
  const user = c.get('user');
  const s = await openSurvey(db, c.req.param('id'));
  const r = await db.prepare('SELECT id, withdrawn_at, consent_version FROM intel_responses WHERE survey_id = ? AND user_id = ?').bind(s.id, user.id).first<{ id: string; withdrawn_at: number | null; consent_version: number }>();
  if (!r || r.withdrawn_at) throw new HttpError(404, 'You have no response to withdraw.');
  const t = now();
  const marketing = await db.prepare("SELECT action FROM intel_consents WHERE survey_id = ? AND user_id = ? AND kind = 'marketing' ORDER BY created_at DESC LIMIT 1").bind(s.id, user.id).first<{ action: string }>();
  await db.batch([
    db.prepare('DELETE FROM intel_answers WHERE response_id = ?').bind(r.id),
    db.prepare('UPDATE intel_responses SET withdrawn_at = ?, respondent_company_id = NULL WHERE id = ?').bind(t, r.id),
    db.prepare("INSERT INTO intel_consents (id, survey_id, user_id, kind, action, consent_version, created_at) VALUES (?, ?, ?, 'participation', 'withdrawn', ?, ?)").bind(newId(), s.id, user.id, r.consent_version, t),
    ...(marketing?.action === 'given' ? [db.prepare("INSERT INTO intel_consents (id, survey_id, user_id, kind, action, consent_version, created_at) VALUES (?, ?, ?, 'marketing', 'withdrawn', ?, ?)").bind(newId(), s.id, user.id, r.consent_version, t)] : []),
    mktEventStmt(db, { companyId: null, area: 'research', actorId: user.id, actorName: '', actorKind: 'participant', action: 'survey.withdrawn', entityType: 'survey', entityId: s.id, summary: `A response to "${s.title}" was withdrawn and its answers deleted`, at: t }),
  ]);
  return c.json({ ok: true, withdrawnAt: t, note: 'Your answers were deleted. Results already published are not recalculated.' });
});

participantRoutes.post('/surveys/:id/marketing', async (c) => {
  await gate(c);
  const db = c.env.DB;
  const user = c.get('user');
  const s = await openSurvey(db, c.req.param('id'));
  if (!s.marketing_question) throw new HttpError(400, 'This survey asks nothing about marketing.');
  const input = await body(c, z.object({ consent: z.boolean() }));
  const last = await db.prepare("SELECT action FROM intel_consents WHERE survey_id = ? AND user_id = ? AND kind = 'marketing' ORDER BY created_at DESC LIMIT 1").bind(s.id, user.id).first<{ action: string }>();
  const want = input.consent ? 'given' : 'withdrawn';
  if ((last?.action ?? 'withdrawn') === want) return c.json({ marketingConsent: input.consent });
  await db.prepare("INSERT INTO intel_consents (id, survey_id, user_id, kind, action, consent_version, created_at) VALUES (?, ?, ?, 'marketing', ?, ?, ?)").bind(newId(), s.id, user.id, want, s.consent_version, now()).run();
  return c.json({ marketingConsent: input.consent });
});
