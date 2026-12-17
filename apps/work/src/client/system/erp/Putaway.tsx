// Putaway rules (src/worker/erp/putaway.ts; docs/erp/putaway-rules.md): where received goods go when nobody chooses a
// location. The company's rules in their order, each for every product, a product type, a category or a family, put away
// in a location, with the same product inside it, or where there is the most free space inside it; and Try a product,
// which shows the suggestion for a product and quantity with every step tried. The server works every answer out.
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage, get, patch, post } from '../../lib/api';
import { usePageTitle } from '../../lib/hooks';
import { Icon } from '../../components/ui/Icon';
import { EmptyState, ErrorBox, Loading } from '../../components/ui/ui';
import { Modal, useConfirm, useToast } from '../../components/ui/overlays';
import { erpPath, qty, type ErpMe, type Location } from './api';
import { Section } from './common';
import { ProductPicker, type PickedProduct } from './Products';

interface Rule {
  id: string;
  seq: number;
  name: string;
  matchKind: 'any' | 'type' | 'category' | 'family';
  matchLabel: string;
  matchValue: string;
  matchValueLabel: string;
  warehouseId: string;
  warehouseCode: string;
  locationId: string;
  location: string;
  locationArchived: boolean;
  strategy: 'fixed' | 'with_product' | 'free_space';
  strategyLabel: string;
  active: boolean;
}

interface RulesView {
  rules: Rule[];
  can: { setup: boolean };
  matchKinds: { value: string; label: string }[];
  strategies: { value: string; label: string }[];
  types: { value: string; label: string }[];
  categories: string[];
  families: string[];
}

interface TryResult {
  product: { id: string; number: string; name: string; uom: string };
  qty: number | null;
  suggestion: { locationId: string; label: string; reason: string } | null;
  steps: { step: string; outcome: string; chosen: boolean }[];
}

const STRATEGY_HELP: Record<string, string> = {
  fixed: 'Always this location, while it has room.',
  with_product: 'The place inside it that already holds the most of the product, while it has room.',
  free_space: 'The place inside it with the most free space. Only locations with a capacity count.',
};

const forText = (r: Rule) => (r.matchKind === 'any' ? 'Every product' : `${r.matchLabel}: ${r.matchValueLabel}`);

