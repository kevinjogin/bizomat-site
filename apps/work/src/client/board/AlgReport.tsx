import { useRef, useState } from 'react';
import { todayIn } from '../../shared/dates';
import { ALG_SECTIONS, ALG_LABELS, type AlgSection, algCategoryColumns, namedAlgCategoryColumns } from '../../shared/alg-report';
import type { BoardDTO, ColumnDTO } from '../../shared/types';
import { errorMessage, postForBlob } from '../lib/api';
import { Field } from '../components/ui/ui';

const formats = { docx: 'Word', pdf: 'PDF', xlsx: 'Excel', html: 'HTML', csv: 'Delivery CSV' };
type Format = keyof typeof formats;

export function AlgReport({ board, columns, timezone, initialMonth }: { board: BoardDTO; columns: ColumnDTO[]; timezone: string; initialMonth: string }) {
  const [mode, setMode] = useState('month');
  const [month, setMonth] = useState(initialMonth);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [sections, select] = useState<AlgSection[]>([...ALG_SECTIONS]);
  const [summary, setSummary] = useState('');
  const [decisions, setDecisions] = useState('');
  const [nextPriorities, setPriorities] = useState('');
  const [categoryColumnId, setCategoryColumnId] = useState('');
  const [preview, setPreview] = useState<{ html: string; print: boolean; categoryMessage: string } | null>(null);
  const categories = algCategoryColumns(columns);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const frame = useRef<HTMLIFrameElement>(null);
  const today = todayIn(timezone);
  const valid = mode === 'month' ? !!month && month <= today.slice(0, 7) : !!start && start <= end && end <= today;

  async function generate(format: Format, action: 'download' | 'preview' | 'print' = 'download') {
    setBusy(true);
    setError('');
    try {
      const period = mode === 'month' ? { mode, month } : { mode, start, end };
      const blob = await postForBlob('/boards/' + board.id + '/reports/alg-executive', { period, timezone, format, sections, categoryColumnId: categoryColumnId || undefined, commentary: { summary, decisions, nextPriorities } });
      if (action !== 'download') {
        const html = await blob.text();
        if (action === 'print' && html === preview?.html) frame.current?.contentWindow?.print();
        else {
          const info = new DOMParser().parseFromString(html, 'text/html').documentElement.dataset;
          const field = info.algCategoryField;
          const taskCount = Number(info.algTaskCount);
          const categorised = Number(info.algCategorised);
          const categoryMessage = field
            ? `Grouped using ${field}. ${categorised} of ${taskCount} tasks have a category.`
            : taskCount ? 'No category field was detected. Select the board column that holds your categories.' : '';
          setPreview({ html, print: action === 'print', categoryMessage });
        }
      }
      else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'ALG-Operation-Excellence-' + board.name + '-' + (mode === 'month' ? month : start + '-to-' + end) + '.' + format;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (e) { setError(errorMessage(e)); }
    finally { setBusy(false); }
  }

  return <div className="report-layout">
    <fieldset className="report-config" disabled={busy} onChange={() => setPreview(null)}>
      <h3>Operation Excellence</h3>
      <p>Alchin Long Group</p>
      <Field label="Project" htmlFor="alg-project"><input id="alg-project" className="input" value={board.name} readOnly /></Field>
      <Field label="Category field" htmlFor="alg-category-field" hint={namedAlgCategoryColumns(columns).length ? undefined : 'Choose the board column that holds your categories.'}>
        <select id="alg-category-field" className="select" value={categoryColumnId} onChange={e => setCategoryColumnId(e.target.value)}>
          <option value="">Detect category field automatically</option>
          {categories.map(column => <option key={column.id} value={column.id}>{column.title}</option>)}
        </select>
      </Field>
      <Field label="Reporting period" htmlFor="alg-reporting-period"><select id="alg-reporting-period" className="select" value={mode} onChange={e => setMode(e.target.value)}><option value="month">Calendar month</option><option value="range">Date range</option></select></Field>
      {mode === 'month' ? <Field label="Month" htmlFor="alg-month"><input id="alg-month" type="month" className="input" value={month} max={today.slice(0, 7)} onChange={e => setMonth(e.target.value)} /></Field> : <>
        <Field label="Start date" htmlFor="alg-start-date"><input id="alg-start-date" type="date" className="input" value={start} max={end || today} onChange={e => setStart(e.target.value)} /></Field>
        <Field label="End date" htmlFor="alg-end-date"><input id="alg-end-date" type="date" className="input" value={end} min={start} max={today} onChange={e => setEnd(e.target.value)} /></Field>
      </>}
      <h3>Sections to share</h3>
      <div className="check-grid">{ALG_SECTIONS.map(key => (
        <label key={key} className="checkbox"><input type="checkbox" checked={sections.includes(key)} onChange={e => {
          select(e.target.checked ? [...sections, key] : sections.filter(k => k !== key));
          setPreview(null);
        }} /> {ALG_LABELS[key]}</label>
      ))}</div>
      <Field hint="Up to 240 characters per note." label="Executive summary" htmlFor="alg-executive-summary"><textarea id="alg-executive-summary" className="textarea" maxLength={240} value={summary} onChange={e => setSummary(e.target.value)} /></Field>
      <Field label="Decisions required" htmlFor="alg-decisions-required-from-the-executive-team"><textarea id="alg-decisions-required-from-the-executive-team" className="textarea" maxLength={240} value={decisions} onChange={e => setDecisions(e.target.value)} /></Field>
      <Field label="Next period priorities" htmlFor="alg-next-period-priorities"><textarea id="alg-next-period-priorities" className="textarea" maxLength={240} value={nextPriorities} onChange={e => setPriorities(e.target.value)} /></Field>
    </fieldset>
    <div className="report-preview">
      <div className="report-preview-bar row wrap">
        <button className="btn primary" disabled={busy || !valid || !sections.length} onClick={() => generate('html', 'preview')}>Preview</button>
        {preview && <button className="btn" disabled={busy} onClick={() => generate('html', 'print')}>Print</button>}
        {(Object.keys(formats) as Format[]).map(f => <button key={f} className="btn" disabled={busy || !valid || !sections.length} onClick={() => generate(f)}>{formats[f]}</button>)}
      </div>
      {busy && <p role="status">Generating report…</p>}
      {error && <p className="error-box" role="alert">{error}</p>}
      {preview?.categoryMessage && <p className="small muted" role="status">{preview.categoryMessage}</p>}
      {preview && <iframe ref={frame} className="report-frame" title="ALG executive report preview" sandbox="allow-same-origin allow-modals" srcDoc={preview.html} onLoad={() => { if (preview.print) frame.current?.contentWindow?.print(); }} />}
    </div>
  </div>;
}
