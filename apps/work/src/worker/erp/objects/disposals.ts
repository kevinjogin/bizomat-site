// Disposals of fixed assets (catalogue 18; batch 3, workstream 1; docs/erp/postings.md): an asset, or a share of what it
// still holds, sold, traded in, scrapped, retired, lost or given away (fa_disposal records), approved by someone who
// neither started nor changed it, then posted to the company's Finance business workspace as one balanced journal
// through Finance's own ledger code:
//
//   Dr each accumulated depreciation account, with what this asset's own depreciation journals credited it (its share)
//   Dr disposal proceeds (clearing), the proceeds before tax
//   Cr the asset's cost account, the cost (its share)
//   Cr disposal costs (clearing), the costs before tax
//   Cr gain on disposal, or Dr loss on disposal, the difference
//
// Tax is never in this journal: proceeds invoiced from here make one draft invoice to the buyer in Finance (createDoc,
// once per key), on the proceeds clearing account and with the tax code given, so Finance's documents carry the GST as
// they do for every sale. The journal is refused while the asset's depreciation is not posted up to the month before the
// disposal, or is posted for that month or later, and while the depreciation in Finance does not agree with the schedule.
// The journal, its key, the record of what it took (erp_fa_disposals), the disposal's and the asset's new state and the
// checks that nothing changed meanwhile are one transaction. A share of an asset stays on it as a cut (schedule.ts): the
// rest goes on being depreciated. Reversing puts everything back; a journal reversed in Finance itself is noticed at the
// next action on the asset or the disposal, and the same is put back then, in the order a reversal from here allows (the
// latest disposal first, a part once the depreciation after it is reversed): until then the disposal stays posted here
// and nothing more of the asset is posted. Posting and reversing use the posting service's own pieces (postings.ts): the
// accounts, the lock date rule, the keys and reverseRecord.

import type { Env } from '../../env';
import { HttpError, newId, now, parseJson } from '../../lib/util';
import { accountBalances, chartOf, journalStmts, validateJournal, type AccountRow, type Chart, type LedgerLine } from '../../fin/ledger';
import { auditStmt } from '../../fin/util';
import { todayIn } from '../../../shared/fin/dates';
import { codeFits } from '../../../shared/fin/tax';
import type { ObjectDef } from '../../../shared/erp-objects';
import { segregationOf, type ErpAccess } from '../access';
import { badState, eventStmt } from '../util';
import { resolveCustomer } from '../sales';
import type { Data, RecordRow } from './engine';
import type { HookCtx, StepCtx } from './hooks';
import { addDays, cutsOf, depreciationSchedule, monthBefore, monthName, positionAt, shareOf, type Position } from './schedule';
import { convert, noRate, rateFor } from './fx';
import { failIfStmt, guardFailed, versionGuard } from './guards';
import { customerInput } from './refs';
import { draftInvoice } from './finance';
import { chosen, financeTarget, keyOf, line, needAccounts, openDate, reverseRecord, syncReversed, type FinTarget } from './postings';

type User = { id: string; name: string };

export interface DisposalCtx {
  env: Env;
  a: ErpAccess;
  user: User;
  def: ObjectDef;
  row: RecordRow;
  data: Data;
}

