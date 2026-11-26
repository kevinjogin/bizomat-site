// BIZOMAT Intelligence, Phase 3 (src/worker/intelligence; docs/intelligence/README.md): the source register and its
// review, surveys with consent and its versions, answers validated by type, withdrawal, marketing consent apart from
// taking part, exports by role, identified responses for Research Approvers only, results with small groups suppressed,
// and the publication workflow that releases nothing without sources and methodology, approved by someone else.
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { raw, signup } from './helpers';
import { runSurveyRetention } from '../src/worker/intelligence/retention';
import { flag, marketplaceOn, staff, type Staff } from './marketplace-helpers';
import surveysSrc from '../src/worker/intelligence/surveys.ts?raw';
import participantSrc from '../src/worker/intelligence/participant.ts?raw';
import publicSrc from '../src/worker/intelligence/public.ts?raw';
import staffSrc from '../src/worker/intelligence/staff.ts?raw';

const R = '/api/mkt-admin/research';
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

const sourceBody = (extra: Record<string, unknown> = {}) => ({
  title: 'Australian Industry, 2024-25',
  publisher: 'Australian Bureau of Statistics',
  url: 'https://www.abs.gov.au/statistics/industry/industry-overview/australian-industry',
  datasetName: 'Australian Industry',
  publishedOn: '2026-05-29',
  dataPeriod: '2024-25 financial year',
  licence: 'Creative Commons Attribution 4.0 International',
  permittedUse: 'Reuse with attribution',
  collectedOn: '2026-11-20',
  version: '2024-25',
  limitations: 'Estimates; small industries have higher relative standard errors.',
  ...extra,
});

async function approvedSource(editor: Staff, approver: Staff) {
  const s = (await editor.json('POST', `${R}/sources`, sourceBody())).source;
  await editor.json('POST', `${R}/sources/${s.id}/submit`, {});
  await approver.json('POST', `${R}/sources/${s.id}/review`, { decision: 'approved', note: 'Licence checked' });
  return s.id as string;
}

async function openSurvey(editor: Staff, minGroup = 5, retentionDays: number | null = 365) {
  const s = (
    await editor.json('POST', `${R}/surveys`, {
      title: 'Manufacturing lead times 2026',
      purpose: 'To publish typical lead times for machined parts, so buyers and suppliers can plan.',
      opensOn: day(0),
      closesOn: day(30),
      consentText: 'I agree that BIZOMAT may use my answers for this research and publish them only as totals of at least the minimum group size.',
      dataUse: 'Answers are combined; no business is named.',
      retention: 'Answers are deleted 12 months after publication.',
      retentionDays,
      minGroup,
      marketingQuestion: 'Tell me about other BIZOMAT research (optional).',
    })
  ).survey;
  await editor.json('PUT', `${R}/surveys/${s.id}/questions`, {
    questions: [
      { kind: 'single_choice', text: 'Your main sector', neededFor: 'To group results by sector', required: true, options: ['Machining', 'Fabrication'] },
      { kind: 'number', text: 'Typical lead time in days', neededFor: 'The figure being published', required: true, min: 0, max: 365 },
      { kind: 'scale', text: 'How hard is it to find suppliers?', neededFor: 'Context for the lead time', min: 1, max: 5 },
      { kind: 'text', text: 'Anything else?', neededFor: 'Context only, never published' },
    ],
  });
  await editor.json('POST', `${R}/surveys/${s.id}/open`, {});
  const full = await editor.json('GET', `${R}/surveys/${s.id}`);
  return { id: s.id as string, q: full.questions as any[] };
}

const answers = (q: any[], sector: string, days: number, scale = 3) => [
  { questionId: q[0].id, value: sector },
  { questionId: q[1].id, value: days },
  { questionId: q[2].id, value: scale },
  { questionId: q[3].id, value: 'PRIVATE-FREE-TEXT' },
];

