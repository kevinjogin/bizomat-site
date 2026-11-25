// Small pieces shared by the Marketplace and Intelligence screens.
import type { ReactNode } from 'react';
import { Icon } from '../../components/ui/Icon';
import type { Category } from './api';

export function CategorySelect({ id, categories, value, onChange, disabled, allowEmpty }: { id: string; categories: Category[]; value: string; onChange: (v: string) => void; disabled?: boolean; allowEmpty?: string }) {
  return (
    <select id={id} className="select" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
      {allowEmpty !== undefined ? <option value="">{allowEmpty}</option> : null}
      {categories.map((c) => (
        <optgroup key={c.id} label={c.name}>
          <option value={c.id}>{c.name} (all)</option>
          {c.children.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </optgroup>
      ))}
    </select>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return <p className="muted small mkt-notice"><Icon name="info" size={14} /> {children}</p>;
}

