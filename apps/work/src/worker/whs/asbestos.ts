// BIZOMAT WHS, Release W2, stream C: asbestos registers and their plans (docs/whs/design/design-w2.md, sections 3 A and
// 6.3). A register per building or area of a site, kept by this company or by another person with management or
// control; its entries (identified or assumed), or a dated statement that no asbestos is identified, never both; status,
// labels, removal with its references, copies given, handover and the plans as Controlled documents (read only).
//
//   GET  /c/:company/asbestos?siteId=&status=&format=csv, GET /asbestos/:id     every person in the company
//   POST /c/:company/asbestos, PATCH /asbestos/:id                               registers
//   POST /c/:company/asbestos/:id/statement                                      approve
//   POST /c/:company/asbestos/:id/items, PATCH .../items/:itemId                  registers
//   POST /c/:company/asbestos/:id/items/:itemId/status                            registers (removed is final)
//   POST /c/:company/asbestos/:id/plan                                           registers
//   POST /c/:company/asbestos/:id/handover, POST /asbestos/:id/archive          approve
//
// No entry is added while the register states that no asbestos is identified: that rule is a guard in the same
// transaction as the insert (W2_INSERT_GUARDS.asbestosItemWhileNone), because migration 0044 has no INSERT trigger; the
// statement itself is refused by a trigger while an entry is not removed. BIZOMAT never decides whether material is
// asbestos: it records what a competent person identified or what the company assumes.
import { Hono } from 'hono';
import { z } from 'zod';
import type { AppEnv } from '../env';
import { HttpError, andAll, body, newId, notFound, now } from '../lib/util';
import { assertWhs, requireWhs, type WhsAccess } from './access';
import type { FileTarget, W2FileKind } from './file-kinds';
import { ASBESTOS_BASIS, ASBESTOS_CONDITIONS, ASBESTOS_FRIABLE, ASBESTOS_HELD_BY, ASBESTOS_PLANS, ASBESTOS_REGISTER_STATUS, ASBESTOS_STATUS, BUILT_BY_2003, COPY_METHODS, addMonths, retentionOf } from './lists-w2';
import { W2_INSERT_GUARDS, WHS_KIND_LABEL, copiesOf, eventStmt, failIfStmt, filesOf, historyOf, labelChecksOf, lastReviews, likeOf, nextNumber, registerIntervals, reviewsOf, searchText, todayFrom, zDate, zKind, zLong, zText } from './util';
import { assertSharedDoc, assertSite, assertSupplier, nextSeq, notFuture, optionalBody, runW2, sitePacks } from './w2';

export const asbestosRoutes = new Hono<AppEnv>();

const zId = z.string().max(64);

// ------------------------------------------------------------------ DTOs

function registerDTO(r: any, today: string, months: { register: number; plan: number }, lastReview: string | null) {
  const base = lastReview ?? (r.created_at ? new Date(r.created_at).toISOString().slice(0, 10) : today);
  const reviewDue = addMonths(base, months.register);
  return {
    id: r.id,
    number: r.number,
    siteId: r.site_id,
    siteName: r.site_name ?? null,
    building: r.building,
    assetId: r.asset_id,
    assetName: r.asset_name ?? null,
    heldBy: r.held_by,
    heldByLabel: WHS_KIND_LABEL(ASBESTOS_HELD_BY, r.held_by),
    holderName: r.holder_name,
    copyReceivedOn: r.copy_received_on,
    builtBy2003: r.built_by_2003,
    builtBy2003Label: WHS_KIND_LABEL(BUILT_BY_2003, r.built_by_2003),
    noneIdentified: !!r.none_identified,
    statementOn: r.statement_on,
    statementBasis: r.statement_basis,
    statementByName: r.statement_by_name,
    ampDocId: r.amp_doc_id,
    noaDocId: r.noa_doc_id,
    status: r.status,
    statusLabel: WHS_KIND_LABEL(ASBESTOS_REGISTER_STATUS, r.status),
    handedOverOn: r.handed_over_on,
    handedOverTo: r.handed_over_to,
    present: Number(r.present_count ?? 0),
    lastReview,
    reviewDue,
    reviewOverdue: r.status === 'active' && reviewDue < today,
    updatedAt: r.updated_at,
  };
}