describe('the public data source register', () => {
  it('records a source with its licence, and is reviewed by someone other than the person who registered it', async () => {
    await marketplaceOn();
    const editor = await staff('Src Editor', ['research_editor']);
    const approver = await staff('Src Approver', ['research_approver']);
    const auditor = await staff('Src Auditor', ['auditor']);
    expect((await editor.req('POST', `${R}/sources`, sourceBody({ url: 'http://insecure.example.com' }))).status).toBe(400);
    expect((await editor.req('POST', `${R}/sources`, sourceBody({ licence: '' }))).status).toBe(400);
    expect((await auditor.req('POST', `${R}/sources`, sourceBody())).status).toBe(403);
    const s = (await editor.json('POST', `${R}/sources`, sourceBody())).source;
    expect(s).toMatchObject({ status: 'draft', licence: 'Creative Commons Attribution 4.0 International', version: '2024-25', collectedOn: '2026-11-20' });
    await editor.json('POST', `${R}/sources/${s.id}/submit`, {});
    expect((await editor.req('POST', `${R}/sources/${s.id}/review`, { decision: 'approved' })).status).toBe(403);
    // an approver who registered it does not review their own either
    const both = await staff('Src Both', ['research_editor', 'research_approver']);
    const own = (await both.json('POST', `${R}/sources`, sourceBody({ title: 'Own source' }))).source;
    await both.json('POST', `${R}/sources/${own.id}/submit`, {});
    const self = await both.req('POST', `${R}/sources/${own.id}/review`, { decision: 'approved' });
    expect(self.status).toBe(403);
    expect(((await self.json()) as any).details.code).toBe('DUAL_REVIEW');
    expect((await approver.req('POST', `${R}/sources/${s.id}/review`, { decision: 'rejected' })).status).toBe(400);
    const done = (await approver.json('POST', `${R}/sources/${s.id}/review`, { decision: 'approved', note: 'Licence allows reuse' })).source;
    expect(done).toMatchObject({ status: 'approved', reviewedBy: 'Src Approver' });
    expect((await auditor.json('GET', `${R}/sources`)).sources.some((x: any) => x.id === s.id)).toBe(true);
  });
});