export interface DisposalResult {
  message: string;
  link?: string;
  result?: unknown;
  /** The currency of the journal's amounts: the Finance workspace's. */
  currency?: string;
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const money = (cents: number) => (cents / 100).toFixed(2);
const todayUtc = () => new Date().toISOString().slice(0, 10);
const pctText = (bp: number) => `${Number((bp / 100).toFixed(2))}%`;

const NOUN: Record<string, string> = { sale: 'Sale', trade_in: 'Trade-in', scrapped: 'Scrapping', retired: 'Retirement', lost: 'Loss', donated: 'Gift', other: 'Disposal' };
const DONE: Record<string, string> = { sale: 'sold', trade_in: 'traded in', scrapped: 'scrapped', retired: 'retired from use', lost: 'lost or stolen', donated: 'given away', other: 'disposed of' };
/** Kinds of disposal after which the asset reads Written off (the others: Disposed). */
const WRITTEN_OFF = new Set(['scrapped', 'retired', 'lost', 'other']);
/** The asset's fields a whole disposal sets, kept before it so a reversal puts them back. */
const ASSET_FIELDS = ['disposalDate', 'disposalProceeds', 'gainLoss', 'accumulated', 'bookValue', 'heldPct', 'disposal'] as const;

const assetPage = (companyId: string, id: string) => `/c/${companyId}/m/fixed_assets/fa_asset/${id}`;
export const disposalPage = (companyId: string, id: string) => `/c/${companyId}/m/fixed_assets/fa_disposal/${id}`;

/** The share disposed of, in hundredths of a percent (1 to 10000). */
function bpOf(pct: unknown): number {
  const p = typeof pct === 'number' ? pct : 100;
  const bp = Math.round(p * 100);
  if (!(bp >= 1 && bp <= 10000) || Math.abs(p * 100 - bp) > 1e-6) throw new HttpError(400, 'Share disposed of: give a percentage above 0 and up to 100, with at most two decimals', { field: 'portionPct' });
  return bp;
}

// ------------------------------------------------------------------ what is posted for an asset

interface LiveRow {
  disposal_id: string;
  asset_id: string;
  portion_bp: number;
  disposal_month: string;
  fin_org_id: string;
  journal_id: string;
  cost_cents: number;
  posted_at: number;
  asset_before_json: string;
  number: string | null;
}

/** The asset's disposals posted and not reversed, in the order they were posted. */
async function liveDisposals(db: D1Database, companyId: string, assetId: string): Promise<LiveRow[]> {
  const rows = await db
    .prepare('SELECT d.disposal_id, d.asset_id, d.portion_bp, d.disposal_month, d.fin_org_id, d.journal_id, d.cost_cents, d.posted_at, d.asset_before_json, e.number FROM erp_fa_disposals d LEFT JOIN erp_objects e ON e.company_id = d.company_id AND e.id = d.disposal_id WHERE d.company_id = ? AND d.asset_id = ? AND d.reversed_at IS NULL ORDER BY d.posted_at')
    .bind(companyId, assetId)
    .all<LiveRow>();
  return rows.results;
}

async function assetOf(db: D1Database, companyId: string, id: unknown): Promise<{ row: RecordRow; data: Data } | null> {
  if (typeof id !== 'string' || !id || id.length > 64) return null;
  const row = await db.prepare("SELECT * FROM erp_objects WHERE company_id = ? AND object = 'fa_asset' AND id = ?").bind(companyId, id).first<RecordRow>();
  return row ? { row, data: parseJson<Data>(row.data_json, {}) } : null;
}

/** The months of depreciation the asset has posted to Finance and not reversed (here or in Finance itself). */
async function depreciationPosted(db: D1Database, companyId: string, assetId: string): Promise<{ months: Set<string>; orgs: Set<string> }> {
  const rows = await db
    .prepare("SELECT ev.idempotency_key AS k, ev.target_org_id AS org FROM erp_integration_events ev WHERE ev.company_id = ? AND ev.source_type = 'fa_asset' AND ev.source_id = ? AND ev.kind = 'finance.journal' AND ev.status = 'done' AND NOT EXISTS (SELECT 1 FROM fin_journals j WHERE j.id = ev.target_ref AND j.org_id = ev.target_org_id AND j.reversed_by_id IS NOT NULL)")
    .bind(companyId, assetId)
    .all<{ k: string; org: string }>();
  return { months: new Set(rows.results.map((r) => r.k.split('#')[0].split(':').slice(4).join(':'))), orgs: new Set(rows.results.map((r) => r.org)) };
}

/** What the asset was before a posted disposal, and what it is again once the disposal is reversed. */
function restoredAsset(asset: { row: RecordRow; data: Data }, live: Pick<LiveRow, 'disposal_id' | 'portion_bp' | 'asset_before_json'>, today: string): { status: string; data: Data } {
  const before = parseJson<Data>(live.asset_before_json, {});
  const data: Data = { ...asset.data, cuts: cutsOf(asset.data).filter((c) => c.disposal !== live.disposal_id) };
  if (live.portion_bp === 10000) for (const k of ASSET_FIELDS) data[k] = before[k] ?? null;
  const status = str(before.status) || asset.row.status;
  if (status === 'in_service' || status === 'draft') {
    // an asset in service has no disposal of all of it: a date typed with the old step before disposals were posted
    // is not carried back (its history keeps it)
    for (const k of ['disposalDate', 'disposalProceeds', 'gainLoss', 'disposal'] as const) data[k] = null;
    const at = positionAt(data, today);
    data.accumulated = at.accumulated;
    data.bookValue = at.bookValue;
    data.heldPct = at.heldBp < 10000 ? Math.round(at.heldBp) / 100 : null;
  }
  return { status, data };
}

/** Statements that put an asset back (status, fields, cut) once a posted disposal of it is reversed. */
function restoreStmts(db: D1Database, companyId: string, asset: { row: RecordRow; data: Data }, live: Pick<LiveRow, 'disposal_id' | 'portion_bp' | 'asset_before_json'>, at: number) {
  const next = restoredAsset(asset, live, todayUtc());
  return [
    db
      .prepare('UPDATE erp_objects SET status = ?, status_at = CASE WHEN status <> ? THEN ? ELSE status_at END, data_json = ?, version = version + 1, updated_at = ? WHERE company_id = ? AND id = ? AND version = ?')
      .bind(next.status, next.status, at, JSON.stringify(next.data), at, companyId, asset.row.id, asset.row.version),
    db.prepare("DELETE FROM erp_object_refs WHERE company_id = ? AND record_id = ? AND field = 'disposal' AND target_id = ?").bind(companyId, asset.row.id, live.disposal_id),
  ];
}

/** Fails its transaction while the asset's depreciation is posted to Finance (and not reversed) for a month from `month` on. */
const depreciationFromGuard = (db: D1Database, companyId: string, assetId: string, month: string) =>
  failIfStmt(
    db,
    companyId,
    "EXISTS (SELECT 1 FROM erp_integration_events ev WHERE ev.company_id = ? AND ev.source_type = 'fa_asset' AND ev.source_id = ? AND ev.kind = 'finance.journal' AND ev.idempotency_key >= ? AND NOT EXISTS (SELECT 1 FROM fin_journals j WHERE j.id = ev.target_ref AND j.org_id = ev.target_org_id AND j.reversed_by_id IS NOT NULL))",
    [companyId, assetId, keyOf(companyId, 'fa_asset', assetId, month)],
  );

/** A disposal whose journal was reversed in Finance itself but which is not put back yet, and what to reverse first. */
export interface BlockedDisposal {
  disposalId: string;
  number: string;
  message: string;
}

/** What syncDisposals found: the disposals put back, and those that wait (still posted here). */
export interface DisposalSync {
  restored: { id: string; number: string }[];
  blocked: BlockedDisposal[];
}

/**
 * Disposals of the asset whose journal was reversed in Finance itself: each is approved again and the asset put back,
 * once (the same key as a reversal from here). Called at the start of every action on the asset or its disposals.
 *
 * They are put back only in the order Reverse the disposal allows: never while a later disposal of the asset is still
 * posted, and a part never while depreciation of what was left is posted from its month on (else the schedule would
 * no longer say what the ledger holds). Such a disposal stays posted here and is returned as blocked: the asset's
 * depreciation and its other disposals are then refused (refuseWhileBlocked) until those are reversed, and the next
 * sync puts it back. The checks are made again in the transaction that puts it back.
 */
export async function syncDisposals(db: D1Database, a: Pick<ErpAccess, 'companyId' | 'userId'>, assetId: string): Promise<DisposalSync> {
  const out: DisposalSync = { restored: [], blocked: [] };
  if (!assetId) return out;
  const rows = await db
    .prepare('SELECT d.disposal_id, d.portion_bp, d.disposal_month, d.posted_at, d.asset_before_json, d.journal_id, d.fin_org_id, j.reversed_by_id AS rev, j.number AS jnum, e.number AS number FROM erp_fa_disposals d JOIN fin_journals j ON j.id = d.journal_id AND j.org_id = d.fin_org_id LEFT JOIN erp_objects e ON e.company_id = d.company_id AND e.id = d.disposal_id WHERE d.company_id = ? AND d.asset_id = ? AND d.reversed_at IS NULL AND j.reversed_by_id IS NOT NULL ORDER BY d.posted_at DESC')
    .bind(a.companyId, assetId)
    .all<{ disposal_id: string; portion_bp: number; disposal_month: string; posted_at: number; asset_before_json: string; journal_id: string; fin_org_id: string; rev: string; jnum: number; number: string | null }>();
  for (const r of rows.results) {
    const asset = await assetOf(db, a.companyId, assetId);
    if (!asset) break;
    const n = asset.row.number;
    const dn = r.number ?? 'a disposal';
    const until = `then ${dn} is put back. Until then no depreciation or disposal of ${n} is posted`;
    // the latest disposal first (the later ones are put back before this one in this loop, when they can be)
    const later = (await liveDisposals(db, a.companyId, assetId)).find((l) => l.disposal_id !== r.disposal_id && l.posted_at > r.posted_at);
    if (later) {
      out.blocked.push({ disposalId: r.disposal_id, number: dn, message: `Disposal ${dn}’s journal was reversed in Finance itself, but a later disposal of ${n} is still posted (${later.number ?? 'another disposal'}): reverse that disposal first (Reverse the disposal), ${until}` });
      continue;
    }
    // a part: what was left was depreciated on the smaller cost from its month on, and those months go first
    if (r.portion_bp < 10000) {
      const after = [...(await depreciationPosted(db, a.companyId, assetId)).months].filter((m) => m >= r.disposal_month).sort();
      if (after.length) {
        out.blocked.push({ disposalId: r.disposal_id, number: dn, message: `Disposal ${dn}’s journal was reversed in Finance itself, but the depreciation of what was left of ${n} is posted from ${monthName(after[0])}: reverse it first (the asset’s Reverse Finance postings), ${until}` });
        continue;
      }
    }
    const at = now();
    const summary = `Finance journal ${r.jnum} of disposal ${r.number ?? ''} was reversed in Finance itself: the disposal is approved again and the asset is back as it was`.replace(/\s+/g, ' ');
    try {
      await db.batch([
        // once, like a reversal from here: a second request at the same moment fails here and changes nothing
        db.prepare('INSERT INTO erp_done (company_id, key, created_at) VALUES (?, ?, ?)').bind(a.companyId, `fin-reverse:${r.journal_id}`, at),
        versionGuard(db, a.companyId, asset.row.id, asset.row.version),
        // the same order, checked in this transaction: no later disposal posted, no depreciation from a part's month on
        failIfStmt(db, a.companyId, 'EXISTS (SELECT 1 FROM erp_fa_disposals WHERE company_id = ? AND asset_id = ? AND reversed_at IS NULL AND posted_at > ? AND disposal_id <> ?)', [a.companyId, assetId, r.posted_at, r.disposal_id]),
        ...(r.portion_bp < 10000 ? [depreciationFromGuard(db, a.companyId, assetId, r.disposal_month)] : []),
        db.prepare("UPDATE erp_integration_events SET kind = 'finance.reversed', idempotency_key = idempotency_key || '#rev:finance:' || id, last_error = 'Reversed in Finance', updated_at = ? WHERE company_id = ? AND kind = 'finance.journal' AND target_ref = ?").bind(at, a.companyId, r.journal_id),
        db.prepare("UPDATE erp_fa_disposals SET reversed_at = ?, reversal_journal_id = ?, reversal_reason = 'Reversed in Finance' WHERE company_id = ? AND disposal_id = ? AND reversed_at IS NULL").bind(at, r.rev, a.companyId, r.disposal_id),
        db.prepare("UPDATE erp_objects SET status = 'approved', status_at = ?, data_json = json_set(data_json, '$.posted', NULL), version = version + 1, updated_at = ? WHERE company_id = ? AND id = ? AND status = 'posted'").bind(at, at, a.companyId, r.disposal_id),
        ...restoreStmts(db, a.companyId, asset, r, at),
        eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'record.unposted', entityType: 'record', entityId: r.disposal_id, summary, at }),
        eventStmt(db, { companyId: a.companyId, actorId: a.userId, action: 'record.restored', entityType: 'record', entityId: assetId, summary, at }),
      ]);
      out.restored.push({ id: r.disposal_id, number: dn });
    } catch (e) {
      // another request put it back at the same moment, or posted a disposal or depreciation that makes it wait: the
      // next sync sees which
      if (guardFailed(e) || /UNIQUE constraint failed/i.test(String((e as Error)?.message ?? e))) continue;
      throw e;
    }
  }
  return out;
}