function itemDTO(i: any) {
  return {
    id: i.id,
    seq: i.seq,
    location: i.location,
    inaccessible: !!i.inaccessible,
    basis: i.basis,
    basisLabel: WHS_KIND_LABEL(ASBESTOS_BASIS, i.basis),
    identifiedOn: i.identified_on,
    identifiedBy: i.identified_by,
    identifiedBySupplierId: i.identified_by_supplier_id,
    sampled: !!i.sampled,
    sampleRef: i.sample_ref,
    laboratory: i.laboratory,
    analysisResult: i.analysis_result,
    material: i.material,
    asbestosType: i.asbestos_type,
    friable: i.friable,
    friableLabel: WHS_KIND_LABEL(ASBESTOS_FRIABLE, i.friable),
    condition: i.condition,
    conditionLabel: WHS_KIND_LABEL(ASBESTOS_CONDITIONS, i.condition),
    extent: i.extent,
    status: i.status,
    statusLabel: WHS_KIND_LABEL(ASBESTOS_STATUS, i.status),
    removedOn: i.removed_on,
    removalWorkOrderId: i.removal_work_order_id,
    removalWorkOrderNumber: i.wo_number ?? null,
    removalistSupplierId: i.removalist_supplier_id,
    removalistName: i.removalist_name || i.removalist_supplier_name || '',
    clearanceOn: i.clearance_on,
    clearanceBy: i.clearance_by,
    wasteRecordId: i.waste_record_id,
    notes: i.notes,
    updatedAt: i.updated_at,
  };
}

const REGISTER_SELECT = `SELECT r.*, s.name AS site_name, ma.name AS asset_name,
    (SELECT COUNT(*) FROM whs_asbestos_items i WHERE i.company_id = r.company_id AND i.register_id = r.id AND i.status <> 'removed') AS present_count
  FROM whs_asbestos_registers r JOIN mt_sites s ON s.company_id = r.company_id AND s.id = r.site_id LEFT JOIN mt_assets ma ON ma.company_id = r.company_id AND ma.id = r.asset_id`;
const ITEM_SELECT = `SELECT i.*, wo.number AS wo_number, rs.legal_name AS removalist_supplier_name FROM whs_asbestos_items i
  LEFT JOIN mt_work_orders wo ON wo.company_id = i.company_id AND wo.id = i.removal_work_order_id
  LEFT JOIN erp_suppliers rs ON rs.company_id = i.company_id AND rs.id = i.removalist_supplier_id`;

async function loadRegister(db: D1Database, a: WhsAccess, id: string) {
  const r = await db.prepare(`${REGISTER_SELECT} WHERE r.company_id = ? AND r.id = ?`).bind(a.companyId, id).first<any>();
  if (!r) throw notFound('Asbestos register');
  return r;
}

async function loadItem(db: D1Database, a: WhsAccess, registerId: string, itemId: string) {
  const i = await db.prepare(`${ITEM_SELECT} WHERE i.company_id = ? AND i.register_id = ? AND i.id = ?`).bind(a.companyId, registerId, itemId).first<any>();
  if (!i) throw notFound('Asbestos register entry');
  return i;
}

async function intervalsFor(db: D1Database, companyId: string) {
  const i = await registerIntervals(db, companyId);
  return { register: i.asbestosRegisterReviewMonths, plan: i.asbestosPlanReviewMonths };
}

const ACTIVE_AREA = { whs_asbestos_registers: 'This site already has an asbestos register in use for that building or area' };

async function planInfo(db: D1Database, companyId: string, docId: string | null) {
  if (!docId) return null;
  const d = await db.prepare("SELECT id, number, title, status FROM erp_objects WHERE company_id = ? AND id = ? AND object = 'doc_controlled'").bind(companyId, docId).first<any>();
  return d ? { id: d.id, number: d.number, title: d.title, status: d.status } : null;
}

// ------------------------------------------------------------------ registers

