// BIZOMAT Intelligence in the staff console (/erp/mkt-admin/research): the public data source register, surveys (their
// purpose, dates, consent, questions, results and exports), the consent register and research publications with their
// review steps. Research Editors prepare; Research Approvers review and approve, never their own work. The server checks
// every step (src/worker/intelligence/staff.ts).
import { useState } from 'react';
import { NavLink, Route, Routes, useParams } from 'react-router-dom';
import { post, put } from '../../lib/api';
import { appUrl } from '../../lib/base';
import { Notice } from './common';
import { dateText, timeText } from './api';
import { Q, Table, useAct, useStaff } from './staff-common';

const R = '/mkt-admin/research';
const ask = (text: string) => (window.prompt(text) ?? '').trim();
const STEP: Record<string, string> = { draft: 'Draft', source_review: 'Source review', data_validation: 'Data validation', privacy_review: 'Privacy review', approval: 'Waiting for approval', published: 'Published', superseded: 'Superseded' };

export function ResearchArea({ can }: { can: Record<string, boolean> }) {
  const tab = (to: string, label: string, perm: string, end = false) => (can[perm] ? <NavLink to={`/mkt-admin/research${to}`} end={end} className={({ isActive }) => `tab${isActive ? ' active' : ''}`}>{label}</NavLink> : null);
  return (
    <div className="stack">
      <nav className="tabs mt-tabs" aria-label="Research sections">
        {tab('', 'Sources', 'research.view', true)}
        {tab('/surveys', 'Surveys', 'research.view')}
        {tab('/consents', 'Consent register', 'consents.view')}
        {tab('/publications', 'Publications', 'research.view')}
      </nav>
      <Notice>BIZOMAT Intelligence uses public datasets and voluntary surveys only. ERP data is never used for research or benchmarking.</Notice>
      <Routes>
        <Route index element={<Sources can={can} />} />
        <Route path="surveys" element={<Surveys can={can} />} />
        <Route path="surveys/:id" element={<SurveyDetail can={can} />} />
        <Route path="consents" element={<Consents />} />
        <Route path="publications" element={<Publications can={can} />} />
        <Route path="publications/:id" element={<PublicationDetail can={can} />} />
      </Routes>
    </div>
  );
}

const blankSource = { title: '', publisher: '', url: 'https://', datasetName: '', publishedOn: '', dataPeriod: '', licence: '', permittedUse: '', collectedOn: '', version: '', notes: '', limitations: '', geographicCoverage: '', industryCoverage: '', methodology: '' };

function Sources({ can }: { can: Record<string, boolean> }) {
  const q = useStaff('/research/sources');
  const act = useAct();
  const [f, setF] = useState(blankSource);
  const fields: [keyof typeof blankSource, string, string?][] = [['title', 'Source title'], ['publisher', 'Publisher'], ['url', 'Source address (https)'], ['datasetName', 'Dataset name'], ['publishedOn', 'Publication date', 'date'], ['dataPeriod', 'Data period'], ['licence', 'Licence'], ['permittedUse', 'Permitted use'], ['collectedOn', 'Collected on', 'date'], ['version', 'Version'], ['geographicCoverage', 'Geographic coverage'], ['industryCoverage', 'Industry coverage'], ['methodology', 'Methodology'], ['notes', 'Notes'], ['limitations', 'Limitations']];
  return (
    <div className="stack">
      <section className="card card-pad stack">
        <h2 className="crm-subhead">Public data sources</h2>
        <Q q={q}>{(d: any) => <Table head={['Source', 'Publisher', 'Licence', 'Data period', 'Version', 'Status', 'Reviewed', '']} rows={d.sources.map((s: any) => [<a key="u" href={s.url} rel="noopener noreferrer">{s.title}</a>, s.publisher, s.licence, s.dataPeriod, s.version, s.status, s.reviewedBy ? `${s.reviewedBy}, ${timeText(s.reviewedAt)}` : '', <span key="b" className="row wrap">
          {can['sources.edit'] && s.status === 'draft' ? <button className="btn sm" onClick={() => void act(() => post(`${R}/sources/${s.id}/submit`, {}), 'Submitted for review')}>Submit for review</button> : null}
          {can['sources.review'] && s.status === 'in_review' ? <><button className="btn sm primary" onClick={() => void act(() => post(`${R}/sources/${s.id}/review`, { decision: 'approved', note: ask('Review note (optional)') }), 'Approved')}>Approve</button><button className="btn sm" onClick={() => { const note = ask('What needs to change?'); if (note) void act(() => post(`${R}/sources/${s.id}/review`, { decision: 'rejected', note }), 'Returned'); }}>Return</button></> : null}
          {can['sources.review'] && s.status === 'approved' ? <button className="btn sm ghost" onClick={() => { const note = ask('Why is it retired?'); if (note) void act(() => post(`${R}/sources/${s.id}/retire`, { note }), 'Retired'); }}>Retire</button> : null}
        </span>])} />}</Q>
      </section>
      {can['sources.edit'] ? (
        <section className="card card-pad stack">
          <h2 className="crm-subhead">Register a source</h2>
          <div className="form-grid">{fields.map(([k, label, type]) => <div key={k} className={`field${k === 'notes' || k === 'limitations' || k === 'permittedUse' || k === 'methodology' ? ' mkt-span-2' : ''}`}><label htmlFor={`src-${k}`}>{label}</label><input id={`src-${k}`} type={type ?? 'text'} className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>)}</div>
          <div className="row"><div className="grow" /><button className="btn primary" onClick={async () => { if (await act(() => post(`${R}/sources`, { ...f, publishedOn: f.publishedOn || null, collectedOn: f.collectedOn || null }), 'Source registered')) setF(blankSource); }}>Register</button></div>
        </section>
      ) : null}
    </div>
  );
}

