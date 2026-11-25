// BIZOMAT WHS, Release W2 (the registers): a small form builder for the registers' dialogs and pages. Every field is
// named by its visible label (htmlFor), required fields say so, and the dialog is the shared Modal (it takes and returns
// focus, keeps Tab inside and closes on Escape). No inline styles (the CSP forbids them).
import { useState, type FormEvent, type ReactNode } from 'react';
import { Modal } from '../../components/ui/overlays';
import type { WhsMe } from './api';
import { options } from './common';

type Labels = Record<string, string>;

export type W2Field =
  | { key: string; label: string; type: 'text' | 'textarea' | 'date' | 'time'; required?: boolean; max?: number; hint?: string; span?: boolean }
  | { key: string; label: string; type: 'number'; required?: boolean; min?: number; max?: number; step?: number; hint?: string }
  | { key: string; label: string; type: 'select'; options: Labels; required?: boolean; blank?: string; hint?: string }
  | { key: string; label: string; type: 'checkbox'; hint?: string }
  | { key: string; label: string; type: 'person'; blank?: string; hint?: string }
  | { key: string; label: string; type: 'site'; blank?: string; required?: boolean; hint?: string };

export type W2Values = Record<string, string | boolean>;

/** The values as the API takes them: empty text becomes undefined (or null for `nullable` keys), numbers are numbers. */
/** The values a dialog started from, by the values it submits: so a text cleared on an edit is sent as cleared. */
const startedFrom = new WeakMap<W2Values, W2Values>();

export function apiValues(fields: W2Field[], v: W2Values, nullable: string[] = []): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const initial = startedFrom.get(v) ?? {};
  for (const f of fields) {
    const x = v[f.key];
    if (f.type === 'checkbox') out[f.key] = !!x;
    else if (x === '' || x === undefined) {
      if (nullable.includes(f.key)) out[f.key] = null;
      // a text that had a value and was emptied on an edit is sent empty (left out, the server would keep the old one)
      else if (x === '' && (f.type === 'text' || f.type === 'textarea') && typeof initial[f.key] === 'string' && initial[f.key] !== '') out[f.key] = '';
    } else if (f.type === 'number') out[f.key] = Number(x);
    else out[f.key] = x;
  }
  return out;
}

export function W2Fields({ idPrefix, fields, values, set, me }: { idPrefix: string; fields: W2Field[]; values: W2Values; set: (k: string, v: string | boolean) => void; me: WhsMe }) {
  return (
    <div className="form-grid">
      {fields.map((f) => {
        const id = `${idPrefix}-${f.key}`;
        const label = (
          <label htmlFor={id}>
            {f.label}
            {'required' in f && f.required ? ' (required)' : ''}
          </label>
        );
        const hint = f.hint ? <span className="small muted">{f.hint}</span> : null;
        const val = String(values[f.key] ?? '');
        if (f.type === 'checkbox')
          return (
            <label key={f.key} className="checkbox whs-check mt-field-end">
              <input id={id} type="checkbox" checked={!!values[f.key]} onChange={(e) => set(f.key, e.target.checked)} /> {f.label}
            </label>
          );
        if (f.type === 'textarea')
          return (
            <div key={f.key} className="field span-2">
              {label}
              <textarea id={id} className="textarea" rows={3} maxLength={f.max ?? 5000} value={val} onChange={(e) => set(f.key, e.target.value)} />
              {hint}
            </div>
          );
        if (f.type === 'select')
          return (
            <div key={f.key} className="field">
              {label}
              <select id={id} className="select" value={val} onChange={(e) => set(f.key, e.target.value)}>
                {f.blank !== undefined || !f.required ? <option value="">{f.blank ?? 'Choose'}</option> : null}
                {options(f.options)}
              </select>
              {hint}
            </div>
          );
        if (f.type === 'person')
          return (
            <div key={f.key} className="field">
              {label}
              <select id={id} className="select" value={val} onChange={(e) => set(f.key, e.target.value)}>
                <option value="">{f.blank ?? 'Nobody chosen'}</option>
                {me.people.map((p) => <option key={p.id} value={p.id}>{p.name}{p.id === me.user.id ? ' (you)' : ''}</option>)}
              </select>
              {hint}
            </div>
          );
        if (f.type === 'site')
          return (
            <div key={f.key} className="field">
              {label}
              <select id={id} className="select" value={val} onChange={(e) => set(f.key, e.target.value)}>
                <option value="">{f.blank ?? 'Choose a site'}</option>
                {me.sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              {hint}
            </div>
          );
        return (
          <div key={f.key} className={`field${'span' in f && f.span ? ' span-2' : ''}`}>
            {label}
            <input id={id} className="input" type={f.type === 'number' ? 'number' : f.type} value={val} min={f.type === 'number' ? f.min : undefined} max={f.type === 'number' ? f.max : undefined} step={f.type === 'number' ? (f.step ?? 'any') : undefined} maxLength={f.type === 'text' ? (f.max ?? 200) : undefined} onChange={(e) => set(f.key, e.target.value)} />
            {hint}
          </div>
        );
      })}
    </div>
  );
}

/** A dialog with a form of `fields`. `onSubmit` returns true when saved (the dialog then closes). */
export function W2FormDialog({ title, intro, fields, initial = {}, submitLabel, me, onSubmit, onClose, wide, children, ready }: { title: string; intro?: ReactNode; fields: W2Field[]; initial?: W2Values; submitLabel: string; me: WhsMe; onSubmit: (v: W2Values) => Promise<boolean>; onClose: () => void; wide?: boolean; children?: ReactNode; ready?: (v: W2Values) => boolean }) {
  const [values, setValues] = useState<W2Values>(initial);
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string | boolean) => setValues((x) => ({ ...x, [k]: v }));
  const missing = fields.some((f) => 'required' in f && f.required && !String(values[f.key] ?? '').trim());
  const ok = !missing && (ready ? ready(values) : true);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ok || busy) return;
    setBusy(true);
    try {
      startedFrom.set(values, initial);
      if (await onSubmit(values)) onClose();
    } finally {
      setBusy(false);
    }
  };
  const formId = `w2-${title.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <Modal
      wide={wide}
      title={title}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn" onClick={onClose}>Back</button>
          <button type="submit" form={formId} className="btn primary" disabled={!ok || busy}>{busy ? 'Saving…' : submitLabel}</button>
        </>
      }
    >
      <form id={formId} className="stack" onSubmit={submit}>
        {intro ? <div className="small muted">{intro}</div> : null}
        <W2Fields idPrefix={formId} fields={fields} values={values} set={set} me={me} />
        {children}
      </form>
    </Modal>
  );
}

/** "Due 12 Nov 2026 (overdue)": overdue said in words, never by colour alone. */
export function DueText({ date, overdue, none = 'Not set' }: { date: string | null | undefined; overdue?: boolean; none?: string }) {
  if (!date) return <span className="muted">{none}</span>;
  return (
    <span className={overdue ? 'badge danger' : undefined}>
      {new Date(`${date}T00:00:00Z`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}
      {overdue ? ' (overdue)' : ''}
    </span>
  );
}