asbestosRoutes.get('/c/:company/asbestos', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const today = todayFrom(c.req.query('today'));
  const where: string[] = [];
  const args: unknown[] = [a.companyId];
  const site = c.req.query('siteId');
  if (site) {
    where.push('r.site_id = ?');
    args.push(site);
  }
  const status = c.req.query('status');
  if (status && Object.hasOwn(ASBESTOS_REGISTER_STATUS, status)) {
    where.push('r.status = ?');
    args.push(status);
  }
  const q = c.req.query('q');
  if (q?.trim()) {
    where.push('r.search LIKE ?');
    args.push(likeOf(q));
  }
  const rows = await db.prepare(`${REGISTER_SELECT} WHERE r.company_id = ?${andAll(where)} ORDER BY s.name, r.building LIMIT 500`).bind(...args).all<any>();
  const months = await intervalsFor(db, a.companyId);
  const reviews = await lastReviews(db, a.companyId, 'asbestos_register');
  const list = rows.results.map((r) => registerDTO(r, today, months, reviews.get(r.id) ?? null));
  if (c.req.query('format') === 'csv') {
    const { csvResponse } = await import('../erp/util');
    return csvResponse(`whs-asbestos-${today}`, [
      ['Number', 'Site', 'Building or area', 'Held by', 'Built', 'No asbestos identified', 'Statement date', 'Entries present', 'Status', 'Last review', 'Review due'],
      ...list.map((r) => [r.number, r.siteName ?? '', r.building, r.heldBy === 'other' ? r.holderName : r.heldByLabel, r.builtBy2003Label, r.noneIdentified ? 'yes' : 'no', r.statementOn ?? '', r.present, r.statusLabel, r.lastReview ?? '', r.reviewDue]),
    ]);
  }
  return c.json({ registers: list, can: { edit: a.can.registers, approve: a.can.approve } });
});

const zRegister = z.object({
  siteId: zId,
  building: zText(200).min(1, 'Say which building or area'),
  assetId: zId.nullable().optional(),
  heldBy: zKind(ASBESTOS_HELD_BY, 'holder').optional(),
  holderName: zText(200).optional(),
  copyReceivedOn: zDate.optional(),
  builtBy2003: zKind(BUILT_BY_2003, 'answer to when it was built').optional(),
});

async function assertAsset(db: D1Database, companyId: string, assetId: string) {
  if (!(await db.prepare('SELECT 1 FROM mt_assets WHERE company_id = ? AND id = ?').bind(companyId, assetId).first())) throw new HttpError(400, 'The asset must be one of this company’s Maintenance assets');
}

asbestosRoutes.post('/c/:company/asbestos', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const input = await body(c, zRegister);
  const today = todayFrom(c.req.query('today'));
  const siteName = await assertSite(db, a.companyId, input.siteId);
  if (input.assetId) await assertAsset(db, a.companyId, input.assetId);
  const heldBy = input.heldBy ?? 'company';
  if (heldBy === 'other' && !input.holderName?.trim()) throw new HttpError(400, 'Name the person with management or control who keeps the register');
  notFuture(input.copyReceivedOn, today, 'The date the copy was received');
  const id = newId();
  const number = await nextNumber(db, a.companyId, 'asbestos_register');
  const t = now();
  await runW2(
    db,
    [
      db
        .prepare('INSERT INTO whs_asbestos_registers (id, company_id, number, site_id, building, asset_id, held_by, holder_name, copy_received_on, built_by_2003, status, search, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(id, a.companyId, number, input.siteId, input.building, input.assetId ?? null, heldBy, heldBy === 'other' ? input.holderName!.trim() : '', input.copyReceivedOn ?? null, input.builtBy2003 ?? 'unknown', 'active', searchText(number, input.building, siteName), a.userId, t, t),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'asbestos_register.created', entityType: 'asbestos_register', entityId: id, summary: `${number} started for ${siteName}: ${input.building}`, at: t }),
    ],
    { unique: ACTIVE_AREA },
  );
  return c.json(registerDTO(await loadRegister(db, a, id), today, await intervalsFor(db, a.companyId), null), 201);
});

asbestosRoutes.get('/c/:company/asbestos/:id', async (c) => {
  const a = await requireWhs(c);
  const db = c.env.DB;
  const today = todayFrom(c.req.query('today'));
  const r = await loadRegister(db, a, c.req.param('id'));
  const items = await db.prepare(`${ITEM_SELECT} WHERE i.company_id = ? AND i.register_id = ? ORDER BY i.seq`).bind(a.companyId, r.id).all<any>();
  const reviews = await reviewsOf(db, a.companyId, 'asbestos_register', r.id);
  const packs = await sitePacks(db, a.companyId, r.site_id);
  const itemList = await Promise.all(items.results.map(async (i) => ({ ...itemDTO(i), labelChecks: await labelChecksOf(db, a.companyId, 'asbestos_item', i.id, 20), files: await filesOf(db, a.companyId, 'asbestos_item', i.id) })));
  return c.json({
    register: registerDTO(r, today, await intervalsFor(db, a.companyId), reviews[0]?.reviewedOn ?? null),
    items: itemList,
    plans: { amp: await planInfo(db, a.companyId, r.amp_doc_id), noa: await planInfo(db, a.companyId, r.noa_doc_id) },
    retention: retentionOf('asbestos_register', { packs }),
    files: await filesOf(db, a.companyId, 'asbestos_register', r.id),
    // reviews, copies given and the history are for WHS readers
    reviews: a.can.view ? reviews : [],
    copies: a.can.view ? [...(await copiesOf(db, a.companyId, 'asbestos_register', r.id)), ...(await copiesOf(db, a.companyId, 'asbestos_plan', r.id))] : [],
    history: a.can.view ? await historyOf(db, a.companyId, 'asbestos_register', r.id) : [],
    can: { edit: a.can.registers && r.status === 'active', approve: a.can.approve && r.status === 'active', view: a.can.view },
  });
});