/** Refuses, with what to reverse first, while a disposal of the asset reversed in Finance itself cannot be put back. */
export function refuseWhileBlocked(s: DisposalSync) {
  if (s.blocked.length) badState(s.blocked[0].message);
}

/** The disposals put back, in a sentence (empty when none). */
export function restoredText(s: DisposalSync): string {
  if (!s.restored.length) return '';
  const names = s.restored.map((r) => r.number).join(', ');
  return `${s.restored.length === 1 ? `Disposal ${names}, whose journal was` : `Disposals ${names}, whose journals were`} reversed in Finance itself, ${s.restored.length === 1 ? 'is' : 'are'} approved again and the asset is back as it was.`;
}

// ------------------------------------------------------------------ the record's own checks

interface Basis {
  asset: { row: RecordRow; data: Data };
  bp: number;
  date: string;
  month: string;
  /** The asset was disposed of with the old step, before disposals were posted: its status stays. */
  legacy: boolean;
  /** Where the asset stands at the start of the disposal's month. */
  position: Position;
  live: LiveRow[];
}

/** The asset, the share and the date: every check that needs nothing from Finance. */
async function basisOf(db: D1Database, companyId: string, d: Data, latest: string, selfId: string): Promise<Basis> {
  const asset = await assetOf(db, companyId, d.asset);
  if (!asset || asset.row.archived_at) throw new HttpError(400, 'Fixed asset: choose one from this company', { field: 'asset' });
  const n = asset.row.number;
  const date = str(d.disposalDate);
  if (!date) throw new HttpError(400, 'Date is required', { field: 'disposalDate' });
  if (str(asset.data.acquisitionDate) && date < str(asset.data.acquisitionDate)) throw new HttpError(400, `The disposal is before ${n} was acquired (${str(asset.data.acquisitionDate)})`, { field: 'disposalDate' });
  if (date > latest) throw new HttpError(400, 'A disposal is recorded once it has happened: the date is after today', { field: 'disposalDate' });
  const month = date.slice(0, 7);
  const bp = bpOf(d.portionPct);
  if (asset.row.status === 'draft') badState(`${n} is not in service yet: place it in service first`);
  const live = (await liveDisposals(db, companyId, asset.row.id)).filter((r) => r.disposal_id !== selfId);
  const whole = live.find((r) => r.portion_bp === 10000);
  if (whole) badState(`All of ${n} is disposed of already (${whole.number ?? 'another disposal'}): reverse that disposal first`);
  const later = live.find((r) => r.disposal_month > month);
  if (later) badState(`A later disposal of ${n} is posted (${later.number ?? 'another disposal'}, ${monthName(later.disposal_month)}): reverse it first, or date this one in that month or after`);
  const legacy = asset.row.status === 'disposed' || asset.row.status === 'written_off';
  if (legacy) {
    if (bp !== 10000) badState(`${n} was recorded as disposed of before disposals were posted to Finance: post all of it (100%)`);
    const was = str(asset.data.disposalDate).slice(0, 7);
    if (was && was !== month) badState(`${n} was recorded as disposed of on ${str(asset.data.disposalDate)}: date the disposal in ${monthName(was)}`);
  }
  return { asset, bp, date, month, legacy, position: positionAt(asset.data, date), live };
}

/** The disposal's figures in the asset's own currency, from its schedule (what the record shows until it is posted). */
function recordFigures(b: Basis, d: Data) {
  const cost = shareOf(b.position.cost, b.bp);
  const accumulated = shareOf(b.position.accumulated, b.bp);
  const proceeds = d.proceedsVia === 'invoice' || d.proceedsVia === 'recorded' ? Math.round(num(d.proceeds)) : 0;
  const costs = Math.round(num(d.disposalCosts));
  return { cost, accumulated, bookValue: cost - accumulated, proceeds, costs, gainLoss: proceeds - costs - (cost - accumulated) };
}

/**
 * The asset's figures as they were approved, when they are no longer what this disposal would take (another disposal of
 * part of the asset posted or reversed since the approval): null while they agree. Proceeds, costs, the share and the
 * date cannot change after approval; only the asset can.
 */
function approvedMismatch(d: Data, current: { cost: number; accumulated: number }): { cost: number; accumulated: number } | null {
  const was = d.approvedFigures as { cost?: unknown; accumulated?: unknown } | null | undefined;
  if (!was || typeof was !== 'object' || typeof was.cost !== 'number' || typeof was.accumulated !== 'number') return null;
  return was.cost !== current.cost || was.accumulated !== current.accumulated ? { cost: was.cost, accumulated: was.accumulated } : null;
}

function summaryOf(d: Data, assetLabel: string, bp: number) {
  return `${NOUN[str(d.disposalType)] ?? 'Disposal'} of ${assetLabel}${bp < 10000 ? ` (${pctText(bp)})` : ''}`.slice(0, 300);
}

/** Depreciation posted up to the month before the disposal, and none for its month or later. */
async function depreciationCheck(db: D1Database, companyId: string, b: Basis) {
  const n = b.asset.row.number;
  const posted = await depreciationPosted(db, companyId, b.asset.row.id);
  const after = [...posted.months].filter((m) => m >= b.month).sort();
  if (after.length) badState(`Depreciation of ${n} is posted to Finance for ${monthName(after[0])}${after.length > 1 ? ' and later' : ''}, the disposal’s month or after: depreciation stops at the disposal, so reverse it first (the asset’s Reverse Finance postings)`);
  const missing = depreciationSchedule(b.asset.data).filter((r) => r.depreciation > 0 && r.month < b.month && !posted.months.has(r.month));
  if (missing.length) badState(`Post the depreciation of ${n} up to the end of ${monthName(monthBefore(b.month))} first (the asset’s Post depreciation to Finance): ${monthName(missing[0].month)}${missing.length > 1 ? ` and ${missing.length - 1} more ${missing.length > 2 ? 'months are' : 'month is'}` : ' is'} not posted yet`);
  return posted;
}

/** Worked out before every save of a disposal (hooks.ts): its checks and the figures it shows. */
export async function disposalCompute(ctx: HookCtx) {
  const d = ctx.data;
  await syncDisposals(ctx.db, ctx.a, str(d.asset));
  if (typeof d.taxCode === 'string') d.taxCode = d.taxCode.trim().toUpperCase() || null;
  if ((d.proceedsVia === 'invoice' || d.proceedsVia === 'recorded') && !(num(d.proceeds) > 0)) throw new HttpError(400, 'Give the proceeds before tax, or choose No proceeds', { field: 'proceeds' });
  if (d.proceedsVia === 'invoice' && !d.buyer) throw new HttpError(400, 'Choose the buyer to invoice', { field: 'buyer' });
  // the date is checked again against the Finance workspace's own today when it is posted
  const b = await basisOf(ctx.db, ctx.a.companyId, d, addDays(ctx.today, 1), ctx.recordId);
  const f = recordFigures(b, d);
  // the asset's own currency; an asset with none is in the Finance workspace's, which posting writes here
  Object.assign(d, { currency: str(b.asset.data.currency) || null, cost: f.cost, accumulated: f.accumulated, bookValue: f.bookValue, gainLoss: f.gainLoss });
  d.summary = summaryOf(d, ctx.labels.asset || `${b.asset.row.number} ${b.asset.row.title}`, b.bp);
}