const blankSurvey = { title: '', purpose: '', opensOn: '', closesOn: '', consentText: '', dataUse: '', retention: '', retentionDays: '365', minGroup: '10', marketingQuestion: '' };

function Surveys({ can }: { can: Record<string, boolean> }) {
  const q = useStaff('/research/surveys');
  const act = useAct();
  const [f, setF] = useState(blankSurvey);
  return (
    <div className="stack">
      <section className="card card-pad stack">
        <h2 className="crm-subhead">Surveys</h2>
        <Q q={q}>{(d: any) => <Table head={['Survey', 'Owner', 'Status', 'Opens', 'Closes', 'Responses']} rows={d.surveys.map((s: any) => [<a key="a" href={appUrl(`/mkt-admin/research/surveys/${s.id}`)}>{s.title}</a>, s.owner ?? '', s.status, dateText(s.opensOn), dateText(s.closesOn), s.responses])} />}</Q>
      </section>
      {can['surveys.edit'] ? (
        <section className="card card-pad stack">
          <h2 className="crm-subhead">New survey</h2>
          <Notice>Collect only what the stated purpose needs. Taking part is voluntary and never a condition of using BIZOMAT. Marketing consent, if asked, is a separate optional question.</Notice>
          <div className="form-grid">
            <div className="field mkt-span-2"><label htmlFor="sv-title">Title</label><input id="sv-title" className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
            <div className="field mkt-span-2"><label htmlFor="sv-purpose">Purpose of the research</label><textarea id="sv-purpose" className="input" rows={2} value={f.purpose} onChange={(e) => setF({ ...f, purpose: e.target.value })} /></div>
            <div className="field"><label htmlFor="sv-open">Opens</label><input id="sv-open" type="date" className="input" value={f.opensOn} onChange={(e) => setF({ ...f, opensOn: e.target.value })} /></div>
            <div className="field"><label htmlFor="sv-close">Closes</label><input id="sv-close" type="date" className="input" value={f.closesOn} onChange={(e) => setF({ ...f, closesOn: e.target.value })} /></div>
            <div className="field mkt-span-2"><label htmlFor="sv-consent">Consent text</label><textarea id="sv-consent" className="input" rows={3} value={f.consentText} onChange={(e) => setF({ ...f, consentText: e.target.value })} /></div>
            <div className="field mkt-span-2"><label htmlFor="sv-use">How answers are used</label><input id="sv-use" className="input" value={f.dataUse} onChange={(e) => setF({ ...f, dataUse: e.target.value })} /></div>
            <div className="field"><label htmlFor="sv-ret">Retention note</label><input id="sv-ret" className="input" value={f.retention} onChange={(e) => setF({ ...f, retention: e.target.value })} /></div>
            <div className="field"><label htmlFor="sv-days">Answers kept after closing (days)</label><input id="sv-days" className="input" inputMode="numeric" value={f.retentionDays} onChange={(e) => setF({ ...f, retentionDays: e.target.value })} /><span className="small muted">30 to 1825. Then BIZOMAT deletes every response and its answers; the consent register stays.</span></div>
            <div className="field"><label htmlFor="sv-min">Smallest group shown</label><input id="sv-min" className="input" inputMode="numeric" value={f.minGroup} onChange={(e) => setF({ ...f, minGroup: e.target.value })} /></div>
            <div className="field mkt-span-2"><label htmlFor="sv-mkt">Optional marketing question (leave empty for none)</label><input id="sv-mkt" className="input" value={f.marketingQuestion} onChange={(e) => setF({ ...f, marketingQuestion: e.target.value })} /></div>
          </div>
          <div className="row"><div className="grow" /><button className="btn primary" onClick={async () => { if (await act(() => post(`${R}/surveys`, { ...f, minGroup: Number(f.minGroup), retentionDays: f.retentionDays.trim() ? Number(f.retentionDays) : null }), 'Survey drafted')) setF(blankSurvey); }}>Create draft</button></div>
        </section>
      ) : null}
    </div>
  );
}

