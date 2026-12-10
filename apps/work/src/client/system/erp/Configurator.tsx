// Configure to order (catalogue module 63): on a base product's page. Engineers set the options, their values (with what
// each adds to the price, the standard cost and the SKU) and the rules between them; engineers and sales managers choose
// a configuration, see it checked and priced as they go (the same rules as the server, src/shared/erp-config.ts), and make
// it: the variant is made once per configuration and found again for the same choice, ready for a sales order.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage, get, post, put } from '../../lib/api';
import { Icon } from '../../components/ui/Icon';
import { Modal, useToast } from '../../components/ui/overlays';
import { Section } from './common';
import { dollars, erpPath, money, productsPage, toCents, type Product } from './api';
import { checkSelection, type ConfigOption, type ConfigRule, type Selection } from '../../../shared/erp-config';

interface ConfiguratorView {
  product: { id: string; number: string; name: string; priceCents: number | null; standardCostCents: number | null; currency: string; sku: string | null };
  options: ConfigOption[];
  rules: ConfigRule[];
  configured: { id: string; number: string; name: string; sku: string | null; priceCents: number | null; selection: Selection; createdAt: number }[];
  can: { design: boolean; configure: boolean };
}

export function Configurator({ companyId, productId, onMade }: { companyId: string; productId: string; onMade: () => void }) {
  const q = useQuery({ queryKey: ['erp', companyId, 'configurator', productId], queryFn: () => get<ConfiguratorView>(erpPath(companyId, `/products/${productId}/configurator`)), retry: false });
  const [editing, setEditing] = useState(false);
  const [sel, setSel] = useState<Selection>({});
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const qc = useQueryClient();
  const v = q.data;
  const checked = useMemo(() => (v ? checkSelection(v.options, v.rules, sel) : null), [v, sel]);
  useEffect(() => setSel({}), [productId]);
  if (!v) return null;
  if (!v.options.length && !v.can.design) return null;
  const price = v.product.priceCents === null || !checked ? null : v.product.priceCents + checked.priceDeltaCents;
  const make = async () => {
    setBusy(true);
    try {
      const r = await post<{ created: boolean; variant: Product }>(erpPath(companyId, `/products/${productId}/configure`), { selection: sel });
      toast(r.created ? `${r.variant.number} made for this configuration` : `This configuration is ${r.variant.number}`);
      await qc.invalidateQueries({ queryKey: ['erp', companyId, 'configurator', productId] });
      onMade();
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Section title="Configure to order" actions={v.can.design ? <button className="btn ghost sm" onClick={() => setEditing(true)}><Icon name="edit" /> Options and rules</button> : undefined}>
      {!v.options.length ? (
        <p className="muted small">No options yet. Add the options a customer chooses (for example length, base and finish), what each value adds to the price and cost, and the rules between them. Each configuration then becomes a variant of this product.</p>
      ) : (
        <div className="stack">
          {v.options.map((o) => (
            <div className="field" key={o.key}>
              <label htmlFor={`cfg-${o.key}`}>{o.label}{o.required ? '' : ' (optional)'}</label>
              <select id={`cfg-${o.key}`} className="select" value={sel[o.key] ?? ''} onChange={(e) => setSel({ ...sel, [o.key]: e.target.value })}>
                <option value="">{o.required ? 'Choose' : 'None'}</option>
                {o.values.filter((x) => x.active).map((x) => (
                  <option key={x.value} value={x.value}>{x.label}{x.priceDeltaCents ? ` (${x.priceDeltaCents > 0 ? '+' : '−'}${money(Math.abs(x.priceDeltaCents), v.product.currency)})` : ''}</option>
                ))}
              </select>
            </div>
          ))}
          {checked && Object.keys(sel).some((k) => sel[k]) ? (
            checked.ok ? (
              <p className="small"><strong>{price === null ? 'No base price set' : money(price, v.product.currency)}</strong> <span className="muted">for {checked.labels.join(', ')}</span></p>
            ) : (
              <ul className="small erp-errors" role="alert">{checked.errors.map((e) => <li key={e}>{e}</li>)}</ul>
            )
          ) : null}
          {v.can.configure ? <div><button className="btn primary" disabled={busy || !checked?.ok} onClick={() => void make()}>{busy ? 'Making…' : 'Make this configuration'}</button></div> : null}
          {v.configured.length ? (
            <>
              <h3 className="small">Configured variants</h3>
              <ul className="erp-list">
                {v.configured.slice(0, 20).map((x) => (
                  <li key={x.id}><Link to={productsPage(companyId, `/${x.id}`)}><span className="mt-num">{x.number}</span> {x.name}</Link> <span className="muted small">{money(x.priceCents, v.product.currency)}</span></li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      )}
      {editing ? <DesignDialog companyId={companyId} view={v} onClose={() => setEditing(false)} /> : null}
    </Section>
  );
}

interface DraftValue { value: string; label: string; price: string; cost: string; sku: string; active: boolean }
interface DraftOption { key: string; label: string; required: boolean; values: DraftValue[] }
interface DraftRule { kind: 'requires' | 'excludes'; ifOption: string; ifValue: string; thenOption: string; thenValues: string; message: string }

const keyOf = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').replace(/^(\d)/, 'o$1').slice(0, 40) || 'option';

function DesignDialog({ companyId, view, onClose }: { companyId: string; view: ConfiguratorView; onClose: () => void }) {
  const toast = useToast();
  const qc = useQueryClient();
  const [opts, setOpts] = useState<DraftOption[]>(() =>
    view.options.map((o) => ({ key: o.key, label: o.label, required: o.required, values: o.values.map((x) => ({ value: x.value, label: x.label, price: x.priceDeltaCents ? dollars(x.priceDeltaCents) : '', cost: x.costDeltaCents ? dollars(x.costDeltaCents) : '', sku: x.skuSuffix, active: x.active })) })),
  );
  const [rules, setRules] = useState<DraftRule[]>(() => view.rules.map((r) => ({ kind: r.kind, ifOption: r.ifOption, ifValue: r.ifValue, thenOption: r.thenOption, thenValues: r.thenValues.join(', '), message: r.message })));
  const [busy, setBusy] = useState(false);
  const cents = (s: string) => {
    const neg = s.trim().startsWith('-');
    const c = toCents(s.trim().replace(/^-/, ''));
    if (c === 'bad') throw new Error(`"${s}" is not an amount`);
    return c === null ? 0 : neg ? -c : c;
  };
  const save = async () => {
    setBusy(true);
    try {
      const body = {
        options: opts.map((o) => ({ key: o.key, label: o.label.trim(), required: o.required, values: o.values.filter((x) => x.value.trim()).map((x) => ({ value: x.value.trim(), label: x.label.trim() || x.value.trim(), priceDeltaCents: cents(x.price), costDeltaCents: cents(x.cost), skuSuffix: x.sku.trim(), active: x.active })) })),
        rules: rules.map((r) => ({ kind: r.kind, ifOption: r.ifOption, ifValue: r.ifValue, thenOption: r.thenOption, thenValues: r.thenValues.split(',').map((x) => x.trim()).filter(Boolean), message: r.message.trim() })),
      };
      await put(erpPath(companyId, `/products/${view.product.id}/configurator`), body);
      toast('Options and rules saved');
      await qc.invalidateQueries({ queryKey: ['erp', companyId, 'configurator', view.product.id] });
      onClose();
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  };
  const setOpt = (i: number, o: Partial<DraftOption>) => setOpts(opts.map((x, j) => (j === i ? { ...x, ...o } : x)));
  const setVal = (i: number, k: number, x: Partial<DraftValue>) => setOpt(i, { values: opts[i].values.map((y, j) => (j === k ? { ...y, ...x } : y)) });
  const setRule = (i: number, r: Partial<DraftRule>) => setRules(rules.map((x, j) => (j === i ? { ...x, ...r } : x)));
  return (
    <Modal
      title={`Configure to order: ${view.product.number}`}
      onClose={onClose}
      wide
      footer={
        <>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy} onClick={() => void save()}>{busy ? 'Saving…' : 'Save'}</button>
        </>
      }
    >
      <div className="stack">
        <p className="muted small">Amounts are added to the base product's price and standard cost ({money(view.product.priceCents, view.product.currency) || 'no price set'}; a minus sign takes away). The SKU suffix is added to the base SKU. Variants already made keep their own price.</p>
        {opts.map((o, i) => (
          <fieldset className="crm-fieldset" key={i}>
            <legend>Option {i + 1}</legend>
            <div className="row wrap">
              <input className="input" aria-label="Option name" placeholder="Name, for example Length" value={o.label} onChange={(e) => setOpt(i, { label: e.target.value, ...(view.options.some((x) => x.key === o.key) ? {} : { key: keyOf(e.target.value) }) })} />
              <label className="checkbox small"><input type="checkbox" checked={o.required} onChange={(e) => setOpt(i, { required: e.target.checked })} /> Required</label>
              <button className="btn ghost sm" onClick={() => setOpts(opts.filter((_, j) => j !== i))}><Icon name="trash" /> Remove option</button>
            </div>
            <table className="table small">
              <thead><tr><th>Value</th><th>Label</th><th>Price +</th><th>Cost +</th><th>SKU suffix</th><th>Offered</th><th aria-label="Remove" /></tr></thead>
              <tbody>
                {o.values.map((x, k) => (
                  <tr key={k}>
                    <td><input className="input" aria-label="Value" value={x.value} onChange={(e) => setVal(i, k, { value: e.target.value })} /></td>
                    <td><input className="input" aria-label="Label" value={x.label} onChange={(e) => setVal(i, k, { label: e.target.value })} /></td>
                    <td><input className="input" aria-label="Price change" inputMode="decimal" value={x.price} onChange={(e) => setVal(i, k, { price: e.target.value })} /></td>
                    <td><input className="input" aria-label="Cost change" inputMode="decimal" value={x.cost} onChange={(e) => setVal(i, k, { cost: e.target.value })} /></td>
                    <td><input className="input" aria-label="SKU suffix" value={x.sku} maxLength={20} onChange={(e) => setVal(i, k, { sku: e.target.value })} /></td>
                    <td><input type="checkbox" aria-label="Offered" checked={x.active} onChange={(e) => setVal(i, k, { active: e.target.checked })} /></td>
                    <td><button className="btn ghost sm" aria-label="Remove value" onClick={() => setOpt(i, { values: o.values.filter((_, j) => j !== k) })}><Icon name="x" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button className="btn ghost sm" onClick={() => setOpt(i, { values: [...o.values, { value: '', label: '', price: '', cost: '', sku: '', active: true }] })}><Icon name="plus" /> Add a value</button>
          </fieldset>
        ))}
        <div><button className="btn" onClick={() => setOpts([...opts, { key: `option_${opts.length + 1}`, label: '', required: true, values: [{ value: '', label: '', price: '', cost: '', sku: '', active: true }] }])}><Icon name="plus" /> Add an option</button></div>
        <h3 className="small">Rules</h3>
        {rules.map((r, i) => (
          <div className="row wrap" key={i}>
            <span className="small">When</span>
            <select className="select" aria-label="Option" value={r.ifOption} onChange={(e) => setRule(i, { ifOption: e.target.value })}>{opts.map((o) => <option key={o.key} value={o.key}>{o.label || o.key}</option>)}</select>
            <span className="small">is</span>
            <select className="select" aria-label="Value" value={r.ifValue} onChange={(e) => setRule(i, { ifValue: e.target.value })}><option value="">Choose</option>{(opts.find((o) => o.key === r.ifOption)?.values ?? []).map((x) => <option key={x.value} value={x.value}>{x.label || x.value}</option>)}</select>
            <select className="select" aria-label="Rule" value={r.kind} onChange={(e) => setRule(i, { kind: e.target.value as DraftRule['kind'] })}><option value="requires">it requires</option><option value="excludes">it excludes</option></select>
            <select className="select" aria-label="Other option" value={r.thenOption} onChange={(e) => setRule(i, { thenOption: e.target.value })}>{opts.map((o) => <option key={o.key} value={o.key}>{o.label || o.key}</option>)}</select>
            <input className="input" aria-label="Values, separated by commas" placeholder="Values, separated by commas" value={r.thenValues} onChange={(e) => setRule(i, { thenValues: e.target.value })} />
            <input className="input" aria-label="Message (optional)" placeholder="Message (optional)" value={r.message} onChange={(e) => setRule(i, { message: e.target.value })} />
            <button className="btn ghost sm" aria-label="Remove rule" onClick={() => setRules(rules.filter((_, j) => j !== i))}><Icon name="x" /></button>
          </div>
        ))}
        <div><button className="btn ghost sm" disabled={opts.length < 2} onClick={() => setRules([...rules, { kind: 'requires', ifOption: opts[0]?.key ?? '', ifValue: '', thenOption: opts[1]?.key ?? '', thenValues: '', message: '' }])}><Icon name="plus" /> Add a rule</button></div>
      </div>
    </Modal>
  );
}