/** Before a step of a disposal (hooks.ts): approval checks what posting will, and a made invoice holds the figures. */
export async function disposalBeforeStep(ctx: StepCtx) {
  const d = ctx.data;
  if (ctx.t.key === 'approve') {
    // segregation of duties covers the figures too: whoever changed the draft (its proceeds, buyer, share or kind) does not
    // approve it, as whoever started it does not (takeStep). Alone in the company, the exception is recorded.
    const edited = await ctx.db.prepare("SELECT 1 AS x FROM erp_events WHERE company_id = ? AND entity_type = 'record' AND entity_id = ? AND action = 'record.updated' AND actor_id = ? LIMIT 1").bind(ctx.a.companyId, ctx.row.id, ctx.a.userId).first();
    if (edited && segregationOf(ctx.a, [[ctx.a.userId, `changed this ${ctx.def.label.toLowerCase()}`]], ctx.t.label.toLowerCase())) ctx.sod = true;
    refuseWhileBlocked(await syncDisposals(ctx.db, ctx.a, str(d.asset)));
    if (d.proceedsVia === 'invoice' && !d.buyer) badState('Choose the buyer to invoice first');
    const b = await basisOf(ctx.db, ctx.a.companyId, d, addDays(ctx.today, 1), ctx.row.id);
    await depreciationCheck(ctx.db, ctx.a.companyId, b);
    const f = recordFigures(b, d);
    // what the approver saw is what is posted: posting refuses when the asset's figures change meanwhile (approvedMismatch)
    Object.assign(d, { currency: str(b.asset.data.currency) || null, cost: f.cost, accumulated: f.accumulated, bookValue: f.bookValue, gainLoss: f.gainLoss, approvedFigures: { cost: f.cost, accumulated: f.accumulated } });
  }
  if (ctx.t.key === 'reopen' || ctx.t.key === 'cancel') {
    const inv = await invoiceOf(ctx.db, ctx.a.companyId, ctx.row.id);
    // a voided invoice is not made again (its key is used), so a disposal invoiced from here is not changed and posted
    // again: it is posted as it is, or cancelled and recorded again
    if (inv && inv.live) {
      if (ctx.t.key === 'cancel') badState(`The buyer’s draft invoice ${inv.number} is made in Finance for these figures: void or delete it there first`);
      badState(`The buyer’s draft invoice ${inv.number} is made in Finance for these figures, and it is not made again: post the disposal as it is, or void or delete the invoice there, then cancel this disposal and record it again`);
    }
  }
}

// ------------------------------------------------------------------ the buyer's invoice

/** The buyer's invoice made for a disposal, if any, as Finance has it now. */
async function invoiceOf(db: D1Database, companyId: string, disposalId: string) {
  const ev = await db.prepare("SELECT target_ref, target_org_id FROM erp_integration_events WHERE company_id = ? AND idempotency_key = ? AND status = 'done'").bind(companyId, keyOf(companyId, 'fa_disposal', disposalId, 'invoice')).first<{ target_ref: string; target_org_id: string }>();
  if (!ev) return null;
  const doc = await db.prepare('SELECT id, number, status, subtotal, deleted_at FROM fin_docs WHERE id = ? AND org_id = ?').bind(ev.target_ref, ev.target_org_id).first<{ id: string; number: string; status: string; subtotal: number; deleted_at: number | null }>();
  if (!doc) return null;
  return { id: doc.id, orgId: ev.target_org_id, number: doc.number, subtotal: doc.subtotal, live: !doc.deleted_at && doc.status !== 'void', url: `/erp/finance/o/${ev.target_org_id}/invoices/${doc.id}` };
}

/** The tax code given, as a sales code of the workspace (null for none). */
function taxCodeOf(chart: Chart, t: FinTarget, code: unknown): string | null {
  const c = str(code).trim().toUpperCase();
  if (!c) return null;
  const tc = [...chart.taxCodes.values()].find((x) => x.code.toUpperCase() === c && !x.archived_at);
  if (!tc) badState(`There is no tax code ${c} in ${t.org.name}: give one of its sales tax codes, or leave it empty`);
  if (!codeFits(tc.direction, 'sales')) badState(`${tc.code} is not a sales tax code`);
  return tc.id;
}

/** Everything the invoice needs, checked before anything is posted: the buyer in Finance, the tax code and the right to invoice. */
async function invoiceReady(c: DisposalCtx, t: FinTarget, d: Data, chart: Chart) {
  if (!d.buyer) badState('Choose the buyer to invoice first');
  if (!t.fa.perms.sales.create) throw new HttpError(403, 'Your Finance role cannot create invoices, so the buyer cannot be invoiced from here: ask someone who can, or choose Already recorded in Finance');
  // a tax code the workspace does not have would leave the journal posted without its invoice
  taxCodeOf(chart, t, d.taxCode);
  const cust = await resolveCustomer(c.env.DB, c.a, c.user, customerInput(str(d.buyer)));
  if (!cust.finContactId) badState(cust.crmCompanyId && c.a.kind === 'registered' ? `Link ${cust.name} to its Finance customer first: open the company in the CRM, In Finance` : 'The buyer has no Finance customer record to invoice');
}

async function makeInvoice(c: DisposalCtx, t: FinTarget, d: Data, row: RecordRow, chart: Chart, accountId: string, amount: number) {
  const db = c.env.DB;
  const taxCodeId = taxCodeOf(chart, t, d.taxCode);
  const lock = t.fa.org.lock_date;
  const date = str(d.disposalDate);
  const inv = await draftInvoice(c.env, c.a, c.user, {
    customer: str(d.buyer),
    lines: [{ description: `${str(d.summary) || 'Disposal of a fixed asset'} (${row.number})`, quantity: 1, unitPrice: amount, accountId, taxCodeId }],
    reference: `${row.number} disposal`,
    notes: `Made from BIZOMAT ERP disposal ${row.number}. The proceeds go to the disposal proceeds account, which the disposal’s journal clears: keep the amount before tax as it is. Check the tax code before approving.`,
    key: keyOf(c.a.companyId, 'fa_disposal', row.id, 'invoice'),
    sourceType: 'fa_disposal',
    sourceId: row.id,
    issueDate: lock && date <= lock ? undefined : date,
  });
  const doc = await db.prepare('SELECT number FROM fin_docs WHERE id = ? AND org_id = ?').bind(inv.invoiceId, inv.orgId).first<{ number: string }>();
  await db.prepare("UPDATE erp_objects SET data_json = json_set(data_json, '$.invoice', ?), version = version + 1, updated_at = ? WHERE company_id = ? AND id = ?").bind(`${doc?.number ?? 'Invoice'} (made in Finance as a draft)`, now(), c.a.companyId, row.id).run();
  return { ...inv, number: doc?.number ?? '' };
}

/** The proceeds in the workspace's currency, at the company's rate on the disposal's date. */
async function proceedsIn(db: D1Database, companyId: string, t: FinTarget, d: Data, currency: string) {
  const p = Math.round(num(d.proceeds));
  if (!p || currency === t.fa.org.currency) return p;
  const r = await rateFor(db, companyId, currency, t.fa.org.currency, str(d.disposalDate));
  if (!r) badState(noRate(currency, t.fa.org.currency, str(d.disposalDate)));
  return convert(p, r.rate);
}