describe('surveys and consent', () => {
  it('collects consented, validated answers; marketing consent is separate; withdrawal deletes answers; the register keeps the consent history', async () => {
    await marketplaceOn();
    const editor = await staff('Sv Editor', ['research_editor']);
    const { id, q } = await openSurvey(editor);
    const p = await signup('Sv Participant');
    const s = await p.json('GET', `/api/intelligence/surveys/${id}`);
    expect(s.survey).toMatchObject({ consentVersion: 1, accepting: true });
    expect(s.questions.map((x: any) => x.neededFor)).toEqual(['To group results by sector', 'The figure being published', 'Context for the lead time', 'Context only, never published']);
    // consent is required, and must be to the current version
    expect((await p.req('POST', `/api/intelligence/surveys/${id}/responses`, { consentVersion: 1, answers: answers(q, 'Machining', 10) })).status).toBe(400);
    expect((await p.req('POST', `/api/intelligence/surveys/${id}/responses`, { consent: true, consentVersion: 2, answers: answers(q, 'Machining', 10) })).status).toBe(409);
    // validation by type
    const bad = async (a: any[]) => (await p.req('POST', `/api/intelligence/surveys/${id}/responses`, { consent: true, consentVersion: 1, answers: a })).status;
    expect(await bad([{ questionId: q[1].id, value: 10 }])).toBe(400); // required choice missing
    expect(await bad(answers(q, 'Plumbing', 10))).toBe(400);
    expect(await bad(answers(q, 'Machining', 400))).toBe(400);
    expect(await bad(answers(q, 'Machining', 10, 9))).toBe(400);
    expect(await bad([...answers(q, 'Machining', 10), { questionId: 'not-a-question', value: 'x' }])).toBe(400);
    // answering does not need marketing consent; it is recorded apart
    await p.json('POST', `/api/intelligence/surveys/${id}/responses`, { consent: true, consentVersion: 1, answers: answers(q, 'Machining', 10) });
    expect((await p.req('POST', `/api/intelligence/surveys/${id}/responses`, { consent: true, consentVersion: 1, answers: answers(q, 'Machining', 10) })).status).toBe(409);
    let reg = await env.DB.prepare('SELECT kind, action, consent_version FROM intel_consents WHERE survey_id = ? AND user_id = ? ORDER BY created_at, rowid').bind(id, p.userId).all<any>();
    expect(reg.results).toEqual([{ kind: 'participation', action: 'given', consent_version: 1 }]);
    await p.json('POST', `/api/intelligence/surveys/${id}/marketing`, { consent: true });
    await p.json('POST', `/api/intelligence/surveys/${id}/marketing`, { consent: false });
    // withdrawal deletes the answers and keeps the record that consent was given and withdrawn
    const w = await p.json('POST', `/api/intelligence/surveys/${id}/withdraw`, {});
    expect(w.withdrawnAt).toBeTruthy();
    const left = await env.DB.prepare('SELECT COUNT(*) AS n FROM intel_answers a JOIN intel_responses r ON r.id = a.response_id WHERE r.survey_id = ? AND r.user_id = ?').bind(id, p.userId).first<any>();
    expect(Number(left.n)).toBe(0);
    reg = await env.DB.prepare('SELECT kind, action FROM intel_consents WHERE survey_id = ? AND user_id = ? ORDER BY created_at, rowid').bind(id, p.userId).all<any>();
    expect(reg.results.map((r) => `${r.kind}:${r.action}`)).toEqual(['participation:given', 'marketing:given', 'marketing:withdrawn', 'participation:withdrawn']);
    await expect(env.DB.prepare("UPDATE intel_consents SET action = 'given' WHERE survey_id = ?").bind(id).run()).rejects.toThrow(/append-only/);
    // a changed consent text makes a new version; answering again uses it
    await editor.json('PUT', `${R}/surveys/${id}`, { title: 'Manufacturing lead times 2026', purpose: 'To publish typical lead times for machined parts, so buyers and suppliers can plan.', opensOn: day(0), closesOn: day(30), consentText: 'Version two of the consent text, with the same purpose and limits.', dataUse: 'Answers are combined; no business is named.', retention: 'Answers are deleted 12 months after publication.', retentionDays: 365, minGroup: 5, marketingQuestion: 'Tell me about other BIZOMAT research (optional).' });
    expect((await p.req('POST', `/api/intelligence/surveys/${id}/responses`, { consent: true, consentVersion: 1, answers: answers(q, 'Machining', 12) })).status).toBe(409);
    await p.json('POST', `/api/intelligence/surveys/${id}/responses`, { consent: true, consentVersion: 2, answers: answers(q, 'Machining', 12) });
    // closing stops answers
    await editor.json('POST', `${R}/surveys/${id}/close`, {});
    const late = await signup('Sv Late');
    expect((await late.req('POST', `/api/intelligence/surveys/${id}/responses`, { consent: true, consentVersion: 2, answers: answers(q, 'Machining', 5) })).status).toBe(409);
    // surveys are off while the switch is: participation is never needed for anything else
    await flag('intelligence_enabled', 'off');
    expect((await p.req('GET', '/api/intelligence/surveys')).status).toBe(404);
    expect((await p.req('GET', '/api/auth/me')).status).toBe(200);
    await flag('intelligence_enabled', 'on');
  });

  it('keeps identified responses for Research Approvers with a fresh re-authentication, and exports by role', async () => {
    await marketplaceOn();
    const editor = await staff('Id Editor', ['research_editor']);
    const approver = await staff('Id Approver', ['research_approver']);
    const auditor = await staff('Id Auditor', ['auditor']);
    const madmin = await staff('Id Madmin', ['marketplace_admin']);
    const { id, q } = await openSurvey(editor);
    const p = await signup('Id Participant');
    await p.json('POST', `/api/intelligence/surveys/${id}/responses`, { consent: true, consentVersion: 1, answers: answers(q, 'Fabrication', 7) });
    for (const who of [editor, auditor, madmin]) expect((await who.req('GET', `${R}/surveys/${id}/responses`)).status).toBe(403);
    const needReauth = await approver.req('GET', `${R}/surveys/${id}/responses`);
    expect(needReauth.status).toBe(403);
    expect(((await needReauth.json()) as any).details.code).toBe('REAUTH_REQUIRED');
    await approver.reauth();
    const idr = await approver.json('GET', `${R}/surveys/${id}/responses`);
    expect(idr.responses[0]).toMatchObject({ email: p.email.toLowerCase() });
    // the de-identified export never carries names, emails or free text
    const csv = await (await editor.req('GET', `${R}/surveys/${id}/export`)).text();
    expect(csv).toContain('Typical lead time in days');
    expect(csv).not.toContain(p.email.toLowerCase());
    expect(csv).not.toContain('PRIVATE-FREE-TEXT');
    expect((await editor.req('GET', `${R}/surveys/${id}/export?identified=1`)).status).toBe(403);
    expect((await auditor.req('GET', `${R}/surveys/${id}/export`)).status).toBe(403);
    const full = await (await approver.req('GET', `${R}/surveys/${id}/export?identified=1`)).text();
    expect(full).toContain(p.email.toLowerCase());
    const logged = await env.DB.prepare("SELECT action FROM audit_log WHERE target_id = ? AND action LIKE 'intelligence.%' ORDER BY created_at").bind(id).all<any>();
    expect(logged.results.map((r) => r.action)).toEqual(expect.arrayContaining(['intelligence.identified_responses_viewed', 'intelligence.export', 'intelligence.identified_export']));
    // the consent register: approvers and auditors only
    expect((await auditor.json('GET', `${R}/consents?survey=${id}`)).consents.length).toBe(1);
    expect((await editor.req('GET', `${R}/consents?survey=${id}`)).status).toBe(403);
    // a participant never reaches the console
    expect((await p.req('GET', `${R}/surveys/${id}/results`)).status).toBe(404);
  });
});

