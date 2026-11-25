// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, sections 3 F 3 and 7), stream A: the settings
// of the registers, on the WHS settings page: the register intervals (whole months, each pre-filled with BIZOMAT's
// suggestion and its Not verified reference: a due date is the company's own setting, never a legal deadline), which
// site each Inventory warehouse is at (for the chemicals register), and the company's own code lists (none seeded).
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { get, patch, post, put } from '../../lib/api';
import { ErrorBox, Loading } from '../../components/ui/ui';
import { Icon } from '../../components/ui/Icon';
import { whsPath, type WhsMe } from './api';
import { Section, useWhsAct } from './common';
import { W2FormDialog } from './w2-forms';

interface View { intervals: Record<string, { months: number; suggested: number; label: string; source: string }>; warehouses: { id: string; code: string; name: string; siteId: string | null }[]; sites: { id: string; name: string }[]; can: { manage: boolean } }

export function RegisterSettings({ companyId, me }: { companyId: string; me: WhsMe }) {
  const q = useQuery({ queryKey: ['whs', companyId, 'register-settings'], queryFn: () => get<View>(whsPath(companyId, '/settings/registers')) });
  const codes = useQuery({ queryKey: ['whs', companyId, 'code-lists'], queryFn: () => get<{ lists: Record<string, string>; codes: { id: string; list: string; code: string; label: string; archived: boolean }[] }>(whsPath(companyId, '/code-lists')) });
  const act = useWhsAct(companyId);
  const [dialog, setDialog] = useState<'' | 'intervals' | 'code'>('');
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const d = q.data;
  return (
    <>
      <Section title="Register intervals" actions={d.can.manage ? <button type="button" className="btn sm" onClick={() => setDialog('intervals')}><Icon name="edit" size={14} /> Change</button> : undefined}>
        <p className="small muted">The company’s own settings, used for what is due. They are not legal deadlines.</p>
        <table className="data-table responsive">
          <thead><tr><th scope="col">Interval</th><th scope="col">Months</th><th scope="col">BIZOMAT’s suggestion, and where it comes from</th></tr></thead>
          <tbody>{Object.entries(d.intervals).map(([k, x]) => <tr key={k}><td data-label="Interval">{x.label}</td><td data-label="Months">{x.months}</td><td data-label="Suggestion">{x.suggested}: {x.source}</td></tr>)}</tbody>
        </table>
      </Section>
      <Section title="Which site each warehouse is at">
        <p className="small muted">Stock held at a warehouse’s locations counts under that site in the hazardous chemicals register.</p>
        {d.warehouses.length ? (
          <ul className="erp-list">
            {d.warehouses.map((w) => (
              <li key={w.id} className="row wrap">
                <label htmlFor={`wh-${w.id}`} className="grow">{w.code} {w.name}</label>
                <select id={`wh-${w.id}`} className="select" disabled={!d.can.manage} value={w.siteId ?? ''} onChange={(e) => void act(() => put(whsPath(companyId, `/warehouse-sites/${w.id}`), { siteId: e.target.value || null }), 'Saved')}>
                  <option value="">At no site</option>
                  {d.sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </li>
            ))}
          </ul>
        ) : <p className="muted small">No Inventory warehouses.</p>}
      </Section>
      <Section title="Code lists for injury coding" actions={d.can.manage ? <button type="button" className="btn sm" onClick={() => setDialog('code')}><Icon name="plus" size={14} /> Add a code</button> : undefined}>
        <p className="small muted">BIZOMAT seeds no codes: enter the ones your company uses. Codes are archived, never deleted.</p>
        {codes.data?.codes.length ? (
          <ul className="erp-list">
            {codes.data.codes.map((c) => (
              <li key={c.id} className="row wrap">
                <span className="small muted">{codes.data!.lists[c.list]}</span><strong>{c.code}</strong><span className="grow">{c.label}{c.archived ? ' (archived)' : ''}</span>
                {d.can.manage ? <button type="button" className="btn sm" aria-label={`${c.archived ? 'Restore' : 'Archive'} code ${c.code}`} onClick={() => void act(() => patch(whsPath(companyId, `/code-lists/${c.id}`), { archived: !c.archived }), c.archived ? 'Restored' : 'Archived')}>{c.archived ? 'Restore' : 'Archive'}</button> : null}
              </li>
            ))}
          </ul>
        ) : <p className="muted small">No codes.</p>}
      </Section>
      {dialog === 'intervals' ? <W2FormDialog wide title="Register intervals" me={me} submitLabel="Save" initial={Object.fromEntries(Object.entries(d.intervals).map(([k, x]) => [k, String(x.months)]))} fields={Object.entries(d.intervals).map(([k, x]) => ({ key: k, label: `${x.label} (months)`, type: 'number' as const, min: 1, max: 120, step: 1, required: true }))} onSubmit={async (v) => !!(await act(() => put(whsPath(companyId, '/settings/registers'), Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Number(x)]))), 'Intervals saved'))} onClose={() => setDialog('')} /> : null}
      {dialog === 'code' && codes.data ? <W2FormDialog title="Add a code" me={me} submitLabel="Add" fields={[{ key: 'list', label: 'List', type: 'select', options: codes.data.lists, required: true }, { key: 'code', label: 'Code', type: 'text', required: true, max: 20 }, { key: 'label', label: 'Label', type: 'text', required: true }]} onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, '/code-lists'), v), 'Code added'))} onClose={() => setDialog('')} /> : null}
    </>
  );
}