/** The action Make the buyer's draft invoice. */
export async function disposalInvoice(c: DisposalCtx): Promise<DisposalResult> {
  const db = c.env.DB;
  const co = c.a.companyId;
  const d = c.data;
  if (d.proceedsVia !== 'invoice') badState('This disposal’s proceeds are not invoiced from here');
  const sync = await syncDisposals(db, c.a, str(d.asset));
  const blocked = sync.blocked.find((x) => x.disposalId === c.row.id);
  if (blocked) badState(blocked.message);
  const t = await financeTarget(c.env, c.a, c.user, 'view');
  const chart = await chartOf(db, t.fa);
  await invoiceReady(c, t, d, chart);
  // once posted, the invoice is for what the journal debited to the proceeds clearing account, never converted again
  // (a rate entered since would leave the clearing account with a difference)
  const live = await db.prepare('SELECT proceeds_cents, fin_org_id FROM erp_fa_disposals WHERE company_id = ? AND disposal_id = ? AND reversed_at IS NULL').bind(co, c.row.id).first<{ proceeds_cents: number; fin_org_id: string }>();
  if (live && live.fin_org_id !== t.org.id) badState(`This disposal is posted in another Finance workspace than ${t.org.name}: its buyer’s invoice is not made from here`);
  const asset = live ? null : await assetOf(db, co, d.asset);
  const amount = live ? live.proceeds_cents : await proceedsIn(db, co, t, d, str(asset?.data.currency) || t.fa.org.currency);
  const acc = needAccounts(await chosen(db, c.a.companyId, chart, t.org.id), 'disposal', { disp_proceeds: amount });
  const inv = await makeInvoice(c, t, d, c.row, chart, acc.disp_proceeds, amount);
  return { message: inv.existing ? `The buyer’s draft invoice ${inv.number} was already made` : `Draft invoice ${inv.number} made in ${t.org.name} for ${money(amount)} before tax: approve it there`, link: inv.url };
}

// ------------------------------------------------------------------ the journal

interface Plan {
  date: string;
  moved: boolean;
  memo: string;
  lines: LedgerLine[];
  /** In the workspace's currency. */
  cost: number;
  accumulated: number;
  proceeds: number;
  costs: number;
  gainLoss: number;
  currency: string;
  costAccount: AccountRow | null;
  chart: Chart;
  /** What the guards compare in the posting's transaction. */
  depreciationKeys: number;
}

async function planOf(c: DisposalCtx, t: FinTarget, b: Basis, d: Data, row: RecordRow): Promise<Plan> {
  const db = c.env.DB;
  const co = c.a.companyId;
  const ws = t.fa.org.currency;
  const cur = str(b.asset.data.currency) || ws;
  const asset = b.asset;
  const an = `${asset.row.number} ${asset.row.title}`;
  const chart = await chartOf(db, t.fa);
  const set = await chosen(db, co, chart, t.org.id);
  // what the guards compare in the posting's transaction, read before the checks it protects: a month posted or reversed
  // after this changes the count (and a month from the disposal's on fails its own guard, depreciationFromGuard)
  const keys = await db.prepare("SELECT COUNT(*) AS n FROM erp_integration_events WHERE company_id = ? AND source_type = 'fa_asset' AND source_id = ? AND kind = 'finance.journal'").bind(co, asset.row.id).first<{ n: number }>();
  const posted = await depreciationCheck(db, co, b);
  if ([...posted.orgs].some((o) => o !== t.org.id)) badState(`Some of ${asset.row.number}’s depreciation is posted in another Finance workspace: reverse it and post it again in ${t.org.name}`);
  // what this asset's own depreciation journals credited, account by account (not reversed), less what earlier
  // disposals of part of it took out of those accounts
  const credited = new Map<string, number>();
  const dep = await db
    .prepare("SELECT l.account_id AS account, COALESCE(SUM(l.credit), 0) - COALESCE(SUM(l.debit), 0) AS net FROM fin_journal_lines l JOIN fin_journals j ON j.id = l.journal_id AND j.org_id = l.org_id WHERE l.org_id = ? AND j.status = 'posted' AND j.reversed_by_id IS NULL AND j.id IN (SELECT ev.target_ref FROM erp_integration_events ev WHERE ev.company_id = ? AND ev.source_type = 'fa_asset' AND ev.source_id = ? AND ev.kind = 'finance.journal' AND ev.status = 'done') GROUP BY l.account_id")
    .bind(t.org.id, co, asset.row.id)
    .all<{ account: string; net: number }>();
  for (const r of dep.results) if (r.net > 0) credited.set(r.account, r.net);
  if (b.live.length && credited.size) {
    const taken = await db
      .prepare("SELECT l.account_id AS account, COALESCE(SUM(l.debit), 0) - COALESCE(SUM(l.credit), 0) AS net FROM fin_journal_lines l JOIN fin_journals j ON j.id = l.journal_id AND j.org_id = l.org_id WHERE l.org_id = ? AND j.status = 'posted' AND j.reversed_by_id IS NULL AND j.id IN (SELECT d.journal_id FROM erp_fa_disposals d WHERE d.company_id = ? AND d.asset_id = ? AND d.reversed_at IS NULL) GROUP BY l.account_id")
      .bind(t.org.id, co, asset.row.id)
      .all<{ account: string; net: number }>();
    for (const r of taken.results) if (credited.has(r.account)) credited.set(r.account, credited.get(r.account)! - r.net);
  }
  const ledgerAcc = [...credited.values()].reduce((s, v) => s + v, 0);
  // the cost at the rate the depreciation was posted at (the day the asset was acquired); proceeds and costs at the
  // disposal's date
  const anchor = str(asset.data.acquisitionDate) || str(asset.data.depreciationStart) || b.date;
  const r0 = await rateFor(db, co, cur, ws, anchor);
  if (!r0) badState(noRate(cur, ws, anchor));
  const rawProceeds = d.proceedsVia === 'invoice' || d.proceedsVia === 'recorded' ? Math.round(num(d.proceeds)) : 0;
  const rawCosts = Math.round(num(d.disposalCosts));
  const r1 = rawProceeds || rawCosts ? await rateFor(db, co, cur, ws, b.date) : { rate: 1, source: 'same currency', date: b.date, inverse: false };
  if (!r1) badState(noRate(cur, ws, b.date));
  const costHeld = convert(Math.round(num(asset.data.cost)), r0.rate) - b.live.reduce((s, r) => s + r.cost_cents, 0);
  // the ledger must hold what the schedule says, converted as the depreciation was (a cent a journal for rounding)
  const scheduleAcc = convert(b.position.accumulated, r0.rate);
  const tolerance = (cur === ws ? 0 : posted.months.size) + b.live.length * Math.max(1, credited.size);
  if (Math.abs(ledgerAcc - scheduleAcc) > tolerance) badState(`The depreciation of ${asset.row.number} in Finance (${money(ledgerAcc)} ${ws}) does not agree with its schedule (${money(scheduleAcc)} ${ws}): reverse its Finance postings and post the depreciation again`);
  const cost = shareOf(costHeld, b.bp);
  const adLines = [...credited.entries()].map(([account, v]) => [account, shareOf(v, b.bp)] as const).filter(([, v]) => v > 0);
  const accumulated = adLines.reduce((s, [, v]) => s + v, 0);
  const proceeds = convert(rawProceeds, r1.rate);
  const costs = convert(rawCosts, r1.rate);
  const gainLoss = proceeds - costs - (cost - accumulated);
  // the accounts: the asset's own cost account, else the one chosen for disposals; the others as chosen
  const own = str(asset.data.costAccount).trim();
  let ownAccount: AccountRow | undefined;
  if (own) {
    ownAccount = [...chart.accounts.values()].find((x) => x.code.toLowerCase() === own.toLowerCase() && !x.archived_at);
    if (!ownAccount) badState(`${asset.row.number} names the cost account ${own}, which is not in ${t.org.name}’s chart`);
    if (ownAccount.type !== 'asset') badState(`${asset.row.number}’s cost account ${own} is not an asset account`);
  }
  const acc = needAccounts(set, 'disposal', { disp_cost: own ? 0 : cost, disp_proceeds: proceeds, disp_costs: costs, disp_gain: gainLoss > 0 ? gainLoss : 0, disp_loss: gainLoss < 0 ? -gainLoss : 0 });
  const costAccount = ownAccount ?? (acc.disp_cost ? (chart.accounts.get(acc.disp_cost) ?? null) : null);
  const dn = row.number;
  const lines: LedgerLine[] = adLines.map(([account, v]) => line(account, v, `Accumulated depreciation ${asset.row.number} (${dn})`));
  if (proceeds) lines.push(line(acc.disp_proceeds, proceeds, `Proceeds: ${dn} ${an}`));
  if (cost && costAccount) lines.push(line(costAccount.id, -cost, `Cost: ${an} (${dn})`));
  if (costs) lines.push(line(acc.disp_costs, -costs, `Costs of the disposal ${dn}`));
  if (gainLoss > 0) lines.push(line(acc.disp_gain, -gainLoss, `Gain on disposal ${dn}`));
  if (gainLoss < 0) lines.push(line(acc.disp_loss, -gainLoss, `Loss on disposal ${dn}`));
  if (lines.length < 2) badState('Nothing to post: the share disposed of is worth less than a cent');
  const when = openDate(t.fa, b.date);
  const buyer = d.buyer ? await db.prepare("SELECT label FROM erp_object_refs WHERE company_id = ? AND record_id = ? AND field = 'buyer'").bind(co, row.id).first<{ label: string }>() : null;
  const rates = cur === ws ? '' : ` (${cur}: the cost at ${Number(r0.rate.toPrecision(8))}, exchange rate ${r0.source}${rawProceeds || rawCosts ? `; proceeds and costs at ${Number(r1.rate.toPrecision(8))}, exchange rate ${r1.source}` : ''})`;
  const memo = `BIZOMAT ERP: disposal ${dn} of Fixed asset ${an}${b.bp < 10000 ? ` (${pctText(b.bp)} of it)` : ''}, ${DONE[str(d.disposalType)] ?? 'disposed of'}${buyer?.label ? ` to ${buyer.label}` : ''} on ${b.date}: cost ${money(cost)}, accumulated depreciation ${money(accumulated)}, book value ${money(cost - accumulated)}, proceeds ${money(proceeds)}, costs ${money(costs)}, ${gainLoss >= 0 ? 'gain' : 'loss'} ${money(Math.abs(gainLoss))} ${ws}${when.moved ? ` (the books are locked up to ${t.fa.org.lock_date}, so it is posted on the first open day)` : ''}${rates}`.slice(0, 500);
  return { date: when.date, moved: when.moved, memo, lines, cost, accumulated, proceeds, costs, gainLoss, currency: ws, costAccount, chart, depreciationKeys: Number(keys?.n ?? 0) };
}

