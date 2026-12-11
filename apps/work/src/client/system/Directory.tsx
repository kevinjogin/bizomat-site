// Customers and suppliers: every organisation a company deals with, once (one app, stage 2; owner, 11 Dec 2026). A CRM
// company and the Finance contact it is billed as are one row; a suggested match of the same name is linked with one
// click, or all at once. New customers are made in Sales and CRM and in Finance together, linked; new suppliers in
// Finance. Every write goes through the area's own API and permissions (src/worker/company/links.ts).
import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage, get, post } from '../lib/api';
import { usePageTitle } from '../lib/hooks';
import { formatMoney } from '../../shared/crm/money';
import { Icon } from '../components/ui/Icon';
import { EmptyState, ErrorBox, Loading, PageHeader } from '../components/ui/ui';
import { Modal, useToast } from '../components/ui/overlays';

interface Entry {
  key: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  roles: string[];
  crm: { id: string; openDeals: number } | null;
  finance: { id: string; kind: string; owed: number; owing: number } | null;
  suggestion: { side: 'crm' | 'finance'; id: string; name: string } | null;
}
interface Dir {
  company: { id: string; name: string };
  tools: { crm: string | null; finance: string | null };
  currency: string;
  can: { createCustomer: boolean; createSupplier: boolean; link: boolean };
  entries: Entry[];
}

const ROLE_WORDS: Record<string, string> = { customer: 'Customer', supplier: 'Supplier', prospect: 'Prospect', both: 'Customer and supplier' };
type Filter = 'all' | 'customer' | 'supplier' | 'prospect' | 'unlinked';

