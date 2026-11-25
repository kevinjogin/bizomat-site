// BIZOMAT WHS, Release W2, stream B: hazardous chemicals and safety data sheets (docs/whs/design/design-w2.md, section
// 10). The product master's hazard flag and its guard; who adds sheets; every member reading the current sheet through
// WHS; one current version under two adds at once; superseded versions frozen; a register entry that names a product
// never holding sheets of its own (the guard in the same transaction as the insert); linking moving the sheets without
// copies; places, quantities on hand only for WHS and Inventory readers; the import's dry run and single apply; and
// other companies' references refused.
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { newId } from '../src/worker/lib/util';
import { W2_INSERT_GUARDS } from '../src/worker/whs/util';
import type { Client } from './helpers';
import { day, errorOf, team, w } from './whs-w2-helpers';

const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0x25, 0x45, 0x4f, 0x46, 0x0a]);

async function upload(c: Client, path: string, data: Record<string, unknown>) {
  const form = new FormData();
  form.set('file', new File([PDF], 'sds.pdf', { type: 'application/pdf' }));
  form.set('data', JSON.stringify(data));
  const res = await c.req('POST', path, form as any);
  return res;
}

async function product(owner: Client, co: string, name: string) {
  return owner.json('POST', `/api/erp/c/${co}/products`, { name, type: 'consumable' });
}