/** A register that is still in use (409 otherwise): handed over and archived registers are kept as they are. */
function assertActive(r: any) {
  if (r.status !== 'active') throw new HttpError(409, `${r.number} is ${WHS_KIND_LABEL(ASBESTOS_REGISTER_STATUS, r.status).toLowerCase()}: it is kept as it is`);
}
const stillActive = (db: D1Database, companyId: string, id: string) => failIfStmt(db, companyId, "EXISTS (SELECT 1 FROM whs_asbestos_registers WHERE company_id = ? AND id = ? AND status <> 'active')", [companyId, id]);

asbestosRoutes.patch('/c/:company/asbestos/:id', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const r = await loadRegister(db, a, c.req.param('id'));
  assertActive(r);
  const input = await body(c, zRegister.omit({ siteId: true }).partial());
  const today = todayFrom(c.req.query('today'));
  if (input.assetId) await assertAsset(db, a.companyId, input.assetId);
  notFuture(input.copyReceivedOn, today, 'The date the copy was received');
  const heldBy = input.heldBy ?? r.held_by;
  const holderName = heldBy === 'other' ? (input.holderName ?? r.holder_name).trim() : '';
  if (heldBy === 'other' && !holderName) throw new HttpError(400, 'Name the person with management or control who keeps the register');
  const next = { building: input.building ?? r.building, asset_id: input.assetId !== undefined ? input.assetId : r.asset_id, held_by: heldBy, holder_name: holderName, copy_received_on: input.copyReceivedOn !== undefined ? input.copyReceivedOn : r.copy_received_on, built_by_2003: input.builtBy2003 ?? r.built_by_2003 };
  const fields = Object.keys(next).filter((f) => (next as any)[f] !== r[f]);
  const months = await intervalsFor(db, a.companyId);
  if (!fields.length) return c.json(registerDTO(r, today, months, null));
  const t = now();
  await runW2(
    db,
    [
      stillActive(db, a.companyId, r.id),
      db.prepare('UPDATE whs_asbestos_registers SET building = ?, asset_id = ?, held_by = ?, holder_name = ?, copy_received_on = ?, built_by_2003 = ?, search = ?, updated_at = ? WHERE company_id = ? AND id = ?').bind(next.building, next.asset_id, next.held_by, next.holder_name, next.copy_received_on, next.built_by_2003, searchText(r.number, next.building, r.site_name), t, a.companyId, r.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'asbestos_register.updated', entityType: 'asbestos_register', entityId: r.id, summary: `${r.number} changed: ${fields.join(', ')}`, before: Object.fromEntries(fields.map((f) => [f, r[f]])), after: Object.fromEntries(fields.map((f) => [f, (next as any)[f]])), at: t }),
    ],
    { guard: 'The register was handed over or archived meanwhile', unique: ACTIVE_AREA },
  );
  return c.json(registerDTO(await loadRegister(db, a, r.id), today, months, null));
});

