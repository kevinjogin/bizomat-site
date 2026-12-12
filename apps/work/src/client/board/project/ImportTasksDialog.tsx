// Import tasks into a board: paste the answer of an AI assistant (Claude, ChatGPT) or upload a file (.md, .txt, .csv,
// .tsv, .json). The text is read on this screen (shared/task-import.ts) and shown before anything is made; the server
// makes the tasks, their subtasks, new groups for phases, milestones, owners, dates and statuses (POST /boards/:id/import).
import { useMemo, useRef, useState } from 'react';
import { errorMessage, post } from '../../lib/api';
import { Icon } from '../../components/ui/Icon';
import { Modal, useToast } from '../../components/ui/overlays';
import { AI_PROMPT, groupsOf, parseTasks, type ImportTask } from '../../../shared/task-import';
import type { BoardBundle } from '../../../shared/types';
import '../../styles/project.css';

const FORMAT_LABELS = { table: 'a Markdown table', csv: 'a CSV table', json: 'JSON', outline: 'a list', empty: '' } as const;
const EXAMPLE = `## Design
- Site survey (Owner: Kevin, due 2026-12-16)
  - Book site access
  - Take photos
- Milestone: Design approved by the client (2026-12-20)

## Installation
- Install pump from 2027-01-05 to 2027-01-09 @Sam`;

interface Result {
  tasks: number;
  subtasks: number;
  milestones: number;
  groups: string[];
  notes: string[];
}

