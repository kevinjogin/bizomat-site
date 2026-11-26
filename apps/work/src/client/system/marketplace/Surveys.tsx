// BIZOMAT research surveys for signed-in people (/erp/surveys): voluntary, never a condition of using BIZOMAT. A person
// reads the purpose, what is collected and why, and the consent text; answers with consent; gives or withdraws the
// separate marketing consent; and withdraws their answers at any time (src/worker/intelligence/participant.ts).
import { useState } from 'react';
import { Link, Route, Routes, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage, get, post } from '../../lib/api';
import { usePageTitle } from '../../lib/hooks';
import { EmptyState, ErrorBox, Loading, PageHeader } from '../../components/ui/ui';
import { useToast } from '../../components/ui/overlays';
import '../../styles/maintenance.css';
import '../../styles/erp.css';
import '../../styles/marketplace.css';
import { Notice } from './common';
import { dateText, timeText } from './api';

export function SurveysArea() {
  usePageTitle('Research surveys');
  return (
    <div className="page crm-page">
      <PageHeader title="BIZOMAT research surveys" subtitle="Voluntary. Taking part is never a condition of using BIZOMAT, and you can withdraw your answers at any time." />
      <Routes>
        <Route index element={<SurveyList />} />
        <Route path=":id" element={<SurveyPage />} />
      </Routes>
    </div>
  );
}

function SurveyList() {
  const q = useQuery({ queryKey: ['intel', 'surveys'], queryFn: () => get<any>('/intelligence/surveys'), retry: false });
  if (q.error) return <EmptyState icon="chart" title="No surveys are open">BIZOMAT research surveys open here when there are any.</EmptyState>;
  if (!q.data) return <Loading />;
  if (!q.data.surveys.length) return <EmptyState icon="chart" title="No surveys are open">{q.data.note}</EmptyState>;
  return (
    <section className="card card-pad stack">
      <ul className="mkt-list">{q.data.surveys.map((s: any) => <li key={s.id}><Link to={`/surveys/${s.id}`}><strong>{s.title}</strong></Link> <span className="muted small">closes {dateText(s.closesOn)}{s.answered ? ', you have answered' : ''}</span><div className="small">{s.purpose}</div></li>)}</ul>
    </section>
  );
}

function SurveyPage() {
  const { id = '' } = useParams();
  const toast = useToast();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['intel', 'survey', id], queryFn: () => get<any>(`/intelligence/surveys/${id}`) });
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ['intel'] });
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const { survey: s, questions, response } = q.data;
  const answered = response && !response.withdrawnAt;
  const submit = async () => {
    try {
      await post(`/intelligence/surveys/${id}/responses`, { consent, consentVersion: s.consentVersion, marketingConsent: marketing, answers: questions.map((x: any) => ({ questionId: x.id, value: answers[x.id] ?? null })) });
      toast('Thank you. Your answers were recorded.');
      await refresh();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };
  return (
    <div className="stack">
      <section className="card card-pad stack">
        <h2 className="crm-subhead">{s.title}</h2>
        <p><strong>Why we ask</strong>: {s.purpose}</p>
        {s.dataUse ? <p><strong>How answers are used</strong>: {s.dataUse}</p> : null}
        {s.retentionDays || s.retention ? <p><strong>How long they are kept</strong>: {s.retentionDays ? `${s.retentionDays} days after the survey closes, then every answer is deleted. ` : ''}{s.retention}</p> : null}
        <Notice>Results are published only as totals of at least {s.minGroup} answers. Free-text answers are never published. Open until {dateText(s.closesOn)}.</Notice>
      </section>
      {answered ? (
        <section className="card card-pad stack">
          <p>You answered on {timeText(response.submittedAt)} (consent version {response.consentVersion}).</p>
          <div className="row wrap">
            <button className="btn ghost danger" onClick={async () => { try { const r = await post<any>(`/intelligence/surveys/${id}/withdraw`, {}); toast(r.note); await refresh(); } catch (err) { toast(errorMessage(err), 'error'); } }}>Withdraw my answers</button>
            {s.marketingQuestion ? <button className="btn" onClick={async () => { try { await post(`/intelligence/surveys/${id}/marketing`, { consent: !q.data.marketingConsent }); await refresh(); } catch (err) { toast(errorMessage(err), 'error'); } }}>{q.data.marketingConsent ? 'Stop hearing about other research' : 'Hear about other research'}</button> : null}
          </div>
        </section>
      ) : s.accepting ? (
        <section className="card card-pad stack">
          {questions.map((x: any) => (
            <div key={x.id} className="field">
              <label htmlFor={`sq-${x.id}`}>{x.text}{x.required ? ' (required)' : ''}</label>
              {x.help ? <span className="muted small">{x.help}</span> : null}
              <span className="muted small">Why we ask: {x.neededFor}</span>
              {x.kind === 'single_choice' || x.kind === 'yes_no' ? (
                <select id={`sq-${x.id}`} className="select" value={answers[x.id] ?? ''} onChange={(e) => setAnswers({ ...answers, [x.id]: e.target.value || null })}><option value="">Choose</option>{x.options.map((o: string) => <option key={o}>{o}</option>)}</select>
              ) : x.kind === 'multi_choice' ? (
                <div id={`sq-${x.id}`}>{x.options.map((o: string) => <label key={o} className="row"><input type="checkbox" checked={(answers[x.id] ?? []).includes(o)} onChange={(e) => setAnswers({ ...answers, [x.id]: e.target.checked ? [...(answers[x.id] ?? []), o] : (answers[x.id] ?? []).filter((v: string) => v !== o) })} /> {o}</label>)}</div>
              ) : x.kind === 'text' ? (
                <textarea id={`sq-${x.id}`} className="input" rows={3} maxLength={2000} value={answers[x.id] ?? ''} onChange={(e) => setAnswers({ ...answers, [x.id]: e.target.value })} />
              ) : (
                <input id={`sq-${x.id}`} className="input" type="number" min={x.min ?? undefined} max={x.max ?? undefined} value={answers[x.id] ?? ''} onChange={(e) => setAnswers({ ...answers, [x.id]: e.target.value === '' ? null : Number(e.target.value) })} />
              )}
            </div>
          ))}
          <div className="card card-pad stack">
            <p className="small">{s.consentText}</p>
            <label className="row"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I agree (consent version {s.consentVersion}).</label>
            {s.marketingQuestion ? <label className="row"><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /> {s.marketingQuestion} (optional, separate from taking part)</label> : null}
          </div>
          <div className="row"><div className="grow" /><button className="btn primary" disabled={!consent} onClick={() => void submit()}>Send my answers</button></div>
        </section>
      ) : <p className="muted">This survey is not taking answers.</p>}
    </div>
  );
}
