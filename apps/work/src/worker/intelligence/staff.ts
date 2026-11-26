// BIZOMAT Intelligence in the staff console (Phase 3 and 4; docs/intelligence/README.md), at /api/mkt-admin/research
// (behind the console's gate and two-factor sign-in, marketplace/staff.ts). Research Editors prepare; Research Approvers
// review and approve, never their own work; Read-only Auditors read; identified responses are for Research Approvers
// only, and every opening and export of them is recorded.
//
//   Sources:      GET/POST /sources, PUT /sources/:id, POST /sources/:id/submit | review | retire
//   Surveys:      GET/POST /surveys, GET/PUT /surveys/:id, PUT /surveys/:id/questions, POST /surveys/:id/open | close,
//                 GET /surveys/:id/results, GET /surveys/:id/responses (identified), GET /surveys/:id/export(.csv)
//   Consent:      GET /consents
//   Publications: GET/POST /publications, GET/PUT /publications/:id, PUT /publications/:id/sources,
//                 POST /publications/:id/advance | return | supersede
//
// Publication workflow: draft -> source_review -> data_validation -> privacy_review -> approval -> published ->
// superseded. Nothing is released without approved sources, a data period, definitions, methodology and limitations,
// and (for survey results) a privacy review that finds no group smaller than the survey's smallest group.

import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, clientIp, newId, notFound, now, parseJson } from '../lib/util';
import { auditStmt } from '../services/audit';
import { requireReauth } from '../platform/security';
import { requireStaff, type StaffAccess } from '../marketplace/staff';
import { mktEventStmt, zDate } from '../marketplace/util';
import { RETENTION_MAX_DAYS, RETENTION_MIN_DAYS, deleteSurveyAnswers, hasClosed, retentionDTO, type RetentionRow } from './retention';
import { slugify } from '../../shared/marketplace';
import { QUESTION_KINDS, optionsOf, resultsSafe, surveyResults, today, type QuestionRow, type SurveyRow } from './surveys';

export const researchStaffRoutes = new Hono<AppEnv>();

const ev = (s: StaffAccess, e: { action: string; entityType: string; entityId: string; summary: string; before?: unknown; after?: unknown }) => ({ companyId: null, area: 'research' as const, actorId: s.userId, actorName: s.userName, actorKind: 'admin' as const, ...e });

// ------------------------------------------------------------------ sources

const sourceSchema = z.object({
  title: z.string().trim().min(3).max(200),
  publisher: z.string().trim().min(2).max(200),
  url: z.string().trim().max(500).regex(/^https:\/\/[^\s]+$/, 'Use the full https:// address of the source'),
  datasetName: z.string().trim().max(200).default(''),
  publishedOn: zDate.nullable().default(null),
  dataPeriod: z.string().trim().max(120).default(''),
  licence: z.string().trim().min(2, 'Record the licence').max(200),
  permittedUse: z.string().trim().max(1000).default(''),
  collectedOn: zDate.nullable().default(null),
  version: z.string().trim().max(60).default(''),
  notes: z.string().trim().max(2000).default(''),
  limitations: z.string().trim().max(2000).default(''),
  geographicCoverage: z.string().trim().max(300).default(''),
  industryCoverage: z.string().trim().max(300).default(''),
  methodology: z.string().trim().max(2000).default(''),
});

const sourceDTO = (s: any) => ({
  id: s.id,
  title: s.title,
  publisher: s.publisher,
  url: s.url,
  datasetName: s.dataset_name,
  publishedOn: s.published_on,
  dataPeriod: s.data_period,
  licence: s.licence,
  permittedUse: s.permitted_use,
  collectedOn: s.collected_on,
  version: s.version,
  notes: s.notes,
  limitations: s.limitations,
  geographicCoverage: s.geographic_coverage ?? '',
  industryCoverage: s.industry_coverage ?? '',
  methodology: s.methodology ?? '',
  status: s.status,
  createdBy: s.creator ?? null,
  createdById: s.created_by,
  reviewedBy: s.reviewer ?? null,
  reviewedAt: s.reviewed_at,
  reviewNote: s.review_note,
  updatedAt: s.updated_at,
});

async function sourceOf(db: D1Database, id: string) {
  const s = await db.prepare('SELECT s.*, u.name AS creator, r.name AS reviewer FROM intel_sources s LEFT JOIN users u ON u.id = s.created_by LEFT JOIN users r ON r.id = s.reviewed_by WHERE s.id = ?').bind(id).first<any>();
  if (!s) throw notFound('Source');
  return s;
}

researchStaffRoutes.get('/sources', async (c) => {
  requireStaff(c, 'research.view');
  const rows = await c.env.DB.prepare('SELECT s.*, u.name AS creator, r.name AS reviewer FROM intel_sources s LEFT JOIN users u ON u.id = s.created_by LEFT JOIN users r ON r.id = s.reviewed_by ORDER BY s.updated_at DESC LIMIT 500').all<any>();
  return c.json({ sources: rows.results.map(sourceDTO) });
});