describe('BIZOMAT WHS W2: the product master and safety data sheets', () => {
  it('lets product editors and WHS staff add sheets, keeps one current version and freezes superseded ones', async () => {
    const t = await team('SDS');
    await t.owner.json('PUT', `/api/erp/c/${t.co}/roles/${t.worker2.userId}`, { roles: ['engineer'] });
    const p = await product(t.owner, t.co, 'Solvent degreaser');
    // a plain member cannot add a sheet; an engineer and a WHS officer can
    expect((await upload(t.worker, `/api/erp/c/${t.co}/products/${p.id}/sds`, { nameOnSds: 'Degreaser' })).status).toBe(403);
    const first = await upload(t.worker2, `/api/erp/c/${t.co}/products/${p.id}/sds`, { nameOnSds: 'Degreaser X', signalWord: 'Danger', hazardClasses: ['Flammable liquid category 2'], pictograms: ['GHS02'], expectedCurrentId: null });
    expect(first.status).toBe(201);
    const v1 = (await first.json()) as any;
    // two people adding at once from the same version: the second is refused, nothing is lost
    const second = await upload(t.officer, `/api/erp/c/${t.co}/products/${p.id}/sds`, { nameOnSds: 'Degreaser X v2', issueDate: day(-3), expectedCurrentId: v1.id });
    expect(second.status).toBe(201);
    const v2 = (await second.json()) as any;
    const stale = await upload(t.worker2, `/api/erp/c/${t.co}/products/${p.id}/sds`, { nameOnSds: 'Late', expectedCurrentId: v1.id });
    expect(stale.status).toBe(409);
    expect(await errorOf(stale)).toMatch(/Another version was added meanwhile/);
    const list = await t.worker2.json('GET', `/api/erp/c/${t.co}/products/${p.id}/sds`);
    expect(list.sds.current.id).toBe(v2.id);
    expect(list.sds.versions.map((v: any) => v.status)).toEqual(['current', 'superseded']);
    // a superseded version is kept as it was; the current one takes corrections with their history
    expect((await t.worker2.req('PATCH', `/api/erp/c/${t.co}/products/${p.id}/sds/${v1.id}`, { signalWord: 'Warning' })).status).toBe(409);
    const fixed = await t.worker2.json('PATCH', `/api/erp/c/${t.co}/products/${p.id}/sds/${v2.id}`, { unNumber: '1993' });
    expect(fixed.unNumber).toBe('1993');
    await expect(env.DB.prepare("UPDATE erp_sds SET r2_key = 'x' WHERE company_id = ? AND id = ?").bind(t.co, v2.id).run()).rejects.toThrow(/kept as obtained/);
    await expect(env.DB.prepare('DELETE FROM erp_sds WHERE company_id = ? AND id = ?').bind(t.co, v1.id).run()).rejects.toThrow(/kept/);
    // the hazard flag: No is refused while the register names the product
    await t.officer.json('POST', w(t.co, '/chemicals'), { productId: p.id });
    expect((await t.owner.json('GET', `/api/erp/c/${t.co}/products/${p.id}`)).product.hazchem).toBe('yes');
    const no = await t.owner.req('PUT', `/api/erp/c/${t.co}/products/${p.id}/hazchem`, { hazchem: 'no' });
    expect(no.status).toBe(409);
    expect(await errorOf(no)).toMatch(/hazardous chemicals register as CHM-/);
    // every member reads the current sheet through WHS (a member with no ERP role is a viewer, who reads Products too)
    expect((await t.worker.json('GET', `/api/erp/c/${t.co}/products/${p.id}/sds`)).can.editSds).toBe(false);
    const entries = (await t.worker.json('GET', w(t.co, '/chemicals'))).chemicals;
    expect(entries[0].sds.signalWord).toBe('');
    expect(entries[0].name).toBe('Solvent degreaser');
    const detail = await t.worker.json('GET', w(t.co, `/chemicals/${entries[0].id}`));
    expect(detail.sds.current.nameOnSds).toBe('Degreaser X v2');
    expect((await t.worker.req('GET', detail.sds.current.fileUrl)).status).toBe(200);
  });

  it('never gives an entry that names a product sheets of its own, and moves sheets when an entry is linked', async () => {
    const t = await team('SDS link');
    const own = await t.officer.json('POST', w(t.co, '/chemicals'), { name: 'Bathroom cleaner', exception: 'consumer', exceptionReason: 'Household quantity', siteId: t.siteA });
    expect(own.number).toMatch(/^CHM-\d{5}$/);
    const s1 = await upload(t.officer, w(t.co, `/chemicals/${own.id}/sds`), { nameOnSds: 'Cleaner', expectedCurrentId: null });
    expect(s1.status).toBe(201);
    const sheet = (await s1.json()) as any;
    // an entry naming a product holds no identity of its own
    const p = await product(t.owner, t.co, 'Cleaner concentrate');
    expect((await t.officer.req('POST', w(t.co, '/chemicals'), { productId: p.id, name: 'copy' })).status).toBe(400);

    // linking moves the same rows to the product (no copy), and a second link is refused
    const linked = await t.officer.json('POST', w(t.co, `/chemicals/${own.id}/link-product`), { productId: p.id });
    expect(linked.productId).toBe(p.id);
    expect(linked.name).toBe('Cleaner concentrate');
    const rows = await env.DB.prepare('SELECT id, product_id, chemical_id FROM erp_sds WHERE company_id = ?').bind(t.co).all<any>();
    expect(rows.results).toEqual([{ id: sheet.id, product_id: p.id, chemical_id: null }]);
    expect((await t.officer.req('POST', w(t.co, `/chemicals/${own.id}/link-product`), { productId: p.id })).status).toBe(409);
    expect((await env.DB.prepare('SELECT hazchem FROM erp_products WHERE company_id = ? AND id = ?').bind(t.co, p.id).first<any>()).hazchem).toBe(1);

    // the guard in the same transaction: a sheet of the entry itself is refused now, and nothing is written
    await expect(
      env.DB.batch([
        W2_INSERT_GUARDS.sdsOfProductEntry(env.DB, t.co, own.id),
        env.DB.prepare("INSERT INTO erp_sds (id, company_id, chemical_id, name_on_sds, obtained_on, file_name, mime, size, r2_key, created_at, updated_at) VALUES (?, ?, ?, 'Copy', ?, 'a.pdf', 'application/pdf', 1, 'k', 1, 1)").bind(newId(), t.co, own.id, day()),
      ]),
    ).rejects.toThrow(/NOT NULL constraint failed: whs_done\.key/);
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM erp_sds WHERE company_id = ? AND chemical_id = ?').bind(t.co, own.id).first<{ n: number }>())!.n).toBe(0);
    // through the route, a new sheet goes to the product
    const s2 = await upload(t.officer, w(t.co, `/chemicals/${own.id}/sds`), { nameOnSds: 'Cleaner v2' });
    expect(s2.status).toBe(201);
    expect((await env.DB.prepare("SELECT product_id FROM erp_sds WHERE company_id = ? AND status = 'current'").bind(t.co).first<any>()).product_id).toBe(p.id);
    // an entry never goes back from its product
    await expect(env.DB.prepare('UPDATE whs_chemicals SET product_id = NULL WHERE company_id = ? AND id = ?').bind(t.co, own.id).run()).rejects.toThrow(/stays with its product/);
  });

  it('keeps places to a site or a location, shows quantities to WHS and Inventory readers, and keeps to the company', async () => {
    const t = await team('Chem places');
    const p = await product(t.owner, t.co, 'Acid');
    const entry = await t.officer.json('POST', w(t.co, '/chemicals'), { productId: p.id });
    expect((await t.officer.req('POST', w(t.co, `/chemicals/${entry.id}/places`), {})).status).toBe(400);
    const place = await t.officer.json('POST', w(t.co, `/chemicals/${entry.id}/places`), { siteId: t.siteA, area: 'Store room', maxQuantity: 20, unit: 'L' });
    expect(place.siteName).toBe('Chem places site A');
    await expect(env.DB.prepare('UPDATE whs_chemical_places SET location_id = site_id WHERE company_id = ? AND id = ?').bind(t.co, place.id).run()).rejects.toThrow();
    // live quantities for WHS readers and Inventory readers (a member with no ERP role is a viewer, who reads Inventory)
    expect((await t.manager.json('GET', w(t.co, `/chemicals/${entry.id}`))).onHand).toEqual([]);
    expect((await t.worker.json('GET', w(t.co, `/chemicals/${entry.id}`))).can.quantities).toBe(true);
    expect((await t.worker.json('GET', w(t.co, `/chemicals?siteId=${t.siteA}`))).chemicals).toHaveLength(1);
    expect((await t.worker.json('GET', w(t.co, `/chemicals?siteId=${t.siteB}`))).chemicals).toHaveLength(0);
    expect((await t.manager.json('GET', w(t.co, '/chemicals?view=no-sds'))).chemicals).toHaveLength(1);
    const print = await t.worker.json('GET', w(t.co, `/chemicals/register?siteId=${t.siteA}`));
    expect(print.entries[0].places[0].area).toBe('Store room');
    // another company's product, supplier or site is refused
    const other = await team('Chem places other');
    const theirs = await product(other.owner, other.co, 'Theirs');
    expect((await t.officer.req('POST', w(t.co, '/chemicals'), { productId: theirs.id })).status).toBe(400);
    expect((await t.officer.req('POST', w(t.co, `/chemicals/${entry.id}/places`), { siteId: other.siteA })).status).toBe(400);
    expect((await other.worker.req('GET', w(t.co, `/chemicals/${entry.id}`))).status).toBe(404);
    // discontinued, then the product may be marked No
    await t.officer.json('POST', w(t.co, `/chemicals/${entry.id}/discontinue`), { reason: 'No longer used' });
    expect((await t.owner.json('PUT', `/api/erp/c/${t.co}/products/${p.id}/hazchem`, { hazchem: 'no' })).hazchem).toBe('no');
    expect((await t.officer.req('POST', w(t.co, `/chemicals/${entry.id}/restore`))).status).toBe(409);
  });

  it('imports rows after a dry run, once per file, never creating products or sites', async () => {
    const t = await team('Chem import');
    const p = await t.owner.json('POST', `/api/erp/c/${t.co}/products`, { name: 'Paint thinner', type: 'consumable', sku: 'THIN-1' });
    const csv = ['Product,Name,Site,Area,Max quantity,Unit', 'THIN-1,,A,Paint store,40,L', ',Hand soap,A,Washroom,,', 'NOPE-9,,A,,,', ',Mystery,ZZ,,,'].join('\n');
    const dry = await t.officer.json('POST', w(t.co, '/chemicals/import'), { csv, dryRun: true });
    expect(dry.ready).toBe(2);
    expect(dry.rows.filter((r: any) => !r.ok).map((r: any) => r.errors[0])).toEqual(['No product numbered or with SKU "NOPE-9"', 'No site with code "ZZ"']);
    expect((await t.officer.req('POST', w(t.co, '/chemicals/import'), { csv: `${csv}\n`, token: dry.token })).status).toBe(409);
    const applied = await t.officer.json('POST', w(t.co, '/chemicals/import'), { csv, token: dry.token });
    expect(applied.imported).toBe(2);
    const again = await t.officer.req('POST', w(t.co, '/chemicals/import'), { csv, token: dry.token });
    expect(again.status).toBe(409);
    const list = (await t.officer.json('GET', w(t.co, '/chemicals'))).chemicals;
    expect(list.map((x: any) => x.name).sort()).toEqual(['Hand soap', 'Paint thinner']);
    expect(list.every((x: any) => x.imported)).toBe(true);
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM erp_products WHERE company_id = ?').bind(t.co).first<{ n: number }>())!.n).toBe(1);
    expect((await env.DB.prepare('SELECT hazchem FROM erp_products WHERE company_id = ? AND id = ?').bind(t.co, p.id).first<any>()).hazchem).toBe(1);
    expect((await t.worker.req('POST', w(t.co, '/chemicals/import'), { csv, dryRun: true })).status).toBe(403);
  });
});
