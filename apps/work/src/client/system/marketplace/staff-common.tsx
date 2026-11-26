// Pieces shared by the staff console's screens (StaffConsole.tsx, Research.tsx).
import type { ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage, get } from '../../lib/api';
import { ErrorBox, Loading } from '../../components/ui/ui';
import { useToast } from '../../components/ui/overlays';

const A = '/mkt-admin';

export function useStaff<T = any>(path: string, key: unknown[] = []) {
  return useQuery({ queryKey: ['mkt-admin', path, ...key], queryFn: () => get<T>(`${A}${path}`) });
}

export function Q<T>({ q, children }: { q: { data?: T; error: unknown; refetch: () => unknown }; children: (d: T) => ReactNode }) {
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  return <>{children(q.data)}</>;
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  if (!rows.length) return <p className="muted">Nothing to show.</p>;
  return (
    <div className="crm-table-scroll">
      <table className="data-table responsive">
        <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} data-label={head[j]}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function useAct() {
  const toast = useToast();
  const qc = useQueryClient();
  return async (fn: () => Promise<unknown>, done: string) => {
    try {
      await fn();
      toast(done);
      await qc.invalidateQueries({ queryKey: ['mkt-admin'] });
      return true;
    } catch (err) {
      toast(errorMessage(err), 'error');
      return false;
    }
  };
}