const linesTable = (chart: Chart, lines: LedgerLine[]) =>
  lines.map((l) => {
    const acc = chart.accounts.get(l.accountId);
    return { account: acc ? `${acc.code} ${acc.name}` : '', debit: l.debit || '', credit: l.credit || '', description: l.description ?? '' };
  });

const gainText = (g: number, cur: string) => (g === 0 ? 'no gain or loss' : `a ${g > 0 ? 'gain' : 'loss'} of ${money(Math.abs(g))} ${cur}`);

/** The action Preview the journal: what posting would do, posting nothing. */
export async function previewDisposal(c: DisposalCtx): Promise<DisposalResult> {
  const db = c.env.DB;
  const t = await financeTarget(c.env, c.a, c.user, 'view');
  const today = todayIn(t.fa.org.timezone || 'Australia/Sydney');
  refuseWhileBlocked(await syncDisposals(db, c.a, str(c.data.asset)));
  await syncReversed(db, c.a.companyId, 'fa_asset', str(c.data.asset));
  const b = await basisOf(db, c.a.companyId, c.data, today, c.row.id);
  const p = await planOf(c, t, b, c.data, c.row);
  const notes: string[] = [];
  if (c.row.status === 'approved' && approvedMismatch(c.data, recordFigures(b, c.data))) notes.push(`${b.asset.row.number} changed after this disposal was approved: send it back to draft and have it approved again before posting.`);
  if (p.moved) notes.push(`The books are locked up to ${t.fa.org.lock_date}, so it would post on the first open day.`);
  const bal = p.costAccount ? ((await accountBalances(db, t.org.id, { to: p.date, accountIds: [p.costAccount.id] })).get(p.costAccount.id) ?? 0) : 0;
  if (p.costAccount && bal < p.cost) notes.push(`${p.costAccount!.code} ${p.costAccount!.name} holds ${money(bal)} ${p.currency} on ${p.date}, less than the cost taken out: check the asset’s cost account.`);
  return { message: `The journal would post on ${p.date} in ${t.org.name}, with ${gainText(p.gainLoss, p.currency)}.${notes.length ? ` ${notes.join(' ')}` : ''}`, result: linesTable(p.chart, p.lines), currency: p.currency };
}

