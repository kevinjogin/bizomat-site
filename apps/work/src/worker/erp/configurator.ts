// Configure-to-order (catalogue module 63, completed 10 Dec 2026; docs/erp/configure-to-order.md). A base product has
// options (size, model, material, finish, ...), each with the values it may take and what they add to the price, the
// standard cost and the SKU, and rules between them ("a 2400 mm frame requires the heavy base", "stainless excludes the
// powder-coat finish"). A configuration is checked by the rules (src/shared/erp-config.ts, the same code the screen
// uses), priced, and becomes a variant of the base product: a product of its own with its own number, revisions and
// bill of materials, made once per configuration and found again for the same choice. A sales order then takes the
// variant like any product.
//
//   GET  /c/:company/products/:id/configurator             options, values, rules and the configured variants
//   PUT  /c/:company/products/:id/configurator             replaces the options and rules (products.edit)
//   POST /c/:company/products/:id/configure                {selection, preview?}: checks and prices; makes or finds
//                                                           the variant unless preview (products.configure)

import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, body, newId, now, parseJson } from '../lib/util';
import { rateLimit } from '../auth/rate-limit';
import { can, requireErp } from './access';
import { NUMBER_RE, dollars, eventStmt, zText } from './util';
import { loadProduct, productDTO, productStatements } from './products';
import { OPTION_KEY_RE, VALUE_RE, canonical, checkDesign, checkSelection, type ConfigOption, type ConfigRule } from '../../shared/erp-config';

export const configuratorRoutes = new Hono<AppEnv>();

async function design(db: D1Database, companyId: string, productId: string): Promise<{ options: ConfigOption[]; rules: ConfigRule[] }> {
  const [opts, vals, rules] = await db.batch([
    db.prepare('SELECT * FROM erp_config_options WHERE company_id = ? AND product_id = ? ORDER BY position, rowid').bind(companyId, productId),
    db.prepare('SELECT v.* FROM erp_config_values v JOIN erp_config_options o ON o.company_id = v.company_id AND o.id = v.option_id WHERE v.company_id = ? AND o.product_id = ? ORDER BY v.position, v.rowid').bind(companyId, productId),
    db.prepare('SELECT * FROM erp_config_rules WHERE company_id = ? AND product_id = ? ORDER BY position, rowid').bind(companyId, productId),
  ]);
  const options: ConfigOption[] = (opts.results as any[]).map((o) => ({ id: o.id, key: o.key, label: o.label, required: !!o.required, values: [] }));
  const byId = new Map(options.map((o) => [o.id, o]));
  for (const v of vals.results as any[]) byId.get(v.option_id)?.values.push({ id: v.id, value: v.value, label: v.label, priceDeltaCents: v.price_delta_cents, costDeltaCents: v.cost_delta_cents, skuSuffix: v.sku_suffix, active: !!v.active });
  return {
    options,
    rules: (rules.results as any[]).map((r) => ({ id: r.id, kind: r.kind, ifOption: r.if_option, ifValue: r.if_value, thenOption: r.then_option, thenValues: parseJson<string[]>(r.then_values_json, []), message: r.message })),
  };
}

async function baseProduct(db: D1Database, companyId: string, id: string) {
  const p = await loadProduct(db, companyId, id);
  if (p.variant_of) throw new HttpError(400, 'Options are set on the base product, not on a variant');
  return p;
}

configuratorRoutes.get('/c/:company/products/:id/configurator', async (c) => {
  const a = await requireErp(c, 'products.view');
  const db = c.env.DB;
  const p = await baseProduct(db, a.companyId, c.req.param('id'));
  const d = await design(db, a.companyId, p.id);
  const variants = await db.prepare('SELECT id, number, name, sku, price_cents, standard_cost_cents, config_key, created_at FROM erp_products WHERE company_id = ? AND variant_of = ? AND config_key IS NOT NULL ORDER BY created_at DESC LIMIT 200').bind(a.companyId, p.id).all<any>();
  return c.json({
    product: { id: p.id, number: p.number, name: p.name, priceCents: p.price_cents, standardCostCents: p.standard_cost_cents, currency: p.currency, sku: p.sku },
    ...d,
    configured: variants.results.map((v) => ({ id: v.id, number: v.number, name: v.name, sku: v.sku, priceCents: v.price_cents, standardCostCents: v.standard_cost_cents, selection: parseJson<Record<string, string>>(v.config_key, {}), createdAt: v.created_at })),
    can: { design: can(a, 'products.edit') && !p.archived_at, configure: can(a, 'products.configure') && !p.archived_at },
  });
});

