// Pickers used by the maintenance forms: an asset (searched by number or name), a person and a department.
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { get } from '../../lib/api';
import { useDebounced } from '../../lib/hooks';
import { Icon } from '../../components/ui/Icon';
import { mtPath, type Asset, type MtMe, type MtRole } from './api';

export interface PickedAsset {
  id: string;
  number: string;
  name: string;
}

/**
 * The focus of a picker, kept across its two faces (the search box and the chosen item): after a choice, Keep, Change,
 * Remove or Escape, the element with the picker's id (the Change button once something is chosen, else the search box)
 * takes it once the face has changed. Moving the focus there from a script does not open the list, except after Change.
 */
export function usePickerFocus(id: string) {
  const refocus = useRef(false);
  const skipOpen = useRef(false);
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    document.getElementById(id)?.focus();
    skipOpen.current = false;
  });
  return {
    /** Call with the change that switches the face; `openList` for Change, whose search box opens its list. */
    after: (openList = false) => {
      refocus.current = true;
      skipOpen.current = !openList;
    },
    /** For the search box's onFocus: whether this focus opens the list. */
    opens: () => !skipOpen.current,
  };
}

/**
 * The arrow keys of a picker, as a combobox's are expected to work: Down in the search box moves to the first result,
 * Down and Up move between the results, and Up from the first goes back to the search box. Each result is a button, so
 * Enter or Space chooses it. Both handlers say whether they used the key.
 */
export function listArrows(inputId: string, listId: string) {
  const items = () => Array.from(document.getElementById(listId)?.querySelectorAll<HTMLElement>('button:not([disabled])') ?? []);
  return {
    input: (e: KeyboardEvent<HTMLElement>): boolean => {
      if (e.key !== 'ArrowDown' || e.altKey) return false;
      const first = items()[0];
      if (!first) return false;
      e.preventDefault();
      first.focus();
      return true;
    },
    list: (e: KeyboardEvent<HTMLElement>): boolean => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return false;
      const all = items();
      const i = all.indexOf(document.activeElement as HTMLElement);
      if (i < 0) return false;
      e.preventDefault();
      if (e.key === 'ArrowDown') all[Math.min(i + 1, all.length - 1)].focus();
      else if (i === 0) document.getElementById(inputId)?.focus();
      else all[i - 1].focus();
      return true;
    },
  };
}

/** What a picker's live region says: searching, nothing found, or how many were found. */
export function foundText(open: boolean, loading: boolean, n: number, one: string, many: string, none: string): string {
  if (!open) return '';
  if (loading) return 'Searching';
  return n ? `${n} ${n === 1 ? one : many} found` : none;
}

/**
 * Choose an asset of the company by typing part of its number, name, maker, model, serial or location. `what` names the
 * asset in the Change and Remove buttons' names ("Change parent asset (now ...)"), so they keep the field's purpose
 * where a form has more than one kind of asset.
 */