asbestosRoutes.post('/c/:company/asbestos/:id/statement', async (c) => {
  const a = await requireWhs(c, 'approve');
  const db = c.env.DB;
  const r = await loadRegister(db, a, c.req.param('id'));
  assertActive(r);
  const input = await body(c, z.union([z.object({ none: z.literal(true), on: zDate.refine((v) => !!v, 'Say when the statement is made'), basis: zLong(2000).min(3, 'Say what the statement relies on') }), z.object({ none: z.literal(false), reason: zLong(1000).min(3, 'Say why the statement is withdrawn') })]));
  const today = todayFrom(c.req.query('today'));
  const t = now();
  if (input.none) {
    notFuture(input.on, today, 'The statement date');
    if (Number(r.present_count) > 0) throw new HttpError(409, 'The register has entries that are not removed: a statement that no asbestos is identified cannot stand beside them');
    await runW2(
      db,
      [
        stillActive(db, a.companyId, r.id),
        // the trigger whs_asbestos_none_needs_no_items refuses this while an entry is not removed (also if one was added meanwhile)
        db.prepare('UPDATE whs_asbestos_registers SET none_identified = 1, statement_on = ?, statement_basis = ?, statement_by = ?, statement_by_name = ?, updated_at = ? WHERE company_id = ? AND id = ?').bind(input.on, input.basis, a.userId, a.userName, t, a.companyId, r.id),
        eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'asbestos_register.statement', entityType: 'asbestos_register', entityId: r.id, summary: `${r.number}: stated on ${input.on} that no asbestos is identified`, after: { on: input.on, basis: input.basis }, at: t }),
      ],
      { guard: 'The register was handed over or archived meanwhile' },
    );
  } else {
    if (!r.none_identified) throw new HttpError(409, 'The register holds no statement to withdraw');
    await runW2(
      db,
      [
        stillActive(db, a.companyId, r.id),
        db.prepare('UPDATE whs_asbestos_registers SET none_identified = 0, updated_at = ? WHERE company_id = ? AND id = ?').bind(t, a.companyId, r.id),
        eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'asbestos_register.statement_withdrawn', entityType: 'asbestos_register', entityId: r.id, summary: `${r.number}: the statement that no asbestos is identified was withdrawn`, before: { on: r.statement_on, basis: r.statement_basis }, after: { reason: input.reason }, at: t }),
      ],
      { guard: 'The register was handed over or archived meanwhile' },
    );
  }
  return c.json(registerDTO(await loadRegister(db, a, r.id), today, await intervalsFor(db, a.companyId), null));
});

// ------------------------------------------------------------------ entries

const zItem = z.object({
  location: zText(300).min(1, 'Say where it is'),
  inaccessible: z.boolean().optional(),
  basis: zKind(ASBESTOS_BASIS, 'basis').optional(),
  identifiedOn: zDate.optional(),
  identifiedBy: zText(200).optional(),
  identifiedBySupplierId: zId.nullable().optional(),
  sampled: z.boolean().optional(),
  sampleRef: zText(100).optional(),
  laboratory: zText(200).optional(),
  analysisResult: zText(500).optional(),
  material: zText(200).optional(),
  asbestosType: zText(100).optional(),
  friable: zKind(ASBESTOS_FRIABLE, 'answer to friable').optional(),
  condition: zKind(ASBESTOS_CONDITIONS, 'condition').optional(),
  extent: zText(300).optional(),
  notes: zLong(3000).optional(),
});

asbestosRoutes.post('/c/:company/asbestos/:id/items', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const r = await loadRegister(db, a, c.req.param('id'));
  assertActive(r);
  if (r.none_identified) throw new HttpError(409, 'The register states that no asbestos is identified: withdraw the statement before adding an entry');
  const input = await body(c, zItem);
  const today = todayFrom(c.req.query('today'));
  const identifiedOn = input.identifiedOn ?? today;
  notFuture(identifiedOn, today, 'The date identified');
  if (input.identifiedBySupplierId) await assertSupplier(db, a.companyId, input.identifiedBySupplierId, 'The competent person’s business');
  const id = newId();
  const insert = async () => {
    const seq = await nextSeq(db, 'whs_asbestos_items', 'register_id', a.companyId, r.id);
    const t = now();
    await runW2(
      db,
      [
        stillActive(db, a.companyId, r.id),
        // migration 0044 has no INSERT trigger: "no entry while the register states none is identified" is this guard,
        // in the same batch as the insert (a statement made meanwhile makes the whole batch fail)
        W2_INSERT_GUARDS.asbestosItemWhileNone(db, a.companyId, r.id),
        db
          .prepare(
            `INSERT INTO whs_asbestos_items (id, company_id, register_id, seq, location, inaccessible, basis, identified_on, identified_by, identified_by_supplier_id, sampled, sample_ref, laboratory, analysis_result, material, asbestos_type, friable, condition, extent, status, notes, search, created_by, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'present', ?, ?, ?, ?, ?)`,
          )
          .bind(id, a.companyId, r.id, seq, input.location, input.inaccessible ? 1 : 0, input.basis ?? 'identified', identifiedOn, input.identifiedBy ?? '', input.identifiedBySupplierId ?? null, input.sampled ? 1 : 0, input.sampleRef ?? '', input.laboratory ?? '', input.analysisResult ?? '', input.material ?? '', input.asbestosType ?? '', input.friable ?? 'unknown', input.condition ?? 'unknown', input.extent ?? '', input.notes ?? '', searchText(r.number, input.location, input.material), a.userId, t, t),
        eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'asbestos_item.added', entityType: 'asbestos_register', entityId: r.id, summary: `${r.number} entry ${seq} added: ${input.location}`, at: t }),
      ],
      { guard: 'The register was handed over or archived meanwhile' },
    );
  };
  try {
    await insert();
  } catch (e) {
    const msg = String((e as Error)?.message ?? e);
    // one retry when two entries took the same number at once
    if (/UNIQUE constraint failed: whs_asbestos_items/i.test(msg)) await insert();
    // the second guard (no statement) held: the stillActive guard is checked first, so tell them apart by a fresh read
    else if (e instanceof HttpError && e.status === 409) {
      const now2 = await loadRegister(db, a, r.id);
      if (now2.status === 'active' && now2.none_identified) throw new HttpError(409, 'The register now states that no asbestos is identified: withdraw the statement before adding an entry');
      throw e;
    } else throw e;
  }
  return c.json(itemDTO(await loadItem(db, a, r.id, id)), 201);
});