export function PutawayRulesPage({ companyId, me }: { companyId: string; me: ErpMe }) {
  usePageTitle('Putaway rules');
  const q = useQuery({ queryKey: ['erp', companyId, 'putaway-rules'], queryFn: () => get<RulesView>(erpPath(companyId, '/inventory/putaway-rules')), retry: false });
  const qc = useQueryClient();
  const toast = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState<Rule | 'new' | null>(null);
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const v = q.data;
  const setup = v.can.setup && !!me.can['inventory.setup'];
  const refresh = () => qc.invalidateQueries({ queryKey: ['erp', companyId] });
  const act = async (fn: () => Promise<unknown>, done?: string) => {
    try {
      await fn();
      if (done) toast(done);
      await refresh();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };
  const archive = async (r: Rule) => {
    if (!(await confirm({ title: `Archive rule ${r.seq}?`, message: `${r.name} stops choosing where goods go. Its history stays in the audit trail.`, confirmLabel: 'Archive' }))) return;
    await act(() => patch(erpPath(companyId, `/inventory/putaway-rules/${r.id}`), { archived: true }), `Rule ${r.name} archived`);
  };
  return (
    <div className="stack">
      <div className="row wrap">
        <p className="muted small grow">
          Where received goods go when nobody chooses a location: the product’s own default location first, then these rules from the top down (the first that matches and finds room wins), then where the product is stored the most, then the receiving area.
        </p>
        {setup ? <button className="btn primary" onClick={() => setEditing('new')}><Icon name="plus" /> New rule</button> : null}
      </div>
      <div className="card crm-table-card">
        {!v.rules.length ? (
          <EmptyState icon="inbox" title="No putaway rules yet">
            {setup ? 'Add a rule to send a category, a family or a product type to its own zone or rack. Without rules, goods go to the product’s default location, where it is stored the most, or the receiving area.' : 'A warehouse manager sets up putaway rules. Until then, goods go to the product’s default location, where it is stored the most, or the receiving area.'}
          </EmptyState>
        ) : (
          <div className="crm-table-scroll">
            <table className="data-table responsive">
              <thead>
                <tr>
                  <th scope="col" className="num">Order</th>
                  <th scope="col">Rule</th>
                  <th scope="col">For</th>
                  <th scope="col">Location</th>
                  <th scope="col">Puts away</th>
                  <th scope="col">Status</th>
                  {setup ? <th scope="col"><span className="sr-only">Actions</span></th> : null}
                </tr>
              </thead>
              <tbody>
                {v.rules.map((r, i) => (
                  <tr key={r.id}>
                    <td className="num" data-label="Order">{r.seq}</td>
                    <td data-label="Rule">{r.name}</td>
                    <td data-label="For">{forText(r)}</td>
                    <td data-label="Location"><span className="mt-num">{r.location}</span>{r.locationArchived ? <span className="badge warning">Archived</span> : null}</td>
                    <td data-label="Puts away">{r.strategyLabel}</td>
                    <td data-label="Status">{r.active ? <span className="badge success">Active</span> : <span className="badge">Paused</span>}</td>
                    {setup ? (
                      <td className="erp-actions">
                        <button className="btn ghost icon sm" aria-label={`Move ${r.name} up`} disabled={i === 0} onClick={() => void act(() => post(erpPath(companyId, `/inventory/putaway-rules/${r.id}/move`), { direction: 'up' }))}><Icon name="arrowUp" size={14} /></button>
                        <button className="btn ghost icon sm" aria-label={`Move ${r.name} down`} disabled={i === v.rules.length - 1} onClick={() => void act(() => post(erpPath(companyId, `/inventory/putaway-rules/${r.id}/move`), { direction: 'down' }))}><Icon name="arrowDown" size={14} /></button>
                        <button className="btn ghost sm" onClick={() => setEditing(r)}>Edit</button>
                        <button className="btn ghost sm" onClick={() => void act(() => patch(erpPath(companyId, `/inventory/putaway-rules/${r.id}`), { active: !r.active }), r.active ? `Rule ${r.name} paused` : `Rule ${r.name} resumed`)}>{r.active ? 'Pause' : 'Resume'}</button>
                        <button className="btn ghost icon sm" aria-label={`Archive ${r.name}`} onClick={() => void archive(r)}><Icon name="archive" size={14} /></button>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <TryProduct companyId={companyId} />
      {editing ? <RuleDialog companyId={companyId} view={v} rule={editing === 'new' ? null : editing} onClose={() => setEditing(null)} /> : null}
    </div>
  );
}

function RuleDialog({ companyId, view, rule, onClose }: { companyId: string; view: RulesView; rule: Rule | null; onClose: () => void }) {
  const toast = useToast();
  const qc = useQueryClient();
  const locs = useQuery({ queryKey: ['erp', companyId, 'locations', 'all'], queryFn: () => get<{ locations: Location[] }>(erpPath(companyId, '/locations')) });
  const [f, setF] = useState({
    name: rule?.name ?? '',
    matchKind: rule?.matchKind ?? 'category',
    matchValue: rule?.matchValue ?? '',
    locationId: rule?.locationId ?? '',
    strategy: rule?.strategy ?? 'free_space',
  });
  const [busy, setBusy] = useState(false);
  const usable = (locs.data?.locations ?? []).filter((l) => !l.archived && ['normal', 'finished_goods', 'receiving'].includes(l.kind));
  const ready = f.name.trim() && f.locationId && (f.matchKind === 'any' || f.matchValue.trim());
  const save = async () => {
    setBusy(true);
    try {
      const payload = { ...f, matchValue: f.matchKind === 'any' ? '' : f.matchValue };
      if (rule) await patch(erpPath(companyId, `/inventory/putaway-rules/${rule.id}`), payload);
      else await post(erpPath(companyId, '/inventory/putaway-rules'), payload);
      toast(rule ? `Rule ${f.name} saved` : `Rule ${f.name} added at the bottom of the list`);
      await qc.invalidateQueries({ queryKey: ['erp', companyId] });
      onClose();
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  const listId = f.matchKind === 'category' ? 'putaway-categories' : 'putaway-families';
  return (
    <Modal
      title={rule ? `Edit rule ${rule.seq}` : 'New putaway rule'}
      onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" disabled={!ready || busy} onClick={() => void save()}>{rule ? 'Save' : 'Add rule'}</button></>}
    >
      <div className="form-grid">
        <div className="field span-2"><label htmlFor="pr-name">Name</label><input id="pr-name" className="input" value={f.name} maxLength={120} placeholder="Fasteners to zone A" onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div className="field">
          <label htmlFor="pr-kind">For</label>
          <select id="pr-kind" className="select" value={f.matchKind} onChange={(e) => setF({ ...f, matchKind: e.target.value as Rule['matchKind'], matchValue: '' })}>
            {view.matchKinds.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </div>
        {f.matchKind === 'any' ? <div className="field" /> : f.matchKind === 'type' ? (
          <div className="field">
            <label htmlFor="pr-value">Product type</label>
            <select id="pr-value" className="select" value={f.matchValue} onChange={(e) => setF({ ...f, matchValue: e.target.value })}>
              <option value="">Choose…</option>
              {view.types.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
        ) : (
          <div className="field">
            <label htmlFor="pr-value">{f.matchKind === 'category' ? 'Category' : 'Family'}</label>
            <input id="pr-value" className="input" list={listId} value={f.matchValue} maxLength={120} onChange={(e) => setF({ ...f, matchValue: e.target.value })} />
            <datalist id={listId}>{(f.matchKind === 'category' ? view.categories : view.families).map((x) => <option key={x} value={x} />)}</datalist>
          </div>
        )}
        <div className="field span-2">
          <label htmlFor="pr-loc">Location</label>
          <select id="pr-loc" className="select" value={f.locationId} onChange={(e) => setF({ ...f, locationId: e.target.value })}>
            <option value="">{locs.data ? 'Choose a location…' : 'Loading locations…'}</option>
            {usable.map((l) => <option key={l.id} value={l.id}>{l.fullCode}{l.name ? ` ${l.name}` : ''} ({l.levelLabel.toLowerCase()})</option>)}
          </select>
          <span className="muted small">Usually a zone or a rack: the rule looks inside it.</span>
        </div>
        <div className="field span-2">
          <label htmlFor="pr-strategy">Puts away</label>
          <select id="pr-strategy" className="select" value={f.strategy} onChange={(e) => setF({ ...f, strategy: e.target.value as Rule['strategy'] })}>
            {view.strategies.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <span className="muted small">{STRATEGY_HELP[f.strategy]}</span>
        </div>
      </div>
    </Modal>
  );
}

/** Try a product: the suggestion for it and a quantity, and every step that was tried. */
function TryProduct({ companyId }: { companyId: string }) {
  const [product, setProduct] = useState<PickedProduct | null>(null);
  const [amount, setAmount] = useState('');
  const n = Number(amount);
  const valid = amount.trim() === '' || (Number.isFinite(n) && n > 0);
  const q = useQuery({
    queryKey: ['erp', companyId, 'putaway-try', product?.id ?? '', valid ? amount.trim() : ''],
    queryFn: () => get<TryResult>(erpPath(companyId, `/inventory/putaway/try?productId=${encodeURIComponent(product!.id)}${amount.trim() && valid ? `&qty=${encodeURIComponent(amount.trim())}` : ''}`)),
    enabled: !!product && valid,
    retry: false,
  });
  return (
    <Section title="Try a product">
      <p className="muted small">See where a delivery of a product would go today, and why. Nothing is moved.</p>
      <div className="form-grid">
        <ProductPicker companyId={companyId} id="pt-product" label="Product" value={product} onChange={setProduct} />
        <div className="field">
          <label htmlFor="pt-qty">Quantity received{q.data ? ` (${q.data.product.uom})` : ''}</label>
          <input id="pt-qty" className="input erp-qty-input" type="number" min={0} step="any" inputMode="decimal" value={amount} placeholder="Any" onChange={(e) => setAmount(e.target.value)} />
          {!valid ? <span className="muted small">Give a quantity above zero, or leave it empty.</span> : null}
        </div>
      </div>
      {!product ? null : q.error ? <ErrorBox error={q.error} retry={() => q.refetch()} /> : !q.data ? <Loading /> : (
        <>
          {q.data.suggestion ? (
            <p><strong>Goes to <span className="mt-num">{q.data.suggestion.label}</span></strong> <span className="muted">({q.data.suggestion.reason})</span></p>
          ) : (
            <p className="warn-box small">No location is suggested: add a receiving location to the warehouse, set the product’s default location, or add a rule. Whoever receives it chooses where it goes.</p>
          )}
          <div className="crm-table-scroll">
            <table className="data-table responsive">
              <thead><tr><th scope="col">Step</th><th scope="col">Result</th></tr></thead>
              <tbody>
                {q.data.steps.map((s, i) => (
                  <tr key={i}>
                    <td data-label="Step">{s.step}</td>
                    <td data-label="Result">{s.chosen ? <><span className="badge success">Chosen</span> {s.outcome}</> : <span className="muted">{s.outcome}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {q.data.qty !== null ? <p className="muted small">Room is checked for {qty(q.data.qty)} {q.data.product.uom}. A location’s capacity is in stock units of any product; set it on the warehouse’s locations.</p> : null}
        </>
      )}
    </Section>
  );
}