export function AssetPicker({ companyId, value, onChange, id, label = 'Asset', what = 'asset', exclude, allowNone = true }: { companyId: string; value: PickedAsset | null; onChange: (a: PickedAsset | null) => void; id: string; label?: string; what?: string; exclude?: string; allowNone?: boolean }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const term = useDebounced(q, 200);
  const focus = usePickerFocus(id);
  const list = useQuery({
    queryKey: ['mt', companyId, 'asset-pick', term],
    queryFn: () => get<{ assets: Asset[] }>(mtPath(companyId, `/assets?limit=20&q=${encodeURIComponent(term)}`)),
    enabled: open,
  });
  const results = (list.data?.assets ?? []).filter((a) => a.id !== exclude);
  const listId = `${id}-list`;
  const arrows = listArrows(id, listId);
  const close = () => {
    focus.after();
    setOpen(false);
  };
  // One region that says what the search found, on the page before its text (it keeps its place on both faces).
  const status = <p className="sr-only" role="status">{foundText(open, list.isLoading, results.length, 'asset', 'assets', 'No asset matches')}</p>;
  if (value && !open) {
    return (
      <div className="field">
        <label htmlFor={id}>{label}</label>
        {status}
        <div className="mt-picked">
          <span className="grow"><strong>{value.number}</strong> {value.name}</span>
          <button type="button" id={id} className="btn sm" aria-label={`Change ${what} (now ${value.number} ${value.name})`} onClick={() => { focus.after(true); setOpen(true); }}>Change</button>
          {allowNone ? <button type="button" className="btn ghost sm" aria-label={`Remove ${what} ${value.number} ${value.name}`} onClick={() => { focus.after(); onChange(null); }}>Remove</button> : null}
        </div>
      </div>
    );
  }
  return (
    <div className="field mt-picker">
      <label htmlFor={id}>{label}</label>
      {status}
      <div className="crm-search">
        <Icon name="search" />
        <input
          id={id}
          className="input"
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          autoComplete="off"
          placeholder="Search by asset number or name"
          value={q}
          onFocus={() => { if (focus.opens()) setOpen(true); }}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onKeyDown={(e) => { if (e.key === 'Escape' && open) { e.preventDefault(); close(); } else if (open) arrows.input(e); }}
        />
      </div>
      {open ? (
        <ul id={listId} className="mt-picker-list" aria-label="Matching assets" onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } else arrows.list(e); }}>
          {list.isLoading ? <li className="muted small crm-pad">Searching…</li> : null}
          {!list.isLoading && !results.length ? <li className="muted small crm-pad">No asset matches.</li> : null}
          {results.map((a) => (
            <li key={a.id}>
              <button type="button" onClick={() => { focus.after(); onChange({ id: a.id, number: a.number, name: a.name }); setOpen(false); setQ(''); }}>
                <strong className="mt-num">{a.number}</strong> <span className="grow">{a.name}</span>
                {a.location ? <span className="muted small">{a.location}</span> : null}
              </button>
            </li>
          ))}
          {value ? <li><button type="button" onClick={close}>Keep {value.number}</button></li> : null}
        </ul>
      ) : null}
    </div>
  );
}

/** The number and name of an asset given by id (for a filter kept in the address). */
export function useAssetLabel(companyId: string, assetId: string): PickedAsset | null {
  const q = useQuery({ queryKey: ['mt', companyId, 'asset-label', assetId], queryFn: () => get<{ asset: Asset }>(mtPath(companyId, `/assets/${encodeURIComponent(assetId)}`)), enabled: !!assetId, retry: false, staleTime: 60_000 });
  if (!assetId) return null;
  return q.data ? { id: q.data.asset.id, number: q.data.asset.number, name: q.data.asset.name } : { id: assetId, number: '…', name: '' };
}

/** A person of the company, optionally only those with a given maintenance role or higher. */
export function PersonSelect({ me, value, onChange, id, label, minRole, empty = 'Nobody' }: { me: MtMe; value: string; onChange: (v: string) => void; id: string; label: string; minRole?: MtRole; empty?: string }) {
  const rank: Record<MtRole, number> = { requester: 1, technician: 2, supervisor: 3, admin: 4 };
  const people = minRole ? me.people.filter((p) => p.role && rank[p.role] >= rank[minRole]) : me.people;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="select" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{empty}</option>
        {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
    </div>
  );
}

/** A department of a registered company (when it has any), else free text. */
export function DepartmentField({ me, id, departmentId, department, onChange }: { me: MtMe; id: string; departmentId: string; department: string; onChange: (v: { departmentId: string; department: string }) => void }) {
  if (me.departments.length) {
    return (
      <div className="field">
        <label htmlFor={id}>Department</label>
        <select id={id} className="select" value={departmentId} onChange={(e) => onChange({ departmentId: e.target.value, department: me.departments.find((d) => d.id === e.target.value)?.name ?? '' })}>
          <option value="">None</option>
          {me.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>
    );
  }
  return (
    <div className="field">
      <label htmlFor={id}>Department</label>
      <input id={id} className="input" maxLength={120} value={department} onChange={(e) => onChange({ departmentId: '', department: e.target.value })} />
    </div>
  );
}