export function ImportTasksDialog({ bundle, onClose, onDone, initialText = '' }: { bundle: BoardBundle; onClose: () => void; onDone: () => void; initialText?: string }) {
  const toast = useToast();
  const [text, setText] = useState(initialText);
  const [fileName, setFileName] = useState<string | null>(null);
  const [skip, setSkip] = useState<Set<number>>(new Set());
  const [groupId, setGroupId] = useState(bundle.groups[0]?.id ?? '');
  const [newGroups, setNewGroups] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const plan = useMemo(() => parseTasks(text), [text]);
  const chosen = plan.tasks.filter((_, i) => !skip.has(i));
  const groups = useMemo(() => groupsOf(plan.tasks.map((t, i) => ({ ...t, _i: i }) as ImportTask & { _i: number })), [plan.tasks]);
  const existing = new Set(bundle.groups.map((g) => g.name.trim().toLowerCase()));
  const willMake = newGroups ? [...new Set(chosen.map((t) => t.group?.trim()).filter((g): g is string => !!g && !existing.has(g.toLowerCase())))] : [];
  const counts = { subtasks: chosen.reduce((n, t) => n + t.subtasks.length, 0), milestones: chosen.filter((t) => t.milestone).length };

  const load = (f: File | undefined) => {
    if (!f) return;
    if (f.size > 2_000_000) return setError('That file is larger than 2 MB: split it, or paste the part you need.');
    setError(null);
    const r = new FileReader();
    r.onload = () => {
      setText(String(r.result ?? ''));
      setFileName(f.name);
      setSkip(new Set());
    };
    r.onerror = () => setError('That file could not be read.');
    r.readAsText(f);
  };

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(AI_PROMPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError('Copying is blocked in this browser: select the instructions below and copy them.');
    }
  };

  const submit = async () => {
    if (!chosen.length) return;
    setBusy(true);
    setError(null);
    try {
      const res = await post<Result>(`/boards/${bundle.board.id}/import`, { tasks: chosen, groupId: groupId || undefined, newGroups });
      setResult(res);
      toast(`${res.tasks} task${res.tasks === 1 ? '' : 's'} imported`);
      onDone();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (result) {
    return (
      <Modal title="Tasks imported" onClose={onClose} footer={<button type="button" className="btn primary" onClick={onClose}>Done</button>}>
        <div className="imp-done">
          <span className="imp-done-icon" aria-hidden="true"><Icon name="check" size={20} /></span>
          <p>
            <strong>{result.tasks} task{result.tasks === 1 ? '' : 's'}</strong>
            {result.subtasks ? `, ${result.subtasks} subtask${result.subtasks === 1 ? '' : 's'}` : ''}
            {result.milestones ? ` and ${result.milestones} milestone${result.milestones === 1 ? '' : 's'}` : ''} added to {bundle.board.name}.
            {result.groups.length ? ` New group${result.groups.length === 1 ? '' : 's'}: ${result.groups.join(', ')}.` : ''}
          </p>
        </div>
        {result.notes.length ? (
          <div className="imp-notes" role="note">
            <h3>Worth checking</h3>
            <ul>{result.notes.map((n) => <li key={n}>{n}</li>)}</ul>
          </div>
        ) : null}
      </Modal>
    );
  }

  return (
    <Modal
      title="Import tasks"
      wide
      onClose={onClose}
      footer={
        <>
          <span className="imp-foot-note">{chosen.length ? `${chosen.length} task${chosen.length === 1 ? '' : 's'}${counts.subtasks ? `, ${counts.subtasks} subtasks` : ''}${counts.milestones ? `, ${counts.milestones} milestones` : ''}` : ''}</span>
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="button" className="btn primary" disabled={busy || !chosen.length} onClick={() => void submit()}>
            {busy ? 'Importing…' : chosen.length ? `Import ${chosen.length} task${chosen.length === 1 ? '' : 's'}` : 'Import'}
          </button>
        </>
      }
    >
      <div className="imp">
        <div className="imp-source">
          <div className="imp-source-head">
            <label htmlFor="imp-text" className="label">Paste the tasks</label>
            <div className="imp-source-actions">
              <input ref={fileRef} type="file" className="sr-only" accept=".csv,.tsv,.txt,.md,.markdown,.json,text/plain,text/csv,text/markdown,application/json" aria-label="Upload a file of tasks" onChange={(e) => { load(e.target.files?.[0]); e.target.value = ''; }} />
              <button type="button" className="btn sm" onClick={() => fileRef.current?.click()}><Icon name="upload" size={14} /> Upload a file</button>
              {text ? <button type="button" className="btn ghost sm" onClick={() => { setText(''); setFileName(null); setSkip(new Set()); }}>Clear</button> : null}
            </div>
          </div>
          <textarea
            id="imp-text"
            className="textarea imp-text"
            value={text}
            spellCheck={false}
            placeholder={`Paste a table or a list from Claude, ChatGPT or a spreadsheet, for example:\n\n${EXAMPLE}`}
            onChange={(e) => { setText(e.target.value); setFileName(null); setSkip(new Set()); }}
          />
          <p className="hint imp-hint">{fileName ? <><Icon name="file" size={12} /> {fileName}. </> : null}Markdown tables, lists, CSV, tab-separated text from a spreadsheet and JSON are read. Up to 500 tasks at a time.</p>
          <details className="imp-prompt">
            <summary><Icon name="bolt" size={14} /> Getting the tasks from Claude or ChatGPT</summary>
            <p>Ask the assistant for the project's tasks, then add these instructions so its answer pastes straight in:</p>
            <pre>{AI_PROMPT}</pre>
            <button type="button" className="btn sm" onClick={() => void copyPrompt()}><Icon name={copied ? 'check' : 'copy'} size={14} /> {copied ? 'Copied' : 'Copy the instructions'}</button>
          </details>
        </div>

        <div className="imp-preview" aria-live="polite">
          {!plan.tasks.length ? (
            <div className="imp-empty">
              <Icon name="list" size={22} />
              <p>{text.trim() ? 'No tasks were found in this text. Use one task per line or bullet, or a table with a Task column.' : 'What you paste appears here, so you can check it before anything is added.'}</p>
            </div>
          ) : (
            <>
              <div className="imp-summary">
                Read as {FORMAT_LABELS[plan.format]}: <strong>{plan.tasks.length} task{plan.tasks.length === 1 ? '' : 's'}</strong> in {groups.length} group{groups.length === 1 ? '' : 's'}.
                {skip.size ? ` ${skip.size} left out.` : ''}
              </div>
              {plan.warnings.length ? <ul className="imp-warn">{plan.warnings.slice(0, 8).map((w) => <li key={w}><Icon name="alert" size={12} /> {w}</li>)}</ul> : null}
              <div className="imp-table-wrap">
                <table className="imp-table">
                  <thead>
                    <tr>
                      <th scope="col" className="c-check">
                        <input type="checkbox" aria-label="Include every task" checked={skip.size === 0} onChange={(e) => setSkip(e.target.checked ? new Set() : new Set(plan.tasks.map((_, i) => i)))} />
                      </th>
                      <th scope="col">Task</th>
                      <th scope="col" className="c-owner">Owner</th>
                      <th scope="col" className="c-date">Start</th>
                      <th scope="col" className="c-date">Due</th>
                    </tr>
                  </thead>
                  {groups.map((g) => (
                    <tbody key={g.name ?? '(none)'}>
                      <tr className="imp-group">
                        <th scope="colgroup" colSpan={5}>
                          {g.name ?? 'No group'}
                          {g.name && newGroups && !existing.has(g.name.trim().toLowerCase()) ? <span className="badge accent">New group</span> : null}
                          {!g.name || !newGroups ? <span className="imp-into">into {bundle.groups.find((x) => x.id === groupId)?.name ?? 'the first group'}</span> : null}
                        </th>
                      </tr>
                      {(g.tasks as (ImportTask & { _i: number })[]).map((t) => (
                        <tr key={t._i} className={skip.has(t._i) ? 'off' : ''}>
                          <td className="c-check">
                            <input type="checkbox" aria-label={`Include ${t.name}`} checked={!skip.has(t._i)} onChange={() => setSkip((s) => { const n = new Set(s); if (n.has(t._i)) n.delete(t._i); else n.add(t._i); return n; })} />
                          </td>
                          <td className="c-task">
                            <span className="imp-name">{t.milestone ? <span className="ms-diamond" title="Milestone" aria-label="Milestone" /> : null}{t.name}</span>
                            {t.description ? <span className="imp-desc">{t.description}</span> : null}
                            {t.subtasks.length ? <span className="imp-subs"><Icon name="subitem" size={12} /> {t.subtasks.length} subtask{t.subtasks.length === 1 ? '' : 's'}: {t.subtasks.slice(0, 3).join('; ')}{t.subtasks.length > 3 ? '…' : ''}</span> : null}
                            {t.status ? <span className="imp-status">{t.status}</span> : null}
                          </td>
                          <td className="c-owner">{t.owner}</td>
                          <td className="c-date">{t.start ?? ''}</td>
                          <td className="c-date">{t.due ?? ''}</td>
                        </tr>
                      ))}
                    </tbody>
                  ))}
                </table>
              </div>
              <div className="imp-options">
                <label className="imp-check">
                  <input type="checkbox" checked={newGroups} onChange={(e) => setNewGroups(e.target.checked)} />
                  Put tasks in groups by their phase{willMake.length ? ` (adds ${willMake.length} new group${willMake.length === 1 ? '' : 's'})` : ''}
                </label>
                <label className="imp-into-select">
                  <span>Tasks with no group go to</span>
                  <select className="select sm" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
                    {bundle.groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                  </select>
                </label>
              </div>
            </>
          )}
          {error ? <p className="po-error" role="alert">{error}</p> : null}
        </div>
      </div>
    </Modal>
  );
}