const cents = z.number().int().min(-1e11).max(1e11);
const designSchema = z.object({
  options: z
    .array(
      z.object({
        key: z.string().trim().regex(OPTION_KEY_RE, 'An option key starts with a letter and uses lower-case letters, digits and _'),
        label: zText(80).min(1),
        required: z.boolean().optional(),
        values: z.array(z.object({ value: z.string().trim().regex(VALUE_RE, 'A value may use letters, digits, spaces and . _ / + -'), label: zText(120).min(1), priceDeltaCents: cents.optional(), costDeltaCents: cents.optional(), skuSuffix: zText(20).optional(), active: z.boolean().optional() })).min(1).max(60),
      }),
    )
    .max(20),
  rules: z.array(z.object({ kind: z.enum(['requires', 'excludes']), ifOption: zText(40), ifValue: zText(60), thenOption: zText(40), thenValues: z.array(zText(60)).min(1).max(60), message: zText(300).optional() })).max(200),
});

configuratorRoutes.put('/c/:company/products/:id/configurator', async (c) => {
  const a = await requireErp(c, 'products.edit');
  const db = c.env.DB;
  await rateLimit(db, `erp-config:${a.userId}`, 60, 60_000);
  const p = await baseProduct(db, a.companyId, c.req.param('id'));
  if (p.archived_at) throw new HttpError(400, `${p.number} is archived`);
  const input = await body(c, designSchema);
  const options: ConfigOption[] = input.options.map((o) => ({ id: newId(), key: o.key, label: o.label, required: o.required ?? true, values: o.values.map((v) => ({ id: newId(), value: v.value, label: v.label, priceDeltaCents: v.priceDeltaCents ?? 0, costDeltaCents: v.costDeltaCents ?? 0, skuSuffix: (v.skuSuffix ?? '').trim(), active: v.active ?? true })) }));
  const rules: ConfigRule[] = input.rules.map((r) => ({ id: newId(), kind: r.kind, ifOption: r.ifOption, ifValue: r.ifValue, thenOption: r.thenOption, thenValues: r.thenValues, message: (r.message ?? '').trim() }));
  const errors = checkDesign(options, rules);
  if (errors.length) throw new HttpError(400, errors.slice(0, 5).join('. '));
  const t = now();
  const stmts: D1PreparedStatement[] = [
    db.prepare('DELETE FROM erp_config_rules WHERE company_id = ? AND product_id = ?').bind(a.companyId, p.id),
    // values go with their options (ON DELETE CASCADE)
    db.prepare('DELETE FROM erp_config_values WHERE company_id = ? AND option_id IN (SELECT id FROM erp_config_options WHERE company_id = ? AND product_id = ?)').bind(a.companyId, a.companyId, p.id),
    db.prepare('DELETE FROM erp_config_options WHERE company_id = ? AND product_id = ?').bind(a.companyId, p.id),
  ];
  options.forEach((o, i) => {
    stmts.push(db.prepare('INSERT INTO erp_config_options (id, company_id, product_id, key, label, required, position, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(o.id, a.companyId, p.id, o.key, o.label, o.required ? 1 : 0, i, t));
    o.values.forEach((v, j) => stmts.push(db.prepare('INSERT INTO erp_config_values (id, company_id, option_id, value, label, price_delta_cents, cost_delta_cents, sku_suffix, active, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(v.id, a.companyId, o.id, v.value, v.label, v.priceDeltaCents, v.costDeltaCents, v.skuSuffix, v.active ? 1 : 0, j)));
  });
  rules.forEach((r, i) => stmts.push(db.prepare('INSERT INTO erp_config_rules (id, company_id, product_id, kind, if_option, if_value, then_option, then_values_json, message, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(r.id, a.companyId, p.id, r.kind, r.ifOption, r.ifValue, r.thenOption, JSON.stringify(r.thenValues), r.message, i)));
  stmts.push(eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'product.configurator_saved', entityType: 'product', entityId: p.id, productId: p.id, summary: `${p.number}: configure-to-order options saved (${options.length} options, ${rules.length} rules)`, after: { options: options.map((o) => o.key), rules: rules.length }, at: t }));
  await db.batch(stmts);
  return c.json(await design(db, a.companyId, p.id));
});

configuratorRoutes.post('/c/:company/products/:id/configure', async (c) => {
  const preview = c.req.query('preview') === '1';
  const a = await requireErp(c, preview ? 'products.view' : 'products.configure');
  const db = c.env.DB;
  await rateLimit(db, `erp-configure:${a.userId}`, 120, 60_000);
  const p = await baseProduct(db, a.companyId, c.req.param('id'));
  const input = await body(c, z.object({ selection: z.record(z.string().max(40), z.string().max(60)) }));
  const d = await design(db, a.companyId, p.id);
  if (!d.options.length) throw new HttpError(400, `${p.number} has no options to configure: add them first`);
  const r = checkSelection(d.options, d.rules, input.selection);
  const priceCents = p.price_cents === null ? null : p.price_cents + r.priceDeltaCents;
  const costCents = p.standard_cost_cents === null ? null : p.standard_cost_cents + r.costDeltaCents;
  const result = { ok: r.ok, errors: r.errors, selection: r.clean, labels: r.labels, priceCents, standardCostCents: costCents, priceDeltaCents: r.priceDeltaCents, currency: p.currency };
  if (preview || !r.ok) {
    if (!r.ok && !preview) throw new HttpError(400, r.errors.join('. '));
    return c.json(result);
  }
  if (priceCents !== null && priceCents < 0) throw new HttpError(400, 'This configuration would have a price below zero: check the price changes of its values');
  if (p.archived_at) throw new HttpError(400, `${p.number} is archived`);
  const key = canonical(r.clean);
  const find = () => db.prepare('SELECT id FROM erp_products WHERE company_id = ? AND variant_of = ? AND config_key = ?').bind(a.companyId, p.id, key).first<{ id: string }>();
  const existing = await find();
  if (existing) return c.json({ ...result, created: false, variant: productDTO(await loadProduct(db, a.companyId, existing.id)) });
  const count = await db.prepare('SELECT COUNT(*) AS n FROM erp_products WHERE company_id = ? AND variant_of = ? AND config_key IS NOT NULL').bind(a.companyId, p.id).first<{ n: number }>();
  const seq = String((count?.n ?? 0) + 1).padStart(3, '0');
  const candidate = `${p.number}-C${seq}`;
  const number = NUMBER_RE.test(candidate) && !(await db.prepare('SELECT 1 FROM erp_products WHERE company_id = ? AND number = ?').bind(a.companyId, candidate).first()) ? candidate : undefined;
  const sku = p.sku && r.skuSuffix ? `${p.sku}${r.skuSuffix}`.slice(0, 80) : undefined;
  const skuFree = sku ? !(await db.prepare('SELECT 1 FROM erp_products WHERE company_id = ? AND sku = ?').bind(a.companyId, sku).first()) : false;
  const attrs = Object.fromEntries(d.options.filter((o) => r.clean[o.key]).map((o) => [o.key, o.values.find((v) => v.value === r.clean[o.key])!.label]));
  const made = await productStatements(
    db,
    a,
    {
      number,
      sku: skuFree ? sku : undefined,
      name: `${p.name} (${r.labels.join(', ')})`.slice(0, 200),
      description: p.description ?? '',
      type: p.type,
      category: p.category,
      subcategory: p.subcategory,
      family: p.family || p.name,
      uom: p.uom,
      manufacturer: p.manufacturer,
      currency: p.currency,
      material: p.material,
      priceCents: priceCents ?? undefined,
      standardCostCents: costCents !== null && costCents >= 0 ? costCents : undefined,
      lifecycle: 'active',
      variantAttributes: attrs,
    } as any,
    p.id,
  );
  const t = now();
  try {
    await db.batch([
      ...made.stmts,
      db.prepare('UPDATE erp_products SET config_key = ? WHERE company_id = ? AND id = ?').bind(key, a.companyId, made.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'product.configured', entityType: 'product', entityId: p.id, productId: p.id, summary: `${p.number} configured as ${made.number}: ${r.labels.join(', ')}${priceCents !== null ? `, ${dollars(priceCents)} ${p.currency}` : ''}`.slice(0, 500), after: { variant: made.id, selection: r.clean }, at: t }),
    ]);
  } catch (e) {
    // the same configuration made at the same moment by someone else: theirs is the variant
    if (/UNIQUE/i.test(String((e as Error)?.message ?? e))) {
      const again = await find();
      if (again) return c.json({ ...result, created: false, variant: productDTO(await loadProduct(db, a.companyId, again.id)) });
    }
    throw e;
  }
  return c.json({ ...result, created: true, variant: productDTO(await loadProduct(db, a.companyId, made.id)) }, 201);
});