asbestosRoutes.patch('/c/:company/asbestos/:id/items/:itemId', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const r = await loadRegister(db, a, c.req.param('id'));
  assertActive(r);
  const i = await loadItem(db, a, r.id, c.req.param('itemId'));
  const input = await body(c, zItem.partial());
  const today = todayFrom(c.req.query('today'));
  // a removed entry takes notes only
  if (i.status === 'removed' && Object.keys(input).some((k) => k !== 'notes')) throw new HttpError(409, 'A removed entry is kept as it was: only its notes can change');
  if (input.identifiedOn) notFuture(input.identifiedOn, today, 'The date identified');
  if (input.identifiedBySupplierId) await assertSupplier(db, a.companyId, input.identifiedBySupplierId, 'The competent person’s business');
  const cols: Record<string, unknown> = {
    location: input.location,
    inaccessible: input.inaccessible === undefined ? undefined : input.inaccessible ? 1 : 0,
    basis: input.basis,
    identified_on: input.identifiedOn ?? undefined,
    identified_by: input.identifiedBy,
    identified_by_supplier_id: input.identifiedBySupplierId,
    sampled: input.sampled === undefined ? undefined : input.sampled ? 1 : 0,
    sample_ref: input.sampleRef,
    laboratory: input.laboratory,
    analysis_result: input.analysisResult,
    material: input.material,
    asbestos_type: input.asbestosType,
    friable: input.friable,
    condition: input.condition,
    extent: input.extent,
    notes: input.notes,
  };
  const fields = Object.keys(cols).filter((k) => cols[k] !== undefined && cols[k] !== i[k]);
  if (!fields.length) return c.json(itemDTO(i));
  const t = now();
  await runW2(
    db,
    [
      stillActive(db, a.companyId, r.id),
      db.prepare(`UPDATE whs_asbestos_items SET ${fields.map((f) => `${f} = ?`).join(', ')}, updated_at = ? WHERE company_id = ? AND id = ?`).bind(...fields.map((f) => cols[f]), t, a.companyId, i.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'asbestos_item.updated', entityType: 'asbestos_register', entityId: r.id, summary: `${r.number} entry ${i.seq} changed: ${fields.join(', ')}`, before: Object.fromEntries(fields.map((f) => [f, i[f]])), after: Object.fromEntries(fields.map((f) => [f, cols[f]])), at: t }),
    ],
    { guard: 'The register was handed over or archived meanwhile' },
  );
  return c.json(itemDTO(await loadItem(db, a, r.id, i.id)));
});