researchStaffRoutes.post('/sources', async (c) => {
  const st = requireStaff(c, 'sources.edit');
  const db = c.env.DB;
  const input = await body(c, sourceSchema);
  const id = newId();
  const t = now();
  await db.batch([
    db
      .prepare('INSERT INTO intel_sources (id, title, publisher, url, dataset_name, published_on, data_period, licence, permitted_use, collected_on, version, notes, limitations, geographic_coverage, industry_coverage, methodology, status, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, input.title, input.publisher, input.url, input.datasetName, input.publishedOn, input.dataPeriod, input.licence, input.permittedUse, input.collectedOn, input.version, input.notes, input.limitations, input.geographicCoverage, input.industryCoverage, input.methodology, 'draft', st.userId, t, t),
    mktEventStmt(db, ev(st, { action: 'source.created', entityType: 'source', entityId: id, summary: `Source registered: ${input.title}`, after: input })),
  ]);
  return c.json({ source: sourceDTO(await sourceOf(db, id)) }, 201);
});

researchStaffRoutes.put('/sources/:id', async (c) => {
  const st = requireStaff(c, 'sources.edit');
  const db = c.env.DB;
  const s = await sourceOf(db, c.req.param('id'));
  if (!['draft', 'rejected'].includes(s.status)) throw new HttpError(409, 'Only a draft or returned source is changed. Register a new version for an approved one.');
  const input = await body(c, sourceSchema);
  const t = now();
  await db.batch([
    db
      .prepare("UPDATE intel_sources SET title = ?, publisher = ?, url = ?, dataset_name = ?, published_on = ?, data_period = ?, licence = ?, permitted_use = ?, collected_on = ?, version = ?, notes = ?, limitations = ?, geographic_coverage = ?, industry_coverage = ?, methodology = ?, status = 'draft', updated_at = ? WHERE id = ?")
      .bind(input.title, input.publisher, input.url, input.datasetName, input.publishedOn, input.dataPeriod, input.licence, input.permittedUse, input.collectedOn, input.version, input.notes, input.limitations, input.geographicCoverage, input.industryCoverage, input.methodology, t, s.id),
    mktEventStmt(db, ev(st, { action: 'source.changed', entityType: 'source', entityId: s.id, summary: `Source changed: ${input.title}`, before: sourceDTO(s), after: input })),
  ]);
  return c.json({ source: sourceDTO(await sourceOf(db, s.id)) });
});

researchStaffRoutes.post('/sources/:id/:action{submit|review|retire}', async (c) => {
  const action = c.req.param('action');
  const db = c.env.DB;
  const s = await sourceOf(db, c.req.param('id'));
  const t = now();
  if (action === 'submit') {
    const st = requireStaff(c, 'sources.edit');
    if (s.status !== 'draft') throw new HttpError(409, 'Only a draft is submitted for review.');
    await db.batch([db.prepare("UPDATE intel_sources SET status = 'in_review', updated_at = ? WHERE id = ?").bind(t, s.id), mktEventStmt(db, ev(st, { action: 'source.submitted', entityType: 'source', entityId: s.id, summary: `Source submitted for review: ${s.title}` }))]);
  } else if (action === 'review') {
    const st = requireStaff(c, 'sources.review');
    if (s.status !== 'in_review') throw new HttpError(409, 'This source is not waiting for review.');
    if (s.created_by === st.userId) throw new HttpError(403, 'Someone other than the person who registered a source reviews it.', { code: 'DUAL_REVIEW' });
    const input = await body(c, z.object({ decision: z.enum(['approved', 'rejected']), note: z.string().trim().max(1000).default('') }));
    if (input.decision === 'rejected' && input.note.length < 3) throw new HttpError(400, 'Say what needs to change.');
    await db.batch([
      db.prepare('UPDATE intel_sources SET status = ?, reviewed_by = ?, reviewed_at = ?, review_note = ?, updated_at = ? WHERE id = ?').bind(input.decision, st.userId, t, input.note, t, s.id),
      mktEventStmt(db, ev(st, { action: `source.${input.decision}`, entityType: 'source', entityId: s.id, summary: `Source ${input.decision}: ${s.title}`, after: input })),
    ]);
  } else {
    const st = requireStaff(c, 'sources.review');
    const input = await body(c, z.object({ note: z.string().trim().min(3).max(1000) }));
    await db.batch([db.prepare("UPDATE intel_sources SET status = 'retired', review_note = ?, updated_at = ? WHERE id = ?").bind(input.note, t, s.id), mktEventStmt(db, ev(st, { action: 'source.retired', entityType: 'source', entityId: s.id, summary: `Source retired: ${s.title}`, after: input }))]);
  }
  return c.json({ source: sourceDTO(await sourceOf(db, s.id)) });
});

// ------------------------------------------------------------------ surveys

const surveySchema = z
  .object({
    title: z.string().trim().min(3).max(200),
    purpose: z.string().trim().min(20, 'State the purpose of the research in a sentence or two').max(2000),
    opensOn: zDate,
    closesOn: zDate,
    consentText: z.string().trim().min(20, 'Write the consent text').max(4000),
    dataUse: z.string().trim().max(2000).default(''),
    retention: z.string().trim().max(500).default(''),
    /** How long the answers are kept after the survey closes, in days (needed before it opens). */
    retentionDays: z.number().int().min(RETENTION_MIN_DAYS, `Keep answers for at least ${RETENTION_MIN_DAYS} days`).max(RETENTION_MAX_DAYS, `Keep answers for at most ${RETENTION_MAX_DAYS} days (five years)`).nullable().default(null),
    minGroup: z.number().int().min(5).max(100).default(10),
    marketingQuestion: z.string().trim().max(300).default(''),
  })
  .refine((v) => v.closesOn >= v.opensOn, { path: ['closesOn'], message: 'The survey closes after it opens' });

const surveyDTO = (s: RetentionRow & { owner_name?: string; responses?: number }) => ({
  id: s.id,
  title: s.title,
  purpose: s.purpose,
  owner: s.owner_name ?? null,
  ownerId: s.owner_id,
  status: s.status,
  opensOn: s.opens_on,
  closesOn: s.closes_on,
  consentVersion: s.consent_version,
  consentText: s.consent_text,
  dataUse: s.data_use,
  retention: s.retention,
  ...retentionDTO(s),
  minGroup: s.min_group,
  marketingQuestion: s.marketing_question,
  openedAt: s.opened_at,
  closedAt: s.closed_at,
  responses: s.responses ?? null,
  updatedAt: s.updated_at,
});

async function surveyOf(db: D1Database, id: string): Promise<RetentionRow & { owner_name: string }> {
  const s = await db.prepare('SELECT s.*, u.name AS owner_name, (SELECT COUNT(*) FROM intel_responses r WHERE r.survey_id = s.id AND r.withdrawn_at IS NULL) AS responses FROM intel_surveys s LEFT JOIN users u ON u.id = s.owner_id WHERE s.id = ?').bind(id).first<any>();
  if (!s) throw notFound('Survey');
  return s;
}

researchStaffRoutes.get('/surveys', async (c) => {
  requireStaff(c, 'research.view');
  const rows = await c.env.DB.prepare('SELECT s.*, u.name AS owner_name, (SELECT COUNT(*) FROM intel_responses r WHERE r.survey_id = s.id AND r.withdrawn_at IS NULL) AS responses FROM intel_surveys s LEFT JOIN users u ON u.id = s.owner_id ORDER BY s.updated_at DESC LIMIT 300').all<any>();
  return c.json({ surveys: rows.results.map(surveyDTO) });
});

researchStaffRoutes.post('/surveys', async (c) => {
  const st = requireStaff(c, 'surveys.edit');
  const db = c.env.DB;
  const input = await body(c, surveySchema);
  const id = newId();
  const t = now();
  await db.batch([
    db
      .prepare("INSERT INTO intel_surveys (id, title, purpose, owner_id, status, opens_on, closes_on, consent_version, consent_text, data_use, retention, retention_days, min_group, marketing_question, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, 'draft', ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(id, input.title, input.purpose, st.userId, input.opensOn, input.closesOn, input.consentText, input.dataUse, input.retention, input.retentionDays, input.minGroup, input.marketingQuestion, st.userId, t, t),
    mktEventStmt(db, ev(st, { action: 'survey.created', entityType: 'survey', entityId: id, summary: `Survey drafted: ${input.title}` })),
  ]);
  return c.json({ survey: surveyDTO(await surveyOf(db, id)) }, 201);
});

const questionsOf = async (db: D1Database, id: string) => (await db.prepare('SELECT * FROM intel_questions WHERE survey_id = ? ORDER BY position').bind(id).all<QuestionRow>()).results;
const questionDTO = (q: QuestionRow) => ({ id: q.id, kind: q.kind, text: q.text, help: q.help, neededFor: q.needed_for, required: !!q.required, options: optionsOf(q), min: q.min_value, max: q.max_value });

researchStaffRoutes.get('/surveys/:id', async (c) => {
  requireStaff(c, 'research.view');
  const db = c.env.DB;
  const s = await surveyOf(db, c.req.param('id'));
  return c.json({ survey: surveyDTO(s), questions: (await questionsOf(db, s.id)).map(questionDTO) });
});

researchStaffRoutes.put('/surveys/:id', async (c) => {
  const st = requireStaff(c, 'surveys.edit');
  const db = c.env.DB;
  const s = await surveyOf(db, c.req.param('id'));
  const input = await body(c, surveySchema);
  // While open, only the closing date may move; a new consent text makes a new consent version (later answers use it).
  if (s.status === 'closed') throw new HttpError(409, 'A closed survey is not changed.');
  if (s.status === 'open' && (input.title !== s.title || input.purpose !== s.purpose || input.opensOn !== s.opens_on || input.minGroup !== s.min_group || input.dataUse !== s.data_use)) {
    throw new HttpError(409, 'While a survey is open only its closing date, retention and consent text can change.');
  }
  if (s.status === 'open' && input.retentionDays === null) throw new HttpError(400, 'An open survey keeps its retention period. Say how many days the answers are kept after it closes.', { code: 'RETENTION_REQUIRED' });
  const version = input.consentText !== s.consent_text ? s.consent_version + 1 : s.consent_version;
  const t = now();
  await db.batch([
    db
      .prepare('UPDATE intel_surveys SET title = ?, purpose = ?, opens_on = ?, closes_on = ?, consent_text = ?, consent_version = ?, data_use = ?, retention = ?, retention_days = ?, min_group = ?, marketing_question = ?, updated_at = ? WHERE id = ?')
      .bind(input.title, input.purpose, input.opensOn, input.closesOn, input.consentText, version, input.dataUse, input.retention, input.retentionDays, input.minGroup, input.marketingQuestion, t, s.id),
    mktEventStmt(db, ev(st, { action: 'survey.changed', entityType: 'survey', entityId: s.id, summary: `Survey changed: ${input.title}${version !== s.consent_version ? ` (consent version ${version})` : ''}` })),
  ]);
  return c.json({ survey: surveyDTO(await surveyOf(db, s.id)) });
});

const questionSchema = z
  .object({
    kind: z.enum(QUESTION_KINDS),
    text: z.string().trim().min(3).max(500),
    help: z.string().trim().max(500).default(''),
    neededFor: z.string().trim().min(3, 'Say why the research needs this answer').max(300),
    required: z.boolean().default(false),
    options: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
    min: z.number().nullable().default(null),
    max: z.number().nullable().default(null),
  })
  .superRefine((q, ctx) => {
    if ((q.kind === 'single_choice' || q.kind === 'multi_choice') && (q.options.length < 2 || new Set(q.options).size !== q.options.length)) ctx.addIssue({ code: 'custom', path: ['options'], message: 'A choice needs at least two different answers' });
    if (q.kind === 'scale' && (q.min === null || q.max === null || q.max - q.min < 1 || q.max - q.min > 10)) ctx.addIssue({ code: 'custom', path: ['max'], message: 'A scale runs between two whole numbers, up to ten steps apart' });
    if (q.min !== null && q.max !== null && q.max < q.min) ctx.addIssue({ code: 'custom', path: ['max'], message: 'The maximum is below the minimum' });
  });

researchStaffRoutes.put('/surveys/:id/questions', async (c) => {
  const st = requireStaff(c, 'surveys.edit');
  const db = c.env.DB;
  const s = await surveyOf(db, c.req.param('id'));
  if (s.status !== 'draft') throw new HttpError(409, 'Questions are set while the survey is a draft.');
  const input = await body(c, z.object({ questions: z.array(questionSchema).min(1, 'Add at least one question').max(60) }));
  await db.batch([
    db.prepare('DELETE FROM intel_questions WHERE survey_id = ?').bind(s.id),
    ...input.questions.map((q, i) =>
      db
        .prepare('INSERT INTO intel_questions (id, survey_id, position, kind, text, help, needed_for, required, options_json, min_value, max_value) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(newId(), s.id, i, q.kind, q.text, q.help, q.neededFor, q.required ? 1 : 0, JSON.stringify(q.kind === 'yes_no' ? [] : q.options), q.min, q.max),
    ),
    mktEventStmt(db, ev(st, { action: 'survey.questions_set', entityType: 'survey', entityId: s.id, summary: `${input.questions.length} question(s) set for "${s.title}"` })),
  ]);
  return c.json({ questions: (await questionsOf(db, s.id)).map(questionDTO) });
});

researchStaffRoutes.post('/surveys/:id/:action{open|close}', async (c) => {
  const st = requireStaff(c, 'surveys.edit');
  const db = c.env.DB;
  const s = await surveyOf(db, c.req.param('id'));
  const t = now();
  if (c.req.param('action') === 'open') {
    if (s.status !== 'draft') throw new HttpError(409, 'Only a draft is opened.');
    if (!(await questionsOf(db, s.id)).length) throw new HttpError(400, 'Add at least one question first.');
    if (s.closes_on < today(t)) throw new HttpError(400, 'The closing date has passed.');
    if (!s.retention_days) throw new HttpError(400, 'Say how many days the answers are kept after the survey closes (Retention, in days) before it opens.', { code: 'RETENTION_REQUIRED' });
    await db.batch([db.prepare("UPDATE intel_surveys SET status = 'open', opened_at = ?, opened_by = ?, updated_at = ? WHERE id = ?").bind(t, st.userId, t, s.id), mktEventStmt(db, ev(st, { action: 'survey.opened', entityType: 'survey', entityId: s.id, summary: `Survey opened: ${s.title}` }))]);
  } else {
    if (s.status !== 'open') throw new HttpError(409, 'Only an open survey is closed.');
    await db.batch([db.prepare("UPDATE intel_surveys SET status = 'closed', closed_at = ?, closed_by = ?, updated_at = ? WHERE id = ?").bind(t, st.userId, t, s.id), mktEventStmt(db, ev(st, { action: 'survey.closed', entityType: 'survey', entityId: s.id, summary: `Survey closed: ${s.title}` }))]);
  }
  return c.json({ survey: surveyDTO(await surveyOf(db, s.id)) });
});

/**
 * Deletes every response to a closed survey and its answers now, before its retention period ends (a research approver,
 * with a reason and the survey's title typed to confirm). The consent register and frozen publications stay.
 */
researchStaffRoutes.post('/surveys/:id/delete-answers', async (c) => {
  const st = requireStaff(c, 'responses.delete');
  const db = c.env.DB;
  const s = await surveyOf(db, c.req.param('id'));
  const input = await body(c, z.object({ reason: z.string().trim().min(3, 'Say why the answers are deleted now').max(500), confirmTitle: z.string().trim() }));
  if (!hasClosed(s)) throw new HttpError(409, 'Answers are deleted once the survey has closed. Close it first.', { code: 'SURVEY_OPEN' });
  if (input.confirmTitle !== s.title) throw new HttpError(400, 'Type the survey’s title to confirm.', { code: 'CONFIRM_TITLE' });
  const n = await deleteSurveyAnswers(db, s, { userId: st.userId, userName: st.userName, kind: 'admin' }, input.reason);
  return c.json({ deleted: n, survey: surveyDTO(await surveyOf(db, s.id)) });
});

/** The aggregated results (small groups suppressed): what a publication may show. */
researchStaffRoutes.get('/surveys/:id/results', async (c) => {
  requireStaff(c, 'research.view');
  const s = await surveyOf(c.env.DB, c.req.param('id'));
  return c.json({ results: await surveyResults(c.env.DB, s) });
});

async function responseRows(db: D1Database, s: SurveyRow, identified: boolean) {
  const qs = await questionsOf(db, s.id);
  const rs = await db
    .prepare(
      `SELECT r.id, r.submitted_at, r.consent_version, r.consented_at${identified ? ', u.name, u.email, cc.name AS company_name' : ''} FROM intel_responses r${identified ? ' LEFT JOIN users u ON u.id = r.user_id LEFT JOIN co_companies cc ON cc.id = r.respondent_company_id' : ''}
        WHERE r.survey_id = ? AND r.withdrawn_at IS NULL ORDER BY r.submitted_at`,
    )
    .bind(s.id)
    .all<any>();
  const answers = await db.prepare('SELECT a.response_id, a.question_id, a.value_text FROM intel_answers a JOIN intel_responses r ON r.id = a.response_id WHERE r.survey_id = ? AND r.withdrawn_at IS NULL').bind(s.id).all<{ response_id: string; question_id: string; value_text: string }>();
  return {
    questions: qs,
    rows: rs.results.map((r, i) => ({
      number: i + 1,
      ...(identified ? { name: r.name ?? '', email: r.email ?? '', company: r.company_name ?? '', consentVersion: r.consent_version, consentedAt: r.consented_at, submittedAt: r.submitted_at } : {}),
      answers: Object.fromEntries(qs.map((q) => [q.id, answers.results.find((a) => a.response_id === r.id && a.question_id === q.id)?.value_text ?? ''])),
    })),
  };
}

/** Identified responses: Research Approvers only, with a fresh password and code; every opening is recorded. */
researchStaffRoutes.get('/surveys/:id/responses', async (c) => {
  const st = requireStaff(c, 'responses.identified');
  await requireReauth(c);
  const db = c.env.DB;
  const s = await surveyOf(db, c.req.param('id'));
  const out = await responseRows(db, s, true);
  await db.batch([
    auditStmt(db, { actorId: st.userId, action: 'intelligence.identified_responses_viewed', targetType: 'survey', targetId: s.id, metadata: { rows: out.rows.length }, ip: clientIp(c) }),
    mktEventStmt(db, ev(st, { action: 'survey.identified_viewed', entityType: 'survey', entityId: s.id, summary: `Identified responses to "${s.title}" opened` })),
  ]);
  return c.json({ questions: out.questions.map(questionDTO), responses: out.rows });
});

const csvCell = (v: unknown) => {
  const s = String(v ?? '');
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** CSV export. De-identified (numbers only) for Research Editors and Approvers; identified for Research Approvers with a
 * fresh password and code. Free text is included only in the identified export. Every export is recorded. */
researchStaffRoutes.get('/surveys/:id/export', async (c) => {
  const identified = c.req.query('identified') === '1';
  const st = requireStaff(c, identified ? 'responses.identified' : 'surveys.export');
  if (identified) await requireReauth(c);
  const db = c.env.DB;
  const s = await surveyOf(db, c.req.param('id'));
  const out = await responseRows(db, s, identified);
  const qs = out.questions.filter((q) => identified || q.kind !== 'text');
  const head = ['Response', ...(identified ? ['Name', 'Email', 'Company', 'Consent version', 'Consented at', 'Submitted at'] : []), ...qs.map((q) => q.text)];
  const lines = [head.map(csvCell).join(',')];
  for (const r of out.rows as any[]) {
    const ids = identified ? [r.name, r.email, r.company, r.consentVersion, new Date(r.consentedAt).toISOString(), new Date(r.submittedAt).toISOString()] : [];
    lines.push([r.number, ...ids, ...qs.map((q) => r.answers[q.id])].map(csvCell).join(','));
  }
  await db.batch([
    auditStmt(db, { actorId: st.userId, action: identified ? 'intelligence.identified_export' : 'intelligence.export', targetType: 'survey', targetId: s.id, metadata: { rows: out.rows.length }, ip: clientIp(c) }),
    mktEventStmt(db, ev(st, { action: identified ? 'survey.identified_exported' : 'survey.exported', entityType: 'survey', entityId: s.id, summary: `${identified ? 'Identified' : 'De-identified'} responses to "${s.title}" exported (${out.rows.length})` })),
  ]);
  return new Response(lines.join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="survey-${s.id}${identified ? '-identified' : ''}.csv"`, 'Cache-Control': 'private, no-store' } });
});

researchStaffRoutes.get('/consents', async (c) => {
  requireStaff(c, 'consents.view');
  const survey = c.req.query('survey') ?? '';
  const rows = await c.env.DB
    .prepare(`SELECT k.*, u.name, u.email, s.title FROM intel_consents k LEFT JOIN users u ON u.id = k.user_id JOIN intel_surveys s ON s.id = k.survey_id ${survey ? 'WHERE k.survey_id = ?' : ''} ORDER BY k.created_at DESC LIMIT 1000`)
    .bind(...(survey ? [survey] : []))
    .all<any>();
  return c.json({ consents: rows.results.map((k) => ({ id: k.id, surveyId: k.survey_id, survey: k.title, name: k.name, email: k.email, kind: k.kind, action: k.action, consentVersion: k.consent_version, at: k.created_at })) });
});

// ------------------------------------------------------------------ publications

type PubStatus = 'draft' | 'source_review' | 'data_validation' | 'privacy_review' | 'approval' | 'published' | 'superseded';
const NEXT: Partial<Record<PubStatus, PubStatus>> = { draft: 'source_review', source_review: 'data_validation', data_validation: 'privacy_review', privacy_review: 'approval', approval: 'published' };

const pubSchema = z.object({
  title: z.string().trim().min(3).max(200),
  summary: z.string().trim().max(600).default(''),
  body: z.string().trim().max(20000).default(''),
  dataPeriod: z.string().trim().max(120).default(''),
  definitions: z.string().trim().max(5000).default(''),
  methodology: z.string().trim().max(5000).default(''),
  limitations: z.string().trim().max(3000).default(''),
  sampleSize: z.number().int().min(0).nullable().default(null),
  surveyId: z.string().max(64).nullable().default(null),
  supersedesId: z.string().max(64).nullable().default(null),
});

async function pubOf(db: D1Database, id: string) {
  const p = await db.prepare('SELECT * FROM intel_publications WHERE id = ?').bind(id).first<any>();
  if (!p) throw notFound('Publication');
  return p;
}

async function pubDTO(db: D1Database, p: any) {
  const [sources, names] = await Promise.all([
    db.prepare('SELECT s.id, s.title, s.publisher, s.status, ps.note FROM intel_publication_sources ps JOIN intel_sources s ON s.id = ps.source_id WHERE ps.publication_id = ?').bind(p.id).all<any>(),
    db.prepare(`SELECT id, name FROM users WHERE id IN (?, ?, ?, ?, ?, ?)`).bind(p.prepared_by, p.source_reviewed_by, p.data_validated_by, p.privacy_reviewed_by, p.approved_by, p.published_by).all<{ id: string; name: string }>(),
  ]);
  const n = (id: string | null) => names.results.find((x) => x.id === id)?.name ?? null;
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    body: p.body,
    status: p.status as PubStatus,
    dataPeriod: p.data_period,
    definitions: p.definitions,
    methodology: p.methodology,
    limitations: p.limitations,
    sampleSize: p.sample_size,
    surveyId: p.survey_id,
    supersedesId: p.supersedes_id,
    results: parseJson(p.results_json, {}),
    publishedOn: p.published_on,
    steps: {
      preparedBy: n(p.prepared_by),
      sourceReviewedBy: n(p.source_reviewed_by),
      sourceReviewedAt: p.source_reviewed_at,
      dataValidatedBy: n(p.data_validated_by),
      dataValidatedAt: p.data_validated_at,
      privacyReviewedBy: n(p.privacy_reviewed_by),
      privacyReviewedAt: p.privacy_reviewed_at,
      approvedBy: n(p.approved_by),
      approvedAt: p.approved_at,
      publishedAt: p.published_at,
      supersededAt: p.superseded_at,
    },
    returnNote: p.return_note,
    sources: sources.results.map((s) => ({ id: s.id, title: s.title, publisher: s.publisher, status: s.status, note: s.note })),
    updatedAt: p.updated_at,
  };
}

researchStaffRoutes.get('/publications', async (c) => {
  requireStaff(c, 'research.view');
  const rows = await c.env.DB.prepare('SELECT id, slug, title, status, data_period, published_on, updated_at FROM intel_publications ORDER BY updated_at DESC LIMIT 300').all<any>();
  return c.json({ publications: rows.results.map((p) => ({ id: p.id, slug: p.slug, title: p.title, status: p.status, dataPeriod: p.data_period, publishedOn: p.published_on, updatedAt: p.updated_at })) });
});

researchStaffRoutes.get('/publications/:id', async (c) => {
  requireStaff(c, 'research.view');
  return c.json({ publication: await pubDTO(c.env.DB, await pubOf(c.env.DB, c.req.param('id'))) });
});

async function checkLinks(db: D1Database, input: z.infer<typeof pubSchema>, selfId: string | null) {
  if (input.surveyId && !(await db.prepare('SELECT 1 FROM intel_surveys WHERE id = ?').bind(input.surveyId).first())) throw new HttpError(400, 'Unknown survey');
  if (input.supersedesId) {
    if (input.supersedesId === selfId) throw new HttpError(400, 'A publication cannot supersede itself.');
    if (!(await db.prepare("SELECT 1 FROM intel_publications WHERE id = ? AND status = 'published'").bind(input.supersedesId).first())) throw new HttpError(400, 'Only a published publication can be superseded.');
  }
}

researchStaffRoutes.post('/publications', async (c) => {
  const st = requireStaff(c, 'publications.edit');
  const db = c.env.DB;
  const input = await body(c, pubSchema);
  await checkLinks(db, input, null);
  const id = newId();
  let slug = slugify(input.title).slice(0, 70);
  for (let i = 2; await db.prepare('SELECT 1 FROM intel_publications WHERE slug = ?').bind(slug).first(); i++) slug = `${slugify(input.title).slice(0, 70)}-${i}`;
  const t = now();
  await db.batch([
    db
      .prepare("INSERT INTO intel_publications (id, slug, title, summary, body, status, data_period, definitions, methodology, limitations, sample_size, survey_id, supersedes_id, prepared_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(id, slug, input.title, input.summary, input.body, input.dataPeriod, input.definitions, input.methodology, input.limitations, input.sampleSize, input.surveyId, input.supersedesId, st.userId, t, t),
    mktEventStmt(db, ev(st, { action: 'publication.created', entityType: 'publication', entityId: id, summary: `Publication drafted: ${input.title}` })),
  ]);
  return c.json({ publication: await pubDTO(db, await pubOf(db, id)) }, 201);
});

researchStaffRoutes.put('/publications/:id', async (c) => {
  const st = requireStaff(c, 'publications.edit');
  const db = c.env.DB;
  const p = await pubOf(db, c.req.param('id'));
  if (p.status !== 'draft') throw new HttpError(409, 'A publication is changed while it is a draft. Ask the reviewer to return it.');
  const input = await body(c, pubSchema);
  await checkLinks(db, input, p.id);
  await db.batch([
    db
      .prepare('UPDATE intel_publications SET title = ?, summary = ?, body = ?, data_period = ?, definitions = ?, methodology = ?, limitations = ?, sample_size = ?, survey_id = ?, supersedes_id = ?, updated_at = ? WHERE id = ?')
      .bind(input.title, input.summary, input.body, input.dataPeriod, input.definitions, input.methodology, input.limitations, input.sampleSize, input.surveyId, input.supersedesId, now(), p.id),
    mktEventStmt(db, ev(st, { action: 'publication.changed', entityType: 'publication', entityId: p.id, summary: `Publication changed: ${input.title}` })),
  ]);
  return c.json({ publication: await pubDTO(db, await pubOf(db, p.id)) });
});

researchStaffRoutes.put('/publications/:id/sources', async (c) => {
  const st = requireStaff(c, 'publications.edit');
  const db = c.env.DB;
  const p = await pubOf(db, c.req.param('id'));
  if (p.status !== 'draft') throw new HttpError(409, 'Sources are chosen while the publication is a draft.');
  const input = await body(c, z.object({ sources: z.array(z.object({ id: z.string().max(64), note: z.string().trim().max(300).default('') })).max(50) }));
  for (const s of input.sources) if (!(await db.prepare("SELECT 1 FROM intel_sources WHERE id = ? AND status <> 'retired'").bind(s.id).first())) throw new HttpError(400, 'Unknown or retired source');
  await db.batch([
    db.prepare('DELETE FROM intel_publication_sources WHERE publication_id = ?').bind(p.id),
    ...input.sources.map((s) => db.prepare('INSERT INTO intel_publication_sources (publication_id, source_id, note) VALUES (?, ?, ?)').bind(p.id, s.id, s.note)),
    mktEventStmt(db, ev(st, { action: 'publication.sources_set', entityType: 'publication', entityId: p.id, summary: `${input.sources.length} source(s) referenced by "${p.title}"` })),
  ]);
  return c.json({ publication: await pubDTO(db, await pubOf(db, p.id)) });
});

/** What a step needs before the publication moves on (empty: it may). */
async function gateProblems(db: D1Database, p: any, to: PubStatus): Promise<string[]> {
  const out: string[] = [];
  const sources = await db.prepare('SELECT s.status FROM intel_publication_sources ps JOIN intel_sources s ON s.id = ps.source_id WHERE ps.publication_id = ?').bind(p.id).all<{ status: string }>();
  const needSources = () => {
    if (!sources.results.length) out.push('Reference at least one source.');
    else if (to !== 'source_review' && sources.results.some((s) => s.status !== 'approved')) out.push('Every referenced source must be approved in the source register.');
  };
  const needMethod = () => {
    if (!p.data_period) out.push('Record the data period.');
    if (!p.definitions) out.push('Record the definitions.');
    if (!p.methodology) out.push('Record the methodology.');
    if (!p.limitations) out.push('Record the limitations.');
  };
  needSources();
  if (to === 'privacy_review' || to === 'approval' || to === 'published') needMethod();
  if ((to === 'privacy_review' || to === 'approval' || to === 'published') && p.survey_id) {
    const s = await db.prepare('SELECT status FROM intel_surveys WHERE id = ?').bind(p.survey_id).first<{ status: string }>();
    if (s?.status !== 'closed') out.push('Close the survey before its results are validated.');
    if (p.sample_size === null) out.push('Record the sample size.');
  }
  if ((to === 'approval' || to === 'published') && p.survey_id) {
    const r = parseJson<any>(p.results_json, null);
    if (!r || !r.surveyId) out.push('Validate the data first: the results are worked out at data validation.');
    else if (!resultsSafe(r)) out.push('The results show a group smaller than the survey allows.');
  }
  return out;
}

researchStaffRoutes.post('/publications/:id/advance', async (c) => {
  const db = c.env.DB;
  const p = await pubOf(db, c.req.param('id'));
  const from = p.status as PubStatus;
  const to = NEXT[from];
  if (!to) throw new HttpError(409, 'This publication has no next step.');
  const st = requireStaff(c, from === 'draft' ? 'publications.edit' : to === 'published' ? 'publications.approve' : 'publications.review');
  // Dual review: whoever prepared it never reviews, validates or approves it.
  if (from !== 'draft' && p.prepared_by === st.userId) throw new HttpError(403, 'Someone other than the person who prepared a publication reviews and approves it.', { code: 'DUAL_REVIEW' });
  const t = now();
  const stmts: D1PreparedStatement[] = [];
  // At data validation the results are worked out from the closed survey (small groups suppressed) and the sample size
  // recorded; from the privacy review on they are frozen.
  if (from === 'data_validation' && p.survey_id) {
    const s = await db.prepare('SELECT * FROM intel_surveys WHERE id = ?').bind(p.survey_id).first<SurveyRow>();
    if (s?.status !== 'closed') throw new HttpError(409, 'Close the survey before its results are validated.', { problems: ['Close the survey before its results are validated.'] });
    const r = await surveyResults(db, s, t);
    p.results_json = JSON.stringify(r);
    p.sample_size = r.respondents ?? 0;
    stmts.push(db.prepare('UPDATE intel_publications SET results_json = ?, sample_size = ? WHERE id = ?').bind(p.results_json, p.sample_size, p.id));
  }
  const problems = await gateProblems(db, p, to);
  if (problems.length) throw new HttpError(400, problems[0], { code: 'NOT_READY', problems });
  const col: Partial<Record<PubStatus, string>> = { data_validation: 'source_reviewed', privacy_review: 'data_validated', approval: 'privacy_reviewed' };
  if (to === 'published') {
    stmts.push(db.prepare("UPDATE intel_publications SET status = 'published', approved_by = ?, approved_at = ?, published_by = ?, published_at = ?, published_on = ?, return_note = '', updated_at = ? WHERE id = ? AND status = 'approval'").bind(st.userId, t, st.userId, t, today(t), t, p.id));
    if (p.supersedes_id) {
      stmts.push(db.prepare("UPDATE intel_publications SET status = 'superseded', superseded_at = ?, updated_at = ? WHERE id = ? AND status = 'published'").bind(t, t, p.supersedes_id));
      stmts.push(mktEventStmt(db, ev(st, { action: 'publication.superseded', entityType: 'publication', entityId: p.supersedes_id, summary: `Publication superseded by "${p.title}"` })));
    }
    stmts.push(auditStmt(db, { actorId: st.userId, action: 'intelligence.publication_published', targetType: 'publication', targetId: p.id, ip: clientIp(c) }));
  } else {
    const k = col[to];
    stmts.push(db.prepare(`UPDATE intel_publications SET status = ?, ${k ? `${k}_by = ?, ${k}_at = ?, ` : ''}return_note = '', updated_at = ? WHERE id = ? AND status = ?`).bind(...[to, ...(k ? [st.userId, t] : []), t, p.id, from]));
  }
  stmts.push(mktEventStmt(db, ev(st, { action: `publication.${to}`, entityType: 'publication', entityId: p.id, summary: `"${p.title}": ${from.replace('_', ' ')} done, now ${to.replace('_', ' ')}` })));
  await db.batch(stmts);
  return c.json({ publication: await pubDTO(db, await pubOf(db, p.id)) });
});

researchStaffRoutes.post('/publications/:id/return', async (c) => {
  const st = requireStaff(c, 'publications.review');
  const db = c.env.DB;
  const p = await pubOf(db, c.req.param('id'));
  if (!['source_review', 'data_validation', 'privacy_review', 'approval'].includes(p.status)) throw new HttpError(409, 'Only a publication under review can be returned.');
  const input = await body(c, z.object({ note: z.string().trim().min(3, 'Say what needs to change').max(1000) }));
  await db.batch([
    db.prepare("UPDATE intel_publications SET status = 'draft', return_note = ?, source_reviewed_by = NULL, source_reviewed_at = NULL, data_validated_by = NULL, data_validated_at = NULL, privacy_reviewed_by = NULL, privacy_reviewed_at = NULL, updated_at = ? WHERE id = ?").bind(input.note, now(), p.id),
    mktEventStmt(db, ev(st, { action: 'publication.returned', entityType: 'publication', entityId: p.id, summary: `"${p.title}" returned to draft from ${String(p.status).replace('_', ' ')}`, after: input })),
  ]);
  return c.json({ publication: await pubDTO(db, await pubOf(db, p.id)) });
});

researchStaffRoutes.post('/publications/:id/supersede', async (c) => {
  const st = requireStaff(c, 'publications.approve');
  const db = c.env.DB;
  const p = await pubOf(db, c.req.param('id'));
  if (p.status !== 'published') throw new HttpError(409, 'Only a published publication is superseded.');
  const input = await body(c, z.object({ note: z.string().trim().min(3).max(1000) }));
  const t = now();
  await db.batch([
    db.prepare("UPDATE intel_publications SET status = 'superseded', superseded_at = ?, return_note = ?, updated_at = ? WHERE id = ? AND status = 'published'").bind(t, input.note, t, p.id),
    mktEventStmt(db, ev(st, { action: 'publication.superseded', entityType: 'publication', entityId: p.id, summary: `"${p.title}" marked superseded`, after: input })),
  ]);
  return c.json({ publication: await pubDTO(db, await pubOf(db, p.id)) });
});