export function Directory({ companyId }: { companyId: string }) {
  usePageTitle('Customers and suppliers');
  const key = ['directory', companyId];
  const q = useQuery({ queryKey: key, queryFn: () => get<Dir>(`/company/links/directory/${encodeURIComponent(companyId)}`) });
  const qc = useQueryClient();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [adding, setAdding] = useState<'customer' | 'supplier' | null>(null);
  const [busy, setBusy] = useState(false);
  const rows = useMemo(() => {
    const s = search.trim().toLowerCase();
    return (q.data?.entries ?? []).filter((e) => {
      if (s && !`${e.name} ${e.email} ${e.phone}`.toLowerCase().includes(s)) return false;
      if (filter === 'unlinked') return !!q.data?.tools.crm && !!q.data?.tools.finance && !(e.crm && e.finance);
      if (filter !== 'all') return e.roles.includes(filter);
      return true;
    });
  }, [q.data, search, filter]);
  if (q.error) return <div className="page"><ErrorBox error={q.error} retry={() => q.refetch()} /></div>;
  if (!q.data) return <Loading />;
  const d = q.data;
  const money = (v: number) => formatMoney(v, d.currency);
  const matches = d.entries.filter((e) => e.suggestion).length;
  const both = !!(d.tools.crm && d.tools.finance);
  const refresh = () => qc.invalidateQueries({ queryKey: key });
  const link = async (e: Entry) => {
    setBusy(true);
    try {
      await post(`/company/links/crm/${encodeURIComponent(d.tools.crm!)}/companies/${encodeURIComponent(e.crm!.id)}/customer`, { finContactId: e.suggestion!.id });
      toast(`${e.name} is now one record`);
      await refresh();
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };
  const linkAll = async () => {
    setBusy(true);
    try {
      const r = await post<{ linked: number }>(`/company/links/directory/${encodeURIComponent(companyId)}/match`, {});
      toast(`${r.linked} matched by name and joined`);
      await refresh();
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="page crm-page">
      <PageHeader
        title="Customers and suppliers"
        subtitle={`Everyone ${d.company.name} deals with, once: their sales, invoices and bills together.`}
        actions={
          <>
            {d.can.createSupplier ? <button className="btn" onClick={() => setAdding('supplier')}><Icon name="plus" /> New supplier</button> : null}
            {d.can.createCustomer ? <button className="btn primary" onClick={() => setAdding('customer')}><Icon name="plus" /> New customer</button> : null}
          </>
        }
      />
      {both && matches && d.can.link ? (
        <div className="info-box row wrap between" role="note">
          <span><strong>{matches}</strong> {matches === 1 ? 'organisation is' : 'organisations are'} kept twice, in Sales and CRM and in Finance, under the same name.</span>
          <button className="btn sm primary" disabled={busy} onClick={() => void linkAll()}>Join all {matches}</button>
        </div>
      ) : null}
      <div className="row wrap dir-toolbar">
        <input className="input dir-search" type="search" placeholder="Search names, emails and phones" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="seg" role="group" aria-label="Show">
          {(['all', 'customer', 'supplier', 'prospect', ...(both ? ['unlinked'] : [])] as Filter[]).map((f) => (
            <button key={f} className={filter === f ? 'on' : ''} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f === 'unlinked' ? 'Not joined' : `${ROLE_WORDS[f]}s`}
            </button>
          ))}
        </div>
        <span className="muted small">{rows.length} of {d.entries.length}</span>
      </div>
      {rows.length ? (
        <div className="card table-wrap">
          <table className="table dir-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Sales</th>
                <th className="fin-num">Owed to you</th>
                <th className="fin-num">You owe</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.key}>
                  <td>
                    <strong>{e.name}</strong>
                    <div className="dir-roles">{e.roles.map((r) => <span key={r} className={`menu-tag dir-${r}`}>{ROLE_WORDS[r] ?? r}</span>)}</div>
                  </td>
                  <td className="small">{e.email ? <div>{e.email}</div> : null}{e.phone ? <div className="muted">{e.phone}</div> : null}</td>
                  <td className="small">{e.crm ? <a href={`/erp/crm/o/${encodeURIComponent(d.tools.crm!)}/companies/${encodeURIComponent(e.crm.id)}`}>{e.crm.openDeals ? `${e.crm.openDeals} open deal${e.crm.openDeals === 1 ? '' : 's'}` : 'Open'}</a> : <span className="muted">Not in Sales</span>}</td>
                  <td className="fin-num">{e.finance ? (e.finance.owed ? money(e.finance.owed) : <span className="muted">Nothing</span>) : <span className="muted">Not in Finance</span>}</td>
                  <td className="fin-num">{e.finance ? (e.finance.owing ? money(e.finance.owing) : <span className="muted">Nothing</span>) : ''}</td>
                  <td className="dir-actions">
                    {e.finance ? <a className="btn sm ghost" href={`/erp/finance/o/${encodeURIComponent(d.tools.finance!)}/contacts/${encodeURIComponent(e.finance.id)}`}>Finance</a> : null}
                    {e.suggestion && d.can.link ? (
                      <button className="btn sm" disabled={busy} title={`Join with the Finance contact "${e.suggestion.name}"`} onClick={() => void link(e)}>Join</button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon="building" title={d.entries.length ? 'Nothing matches' : 'No customers or suppliers yet'}>
          {d.entries.length ? 'Change the search or what is shown.' : 'Add your first customer or supplier; it is used by sales, projects and invoices alike.'}
        </EmptyState>
      )}
      {adding ? <NewOrganisation dir={d} kind={adding} onClose={() => setAdding(null)} onDone={async () => { setAdding(null); await refresh(); }} /> : null}
    </div>
  );
}

function NewOrganisation({ dir, kind, onClose, onDone }: { dir: Dir; kind: 'customer' | 'supplier'; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [f, setF] = useState({ name: '', email: '', phone: '', address: '' });
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      const data = { name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), address: f.address.trim() };
      if (kind === 'customer' && dir.tools.crm) {
        // Made once in Sales and CRM, then joined to Finance from its details (links.ts: one customer record).
        const made = await post<{ id: string }>(`/crm/orgs/${encodeURIComponent(dir.tools.crm)}/companies`, data);
        if (dir.tools.finance) await post(`/company/links/crm/${encodeURIComponent(dir.tools.crm)}/companies/${encodeURIComponent(made.id)}/customer`, {});
      } else if (dir.tools.finance) {
        await post(`/fin/orgs/${encodeURIComponent(dir.tools.finance)}/contacts`, { ...data, kind });
      }
      toast(`${data.name} added`);
      onDone();
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      title={kind === 'customer' ? 'New customer' : 'New supplier'}
      onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" disabled={busy || !f.name.trim()} onClick={() => void save()}>{busy ? 'Adding…' : 'Add'}</button></>}
    >
      <div className="stack">
        <p className="muted small">{kind === 'customer' ? 'Added once, for sales, projects and invoices.' : 'Added once, for purchase orders and bills.'}</p>
        {(['name', 'email', 'phone', 'address'] as const).map((k) => (
          <div className="field" key={k}>
            <label htmlFor={`dir-${k}`}>{{ name: 'Name', email: 'Email', phone: 'Phone', address: 'Address' }[k]}</label>
            <input id={`dir-${k}`} className="input" type={k === 'email' ? 'email' : 'text'} required={k === 'name'} maxLength={k === 'address' ? 300 : 200} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
          </div>
        ))}
      </div>
    </Modal>
  );
}