asbestosRoutes.post('/c/:company/asbestos/:id/items/:itemId/status', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const r = await loadRegister(db, a, c.req.param('id'));
  assertActive(r);
  const i = await loadItem(db, a, r.id, c.req.param('itemId'));
  const input = await body(
    c,
    z.object({
      status: zKind(ASBESTOS_STATUS, 'status'),
      removedOn: zDate.optional(),
      workOrderId: zId.nullable().optional(),
      removalistSupplierId: zId.nullable().optional(),
      removalistName: zText(200).optional(),
      clearanceOn: zDate.optional(),
      clearanceBy: zText(200).optional(),
      wasteRecordId: zId.nullable().optional(),
    }),
  );
  const today = todayFrom(c.req.query('today'));
  if (i.status === 'removed') throw new HttpError(409, 'A removed entry stays removed: record a new identification');
  if (input.status === i.status) return c.json(itemDTO(i));
  if (input.status === 'removed') {
    if (!input.removedOn) throw new HttpError(400, 'Say when it was removed');
    notFuture(input.removedOn, today, 'The removal date');
    notFuture(input.clearanceOn, today, 'The clearance inspection date');
    if (input.clearanceOn && input.clearanceOn < input.removedOn) throw new HttpError(400, 'The clearance inspection comes after the removal');
    if (input.workOrderId && !(await db.prepare('SELECT 1 FROM mt_work_orders WHERE company_id = ? AND id = ?').bind(a.companyId, input.workOrderId).first())) throw new HttpError(400, 'The work order must be one of this company’s');
    if (input.removalistSupplierId) await assertSupplier(db, a.companyId, input.removalistSupplierId, 'The removalist');
    if (input.wasteRecordId && !(await db.prepare("SELECT 1 FROM erp_objects WHERE company_id = ? AND id = ? AND object = 'env_record'").bind(a.companyId, input.wasteRecordId).first())) throw new HttpError(400, 'The waste record must be one of this company’s Environment records');
  }
  const removed = input.status === 'removed';
  const t = now();
  await runW2(
    db,
    [
      stillActive(db, a.companyId, r.id),
      db
        .prepare('UPDATE whs_asbestos_items SET status = ?, removed_on = ?, removal_work_order_id = ?, removalist_supplier_id = ?, removalist_name = ?, clearance_on = ?, clearance_by = ?, waste_record_id = ?, updated_at = ? WHERE company_id = ? AND id = ?')
        .bind(input.status, removed ? input.removedOn : null, removed ? (input.workOrderId ?? null) : null, removed ? (input.removalistSupplierId ?? null) : null, removed ? (input.removalistName ?? '') : '', removed ? (input.clearanceOn ?? null) : null, removed ? (input.clearanceBy ?? '') : '', removed ? (input.wasteRecordId ?? null) : null, t, a.companyId, i.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'asbestos_item.status', entityType: 'asbestos_register', entityId: r.id, summary: `${r.number} entry ${i.seq}: ${WHS_KIND_LABEL(ASBESTOS_STATUS, i.status)} to ${WHS_KIND_LABEL(ASBESTOS_STATUS, input.status)}${removed ? ` on ${input.removedOn}` : ''}`, at: t }),
    ],
    { guard: 'The register was handed over or archived meanwhile' },
  );
  return c.json(itemDTO(await loadItem(db, a, r.id, i.id)));
});

// ------------------------------------------------------------------ plans, handover, archive

asbestosRoutes.post('/c/:company/asbestos/:id/plan', async (c) => {
  const a = await requireWhs(c, 'registers');
  const db = c.env.DB;
  const r = await loadRegister(db, a, c.req.param('id'));
  assertActive(r);
  const input = await body(c, z.object({ kind: zKind(ASBESTOS_PLANS, 'kind of plan'), docId: zId.nullable() }));
  const doc = input.docId ? await assertSharedDoc(db, a.companyId, input.docId, 'The plan') : null;
  const col = input.kind === 'amp' ? 'amp_doc_id' : 'noa_doc_id';
  const t = now();
  await runW2(
    db,
    [
      stillActive(db, a.companyId, r.id),
      db.prepare(`UPDATE whs_asbestos_registers SET ${col} = ?, updated_at = ? WHERE company_id = ? AND id = ?`).bind(input.docId, t, a.companyId, r.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'asbestos_plan.linked', entityType: 'asbestos_register', entityId: r.id, summary: doc ? `${r.number}: ${WHS_KIND_LABEL(ASBESTOS_PLANS, input.kind)} is ${doc.number} ${doc.title}` : `${r.number}: ${WHS_KIND_LABEL(ASBESTOS_PLANS, input.kind)} unlinked`, at: t }),
    ],
    { guard: 'The register was handed over or archived meanwhile' },
  );
  return c.json({ plans: { amp: await planInfo(db, a.companyId, input.kind === 'amp' ? input.docId : r.amp_doc_id), noa: await planInfo(db, a.companyId, input.kind === 'noa' ? input.docId : r.noa_doc_id) } });
});