describe('survey retention (Phase 6)', () => {
  it('opens a survey only with a retention period in days, and shows participants when their answers are deleted', async () => {
    await marketplaceOn();
    const editor = await staff('Rt Editor', ['research_editor']);
    expect((await editor.req('POST', `${R}/surveys`, { title: 'Too short', purpose: 'A purpose that is long enough to pass.', opensOn: day(0), closesOn: day(10), consentText: 'Consent text that is long enough here.', retentionDays: 10 })).status).toBe(400);
    expect((await editor.req('POST', `${R}/surveys`, { title: 'Too long', purpose: 'A purpose that is long enough to pass.', opensOn: day(0), closesOn: day(10), consentText: 'Consent text that is long enough here.', retentionDays: 4000 })).status).toBe(400);
    const s = (await editor.json('POST', `${R}/surveys`, { title: 'No retention yet', purpose: 'A purpose that is long enough to pass.', opensOn: day(0), closesOn: day(10), consentText: 'Consent text that is long enough here.' })).survey;
    expect(s).toMatchObject({ retentionDays: null, deleteFrom: null });
    await editor.json('PUT', `${R}/surveys/${s.id}/questions`, { questions: [{ kind: 'yes_no', text: 'Do you machine parts?', neededFor: 'The figure being published', required: true }] });
    const refused = await editor.req('POST', `${R}/surveys/${s.id}/open`, {});
    expect(refused.status).toBe(400);
    expect(((await refused.json()) as any).details.code).toBe('RETENTION_REQUIRED');
    const { id } = await openSurvey(editor, 5, 90);
    const p = await signup('Rt Participant');
    const view = await p.json('GET', `/api/intelligence/surveys/${id}`);
    expect(view.survey).toMatchObject({ retentionDays: 90, deleteFrom: day(30 + 91) });
  });

  it('deletes every response and answer once the period has passed, keeps the consent register, and records it', async () => {
    await marketplaceOn();
    const editor = await staff('Rt2 Editor', ['research_editor']);
    const { id, q } = await openSurvey(editor, 5, 30);
    for (const n of ['A', 'B']) {
      const p = await signup(`Rt2 Participant ${n}`);
      await p.json('POST', `/api/intelligence/surveys/${id}/responses`, { consent: true, consentVersion: 1, answers: answers(q, 'Machining', 10) });
    }
    const count = async (sql: string) => Number((await env.DB.prepare(sql).bind(id).first<any>()).n);
    const answersLeft = () => count('SELECT COUNT(*) AS n FROM intel_answers a JOIN intel_responses r ON r.id = a.response_id WHERE r.survey_id = ?');
    expect(await answersLeft()).toBe(8);
    // still open, and later still within the period: nothing is deleted
    expect(await runSurveyRetention(env.DB)).toBe(0);
    await env.DB.prepare("UPDATE intel_surveys SET opens_on = ?, closes_on = ? WHERE id = ?").bind(day(-60), day(-20), id).run();
    expect(await runSurveyRetention(env.DB)).toBe(0);
    expect(await answersLeft()).toBe(8);
    // closed 31 days ago with a 30-day period: deleted on the next run
    await env.DB.prepare("UPDATE intel_surveys SET opens_on = ?, closes_on = ? WHERE id = ?").bind(day(-90), day(-31), id).run();
    expect(await runSurveyRetention(env.DB)).toBe(1);
    expect(await answersLeft()).toBe(0);
    expect(await count('SELECT COUNT(*) AS n FROM intel_responses WHERE survey_id = ?')).toBe(0);
    expect(await count("SELECT COUNT(*) AS n FROM intel_consents WHERE survey_id = ? AND kind = 'participation' AND action = 'given'")).toBe(2);
    const sv = (await editor.json('GET', `${R}/surveys/${id}`)).survey;
    expect(sv).toMatchObject({ status: 'closed', answersDeleted: 2 });
    expect(sv.answersDeletedAt).toBeTruthy();
    const line = await env.DB.prepare("SELECT actor_kind, summary FROM mkt_events WHERE entity_id = ? AND action = 'survey.answers_deleted'").bind(id).first<any>();
    expect(line.actor_kind).toBe('system');
    expect(line.summary).toMatch(/2 response\(s\).*retention period of 30 days/);
    // a second run does nothing
    expect(await runSurveyRetention(env.DB)).toBe(0);
  });

  it('lets only a research approver delete a closed survey’s answers early, with a reason and the title typed', async () => {
    await marketplaceOn();
    const editor = await staff('Rt3 Editor', ['research_editor']);
    const approver = await staff('Rt3 Approver', ['research_approver']);
    const auditor = await staff('Rt3 Auditor', ['auditor']);
    const { id, q } = await openSurvey(editor, 5, 365);
    const p = await signup('Rt3 Participant');
    await p.json('POST', `/api/intelligence/surveys/${id}/responses`, { consent: true, consentVersion: 1, answers: answers(q, 'Fabrication', 20) });
    const body = { reason: 'The research question was withdrawn', confirmTitle: 'Manufacturing lead times 2026' };
    for (const who of [editor, auditor]) expect((await who.req('POST', `${R}/surveys/${id}/delete-answers`, body)).status).toBe(403);
    const open = await approver.req('POST', `${R}/surveys/${id}/delete-answers`, body);
    expect(open.status).toBe(409);
    await editor.json('POST', `${R}/surveys/${id}/close`, {});
    expect((await approver.req('POST', `${R}/surveys/${id}/delete-answers`, { ...body, confirmTitle: 'wrong' })).status).toBe(400);
    expect((await approver.req('POST', `${R}/surveys/${id}/delete-answers`, { ...body, reason: '' })).status).toBe(400);
    const done = await approver.json('POST', `${R}/surveys/${id}/delete-answers`, body);
    expect(done.deleted).toBe(1);
    expect(done.survey.answersDeleted).toBe(1);
    const left = await env.DB.prepare('SELECT COUNT(*) AS n FROM intel_responses WHERE survey_id = ?').bind(id).first<any>();
    expect(Number(left.n)).toBe(0);
    const line = await env.DB.prepare("SELECT actor_name, summary FROM mkt_events WHERE entity_id = ? AND action = 'survey.answers_deleted'").bind(id).first<any>();
    expect(line.actor_name).toBe('Rt3 Approver');
    expect(line.summary).toContain('The research question was withdrawn');
    // the participant sees no answer of theirs any more
    const mine = await p.json('GET', `/api/intelligence/surveys`);
    expect(mine.surveys.some((x: any) => x.id === id)).toBe(false);
  });
});

