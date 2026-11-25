// BIZOMAT Intelligence, Phase 3 (docs/intelligence/README.md): what the participant, staff and public routes share
// about surveys. Answer validation by question type, and the results as they may be published: aggregates only, small
// groups suppressed, free text never published.
//
// No ERP, CRM or Finance data is read here or anywhere in Intelligence. Operational ERP benchmarking is not built.

import { HttpError, parseJson } from '../lib/util';

export const QUESTION_KINDS = ['single_choice', 'multi_choice', 'yes_no', 'scale', 'number', 'text'] as const;
export type QuestionKind = (typeof QUESTION_KINDS)[number];

export interface QuestionRow {
  id: string;
  survey_id: string;
  position: number;
  kind: QuestionKind;
  text: string;
  help: string;
  needed_for: string;
  required: number;
  options_json: string;
  min_value: number | null;
  max_value: number | null;
}

export interface SurveyRow {
  id: string;
  title: string;
  purpose: string;
  owner_id: string | null;
  status: 'draft' | 'open' | 'closed';
  opens_on: string;
  closes_on: string;
  consent_version: number;
  consent_text: string;
  data_use: string;
  retention: string;
  min_group: number;
  marketing_question: string;
  opened_at: number | null;
  closed_at: number | null;
  created_by: string | null;
  created_at: number;
  updated_at: number;
}

export const today = (at = Date.now()) => new Date(at).toISOString().slice(0, 10);

/** Open for answers: status open and today within its dates. */
export const acceptingAnswers = (s: SurveyRow, at = Date.now()) => s.status === 'open' && s.opens_on <= today(at) && today(at) <= s.closes_on;

export const optionsOf = (q: QuestionRow): string[] => (q.kind === 'yes_no' ? ['Yes', 'No'] : parseJson<string[]>(q.options_json, []));

export interface Answer {
  questionId: string;
  value: string | number | boolean | string[] | null;
}

/** Validates the answers against the questions; returns the rows to store (value_text, value_num). */
export function validateAnswers(questions: QuestionRow[], answers: Answer[]): { questionId: string; text: string; num: number | null }[] {
  const byId = new Map(answers.map((a) => [a.questionId, a.value]));
  for (const a of answers) if (!questions.some((q) => q.id === a.questionId)) throw new HttpError(400, 'An answer names a question that is not in this survey.', { code: 'UNKNOWN_QUESTION' });
  const out: { questionId: string; text: string; num: number | null }[] = [];
  for (const q of questions) {
    const v = byId.get(q.id);
    const empty = v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);
    if (empty) {
      if (q.required) throw new HttpError(400, `Answer the question: ${q.text}`, { code: 'ANSWER_REQUIRED', questionId: q.id });
      continue;
    }
    const bad = (msg: string): never => {
      throw new HttpError(400, `${msg}: ${q.text}`, { code: 'BAD_ANSWER', questionId: q.id });
    };
    const opts = optionsOf(q);
    switch (q.kind) {
      case 'single_choice':
      case 'yes_no': {
        const s = q.kind === 'yes_no' && typeof v === 'boolean' ? (v ? 'Yes' : 'No') : v;
        if (typeof s !== 'string' || !opts.includes(s)) bad('Choose one of the answers');
        out.push({ questionId: q.id, text: s as string, num: null });
        break;
      }
      case 'multi_choice': {
        if (!Array.isArray(v) || v.some((x) => typeof x !== 'string' || !opts.includes(x)) || new Set(v).size !== v.length) bad('Choose from the answers');
        out.push({ questionId: q.id, text: JSON.stringify(v), num: null });
        break;
      }
      case 'scale':
      case 'number': {
        const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
        if (!Number.isFinite(n)) bad('Enter a number');
        if (q.kind === 'scale' && !Number.isInteger(n)) bad('Choose a whole number on the scale');
        if (q.min_value !== null && n < q.min_value) bad(`Enter ${q.min_value} or more`);
        if (q.max_value !== null && n > q.max_value) bad(`Enter ${q.max_value} or less`);
        out.push({ questionId: q.id, text: String(n), num: n });
        break;
      }
      case 'text': {
        if (typeof v !== 'string' || v.trim().length > 2000) bad('Keep the answer under 2,000 characters');
        out.push({ questionId: q.id, text: (v as string).trim(), num: null });
        break;
      }
    }
  }
  return out;
}