asbestosRoutes.post('/c/:company/asbestos/:id/handover', async (c) => {
  const a = await requireWhs(c, 'approve');
  const db = c.env.DB;
  const r = await loadRegister(db, a, c.req.param('id'));
  assertActive(r);
  const input = await body(c, z.object({ on: zDate.refine((v) => !!v, 'Say when it was handed over'), to: zText(200).min(1, 'Name the person it was handed over to'), method: zKind(COPY_METHODS, 'way it was given').optional(), note: zLong(1000).optional() }));
  const today = todayFrom(c.req.query('today'));
  notFuture(input.on, today, 'The handover date');
  const t = now();
  await runW2(
    db,
    [
      stillActive(db, a.companyId, r.id),
      db.prepare("UPDATE whs_asbestos_registers SET status = 'handed_over', handed_over_on = ?, handed_over_to = ?, updated_at = ? WHERE company_id = ? AND id = ? AND status = 'active'").bind(input.on, input.to, t, a.companyId, r.id),
      // the copy given is written in the same transaction
      db.prepare("INSERT INTO whs_copies_given (id, company_id, entity_type, entity_id, given_on, purpose, to_name, method, note, given_by, given_by_name, created_at) VALUES (?, ?, 'asbestos_register', ?, ?, 'handover', ?, ?, ?, ?, ?, ?)").bind(newId(), a.companyId, r.id, input.on, input.to, input.method ?? '', input.note ?? '', a.userId, a.userName, t),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'asbestos_register.handed_over', entityType: 'asbestos_register', entityId: r.id, summary: `${r.number} handed over on ${input.on} to ${input.to}`, at: t }),
    ],
    { guard: 'The register was handed over or archived meanwhile' },
  );
  return c.json(registerDTO(await loadRegister(db, a, r.id), today, await intervalsFor(db, a.companyId), null));
});

asbestosRoutes.post('/c/:company/asbestos/:id/archive', async (c) => {
  const a = await requireWhs(c, 'approve');
  const db = c.env.DB;
  const r = await loadRegister(db, a, c.req.param('id'));
  assertActive(r);
  await optionalBody(c, z.object({}).passthrough());
  if (Number(r.present_count) > 0) throw new HttpError(409, 'The register has entries that are not removed: it stays in use');
  const t = now();
  await runW2(
    db,
    [
      failIfStmt(db, a.companyId, "EXISTS (SELECT 1 FROM whs_asbestos_items WHERE company_id = ? AND register_id = ? AND status <> 'removed')", [a.companyId, r.id]),
      db.prepare("UPDATE whs_asbestos_registers SET status = 'archived', updated_at = ? WHERE company_id = ? AND id = ? AND status = 'active'").bind(t, a.companyId, r.id),
      eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'asbestos_register.archived', entityType: 'asbestos_register', entityId: r.id, summary: `${r.number} archived`, at: t }),
    ],
    { guard: 'An entry was added meanwhile: the register stays in use' },
  );
  return c.json(registerDTO(await loadRegister(db, a, r.id), todayFrom(c.req.query('today')), await intervalsFor(db, a.companyId), null));
});

// ------------------------------------------------------------------ files

/** Files of an asbestos register or entry: every person in the company reads them; WHS staff (registers) add them. */
export async function asbestosFileAccess(db: D1Database, a: WhsAccess, kind: W2FileKind, id: string, write: boolean): Promise<FileTarget> {
  if (kind === 'asbestos_item') {
    const i = await db.prepare('SELECT i.seq, r.number, r.status FROM whs_asbestos_items i JOIN whs_asbestos_registers r ON r.company_id = i.company_id AND r.id = i.register_id WHERE i.company_id = ? AND i.id = ?').bind(a.companyId, id).first<any>();
    if (!i) throw notFound('Asbestos register entry');
    if (write) assertWhs(a, 'registers');
    return { label: `entry ${i.seq} of ${i.number}`, entity: 'asbestos_item', locked: i.status !== 'active' };
  }
  const r = await db.prepare('SELECT number, status FROM whs_asbestos_registers WHERE company_id = ? AND id = ?').bind(a.companyId, id).first<any>();
  if (!r) throw notFound('Asbestos register');
  if (write) assertWhs(a, 'registers');
  return { label: `asbestos register ${r.number}`, entity: 'asbestos_register', locked: r.status !== 'active' };
}