/** The action Post the disposal to Finance: one journal, once, with the asset and the disposal in the same transaction. */
export async function postDisposal(c: DisposalCtx): Promise<DisposalResult> {
  const db = c.env.DB;
  const co = c.a.companyId;
  const t = await financeTarget(c.env, c.a, c.user, 'journal');
  const today = todayIn(t.fa.org.timezone || 'Australia/Sydney');
  const assetId = str(c.data.asset);
  refuseWhileBlocked(await syncDisposals(db, c.a, assetId));
  await syncReversed(db, co, 'fa_asset', assetId);
  const row = await db.prepare("SELECT * FROM erp_objects WHERE company_id = ? AND object = 'fa_disposal' AND id = ?").bind(co, c.row.id).first<RecordRow>();
  if (!row || row.status !== 'approved') badState('Only an approved disposal is posted: refresh');
  const d = parseJson<Data>(row.data_json, {});
  const b = await basisOf(db, co, d, today, row.id);
  const rec = recordFigures(b, d);
  const inv = d.proceedsVia === 'invoice' ? await invoiceOf(db, co, row.id) : null;
  // what was approved is what is posted (segregation of duties): another disposal of part of the asset posted or reversed
  // since the approval changes what this one takes
  const was = approvedMismatch(d, rec);
  if (was) badState(`${b.asset.row.number} changed after this disposal was approved: it would now take a cost of ${money(rec.cost)} and depreciation of ${money(rec.accumulated)}, where ${money(was.cost)} and ${money(was.accumulated)} were approved. ${inv && inv.live ? `Void the buyer’s draft invoice ${inv.number} in Finance, cancel this disposal and record it again` : 'Send it back to draft and have it approved again'}`);
  const p = await planOf(c, t, b, d, row);
  // the buyer's invoice: made already for the same amount, or everything it needs is there before anything is posted
  if (inv && !inv.live) badState(`The buyer’s invoice ${inv.number} was voided or deleted in Finance: cancel this disposal and record it again`);
  if (inv && inv.subtotal !== p.proceeds) badState(`The buyer’s invoice ${inv.number} in Finance is for ${money(inv.subtotal)} before tax and the proceeds are ${money(p.proceeds)} ${p.currency}: make them agree before posting`);
  if (d.proceedsVia === 'invoice' && !inv) await invoiceReady(c, t, d, p.chart);
  validateJournal(t.fa, p.chart, p.date, p.lines);

  const asset = b.asset;
  const cur = str(asset.data.currency) || t.fa.org.currency;
  const same = cur === t.fa.org.currency;
  // the figures the record keeps: the ledger's when the currencies are the same, else the asset's own currency
  const shown = same ? { cost: p.cost, accumulated: p.accumulated, bookValue: p.cost - p.accumulated, gainLoss: p.gainLoss } : { cost: rec.cost, accumulated: rec.accumulated, bookValue: rec.bookValue, gainLoss: rec.gainLoss };
  const whole = b.bp === 10000;
  const type = str(d.disposalType);
  const before: Data = { status: asset.row.status };
  for (const k of ASSET_FIELDS) before[k] = asset.data[k] ?? null;
  const next: Data = { ...asset.data, cuts: [...cutsOf(asset.data), { disposal: row.id, month: b.month, bp: b.bp }] };
  let status = asset.row.status;
  if (whole) {
    status = b.legacy ? asset.row.status : WRITTEN_OFF.has(type) ? 'written_off' : 'disposed';
    Object.assign(next, { disposalDate: b.legacy && str(asset.data.disposalDate) ? asset.data.disposalDate : b.date, disposalProceeds: rec.proceeds || null, gainLoss: shown.gainLoss, accumulated: shown.accumulated, bookValue: 0, heldPct: 0, disposal: row.id });
  } else {
    const at = positionAt(next, today);
    Object.assign(next, { accumulated: at.accumulated, bookValue: at.bookValue, heldPct: Math.round(at.heldBp) / 100 });
  }
  const dd: Data = { ...d, currency: cur, ...shown, summary: summaryOf(d, `${asset.row.number} ${asset.row.title}`, b.bp) };
  const jid = newId();
  const at = now();
  const total = p.lines.reduce((s, l) => s + l.debit, 0);
  const figures = `: cost ${money(p.cost)}, depreciation ${money(p.accumulated)}, book value ${money(p.cost - p.accumulated)}, proceeds ${money(p.proceeds)}, costs ${money(p.costs)}, ${p.gainLoss >= 0 ? 'gain' : 'loss'} ${money(Math.abs(p.gainLoss))} ${p.currency}`;
  const stmts: D1PreparedStatement[] = [
    // nothing changed since it was read: the asset (a disposal posted or reversed, an edit), this disposal, the asset's
    // depreciation in Finance (a month posted or reversed here or in Finance), its earlier disposals' journals
    versionGuard(db, co, asset.row.id, asset.row.version),
    failIfStmt(db, co, "NOT EXISTS (SELECT 1 FROM erp_objects WHERE company_id = ? AND id = ? AND version = ? AND status = 'approved')", [co, row.id, row.version]),
    failIfStmt(
      db,
      co,
      "(SELECT COUNT(*) FROM erp_integration_events ev WHERE ev.company_id = ? AND ev.source_type = 'fa_asset' AND ev.source_id = ? AND ev.kind = 'finance.journal') <> ? OR EXISTS (SELECT 1 FROM erp_integration_events ev JOIN fin_journals j ON j.id = ev.target_ref AND j.org_id = ev.target_org_id WHERE ev.company_id = ? AND ev.source_type = 'fa_asset' AND ev.source_id = ? AND ev.kind = 'finance.journal' AND j.reversed_by_id IS NOT NULL) OR (SELECT COUNT(*) FROM erp_fa_disposals d JOIN fin_journals j ON j.id = d.journal_id AND j.org_id = d.fin_org_id WHERE d.company_id = ? AND d.asset_id = ? AND d.reversed_at IS NULL AND j.reversed_by_id IS NULL) <> ?",
      [co, asset.row.id, p.depreciationKeys, co, asset.row.id, co, asset.row.id, b.live.length],
    ),
    // and none of its depreciation posted for the disposal's month or later, whenever it was posted
    depreciationFromGuard(db, co, asset.row.id, b.month),
    // the database refuses a second live posting of this disposal, and a second live disposal of all of the asset
    db
      .prepare('INSERT INTO erp_fa_disposals (company_id, disposal_id, asset_id, portion_bp, disposal_month, fin_org_id, journal_id, currency, cost_cents, accumulated_cents, proceeds_cents, costs_cents, gain_loss_cents, asset_before_json, posted_by, posted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(co, row.id, asset.row.id, b.bp, b.month, t.org.id, jid, p.currency, p.cost, p.accumulated, p.proceeds, p.costs, p.gainLoss, JSON.stringify(before), c.user.id, at),
    ...journalStmts(db, { id: jid, orgId: t.org.id, date: p.date, sourceType: 'manual', sourceId: row.id, memo: p.memo, createdBy: c.user.id, lines: p.lines }),
    db
      .prepare("INSERT INTO erp_integration_events (id, company_id, kind, source_type, source_id, target, idempotency_key, status, attempts, target_ref, target_org_id, amount_cents, created_by, created_at, updated_at) VALUES (?, ?, 'finance.journal', 'fa_disposal', ?, 'finance', ?, 'done', 1, ?, ?, ?, ?, ?, ?)")
      .bind(newId(), co, row.id, keyOf(co, 'fa_disposal', row.id, 'disposal'), jid, t.org.id, total, c.user.id, at, at),
    auditStmt(db, { orgId: t.org.id, actorId: c.user.id, action: 'journal.posted', targetType: 'journal', targetId: jid, after: { date: p.date, memo: p.memo }, metadata: { source: 'erp', object: 'fa_disposal', record: row.number, asset: asset.row.number } }),
    db
      .prepare("UPDATE erp_objects SET status = 'posted', status_at = ?, data_json = json_set(?, '$.posted', 'Journal ' || (SELECT number FROM fin_journals WHERE id = ? AND org_id = ?) || ?), version = version + 1, updated_at = ? WHERE company_id = ? AND id = ? AND status = 'approved' AND version = ?")
      .bind(at, JSON.stringify(dd), jid, t.org.id, ` on ${p.date} in ${t.org.name}${figures}`.slice(0, 420), at, co, row.id, row.version),
    db
      .prepare('UPDATE erp_objects SET status = ?, status_at = CASE WHEN status <> ? THEN ? ELSE status_at END, data_json = ?, version = version + 1, updated_at = ? WHERE company_id = ? AND id = ? AND version = ?')
      .bind(status, status, at, JSON.stringify(next), at, co, asset.row.id, asset.row.version),
    eventStmt(db, { companyId: co, actorId: c.user.id, action: 'record.posted', entityType: 'record', entityId: row.id, summary: `Posted to Finance (${t.org.name}): ${p.memo.replace(/^BIZOMAT ERP: /, '')}`, at }),
    eventStmt(db, { companyId: co, actorId: c.user.id, action: 'record.disposed', entityType: 'record', entityId: asset.row.id, summary: `${whole ? (b.legacy ? 'Disposal' : `${status === 'written_off' ? 'Written off' : 'Disposed of'}`) : `${pctText(b.bp)} of it disposed of`}: ${row.number} posted to Finance (${t.org.name})${figures}`, at }),
  ];
  if (whole) stmts.push(db.prepare("INSERT OR IGNORE INTO erp_object_refs (company_id, record_id, field, kind, target_id, label) VALUES (?, ?, 'disposal', 'obj:fa_disposal', ?, ?)").bind(co, asset.row.id, row.id, `${row.number} ${str(dd.summary)}`.slice(0, 300)));
  try {
    await db.batch(stmts);
  } catch (e) {
    const msg = String((e as Error)?.message ?? e);
    if (guardFailed(e)) badState('The asset, its depreciation or this disposal changed at the same moment: refresh and try again');
    if (/UNIQUE constraint failed/i.test(msg) && /erp_integration_events|erp_fa_disposals/i.test(msg)) badState('This disposal, or all of this asset, is already posted to Finance: refresh');
    if (/lock/i.test(msg)) throw new HttpError(409, 'The books were locked meanwhile: try again');
    throw e;
  }
  const number = (await db.prepare('SELECT number FROM fin_journals WHERE id = ? AND org_id = ?').bind(jid, t.org.id).first<{ number: number }>())?.number;
  let invoiceNote = '';
  let link = `/erp/finance/o/${t.org.id}/accounting/journals?source=${encodeURIComponent(row.id)}`;
  if (d.proceedsVia === 'invoice') {
    if (inv) invoiceNote = ` The buyer’s draft invoice ${inv.number} was made before.`;
    else {
      try {
        const acc = needAccounts(await chosen(db, co, p.chart, t.org.id), 'disposal', { disp_proceeds: p.proceeds });
        const made = await makeInvoice(c, t, d, row, p.chart, acc.disp_proceeds, p.proceeds);
        invoiceNote = ` Draft invoice ${made.number} to the buyer made in Finance: approve it there.`;
        link = made.url;
      } catch (e) {
        if (!(e instanceof HttpError)) throw e;
        invoiceNote = ` The buyer’s invoice could not be made (${e.message}): make it with Make the buyer’s draft invoice.`;
      }
    }
  }
  return { message: `Journal ${number ?? ''} posted in ${t.org.name} on ${p.date}, with ${gainText(p.gainLoss, p.currency)}.${invoiceNote}`.replace(/\s+/g, ' ').trim(), link, result: linesTable(p.chart, p.lines), currency: p.currency };
}

/**
 * The action Reverse the disposal: its journal reversed in Finance through the posting service's reverseRecord (dated the
 * original's date, or today where the original is in a locked period: the first open day when today is locked too),
 * and in the same transaction the disposal approved again and the asset put back. Only the latest disposal of an asset,
 * and a part only once the depreciation after it is reversed; both are checked again in that transaction.
 */
export async function reverseDisposal(c: DisposalCtx, reason: string): Promise<DisposalResult> {
  const db = c.env.DB;
  const co = c.a.companyId;
  const assetId = str(c.data.asset);
  const sync = await syncDisposals(db, c.a, assetId);
  if (sync.restored.some((x) => x.id === c.row.id)) return { message: 'Its journal was already reversed in Finance: the disposal is approved again and the asset is back as it was' };
  // its journal was reversed in Finance itself, and it waits for what is to be reversed before it
  const blocked = sync.blocked.find((x) => x.disposalId === c.row.id);
  if (blocked) badState(blocked.message);
  const live = await db.prepare('SELECT disposal_id, asset_id, portion_bp, disposal_month, fin_org_id, journal_id, cost_cents, posted_at, asset_before_json FROM erp_fa_disposals WHERE company_id = ? AND disposal_id = ? AND reversed_at IS NULL').bind(co, c.row.id).first<LiveRow>();
  if (!live) badState('Nothing of this disposal is posted to Finance');
  const asset = await assetOf(db, co, live.asset_id);
  if (!asset) badState('The asset of this disposal is no longer in the company');
  const n = asset.row.number;
  await syncReversed(db, co, 'fa_asset', live.asset_id);
  // the asset's depreciation as it is checked, read before the checks: a month posted or reversed at the same moment
  // (posting does not change the asset's version) would be worked out on the wrong cost once the asset is put back
  const depKeys = Number((await db.prepare("SELECT COUNT(*) AS n FROM erp_integration_events WHERE company_id = ? AND source_type = 'fa_asset' AND source_id = ? AND kind = 'finance.journal'").bind(co, live.asset_id).first<{ n: number }>())?.n ?? 0);
  const later = (await liveDisposals(db, co, live.asset_id)).find((r) => r.disposal_id !== live.disposal_id && r.posted_at > live.posted_at);
  if (later) badState(`A later disposal of ${n} is posted (${later.number ?? 'another disposal'}): reverse it first`);
  const part = live.portion_bp < 10000;
  if (part) {
    // what is left was depreciated on the smaller cost from the disposal's month on: those months go first
    const after = [...(await depreciationPosted(db, co, live.asset_id)).months].filter((m) => m >= live.disposal_month).sort();
    if (after.length) badState(`The depreciation of what is left of ${n} is posted from ${monthName(after[0])}: reverse it first (the asset’s Reverse Finance postings), then this disposal`);
  }
  const r = await reverseRecord(c, reason, {
    // nothing changed since it was read: the asset (another disposal posted or reversed, an edit), its depreciation, this
    // disposal; and, for a part, no depreciation posted from its month on, whenever it was posted
    guards: () => [
      versionGuard(db, co, asset.row.id, asset.row.version),
      failIfStmt(db, co, "(SELECT COUNT(*) FROM erp_integration_events WHERE company_id = ? AND source_type = 'fa_asset' AND source_id = ? AND kind = 'finance.journal') <> ?", [co, live.asset_id, depKeys]),
      failIfStmt(db, co, "NOT EXISTS (SELECT 1 FROM erp_objects WHERE company_id = ? AND id = ? AND status = 'posted')", [co, c.row.id]),
      ...(part ? [depreciationFromGuard(db, co, live.asset_id, live.disposal_month)] : []),
    ],
    guardMessage: 'The asset, its depreciation or this disposal changed at the same moment: refresh and try again',
    extra: (journalId, reversalId) => {
      const at = now();
      return [
        db.prepare('UPDATE erp_fa_disposals SET reversed_at = ?, reversal_journal_id = ?, reversal_reason = ? WHERE company_id = ? AND disposal_id = ? AND journal_id = ? AND reversed_at IS NULL').bind(at, reversalId, reason.slice(0, 200), co, c.row.id, journalId),
        db.prepare("UPDATE erp_objects SET status = 'approved', status_at = ?, data_json = json_set(data_json, '$.posted', NULL), version = version + 1, updated_at = ? WHERE company_id = ? AND id = ? AND status = 'posted'").bind(at, at, co, c.row.id),
        ...restoreStmts(db, co, asset, live, at),
        eventStmt(db, { companyId: co, actorId: c.user.id, action: 'record.restored', entityType: 'record', entityId: asset.row.id, summary: `Disposal ${c.row.number} reversed in Finance: the asset is back as it was. ${reason}`, at }),
      ];
    },
  });
  if (!r.reversed) badState('The disposal’s journal was already reversed: refresh');
  // an earlier disposal whose journal was reversed in Finance itself, waiting for this one, is put back now (or says what
  // it still waits for)
  const resync = await syncDisposals(db, c.a, live.asset_id);
  const note = [restoredText(resync), resync.blocked[0] ? `${resync.blocked[0].message}.` : ''].filter(Boolean).join(' ');
  const inv = await invoiceOf(db, co, c.row.id);
  return { message: `The disposal’s journal is reversed in ${r.workspace.name}; the disposal is approved again and ${n} is back as it was.${inv && inv.live ? ` The buyer’s draft invoice ${inv.number} stays in Finance, and it is not made again: post the disposal again as it is, or void the invoice there, then cancel this disposal and record it again.` : ''}${note ? ` ${note}` : ''}`, link: assetPage(co, asset.row.id) };
}

// ------------------------------------------------------------------ the asset's side

/** An asset's depreciation reversal: refused while all of it is disposed of; after a part, only from that part on. */
export async function assetReversalScope(db: D1Database, a: Pick<ErpAccess, 'companyId' | 'userId'>, assetId: string): Promise<{ from: string | null; version: number; live: number }> {
  // never refused for a disposal reversed in Finance itself that waits: reversing these months is the way to put it back,
  // so it counts as posted here (from its month on)
  await syncDisposals(db, a, assetId);
  const asset = await assetOf(db, a.companyId, assetId);
  if (!asset) badState('Fixed asset not found');
  const live = await liveDisposals(db, a.companyId, assetId);
  const whole = live.find((r) => r.portion_bp === 10000);
  if (whole) badState(`${asset.row.number} is disposed of (${whole.number ?? 'a disposal'} is posted to Finance): reverse the disposal first, then its depreciation`);
  const from = live.length ? live.map((r) => r.disposal_month).sort().reverse()[0] : null;
  return { from, version: asset.row.version, live: live.length };
}

/** The guard of a depreciation reversal: no disposal of the asset posted or reversed meanwhile. */
export const noDisposalChangeGuard = (db: D1Database, companyId: string, assetId: string, live: number) =>
  failIfStmt(db, companyId, '(SELECT COUNT(*) FROM erp_fa_disposals WHERE company_id = ? AND asset_id = ? AND reversed_at IS NULL) <> ?', [companyId, assetId, live]);

/** An open (draft or approved) disposal of the asset, for the asset's Record a disposal and Write off. */
export async function openDisposalOf(db: D1Database, companyId: string, assetId: string) {
  return db
    .prepare("SELECT id, number FROM erp_objects WHERE company_id = ? AND object = 'fa_disposal' AND status IN ('draft','approved') AND archived_at IS NULL AND json_extract(data_json, '$.asset') = ? ORDER BY created_at DESC LIMIT 1")
    .bind(companyId, assetId)
    .first<{ id: string; number: string }>();
}