export interface QuestionResult {
  questionId: string;
  text: string;
  kind: QuestionKind;
  answered: number | null;
  suppressed: boolean;
  options?: { option: string; count: number | null }[];
  mean?: number | null;
  median?: number | null;
  note?: string;
}

export interface SurveyResults {
  surveyId: string;
  minGroup: number;
  /** Respondents (withdrawn responses excluded); null when fewer than the smallest group. */
  respondents: number | null;
  suppressed: boolean;
  questions: QuestionResult[];
  computedAt: number;
}

/**
 * The results as they may be published. With fewer respondents than the survey's smallest group, nothing is shown. A
 * count of 1 to (smallest group - 1) for an answer is shown as null (suppressed); averages need the smallest group;
 * minimum and maximum are never shown (they describe one respondent); free-text answers are never published.
 */
export async function surveyResults(db: D1Database, s: SurveyRow, at = Date.now()): Promise<SurveyResults> {
  const k = s.min_group;
  const [qs, n, answers] = await Promise.all([
    db.prepare('SELECT * FROM intel_questions WHERE survey_id = ? ORDER BY position').bind(s.id).all<QuestionRow>(),
    db.prepare('SELECT COUNT(*) AS n FROM intel_responses WHERE survey_id = ? AND withdrawn_at IS NULL').bind(s.id).first<{ n: number }>(),
    db.prepare('SELECT a.question_id, a.value_text, a.value_num FROM intel_answers a JOIN intel_responses r ON r.id = a.response_id AND r.withdrawn_at IS NULL WHERE r.survey_id = ?').bind(s.id).all<{ question_id: string; value_text: string; value_num: number | null }>(),
  ]);
  const total = Number(n?.n ?? 0);
  if (total < k) return { surveyId: s.id, minGroup: k, respondents: null, suppressed: true, questions: [], computedAt: at };
  const cell = (c: number) => (c > 0 && c < k ? null : c);
  const questions: QuestionResult[] = qs.results.map((q) => {
    const mine = answers.results.filter((a) => a.question_id === q.id);
    const answered = mine.length;
    const base = { questionId: q.id, text: q.text, kind: q.kind };
    if (q.kind === 'text') return { ...base, answered: cell(answered), suppressed: true, note: 'Free-text answers are never published.' };
    if (answered < k) return { ...base, answered: null, suppressed: true, note: `Fewer than ${k} answers: not shown.` };
    if (q.kind === 'scale' || q.kind === 'number') {
      const vals = mine.map((a) => a.value_num).filter((x): x is number => x !== null).sort((x, y) => x - y);
      const mean = vals.reduce((t, x) => t + x, 0) / vals.length;
      const mid = Math.floor(vals.length / 2);
      const median = vals.length % 2 ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2;
      return { ...base, answered, suppressed: false, mean: Math.round(mean * 100) / 100, median };
    }
    const opts = optionsOf(q);
    const counts = new Map(opts.map((o) => [o, 0]));
    for (const a of mine) {
      const picked = q.kind === 'multi_choice' ? parseJson<string[]>(a.value_text, []) : [a.value_text];
      for (const p of picked) if (counts.has(p)) counts.set(p, (counts.get(p) ?? 0) + 1);
    }
    const options = opts.map((o) => ({ option: o, count: cell(counts.get(o) ?? 0) }));
    return { ...base, answered, suppressed: options.some((o) => o.count === null), options };
  });
  return { surveyId: s.id, minGroup: k, respondents: total, suppressed: false, questions, computedAt: at };
}

/** True when results show no count of a group smaller than the smallest group (the privacy review's check). */
export function resultsSafe(r: SurveyResults): boolean {
  if (r.respondents !== null && r.respondents < r.minGroup) return false;
  for (const q of r.questions) {
    if (q.kind === 'text' && q.options) return false;
    for (const o of q.options ?? []) if (o.count !== null && o.count > 0 && o.count < r.minGroup) return false;
    if (q.answered !== null && q.answered > 0 && q.answered < r.minGroup && !q.suppressed) return false;
  }
  return true;
}