describe('results and publications', () => {
  it('suppresses small groups and never publishes free text', async () => {
    await marketplaceOn();
    const editor = await staff('Res Editor', ['research_editor']);
    const { id, q } = await openSurvey(editor, 5);
    for (let i = 0; i < 4; i++) {
      const p = await signup(`Res P${i}`);
      await p.json('POST', `/api/intelligence/surveys/${id}/responses`, { consent: true, consentVersion: 1, answers: answers(q, 'Machining', 10 + i) });
    }
    let r = (await editor.json('GET', `${R}/surveys/${id}/results`)).results;
    expect(r).toMatchObject({ suppressed: true, respondents: null, questions: [] });
    for (let i = 4; i < 7; i++) {
      const p = await signup(`Res P${i}`);
      await p.json('POST', `/api/intelligence/surveys/${id}/responses`, { consent: true, consentVersion: 1, answers: answers(q, i === 6 ? 'Fabrication' : 'Machining', 10 + i) });
    }
    r = (await editor.json('GET', `${R}/surveys/${id}/results`)).results;
    expect(r.respondents).toBe(7);
    const sector = r.questions.find((x: any) => x.kind === 'single_choice');
    expect(sector.options).toEqual([{ option: 'Machining', count: 6 }, { option: 'Fabrication', count: null }]);
    expect(sector.suppressed).toBe(true);
    const days = r.questions.find((x: any) => x.kind === 'number');
    expect(days).toMatchObject({ answered: 7, mean: 13, median: 13 });
    expect(days.min).toBeUndefined();
    const text = r.questions.find((x: any) => x.kind === 'text');
    expect(text.suppressed).toBe(true);
    expect(JSON.stringify(r)).not.toContain('PRIVATE-FREE-TEXT');
  });

  it('goes draft, source review, data validation, privacy review, approval, published, superseded; never without sources and methodology, never approved by its preparer', async () => {
    await marketplaceOn();
    const editor = await staff('Pub Editor', ['research_editor']);
    const approver = await staff('Pub Approver', ['research_approver']);
    const auditor = await staff('Pub Auditor', ['auditor']);
    const { id: surveyId, q } = await openSurvey(editor, 5);
    for (let i = 0; i < 5; i++) {
      const p = await signup(`Pub P${i}`);
      await p.json('POST', `/api/intelligence/surveys/${surveyId}/responses`, { consent: true, consentVersion: 1, answers: answers(q, 'Machining', 20 + i) });
    }
    const pending = (await editor.json('POST', `${R}/sources`, sourceBody({ title: 'Pending source' }))).source;
    const sourceId = await approvedSource(editor, approver);
    const pub = (await editor.json('POST', `${R}/publications`, { title: 'Lead times for machined parts, 2026', summary: 'Typical lead times reported by suppliers.', surveyId })).publication;
    expect((await auditor.req('POST', `${R}/publications`, { title: 'Nope' })).status).toBe(403);
    // no source: cannot leave the draft
    const noSrc = await editor.req('POST', `${R}/publications/${pub.id}/advance`, {});
    expect(noSrc.status).toBe(400);
    expect(((await noSrc.json()) as any).details.problems).toContain('Reference at least one source.');
    await editor.json('PUT', `${R}/publications/${pub.id}/sources`, { sources: [{ id: sourceId, note: 'Industry context' }, { id: pending.id }] });
    await editor.json('POST', `${R}/publications/${pub.id}/advance`, {});
    // the preparer cannot review it; the source review needs every source approved
    expect((await editor.req('POST', `${R}/publications/${pub.id}/advance`, {})).status).toBe(403);
    const unapproved = await approver.req('POST', `${R}/publications/${pub.id}/advance`, {});
    expect(unapproved.status).toBe(400);
    expect(((await unapproved.json()) as any).details.problems).toContain('Every referenced source must be approved in the source register.');
    // returned to draft to fix it
    await approver.json('POST', `${R}/publications/${pub.id}/return`, { note: 'Remove the pending source' });
    await editor.json('PUT', `${R}/publications/${pub.id}/sources`, { sources: [{ id: sourceId }] });
    await editor.json('POST', `${R}/publications/${pub.id}/advance`, {});
    await approver.json('POST', `${R}/publications/${pub.id}/advance`, {}); // source review done -> data validation
    // data validation needs the methodology record and a closed survey
    const noMethod = await approver.req('POST', `${R}/publications/${pub.id}/advance`, {});
    expect(noMethod.status).toBe(409);
    await editor.json('POST', `${R}/surveys/${surveyId}/close`, {});
    const stillNoMethod = await approver.req('POST', `${R}/publications/${pub.id}/advance`, {});
    expect(((await stillNoMethod.json()) as any).details.problems).toEqual(expect.arrayContaining(['Record the methodology.', 'Record the definitions.']));
    await approver.json('POST', `${R}/publications/${pub.id}/return`, { note: 'Add the methodology' });
    await editor.json('PUT', `${R}/publications/${pub.id}`, {
      title: 'Lead times for machined parts, 2026',
      summary: 'Typical lead times reported by suppliers.',
      surveyId,
      dataPeriod: 'November 2026',
      definitions: 'Lead time: days from order to dispatch.',
      methodology: 'Voluntary survey of suppliers; answers combined; groups under five suppressed.',
      limitations: 'Self-reported; not a random sample.',
      body: 'Most suppliers quoted between 20 and 24 days.',
    });
    await editor.json('POST', `${R}/publications/${pub.id}/advance`, {});
    await approver.json('POST', `${R}/publications/${pub.id}/advance`, {}); // -> data validation
    const validated = (await approver.json('POST', `${R}/publications/${pub.id}/advance`, {})).publication; // -> privacy review, results frozen
    expect(validated).toMatchObject({ status: 'privacy_review', sampleSize: 5 });
    expect(validated.results.respondents).toBe(5);
    await approver.json('POST', `${R}/publications/${pub.id}/advance`, {}); // -> approval
    // not public before it is approved
    expect((await raw('GET', `/api/intelligence-public/publications/${pub.slug}`)).status).toBe(404);
    expect((await editor.req('POST', `${R}/publications/${pub.id}/advance`, {})).status).toBe(403);
    const published = (await approver.json('POST', `${R}/publications/${pub.id}/advance`, {})).publication;
    expect(published.status).toBe('published');
    expect(published.steps).toMatchObject({ preparedBy: 'Pub Editor', approvedBy: 'Pub Approver', privacyReviewedBy: 'Pub Approver' });
    // the database refuses a published row without methodology or an approver
    await expect(env.DB.prepare("UPDATE intel_publications SET methodology = '' WHERE id = ?").bind(pub.id).run()).rejects.toThrow();
    // public: the publication and its sources, no answers and no people
    const res = await raw('GET', `/api/intelligence-public/publications/${pub.slug}`);
    const body = (await res.json()) as any;
    expect(body.publication).toMatchObject({ title: 'Lead times for machined parts, 2026', methodology: expect.stringContaining('Voluntary survey'), sampleSize: 5, dataPeriod: 'November 2026' });
    expect(body.sources).toEqual([expect.objectContaining({ publisher: 'Australian Bureau of Statistics', licence: 'Creative Commons Attribution 4.0 International' })]);
    expect(JSON.stringify(body)).not.toMatch(/PRIVATE-FREE-TEXT|@example\.com/);
    expect(((await (await raw('GET', '/api/intelligence-public/publications')).json()) as any).publications.map((p: any) => p.slug)).toContain(pub.slug);
    // a new edition supersedes it on publication
    const v2 = (await editor.json('POST', `${R}/publications`, { title: 'Lead times for machined parts, 2026 (revised)', supersedesId: pub.id, dataPeriod: 'November 2026', definitions: 'As before.', methodology: 'As before, with late answers.', limitations: 'Self-reported.' })).publication;
    await editor.json('PUT', `${R}/publications/${v2.id}/sources`, { sources: [{ id: sourceId }] });
    await editor.json('POST', `${R}/publications/${v2.id}/advance`, {});
    for (let i = 0; i < 4; i++) await approver.json('POST', `${R}/publications/${v2.id}/advance`, {});
    const old = (await (await raw('GET', `/api/intelligence-public/publications/${pub.slug}`)).json()) as any;
    expect(old.publication).toMatchObject({ superseded: true, supersededBy: { slug: v2.slug } });
    // the public pages close with the switch
    await flag('intelligence_public', 'off');
    expect((await raw('GET', '/api/intelligence-public/publications')).status).toBe(404);
    await flag('intelligence_public', 'on');
  });
});

describe('no ERP data in research', () => {
  it('reads no ERP, CRM or Finance table anywhere in Intelligence', async () => {
    const files: Record<string, string> = { surveysSrc, participantSrc, publicSrc, staffSrc };
    for (const [name, src] of Object.entries(files)) expect(src, name).not.toMatch(/\b(?:FROM|JOIN)\s+(erp_|fin_|crm_|mt_|whs_|billing_)/);
  });
});
