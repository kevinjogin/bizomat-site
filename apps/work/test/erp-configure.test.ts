// Configure-to-order (catalogue module 63; src/worker/erp/configurator.ts, src/shared/erp-config.ts): options, values and
// rules on a base product; a configuration checked by the rules and priced; the variant made once per configuration and
// found again; preview for everyone who reads products; designing for engineers only.
import { describe, expect, it } from 'vitest';
import { signup, type Client } from './helpers';

const erp = (co: string, path = '') => `/api/erp/c/${co}${path}`;

async function ownCompany(c: Client) {
  return (await c.json('GET', '/api/maintenance/companies')).companies.find((x: any) => x.kind === 'own').id as string;
}

const DESIGN = {
  options: [
    { key: 'length', label: 'Length', values: [{ value: '1800', label: '1800 mm', skuSuffix: '-18' }, { value: '2400', label: '2400 mm', priceDeltaCents: 15_000, costDeltaCents: 9_000, skuSuffix: '-24' }] },
    { key: 'base', label: 'Base', values: [{ value: 'light', label: 'Light base', skuSuffix: 'L' }, { value: 'heavy', label: 'Heavy base', priceDeltaCents: 8_000, costDeltaCents: 5_000, skuSuffix: 'H' }] },
    { key: 'finish', label: 'Finish', required: false, values: [{ value: 'powder', label: 'Powder coat', priceDeltaCents: 4_000, skuSuffix: 'P' }, { value: 'stainless', label: 'Stainless', priceDeltaCents: 20_000, skuSuffix: 'S' }] },
  ],
  rules: [
    { kind: 'requires', ifOption: 'length', ifValue: '2400', thenOption: 'base', thenValues: ['heavy'], message: 'A 2400 mm bench needs the heavy base' },
    { kind: 'excludes', ifOption: 'finish', ifValue: 'stainless', thenOption: 'base', thenValues: ['light'] },
  ],
};

describe('configure to order', () => {
  it('checks, prices and makes one variant per configuration', async () => {
    const owner = await signup('Cto Owner');
    const co = await ownCompany(owner);
    const bench = await owner.json('POST', erp(co, '/products'), { name: 'Work bench', type: 'finished_product', sku: 'WB', priceCents: 100_000, standardCostCents: 60_000 });

    // a design with a rule naming a value that does not exist is refused
    expect((await owner.req('PUT', erp(co, `/products/${bench.id}/configurator`), { ...DESIGN, rules: [{ kind: 'requires', ifOption: 'length', ifValue: '3000', thenOption: 'base', thenValues: ['heavy'] }] })).status).toBe(400);
    const d = await owner.json('PUT', erp(co, `/products/${bench.id}/configurator`), DESIGN);
    expect(d.options.map((o: any) => o.key)).toEqual(['length', 'base', 'finish']);

    // preview: the rule refuses the light base on the long bench
    const bad = await owner.json('POST', `${erp(co, `/products/${bench.id}/configure`)}?preview=1`, { selection: { length: '2400', base: 'light' } });
    expect(bad).toMatchObject({ ok: false, errors: ['A 2400 mm bench needs the heavy base'] });
    expect((await owner.req('POST', erp(co, `/products/${bench.id}/configure`), { selection: { length: '2400', base: 'light' } })).status).toBe(400);
    const ex = await owner.json('POST', `${erp(co, `/products/${bench.id}/configure`)}?preview=1`, { selection: { length: '1800', base: 'light', finish: 'stainless' } });
    expect(ex.ok).toBe(false);
    // a required option left out, an unknown option
    expect((await owner.json('POST', `${erp(co, `/products/${bench.id}/configure`)}?preview=1`, { selection: { length: '1800' } })).errors).toEqual(['Choose Base']);
    expect((await owner.json('POST', `${erp(co, `/products/${bench.id}/configure`)}?preview=1`, { selection: { length: '1800', base: 'light', colour: 'red' } })).ok).toBe(false);

    const sel = { length: '2400', base: 'heavy', finish: 'powder' };
    const made = await owner.json('POST', erp(co, `/products/${bench.id}/configure`), { selection: sel });
    expect(made.created).toBe(true);
    expect(made.priceCents).toBe(100_000 + 15_000 + 8_000 + 4_000);
    expect(made.variant).toMatchObject({ variantOf: bench.id, priceCents: 127_000, standardCostCents: 74_000, sku: 'WB-24HP' });
    expect(made.variant.name).toBe('Work bench (2400 mm, Heavy base, Powder coat)');
    // the same configuration, in another order, is the same variant
    const again = await owner.json('POST', erp(co, `/products/${bench.id}/configure`), { selection: { finish: 'powder', base: 'heavy', length: '2400' } });
    expect(again.created).toBe(false);
    expect(again.variant.id).toBe(made.variant.id);
    const view = await owner.json('GET', erp(co, `/products/${bench.id}/configurator`));
    expect(view.configured).toHaveLength(1);
    expect(view.configured[0].selection).toEqual(sel);
    // options live on the base product, not on a variant
    expect((await owner.req('GET', erp(co, `/products/${made.variant.id}/configurator`))).status).toBe(400);
  });

  it('keeps the options inside the company', async () => {
    const owner = await signup('Cto Owner Two');
    const co = await ownCompany(owner);
    const bench = await owner.json('POST', erp(co, '/products'), { name: 'Cabinet', type: 'finished_product', priceCents: 50_000 });
    await owner.json('PUT', erp(co, `/products/${bench.id}/configurator`), DESIGN);
    const stranger = await signup('Cto Stranger');
    expect((await stranger.req('GET', erp(co, `/products/${bench.id}/configurator`))).status).toBeGreaterThanOrEqual(403);
    const theirs = await ownCompany(stranger);
    expect((await stranger.req('GET', erp(theirs, `/products/${bench.id}/configurator`))).status).toBe(404);
  });
});