interface QDraft { kind: string; text: string; neededFor: string; required: boolean; options: string; min: string; max: string }

function SurveyDetail({ can }: { can: Record<string, boolean> }) {
  const { id = '' } = useParams();
  const q = useStaff(`/research/surveys/${id}`);
  const res = useStaff(`/research/surveys/${id}/results`);
  const act = useAct();
  const [qs, setQs] = useState<QDraft[] | null>(null);
  return (
    <Q q={q}>
      {(d: any) => {
        const s = d.survey;
        const list: QDraft[] = qs ?? d.questions.map((x: any) => ({ kind: x.kind, text: x.text, neededFor: x.neededFor, required: x.required, options: x.options.join('\n'), min: x.min === null ? '' : String(x.min), max: x.max === null ? '' : String(x.max) }));
        const setQ = (i: number, patch: Partial<QDraft>) => setQs(list.map((x, j) => (j === i ? { ...x, ...patch } : x)));
        return (
          <div className="stack">
            <section className="card card-pad stack">
              <div className="row"><h2 className="crm-subhead grow">{s.title}</h2><span className="badge">{s.status}</span></div>
              <p>{s.purpose}</p>
              <p className="small">Owner {s.owner}. Open {dateText(s.opensOn)} to {dateText(s.closesOn)}. Consent version {s.consentVersion}. Smallest group shown {s.minGroup}. {s.responses} response(s).</p>
              <p className="small"><strong>Consent text</strong>: {s.consentText}</p>
              <p className="small"><strong>Retention</strong>: {s.answersDeletedAt ? `Answers deleted ${dateText(s.answersDeletedAt)} (${s.answersDeleted} response(s)).` : s.retentionDays ? `Answers kept ${s.retentionDays} days after the survey closes, then deleted from ${dateText(s.deleteFrom)}.` : 'Not set: the survey cannot open until it is.'}{s.retention ? ` ${s.retention}` : ''}</p>
              {can['surveys.edit'] && s.status !== 'closed' ? <div className="row wrap"><button className="btn" onClick={() => { const days = ask('How many days are the answers kept after the survey closes? (30 to 1825)'); if (days) void act(() => put(`${R}/surveys/${id}`, { title: s.title, purpose: s.purpose, opensOn: s.opensOn, closesOn: s.closesOn, consentText: s.consentText, dataUse: s.dataUse, retention: s.retention, retentionDays: Number(days), minGroup: s.minGroup, marketingQuestion: s.marketingQuestion }), 'Retention saved'); }}>Set the retention period</button></div> : null}
              {can['responses.delete'] && (s.status === 'closed' || s.closesOn < new Date().toISOString().slice(0, 10)) && s.responses > 0 ? <div className="row wrap"><button className="btn ghost danger" onClick={() => { const reason = ask('Why are the answers deleted now? (recorded)'); if (!reason) return; const confirmTitle = ask(`Type the survey's title to delete all ${s.responses} response(s): ${s.title}`); if (confirmTitle) void act(() => post(`${R}/surveys/${id}/delete-answers`, { reason, confirmTitle }), 'Answers deleted'); }}>Delete the answers now</button></div> : null}
              {can['surveys.edit'] ? <div className="row wrap">{s.status === 'draft' ? <button className="btn primary" onClick={() => void act(() => post(`${R}/surveys/${id}/open`, {}), 'Opened')}>Open the survey</button> : null}{s.status === 'open' ? <button className="btn" onClick={() => void act(() => post(`${R}/surveys/${id}/close`, {}), 'Closed')}>Close the survey</button> : null}</div> : null}
              {can['surveys.export'] ? <div className="row wrap"><a className="btn" href={appUrl(`/api${R}/surveys/${id}/export`)}>Export (de-identified CSV)</a>{can['responses.identified'] ? <a className="btn" href={appUrl(`/api${R}/surveys/${id}/export?identified=1`)}>Export identified (recorded)</a> : null}</div> : null}
            </section>
            <section className="card card-pad stack">
              <h2 className="crm-subhead">Questions</h2>
              {list.map((x, i) => (
                <div key={i} className="form-grid card card-pad">
                  <div className="field"><label htmlFor={`q-kind-${i}`}>Type</label><select id={`q-kind-${i}`} className="select" disabled={s.status !== 'draft'} value={x.kind} onChange={(e) => setQ(i, { kind: e.target.value })}>{[['single_choice', 'One choice'], ['multi_choice', 'Several choices'], ['yes_no', 'Yes or no'], ['scale', 'Scale'], ['number', 'Number'], ['text', 'Free text (never published)']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
                  <label className="row"><input type="checkbox" disabled={s.status !== 'draft'} checked={x.required} onChange={(e) => setQ(i, { required: e.target.checked })} /> Required</label>
                  <div className="field mkt-span-2"><label htmlFor={`q-text-${i}`}>Question</label><input id={`q-text-${i}`} className="input" disabled={s.status !== 'draft'} value={x.text} onChange={(e) => setQ(i, { text: e.target.value })} /></div>
                  <div className="field mkt-span-2"><label htmlFor={`q-need-${i}`}>Why the research needs it</label><input id={`q-need-${i}`} className="input" disabled={s.status !== 'draft'} value={x.neededFor} onChange={(e) => setQ(i, { neededFor: e.target.value })} /></div>
                  {x.kind === 'single_choice' || x.kind === 'multi_choice' ? <div className="field mkt-span-2"><label htmlFor={`q-opt-${i}`}>Answers (one per line)</label><textarea id={`q-opt-${i}`} className="input" rows={3} disabled={s.status !== 'draft'} value={x.options} onChange={(e) => setQ(i, { options: e.target.value })} /></div> : null}
                  {x.kind === 'scale' || x.kind === 'number' ? <><div className="field"><label htmlFor={`q-min-${i}`}>Lowest</label><input id={`q-min-${i}`} className="input" disabled={s.status !== 'draft'} value={x.min} onChange={(e) => setQ(i, { min: e.target.value })} /></div><div className="field"><label htmlFor={`q-max-${i}`}>Highest</label><input id={`q-max-${i}`} className="input" disabled={s.status !== 'draft'} value={x.max} onChange={(e) => setQ(i, { max: e.target.value })} /></div></> : null}
                </div>
              ))}
              {can['surveys.edit'] && s.status === 'draft' ? <div className="row"><button className="btn" onClick={() => setQs([...list, { kind: 'single_choice', text: '', neededFor: '', required: false, options: '', min: '', max: '' }])}>Add question</button><div className="grow" /><button className="btn primary" onClick={() => void act(() => put(`${R}/surveys/${id}/questions`, { questions: list.map((x) => ({ kind: x.kind, text: x.text, neededFor: x.neededFor, required: x.required, options: x.options.split('\n').map((o) => o.trim()).filter(Boolean), min: x.min === '' ? null : Number(x.min), max: x.max === '' ? null : Number(x.max) })) }), 'Questions saved')}>Save questions</button></div> : null}
            </section>
            <section className="card card-pad stack">
              <h2 className="crm-subhead">Results (as they may be published)</h2>
              <Q q={res}>{(r: any) => r.results.suppressed && r.results.respondents === null ? <p className="muted">Fewer than {r.results.minGroup} responses: nothing is shown.</p> : <ul className="mkt-list">{r.results.questions.map((x: any) => <li key={x.questionId}><strong>{x.text}</strong> {x.note ? <span className="muted small">{x.note}</span> : null}{x.options ? <div className="small">{x.options.map((o: any) => `${o.option}: ${o.count === null ? `fewer than ${r.results.minGroup}` : o.count}`).join('. ')}</div> : null}{x.mean !== undefined ? <div className="small">Average {x.mean}, median {x.median}, from {x.answered} answers</div> : null}</li>)}</ul>}</Q>
            </section>
          </div>
        );
      }}
    </Q>
  );
}

function Consents() {
  const q = useStaff('/research/consents');
  return (
    <section className="card card-pad stack">
      <h2 className="crm-subhead">Consent register</h2>
      <Notice>Every consent given and withdrawn, by survey, kind and consent version. It cannot be changed.</Notice>
      <Q q={q}>{(d: any) => <Table head={['When', 'Survey', 'Person', 'Kind', 'Action', 'Version']} rows={d.consents.map((k: any) => [timeText(k.at), k.survey, `${k.name ?? 'Deleted account'} ${k.email ?? ''}`, k.kind, k.action, k.consentVersion])} />}</Q>
    </section>
  );
}

type PubForm = Record<'title' | 'summary' | 'body' | 'dataPeriod' | 'definitions' | 'methodology' | 'limitations' | 'sampleSize' | 'surveyId' | 'supersedesId', string>;

function Publications({ can }: { can: Record<string, boolean> }) {
  const q = useStaff('/research/publications');
  const act = useAct();
  const [title, setTitle] = useState('');
  return (
    <section className="card card-pad stack">
      <h2 className="crm-subhead">Publications</h2>
      <Notice>Draft, source review, data validation, privacy review, approval, published, superseded. Nothing is released without approved sources and a methodology, and whoever prepared it never approves it.</Notice>
      <Q q={q}>{(d: any) => <Table head={['Publication', 'Step', 'Data period', 'Published']} rows={d.publications.map((p: any) => [<a key="a" href={appUrl(`/mkt-admin/research/publications/${p.id}`)}>{p.title}</a>, STEP[p.status] ?? p.status, p.dataPeriod, dateText(p.publishedOn)])} />}</Q>
      {can['publications.edit'] ? <div className="row"><input aria-label="Title" className="input grow" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title of a new publication" /><button className="btn primary" onClick={async () => { if (await act(() => post(`${R}/publications`, { title }), 'Drafted')) setTitle(''); }}>Draft</button></div> : null}
    </section>
  );
}

function PublicationDetail({ can }: { can: Record<string, boolean> }) {
  const { id = '' } = useParams();
  const q = useStaff(`/research/publications/${id}`);
  const sources = useStaff('/research/sources');
  const surveys = useStaff('/research/surveys');
  const act = useAct();
  const [f, setF] = useState<PubForm | null>(null);
  const [picked, setPicked] = useState<string[] | null>(null);
  return (
    <Q q={q}>
      {(d: any) => {
        const p = d.publication;
        const form = f ?? { title: p.title, summary: p.summary, body: p.body, dataPeriod: p.dataPeriod, definitions: p.definitions, methodology: p.methodology, limitations: p.limitations, sampleSize: p.sampleSize === null ? '' : String(p.sampleSize), surveyId: p.surveyId ?? '', supersedesId: p.supersedesId ?? '' };
        const chosen = picked ?? p.sources.map((s: any) => s.id);
        const draft = p.status === 'draft' && can['publications.edit'];
        const text = (k: keyof PubForm, label: string, rows = 0) => <div className="field mkt-span-2"><label htmlFor={`pb-${k}`}>{label}</label>{rows ? <textarea id={`pb-${k}`} className="input" rows={rows} disabled={!draft} value={form[k]} onChange={(e) => setF({ ...form, [k]: e.target.value })} /> : <input id={`pb-${k}`} className="input" disabled={!draft} value={form[k]} onChange={(e) => setF({ ...form, [k]: e.target.value })} />}</div>;
        return (
          <div className="stack">
            <section className="card card-pad stack">
              <div className="row"><h2 className="crm-subhead grow">{p.title}</h2><span className="badge">{STEP[p.status]}</span></div>
              {p.returnNote ? <p><strong>Returned</strong>: {p.returnNote}</p> : null}
              <p className="small">Prepared by {p.steps.preparedBy ?? ''}. {p.steps.sourceReviewedBy ? `Sources reviewed by ${p.steps.sourceReviewedBy}. ` : ''}{p.steps.dataValidatedBy ? `Data validated by ${p.steps.dataValidatedBy}. ` : ''}{p.steps.privacyReviewedBy ? `Privacy reviewed by ${p.steps.privacyReviewedBy}. ` : ''}{p.steps.approvedBy ? `Approved by ${p.steps.approvedBy}, published ${dateText(p.publishedOn)}.` : ''}</p>
              <div className="row wrap">
                {p.status === 'draft' && can['publications.edit'] ? <button className="btn primary" onClick={() => void act(() => post(`${R}/publications/${id}/advance`, {}), 'Sent for source review')}>Send for review</button> : null}
                {['source_review', 'data_validation', 'privacy_review'].includes(p.status) && can['publications.review'] ? <button className="btn primary" onClick={() => void act(() => post(`${R}/publications/${id}/advance`, {}), 'Step done')}>Complete {STEP[p.status].toLowerCase()}</button> : null}
                {p.status === 'approval' && can['publications.approve'] ? <button className="btn primary" onClick={() => void act(() => post(`${R}/publications/${id}/advance`, {}), 'Approved and published')}>Approve and publish</button> : null}
                {['source_review', 'data_validation', 'privacy_review', 'approval'].includes(p.status) && can['publications.review'] ? <button className="btn" onClick={() => { const note = ask('What needs to change?'); if (note) void act(() => post(`${R}/publications/${id}/return`, { note }), 'Returned to draft'); }}>Return to draft</button> : null}
                {p.status === 'published' && can['publications.approve'] ? <button className="btn ghost" onClick={() => { const note = ask('Why is it superseded?'); if (note) void act(() => post(`${R}/publications/${id}/supersede`, { note }), 'Superseded'); }}>Mark superseded</button> : null}
              </div>
            </section>
            <section className="card card-pad stack">
              <h2 className="crm-subhead">Content and method</h2>
              <div className="form-grid">
                {text('title', 'Title')}
                {text('summary', 'Summary', 2)}
                {text('body', 'Text', 6)}
                {text('dataPeriod', 'Data period')}
                {text('definitions', 'Definitions', 3)}
                {text('methodology', 'Methodology', 4)}
                {text('limitations', 'Limitations', 3)}
                <div className="field"><label htmlFor="pb-survey">Survey (optional)</label><select id="pb-survey" className="select" disabled={!draft} value={form.surveyId} onChange={(e) => setF({ ...form, surveyId: e.target.value })}><option value="">None</option>{(surveys.data as any)?.surveys.map((s: any) => <option key={s.id} value={s.id}>{s.title}</option>)}</select></div>
                <div className="field"><label htmlFor="pb-size">Sample size</label><input id="pb-size" className="input" disabled={!draft || !!form.surveyId} value={form.sampleSize} onChange={(e) => setF({ ...form, sampleSize: e.target.value })} /><span className="muted small">With a survey, worked out at data validation.</span></div>
              </div>
              {draft ? <div className="row"><div className="grow" /><button className="btn primary" onClick={() => void act(() => put(`${R}/publications/${id}`, { ...form, sampleSize: form.sampleSize ? Number(form.sampleSize) : null, surveyId: form.surveyId || null, supersedesId: form.supersedesId || null }), 'Saved')}>Save</button></div> : null}
            </section>
            <section className="card card-pad stack">
              <h2 className="crm-subhead">Source references</h2>
              {draft ? (
                <>
                  <ul className="mkt-list">{((sources.data as any)?.sources ?? []).filter((s: any) => s.status !== 'retired').map((s: any) => <li key={s.id}><label className="row"><input type="checkbox" checked={chosen.includes(s.id)} onChange={(e) => setPicked(e.target.checked ? [...chosen, s.id] : chosen.filter((x: string) => x !== s.id))} /> {s.title} <span className="muted small">{s.publisher}, {s.status}</span></label></li>)}</ul>
                  <div className="row"><div className="grow" /><button className="btn" onClick={() => void act(() => put(`${R}/publications/${id}/sources`, { sources: chosen.map((x: string) => ({ id: x })) }), 'Sources saved')}>Save sources</button></div>
                </>
              ) : <ul className="mkt-list">{p.sources.map((s: any) => <li key={s.id}>{s.title} <span className="muted small">{s.publisher}, {s.status}</span></li>)}</ul>}
            </section>
          </div>
        );
      }}
    </Q>
  );
}
