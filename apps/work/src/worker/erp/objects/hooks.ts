// Domain rules of the modules framework that a definition cannot say: computed fields (working days of leave, hours,
// depreciation, book value, response due dates, consumption, claim amounts, payroll totals...), checks across fields and
// records (leave balances, timesheet dates, contract parties), and what a step changes elsewhere (a calibration moves its
// instrument's due date or takes it out of service). All on the server; the screens only show the results.

import type { Env } from '../../env';
import { HttpError, parseJson } from '../../lib/util';
import type { ErpAccess } from '../access';
import { badState } from '../util';
import type { ObjAccess, RecordRow, Data, Line } from './engine';
import { OBJECT_BY_KEY, type ObjectDef, type TransitionDef } from '../../../shared/erp-objects';
import { addDays, addMonths, cutsOf, monthEnd, monthsBetween, positionAt } from './schedule';
import { disposalBeforeStep, disposalCompute } from './disposals';
import { releasedUnder } from '../contracts-po';
import { applyCharges, shareCharges } from '../landed-cost';
import { loadSettings } from '../settings';
import { clean, normUnit, standardFactor, trimNum } from '../../../shared/erp-uom';
import { ELEMENTS, ROLLING, applyStmts, checkBeforeApply, productsById } from '../standard-cost';
import { checkTransfer } from '../transfers';

export interface HookCtx {
  env: Env;
  db: D1Database;
  a: ErpAccess;
  user: { id: string; name: string };
  def: ObjectDef;
  x: ObjAccess;
  data: Data;
  lines: Line[] | null;
  beforeLines: Line[] | null;
  before: RecordRow | null;
  /** Reference labels by field (ref fields of the record). */
  labels: Record<string, string>;
  today: string;
  recordId: string;
}

export interface StepCtx extends HookCtx {
  t: TransitionDef;
  row: RecordRow;
  note: string | null;
  /** Set by a step's own segregation check when the person is alone in the company (the exception is recorded). */
  sod?: boolean;
}

// ------------------------------------------------------------------ dates and numbers

export { addDays, addMonths, monthEnd, monthsBetween } from './schedule';

/** Monday to Friday between two dates, both included. */
export function workingDays(from: string, to: string): number {
  if (to < from) return 0;
  let n = 0;
  const d = new Date(`${from}T00:00:00Z`);
  const end = new Date(`${to}T00:00:00Z`).getTime();
  for (let i = 0; i < 3700 && d.getTime() <= end; i++) {
    const w = d.getUTCDay();
    if (w !== 0 && w !== 6) n++;
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return n;
}

/** n working days after a date (Monday to Friday). */
export function addWorkingDays(date: string, n: number): string {
  let d = date;
  let left = n;
  for (let i = 0; i < 400 && left > 0; i++) {
    d = addDays(d, 1);
    const w = new Date(`${d}T00:00:00Z`).getUTCDay();
    if (w !== 0 && w !== 6) left--;
  }
  return d;
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;

function minutesOf(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

/** Another framework record of the company, with its fields. */
export async function getObj(db: D1Database, companyId: string, object: string, id: unknown): Promise<{ row: RecordRow; data: Data } | null> {
  if (typeof id !== 'string' || !id) return null;
  const row = await db.prepare('SELECT * FROM erp_objects WHERE company_id = ? AND object = ? AND id = ?').bind(companyId, object, id).first<RecordRow>();
  return row ? { row, data: parseJson<Data>(row.data_json, {}) } : null;
}

function order(a: unknown, b: unknown, msg: string) {
  if (typeof a === 'string' && typeof b === 'string' && b < a) throw new HttpError(400, msg);
}

/** A reference's label without its record number (EMP-00001 Riley Stone is Riley Stone), for summaries. */
const label = (ctx: HookCtx, k: string) => (ctx.labels[k] ?? '').replace(/^[A-Z]{1,6}-\d{3,}\s+/, '');
const opt = (ctx: HookCtx, k: string) => {
  const f = ctx.def.fields.find((x) => x.key === k);
  return f?.options?.[str(ctx.data[k])] ?? str(ctx.data[k]);
};

// ------------------------------------------------------------------ depreciation (schedule.ts)

export { accumulatedAt, depreciationSchedule, positionAt, type DepRow } from './schedule';

// ------------------------------------------------------------------ computed fields (before every save)

type Compute = (ctx: HookCtx) => Promise<void> | void;

async function employeeOf(ctx: HookCtx, field = 'employee') {
  return getObj(ctx.db, ctx.a.companyId, 'hr_employee', ctx.data[field]);
}

const COMPUTE: Record<string, Compute> = {
  hr_leave: async (ctx) => {
    const d = ctx.data;
    order(d.fromDate, d.toDate, 'The leave ends before it starts');
    if (d.halfDay && d.fromDate !== d.toDate) throw new HttpError(400, 'Half a day is for leave of one day');
    const days = typeof d.fromDate === 'string' && typeof d.toDate === 'string' ? workingDays(d.fromDate, d.toDate) : 0;
    d.days = d.halfDay ? Math.min(days, 0.5) : days;
    if (!d.days) throw new HttpError(400, 'The leave has no working days (Monday to Friday)');
    const emp = await employeeOf(ctx);
    d.approver = (emp?.data.manager as string | null) ?? null;
    d.summary = `${label(ctx, 'employee')}: ${label(ctx, 'leaveType')}, ${d.fromDate}${d.toDate !== d.fromDate ? ` to ${d.toDate}` : ''}`;
  },
  hr_attendance: (ctx) => {
    const d = ctx.data;
    if (typeof d.clockIn === 'string' && typeof d.clockOut === 'string') {
      const mins = minutesOf(d.clockOut) - minutesOf(d.clockIn) - num(d.breakMinutes);
      if (minutesOf(d.clockOut) <= minutesOf(d.clockIn)) throw new HttpError(400, 'Clock out is before clock in');
      if (mins < 0) throw new HttpError(400, 'The break is longer than the time worked');
      d.hours = round2(mins / 60);
    } else d.hours = null;
    d.summary = `${label(ctx, 'employee')}: ${d.date}`;
  },
  ob_checklist: (ctx) => {
    const lines = ctx.lines ?? [];
    ctx.data.progress = lines.length ? Math.round((lines.filter((l) => l.done === true).length / lines.length) * 100) : 0;
    ctx.data.summary = `${opt(ctx, 'kind')}: ${label(ctx, 'employee')}`;
  },
  tr_record: async (ctx) => {
    const d = ctx.data;
    const course = await getObj(ctx.db, ctx.a.companyId, 'tr_course', d.course);
    const months = num(course?.data.validityMonths);
    d.expiryDate = typeof d.completedDate === 'string' && months > 0 && d.result !== 'failed' ? addMonths(d.completedDate, months) : null;
    d.summary = `${label(ctx, 'employee')}: ${label(ctx, 'course')}`;
  },
  pf_review: (ctx) => {
    const d = ctx.data;
    order(d.periodFrom, d.periodTo, 'The period ends before it starts');
    const lines = ctx.lines ?? [];
    // the person rates themselves and the reviewer rates: each changes only their own column, unless they hold an HR role
    if (ctx.before && ctx.beforeLines && !ctx.x.edit) {
      const own = ctx.before.owner_user_id === ctx.a.userId;
      const reviewer = ctx.before.approver_id === ctx.a.userId;
      const status = ctx.before.status;
      if (lines.length !== ctx.beforeLines.length) throw new HttpError(403, 'Only HR changes the objectives');
      lines.forEach((l, i) => {
        const b = ctx.beforeLines![i];
        for (const k of Object.keys(l)) {
          const mine = (own && status === 'self_assessment' && k === 'selfRating') || (reviewer && status === 'manager_review' && (k === 'managerRating' || k === 'comment'));
          if (!mine) l[k] = b[k] ?? null;
        }
      });
      if (own && !reviewer) d.comments = ctx.before ? (parseJson<Data>(ctx.before.data_json, {}).comments ?? null) : d.comments;
    }
    const rated = lines.filter((l) => typeof l.managerRating === 'number');
    const weight = rated.reduce((s, l) => s + num(l.weight), 0);
    d.overallScore = rated.length ? round1(weight > 0 ? rated.reduce((s, l) => s + num(l.managerRating) * num(l.weight), 0) / weight : rated.reduce((s, l) => s + num(l.managerRating), 0) / rated.length) : null;
    d.summary = `${label(ctx, 'employee')}: ${d.periodFrom} to ${d.periodTo}`;
  },
  py_run: (ctx) => {
    const d = ctx.data;
    order(d.periodStart, d.periodEnd, 'The period ends before it starts');
    const lines = ctx.lines ?? [];
    for (const l of lines) l.net = Math.max(0, num(l.gross) - num(l.withheld) - num(l.deductions));
    d.totalGross = lines.reduce((s, l) => s + num(l.gross), 0);
    d.totalNet = lines.reduce((s, l) => s + num(l.net), 0);
    d.summary = `${opt(ctx, 'frequency')} pay, ${d.periodStart} to ${d.periodEnd}`;
  },
  mk_campaign: (ctx) => {
    const d = ctx.data;
    order(d.startDate, d.endDate, 'The campaign ends before it starts');
    d.costPerLead = num(d.leadsGenerated) > 0 && d.actualCost !== null && d.actualCost !== undefined ? Math.round(num(d.actualCost) / num(d.leadsGenerated)) : null;
    d.roiPct = num(d.actualCost) > 0 ? round1(((num(d.revenueWon) - num(d.actualCost)) / num(d.actualCost)) * 100) : null;
  },
  ct_contract: (ctx) => {
    const d = ctx.data;
    order(d.startDate, d.endDate, 'The contract ends before it starts');
    if (d.partyType === 'customer' && !d.customer) throw new HttpError(400, 'Choose the customer');
    if (d.partyType === 'supplier' && !d.supplier) throw new HttpError(400, 'Choose the supplier');
    if (d.partyType === 'other' && !d.otherParty) throw new HttpError(400, 'Name the other party');
    d.noticeDate = typeof d.endDate === 'string' ? addDays(d.endDate, -num(d.noticeDays)) : null;
  },
  pr_pricelist: (ctx) => order(ctx.data.validFrom, ctx.data.validTo, 'The price list ends before it starts'),
  pr_promotion: (ctx) => {
    order(ctx.data.validFrom, ctx.data.validTo, 'The promotion ends before it starts');
    if (ctx.data.discountType === 'percent' && num(ctx.data.discountValue) > 100) throw new HttpError(400, 'A percentage discount is at most 100');
  },
  cm_statement: async (ctx) => {
    const d = ctx.data;
    order(d.periodFrom, d.periodTo, 'The period ends before it starts');
    const plan = await getObj(ctx.db, ctx.a.companyId, 'cm_plan', d.plan);
    d.salesperson = (plan?.data.salesperson as string | null) ?? null;
    d.total = (ctx.lines ?? []).reduce((s, l) => s + num(l.commission), 0);
    d.summary = `${label(ctx, 'plan')}: ${d.periodFrom} to ${d.periodTo}`;
  },
  sv_ticket: (ctx) => {
    const d = ctx.data;
    const days = { urgent: 0, high: 1, normal: 2, low: 5 }[str(d.priority)] ?? 2;
    const from = ctx.before ? new Date(ctx.before.created_at).toISOString().slice(0, 10) : ctx.today;
    d.responseDue = addWorkingDays(from, days);
  },
  sv_job: (ctx) => {
    const d = ctx.data;
    if (typeof d.startTime === 'string' && typeof d.endTime === 'string' && minutesOf(d.endTime) <= minutesOf(d.startTime)) throw new HttpError(400, 'The job ends before it starts');
    d.amount = d.chargeable === false ? 0 : Math.round(num(d.hoursWorked) * num(d.labourRate)) + num(d.partsCost);
  },
  sb_subscription: (ctx) => {
    const d = ctx.data;
    const months = { monthly: 1, quarterly: 3, yearly: 12 }[str(d.interval)] ?? 1;
    d.mrr = Math.round(num(d.amount) / months);
    order(d.startDate, d.endDate, 'The subscription ends before it starts');
  },
  fx_rate: (ctx) => {
    const d = ctx.data;
    if (d.fromCurrency && d.fromCurrency === d.toCurrency) throw new HttpError(400, 'Choose two different currencies');
    if (!(num(d.rate) > 0)) throw new HttpError(400, 'The rate is more than zero');
    d.summary = `1 ${d.fromCurrency} = ${d.rate} ${d.toCurrency} on ${d.date}`;
  },
  wf_rule: (ctx) => {
    const d = ctx.data;
    const target = OBJECT_BY_KEY[str(d.object)];
    if (!target || !target.statuses.some((s) => s.key === d.status)) throw new HttpError(400, `Status: use one of ${target ? target.statuses.map((s) => s.key).join(', ') : 'the module’s statuses'}`);
    if (!d.notifyRole && !d.notifyUser && !d.escalateRole) throw new HttpError(400, 'Say whom to tell: a role, a person or an escalation');
    if (d.escalateRole && !num(d.escalateDays)) throw new HttpError(400, 'Say after how many days to escalate');
  },
  doc_controlled: (ctx) => {
    if (!ctx.before) ctx.data.version = 1;
    order(ctx.data.effectiveDate, ctx.data.reviewDate, 'The review date is before the document takes effect');
  },
  fa_asset: async (ctx) => {
    const d = ctx.data;
    const inputsChanged = !!ctx.before && DEPRECIATION_INPUTS.some((k) => JSON.stringify(parseJson<Data>(ctx.before!.data_json, {})[k] ?? null) !== JSON.stringify(d[k] ?? null));
    if (inputsChanged && (await postedParts(ctx.db, ctx.a.companyId, 'fa_asset', ctx.before!.id)).length) {
      badState('Depreciation of this asset is posted to Finance: reverse the Finance postings before changing its cost, life, method or dates');
    }
    if (inputsChanged && cutsOf(d).length) badState('Part of this asset was disposed of and posted to Finance: reverse that disposal before changing its cost, life, method or dates');
    if (num(d.residualValue) > num(d.cost)) throw new HttpError(400, 'The residual value is more than the cost');
    if (typeof d.costAccount === 'string') d.costAccount = d.costAccount.trim() || null;
    // an asset still being changed is in draft or in service: its figures are today's, on what it still holds (a
    // disposal's own date and figures are written when the disposal of all of it is posted, never typed here). A date
    // or proceeds typed with the old step before disposals were posted no longer apply, and are cleared at its next
    // save (the history keeps them).
    for (const k of ['disposalDate', 'disposalProceeds', 'gainLoss', 'disposal']) d[k] = null;
    const at = positionAt(d, ctx.today);
    d.accumulated = at.accumulated;
    d.bookValue = at.bookValue;
    d.heldPct = at.heldBp < 10000 ? Math.round(at.heldBp) / 100 : null;
  },
  fa_disposal: (ctx) => disposalCompute(ctx),
  ca_allocation: (ctx) => {
    order(ctx.data.periodFrom, ctx.data.periodTo, 'The period ends before it starts');
    ctx.data.totalPct = Math.round((ctx.lines ?? []).reduce((s, l) => s + num(l.percent), 0) * 1000) / 1000;
  },
  ic_transaction: (ctx) => {
    if (ctx.data.seller && ctx.data.seller === ctx.data.buyer) throw new HttpError(400, 'The seller and the buyer are the same entity');
    if (!(num(ctx.data.amount) > 0)) throw new HttpError(400, 'Give the amount');
  },
  rr_schedule: (ctx) => {
    const d = ctx.data;
    order(d.startDate, d.endDate, 'The schedule ends before it starts');
    if (typeof d.startDate !== 'string' || typeof d.endDate !== 'string') return;
    const months = monthsBetween(d.startDate, d.endDate);
    const total = num(d.total);
    const each = Math.floor(total / months.length);
    ctx.lines = months.map((m, i) => ({ month: m, amount: i === months.length - 1 ? total - each * (months.length - 1) : each, earned: monthEnd(m) <= ctx.today }));
    d.recognised = ctx.lines.filter((l) => l.earned).reduce((s, l) => s + num(l.amount), 0);
    d.deferred = total - num(d.recognised);
  },
  tc_declaration: (ctx) => {
    const d = ctx.data;
    for (const l of ctx.lines ?? []) if (l.hsCode && !/^\d{4}(\.?\d{2}){0,4}$/.test(str(l.hsCode))) throw new HttpError(400, `Tariff code ${str(l.hsCode)}: use digits such as 8471.30 or 847130`);
    d.customsValue = (ctx.lines ?? []).reduce((s, l) => s + Math.round(num(l.value) * (num(l.quantity) || 1)), 0);
    d.summary = `${opt(ctx, 'direction')} ${str(d.originCountry)} to ${str(d.destinationCountry)}`;
  },
  im_match: (ctx) => {
    const d = ctx.data;
    const tol = num(d.tolerancePct) / 100;
    let invoice = 0;
    let expected = 0;
    for (const l of ctx.lines ?? []) {
      const iq = num(l.invoicedQty);
      const ip = num(l.invoicedPrice);
      invoice += Math.round(iq * ip);
      expected += Math.round(num(l.receivedQty) * num(l.orderPrice));
      const qtyOk = Math.abs(iq - num(l.receivedQty)) <= Math.max(1e-9, num(l.receivedQty) * tol);
      const priceOk = Math.abs(ip - num(l.orderPrice)) <= Math.max(0.5, num(l.orderPrice) * tol);
      l.result = qtyOk && priceOk ? 'match' : !qtyOk && !priceOk ? 'both' : !qtyOk ? 'quantity' : 'price';
    }
    d.invoiceTotal = invoice;
    d.varianceTotal = invoice - expected;
    d.summary = `${label(ctx, 'purchaseOrder')} invoice ${str(d.invoiceNumber)}`;
  },
  sc_order: (ctx) => {
    const d = ctx.data;
    if (num(d.receivedQty) > num(d.quantity)) throw new HttpError(400, 'More received than was sent out');
    d.totalCost = Math.round(num(d.quantity) * num(d.unitCost));
    d.summary = `${str(d.operation)} by ${label(ctx, 'supplier')}`;
  },
  cal_instrument: (ctx) => {
    const d = ctx.data;
    d.nextDue = typeof d.lastCalibrated === 'string' ? addDays(d.lastCalibrated, num(d.intervalDays)) : ctx.before ? (d.nextDue ?? ctx.today) : ctx.today;
  },
  cal_record: async (ctx) => {
    const d = ctx.data;
    const lines = ctx.lines ?? [];
    for (const l of lines) l.result = typeof l.nominal === 'number' && typeof l.measured === 'number' ? (Math.abs(num(l.measured) - num(l.nominal)) <= num(l.tolerance) + 1e-12 ? 'pass' : 'fail') : null;
    const judged = lines.filter((l) => l.result);
    d.asLeft = judged.length ? (judged.every((l) => l.result === 'pass') ? 'pass' : 'fail') : null;
    d.summary = `${label(ctx, 'instrument')} on ${str(d.date)}`;
  },
  env_aspect: (ctx) => {
    const d = ctx.data;
    d.significance = num(d.severity) * num(d.likelihood);
    d.significant = num(d.significance) >= 12;
  },
  env_record: (ctx) => {
    const d = ctx.data;
    d.summary = `${opt(ctx, 'recordType')}: ${d.quantity} ${str(d.unit)}${label(ctx, 'location') ? ` at ${label(ctx, 'location')}` : ''}`;
  },
  fl_vehicle: (ctx) => {
    const d = ctx.data;
    const dates = [d.registrationExpiry, d.insuranceExpiry].filter((x): x is string => typeof x === 'string').sort();
    d.nextExpiry = dates[0] ?? null;
  },
  fl_fuel: async (ctx) => {
    const d = ctx.data;
    const prev = await ctx.db
      .prepare("SELECT MAX(CAST(json_extract(data_json, '$.odometer') AS INTEGER)) AS o FROM erp_objects WHERE company_id = ? AND object = 'fl_fuel' AND id <> ? AND archived_at IS NULL AND json_extract(data_json, '$.vehicle') = ? AND CAST(json_extract(data_json, '$.odometer') AS INTEGER) < ?")
      .bind(ctx.a.companyId, ctx.recordId, d.vehicle, num(d.odometer))
      .first<{ o: number | null }>();
    d.distance = prev?.o !== null && prev?.o !== undefined ? num(d.odometer) - prev.o : null;
    d.per100km = num(d.distance) > 0 ? round1((num(d.litres) / num(d.distance)) * 100) : null;
    d.summary = `${label(ctx, 'vehicle')}: ${d.litres} on ${d.date}`;
  },
  fl_trip: (ctx) => {
    const d = ctx.data;
    if (num(d.endOdometer) < num(d.startOdometer)) throw new HttpError(400, 'The odometer at the end is less than at the start');
    d.distance = num(d.endOdometer) - num(d.startOdometer);
    d.summary = `${label(ctx, 'vehicle')}: ${d.date}, ${d.distance} km`;
  },
  tm_run: (ctx) => {
    ctx.data.stops = (ctx.lines ?? []).length;
    ctx.data.summary = `${ctx.data.date}${label(ctx, 'vehicle') ? ` ${label(ctx, 'vehicle')}` : ''}`;
  },
  ts_sheet: async (ctx) => {
    const d = ctx.data;
    const start = str(d.weekStart);
    const end = start ? addDays(start, 6) : '';
    const perDay = new Map<string, number>();
    for (const l of ctx.lines ?? []) {
      if (start && (str(l.date) < start || str(l.date) > end)) throw new HttpError(400, `Hours on ${str(l.date)} are outside the week of ${start}`);
      perDay.set(str(l.date), (perDay.get(str(l.date)) ?? 0) + num(l.hours));
    }
    for (const [day, h] of perDay) if (h > 24) throw new HttpError(400, `More than 24 hours on ${day}`);
    d.totalHours = round2((ctx.lines ?? []).reduce((s, l) => s + num(l.hours), 0));
    d.billableHours = round2((ctx.lines ?? []).filter((l) => l.billable !== false).reduce((s, l) => s + num(l.hours), 0));
    const emp = await employeeOf(ctx);
    d.approver = (emp?.data.manager as string | null) ?? null;
    d.summary = `${label(ctx, 'employee')}: week of ${start}`;
  },
  rp_allocation: (ctx) => {
    order(ctx.data.fromDate, ctx.data.toDate, 'The allocation ends before it starts');
    ctx.data.summary = `${label(ctx, 'employee')}${label(ctx, 'project') ? ` on ${label(ctx, 'project')}` : ''}`;
  },
  rt_takings: (ctx) => {
    const d = ctx.data;
    d.netSales = num(d.grossSales) - num(d.refunds) - num(d.discounts);
    if (num(d.netSales) < 0) throw new HttpError(400, 'Refunds and discounts are more than the sales');
    d.variance = num(d.cash) + num(d.card) + num(d.other) - num(d.netSales);
    d.summary = `${label(ctx, 'store')}: ${d.date}`;
  },
  ws_account: (ctx) => {
    ctx.data.summary = `${label(ctx, 'customer')} (${opt(ctx, 'tier')})`;
  },
  cn_estimate: (ctx) => {
    const cost = (ctx.lines ?? []).reduce((s, l) => s + Math.round(num(l.quantity) * num(l.rate)), 0);
    ctx.data.cost = cost;
    ctx.data.total = Math.round(cost * (1 + num(ctx.data.marginPct) / 100));
  },
  cn_claim: async (ctx) => {
    const d = ctx.data;
    for (const l of ctx.lines ?? []) l.valueToDate = Math.round((num(l.contractValue) * num(l.percentComplete)) / 100);
    d.valueToDate = (ctx.lines ?? []).reduce((s, l) => s + num(l.valueToDate), 0);
    d.retention = Math.round((num(d.valueToDate) * num(d.retentionPct)) / 100);
    const prev = await ctx.db
      .prepare("SELECT COALESCE(SUM(CAST(json_extract(data_json, '$.thisClaim') AS INTEGER)), 0) AS s FROM erp_objects WHERE company_id = ? AND object = 'cn_claim' AND id <> ? AND status IN ('certified','invoiced') AND json_extract(data_json, '$.contract') = ? AND created_at < ?")
      .bind(ctx.a.companyId, ctx.recordId, d.contract, ctx.before?.created_at ?? Number.MAX_SAFE_INTEGER)
      .first<{ s: number }>();
    d.previouslyClaimed = num(prev?.s);
    d.thisClaim = num(d.valueToDate) - num(d.retention) - num(d.previouslyClaimed);
    d.summary = `${label(ctx, 'contract')}: work to ${str(d.periodEnd)}`;
  },
  cn_variation: (ctx) => {
    ctx.data.summary = `${opt(ctx, 'kind')}: ${label(ctx, 'contract')}`;
  },
  ps_engagement: async (ctx) => {
    const d = ctx.data;
    order(d.startDate, d.endDate, 'The engagement ends before it starts');
    if (!d.project) {
      d.hoursUsed = null;
      return;
    }
    const r = await ctx.db
      .prepare("SELECT COALESCE(SUM(CAST(json_extract(l.data_json, '$.hours') AS REAL)), 0) AS h FROM erp_object_lines l JOIN erp_objects e ON e.company_id = l.company_id AND e.id = l.record_id WHERE l.company_id = ? AND e.object = 'ts_sheet' AND e.status IN ('approved','billed') AND json_extract(l.data_json, '$.project') = ?")
      .bind(ctx.a.companyId, d.project)
      .first<{ h: number }>();
    d.hoursUsed = round2(num(r?.h));
  },
  hc_credential: (ctx) => {
    ctx.data.summary = `${label(ctx, 'employee')}: ${opt(ctx, 'credentialType')}`;
  },
  gr_grant: (ctx) => {
    const d = ctx.data;
    order(d.startDate, d.endDate, 'The grant ends before it starts');
    d.spent = (ctx.lines ?? []).reduce((s, l) => s + num(l.spentLine), 0);
    d.remaining = num(d.awarded) - num(d.spent);
  },
  // ---- quote to cash, batch B1 (defs/commerce.ts)
  qt_estimate: (ctx) => {
    const d = ctx.data;
    const by: Record<string, number> = { material: 0, labour: 0, burden: 0, subcontract: 0 };
    for (const l of ctx.lines ?? []) {
      l.amount = Math.round(num(l.quantity) * num(l.unitCost));
      by[str(l.kind)] = (by[str(l.kind)] ?? 0) + num(l.amount);
    }
    const qty = num(d.quantity);
    if (!(qty > 0)) throw new HttpError(400, 'Give the quantity the customer asks for');
    d.materialCost = by.material;
    d.labourCost = by.labour;
    d.burdenCost = by.burden;
    d.subcontractCost = by.subcontract;
    const cost = by.material + by.labour + by.burden + by.subcontract;
    d.totalCost = cost;
    d.price = Math.round(cost * (1 + num(d.markupPct) / 100));
    d.unitPrice = Math.round(num(d.price) / qty);
    d.marginPct = num(d.price) > 0 ? round2(((num(d.price) - cost) / num(d.price)) * 100) : null;
    d.summary = `${label(ctx, 'customer')}: ${str(d.enquiry)}`;
  },
  so_blanket: (ctx) => {
    const d = ctx.data;
    order(d.validFrom, d.validTo, 'The agreement ends before it starts');
    const lines = ctx.lines ?? [];
    const live = lines.filter((l) => l.state !== 'cancelled');
    const scheduled = live.reduce((n, l) => n + num(l.quantity), 0);
    const released = live.filter((l) => l.state === 'released' || l.state === 'delivered').reduce((n, l) => n + num(l.quantity), 0);
    const agreed = num(d.agreedQty);
    if (!(agreed > 0)) throw new HttpError(400, 'Give the agreed quantity');
    if (scheduled > agreed + 1e-9) throw new HttpError(400, `The releases add up to ${scheduled}, more than the agreed ${agreed}`);
    for (const l of live) {
      if (typeof l.date === 'string' && ((typeof d.validFrom === 'string' && l.date < d.validFrom) || (typeof d.validTo === 'string' && l.date > d.validTo))) throw new HttpError(400, `A release on ${l.date} is outside the agreement`);
      if ((l.state === 'released' || l.state === 'delivered') && !l.salesOrder && ctx.def.key === 'so_blanket') throw new HttpError(400, 'Link the sales order of every release that is released or delivered');
    }
    d.scheduledQty = scheduled;
    d.releasedQty = released;
    d.remainingQty = round2(agreed - released);
    d.agreedValue = Math.round(agreed * num(d.unitPrice));
    d.summary = `${label(ctx, 'customer')}: ${agreed} of ${label(ctx, 'product')}`;
  },
  lc_voucher: async (ctx) => {
    const d = ctx.data;
    const total = (ctx.lines ?? []).reduce((n, l) => n + Math.round(num(l.amount)), 0);
    for (const l of ctx.lines ?? []) if (!(num(l.amount) > 0)) throw new HttpError(400, 'Give the amount of each charge');
    const po = await ctx.db.prepare('SELECT number, currency FROM erp_purchase_orders WHERE company_id = ? AND id = ?').bind(ctx.a.companyId, str(d.purchaseOrder)).first<{ number: string; currency: string }>();
    const settings = await loadSettings(ctx.db, ctx.a.companyId);
    if (po && po.currency !== settings.currency) throw new HttpError(400, `${po.number} is in ${po.currency}: landed cost is added to orders in the company’s stock currency (${settings.currency})`);
    d.totalCharges = total;
    if (po && total > 0) {
      const rows = await shareCharges(ctx.db, ctx.a.companyId, settings, str(d.purchaseOrder), total, d.method === 'quantity' ? 'quantity' : 'value');
      d.addedToStock = rows.reduce((n, r) => n + r.toStock, 0);
      d.alreadyIssued = rows.reduce((n, r) => n + r.alreadyIssued, 0);
    } else {
      d.addedToStock = 0;
      d.alreadyIssued = 0;
    }
    d.summary = `${label(ctx, 'purchaseOrder')}${str(d.reference) ? `: ${str(d.reference)}` : ''}`;
  },
  uom_conversion: async (ctx) => {
    const d = ctx.data;
    const p = await ctx.db.prepare('SELECT number, uom FROM erp_products WHERE company_id = ? AND id = ?').bind(ctx.a.companyId, str(d.product)).first<{ number: string; uom: string }>();
    if (!p) throw new HttpError(400, 'Choose the product');
    const unit = str(d.unit).trim().replace(/\s+/g, ' ');
    if (!unit) throw new HttpError(400, 'Give the unit the product is bought in');
    if (normUnit(unit) === normUnit(p.uom)) throw new HttpError(400, `${p.number} is kept in ${p.uom}: a conversion is for another unit`);
    if (standardFactor(unit, p.uom) !== null) throw new HttpError(400, `${unit} and ${p.uom} convert on their own (1 ${unit} = ${trimNum(standardFactor(unit, p.uom)!)} ${p.uom}): no conversion is needed`);
    const factor = num(d.factor);
    if (!(factor > 0)) throw new HttpError(400, 'Give how many of the stock unit are in one');
    // one live conversion per product and unit (drafts and active ones; retired ones are history)
    const others = await ctx.db
      .prepare("SELECT json_extract(data_json, '$.unit') AS unit FROM erp_objects WHERE company_id = ? AND object = 'uom_conversion' AND status IN ('draft','active') AND id <> ? AND json_extract(data_json, '$.product') = ?")
      .bind(ctx.a.companyId, ctx.recordId, str(d.product))
      .all<{ unit: string }>();
    if (others.results.some((o) => normUnit(o.unit) === normUnit(unit))) throw new HttpError(400, `${p.number} already has a conversion for ${unit}: retire it first`);
    d.unit = unit;
    d.factor = clean(factor);
    d.stockUnit = p.uom;
    d.summary = `${p.number}: 1 ${unit} = ${trimNum(factor)} ${p.uom}`;
  },
  pr_return: async (ctx) => {
    const d = ctx.data;
    const po = str(d.purchaseOrder);
    if (ctx.before && ctx.before.status !== 'draft') {
      const was = parseJson<Data>(ctx.before.data_json, {});
      if (str(was.purchaseOrder) !== po) throw new HttpError(400, 'The purchase order of an approved return does not change');
    }
    const lines = ctx.lines ?? [];
    // the order's price and what was accepted on it, by product; less what other returns (not cancelled) send back
    const ordered = await ctx.db.prepare('SELECT product_id, MIN(unit_price_cents) AS price, SUM(received_qty) AS received FROM erp_po_lines WHERE company_id = ? AND po_id = ? AND product_id IS NOT NULL GROUP BY product_id').bind(ctx.a.companyId, po).all<{ product_id: string; price: number; received: number }>();
    const byProduct = new Map(ordered.results.map((r) => [r.product_id, r]));
    const others = await ctx.db
      .prepare("SELECT l.data_json FROM erp_object_lines l JOIN erp_objects o ON o.company_id = l.company_id AND o.id = l.record_id WHERE l.company_id = ? AND o.object = 'pr_return' AND o.status <> 'cancelled' AND o.id <> ? AND json_extract(o.data_json, '$.purchaseOrder') = ?")
      .bind(ctx.a.companyId, ctx.recordId, po)
      .all<{ data_json: string }>();
    const returned = new Map<string, number>();
    for (const r of others.results) {
      const l = parseJson<Data>(r.data_json, {});
      returned.set(str(l.product), (returned.get(str(l.product)) ?? 0) + num(l.quantity));
    }
    const here = new Map<string, number>();
    let total = 0;
    for (const l of lines) {
      const p = str(l.product);
      const o = byProduct.get(p);
      if (!o) throw new HttpError(400, `A product is not on ${label(ctx, 'purchaseOrder') || 'the purchase order'}`);
      if (!(num(l.quantity) > 0)) throw new HttpError(400, 'Give the quantity of each line');
      here.set(p, (here.get(p) ?? 0) + num(l.quantity));
      l.unitPrice = num(o.price);
      l.amount = Math.round(num(l.quantity) * num(o.price));
      total += num(l.amount);
    }
    for (const [p, q] of here) {
      const left = num(byProduct.get(p)!.received) - (returned.get(p) ?? 0);
      if (q > left + 1e-9) throw new HttpError(400, `Only ${Math.max(0, Math.round(left * 1000) / 1000)} of a product were received on the order and not returned yet`);
    }
    d.creditValue = total;
    d.summary = `${label(ctx, 'purchaseOrder')}: ${opt(ctx, 'reason').toLowerCase()}`;
  },
  tr_order: async (ctx) => {
    ctx.lines = await checkTransfer(ctx.db, ctx.a, ctx.recordId, ctx.data, ctx.lines ?? [], ctx.before, ctx.before ? parseJson<Data>(ctx.before.data_json, {}) : null);
    const lines = ctx.lines ?? [];
    const code = (k: string) => (ctx.labels[k] ?? '').split(' ')[0];
    ctx.data.summary = `${code('fromWarehouse')} to ${code('toWarehouse')}: ${lines.length} ${lines.length === 1 ? 'line' : 'lines'}`;
  },
  pc_contract: async (ctx) => {
    const d = ctx.data;
    order(d.validFrom, d.validTo, 'The contract ends before it starts');
    const lines = ctx.lines ?? [];
    const seen = new Set<string>();
    for (const l of lines) {
      const p = str(l.product);
      if (seen.has(p)) throw new HttpError(400, 'Agree each product once');
      seen.add(p);
      if (d.kind === 'blanket' && !(num(l.agreedQty) > 0)) throw new HttpError(400, 'A blanket order agrees a quantity for each product');
      if (!(num(l.unitPrice) > 0)) throw new HttpError(400, 'Give the agreed price of each product');
    }
    // what has been released is read from the purchase orders that name this contract (contracts-po.ts)
    const rel = await releasedUnder(ctx.db, ctx.a.companyId, ctx.recordId);
    for (const l of lines) {
      const released = rel.qty.get(str(l.product)) ?? 0;
      l.releasedQty = Math.round(released * 1000) / 1000;
      l.remainingQty = num(l.agreedQty) > 0 ? Math.round((num(l.agreedQty) - released) * 1000) / 1000 : null;
    }
    const cap = num(d.valueCap);
    if (cap > 0 && rel.value > cap) throw new HttpError(400, `More than the limit has already been released (${(rel.value / 100).toFixed(2)})`);
    d.agreedValue = d.kind === 'blanket' ? lines.reduce((n, l) => n + Math.round(num(l.agreedQty) * num(l.unitPrice)), 0) : null;
    d.releasedValue = rel.value;
    d.releases = rel.orders;
    d.summary = `${label(ctx, 'supplier')}: ${lines.length} product${lines.length === 1 ? '' : 's'}${d.kind === 'price' ? ' at agreed prices' : ''}`;
  },
  sc_change: async (ctx) => {
    const d = ctx.data;
    const lines = ctx.lines ?? [];
    const settings = await loadSettings(ctx.db, ctx.a.companyId);
    const products = await productsById(ctx.db, ctx.a.companyId, lines.map((l) => str(l.product)));
    const rolling = ROLLING.get(ctx.recordId);
    const seen = new Set<string>();
    let currentTotal = 0;
    let newTotal = 0;
    for (const l of lines) {
      const p = products.get(str(l.product));
      if (!p) throw new HttpError(400, 'Choose the product of each line');
      if (seen.has(p.id)) throw new HttpError(400, `${p.number} is on this change twice`);
      seen.add(p.id);
      if (p.currency !== settings.currency) throw new HttpError(400, `${p.number} is costed in ${p.currency}: standard costs are kept in the company’s stock currency (${settings.currency})`);
      for (const k of ELEMENTS) {
        if (l[k] === null || l[k] === undefined) continue;
        if (num(l[k]) < 0) throw new HttpError(400, `${p.number}: a cost cannot be below zero`);
        l[k] = Math.round(num(l[k]));
      }
      l.currentCost = p.standard_cost_cents;
      const given = ELEMENTS.some((k) => l[k] !== null && l[k] !== undefined);
      l.newCost = given ? ELEMENTS.reduce((n, k) => n + num(l[k]), 0) : null;
      l.change = l.newCost !== null && p.standard_cost_cents !== null ? num(l.newCost) - p.standard_cost_cents : null;
      // the basis: what a roll-up in progress set; else kept while the figures are those of the last save; else typed
      const was = (ctx.beforeLines ?? []).find((b) => b.product === p.id);
      const same = !!was && ELEMENTS.every((k) => (was[k] ?? null) === (l[k] ?? null));
      l.basis = rolling?.get(p.id) ?? (same ? (was!.basis ?? null) : given ? 'Entered' : null);
      currentTotal += p.standard_cost_cents ?? 0;
      newTotal += num(l.newCost);
    }
    d.products = lines.length;
    d.currentTotal = currentTotal;
    d.newTotal = newTotal;
    d.summary = `${lines.length} product${lines.length === 1 ? '' : 's'} from ${str(d.effectiveDate)}${str(d.reason) ? `: ${str(d.reason)}` : ''}`;
  },
  cr_account: async (ctx) => {
    const d = ctx.data;
    if (d.onHold && !str(d.holdReason).trim()) throw new HttpError(400, 'Give the reason for the hold');
    // one account per customer
    const other = await ctx.db.prepare("SELECT 1 FROM erp_objects WHERE company_id = ? AND object = 'cr_account' AND status = 'active' AND archived_at IS NULL AND id <> ? AND json_extract(data_json, '$.customer') = ?").bind(ctx.a.companyId, ctx.recordId, str(d.customer)).first();
    if (other) throw new HttpError(409, 'This customer already has a credit account');
    d.summary = `${label(ctx, 'customer')}${d.onHold ? ' (on hold)' : ''}`;
  },
  sv_installed: (ctx) => {
    const d = ctx.data;
    d.warrantyEnds = typeof d.installedOn === 'string' ? addMonths(d.installedOn, num(d.warrantyMonths)) : null;
    d.summary = `${label(ctx, 'product')} ${str(d.serial)}`;
  },
  sv_warranty: async (ctx) => {
    const d = ctx.data;
    const eq = await getObj(ctx.db, ctx.a.companyId, 'sv_installed', d.equipment);
    const from = str(eq?.data.installedOn);
    const until = str(eq?.data.warrantyEnds);
    const fault = str(d.faultDate);
    d.inWarranty = !!(eq && fault && from && until && fault >= from && fault <= until);
    d.summary = `${label(ctx, 'equipment')}: ${fault}`;
  },
  rs_production: (ctx) => {
    const d = ctx.data;
    d.summary = `${label(ctx, 'site')} ${str(d.date)}: ${d.quantity} ${str(d.unit)} ${str(d.commodity)}`;
  },
};

export async function compute(ctx: HookCtx) {
  await COMPUTE[ctx.def.key]?.(ctx);
}

// ------------------------------------------------------------------ steps

type Before = (ctx: StepCtx) => Promise<void> | void;
type After = (ctx: StepCtx) => Promise<D1PreparedStatement[]>;

/** Leave left this year for the person and type (null when the type has no limit). */
export async function leaveLeft(db: D1Database, companyId: string, employeeId: string, leaveTypeId: string, year: string, exceptId: string | null) {
  const type = await getObj(db, companyId, 'hr_leave_type', leaveTypeId);
  const allowed = type?.data.annualDays;
  if (typeof allowed !== 'number') return { allowed: null as number | null, used: 0, left: null as number | null };
  const r = await db
    .prepare("SELECT COALESCE(SUM(CAST(json_extract(data_json, '$.days') AS REAL)), 0) AS d FROM erp_objects WHERE company_id = ? AND object = 'hr_leave' AND status IN ('submitted','approved') AND id <> ? AND json_extract(data_json, '$.employee') = ? AND json_extract(data_json, '$.leaveType') = ? AND substr(json_extract(data_json, '$.fromDate'), 1, 4) = ?")
    .bind(companyId, exceptId ?? '', employeeId, leaveTypeId, year)
    .first<{ d: number }>();
  const used = num(r?.d);
  return { allowed, used, left: allowed - used };
}

const BEFORE: Record<string, Before> = {
  hr_leave: async (ctx) => {
    if (ctx.t.key !== 'submit' && ctx.t.key !== 'approve') return;
    const d = ctx.data;
    const bal = await leaveLeft(ctx.db, ctx.a.companyId, str(d.employee), str(d.leaveType), str(d.fromDate).slice(0, 4), ctx.row.id);
    if (bal.left !== null && num(d.days) > bal.left + 1e-9) badState(`Only ${round2(Math.max(0, bal.left))} days of ${ctx.labels.leaveType || 'this leave'} are left in ${str(d.fromDate).slice(0, 4)}; this asks for ${d.days}`);
  },
  ob_checklist: (ctx) => {
    if (ctx.t.key === 'complete' && (ctx.lines ?? []).some((l) => l.done !== true)) badState('Tick every step before completing the checklist');
  },
  cal_record: (ctx) => {
    if (ctx.t.key === 'complete' && !ctx.data.asLeft) badState('Record at least one reading with its nominal, measured value and tolerance');
  },
  doc_controlled: (ctx) => {
    if (ctx.t.key === 'revise') ctx.data.version = num(ctx.data.version) + 1;
  },
  im_match: (ctx) => {
    if (!(ctx.lines ?? []).length) badState('Load the order lines first');
  },
  pr_return: (ctx) => {
    if (ctx.t.key === 'approve' && !(ctx.lines ?? []).length) badState('Add the goods to return first');
  },
  tr_order: (ctx) => {
    if (ctx.t.key === 'approve' && !(ctx.lines ?? []).length) badState('Add the goods to transfer first');
  },
  pc_contract: (ctx) => {
    if (ctx.t.key === 'activate' && !(ctx.lines ?? []).length) badState('Agree at least one product first');
  },
  fa_asset: (ctx) => {
    if (ctx.t.key === 'place' && !(num(ctx.data.cost) > 0)) badState('Give the asset’s cost');
  },
  fa_disposal: (ctx) => disposalBeforeStep(ctx),
  ca_allocation: (ctx) => {
    if (ctx.t.key === 'approve' && Math.abs(num(ctx.data.totalPct) - 100) > 0.001) badState(`The shares add up to ${num(ctx.data.totalPct)}%: they must add up to 100%`);
  },
  py_run: async (ctx) => {
    if (ctx.t.key === 'reopen' && (await postedParts(ctx.db, ctx.a.companyId, 'py_run', ctx.row.id)).length) badState('This pay run is posted to Finance: reverse the Finance posting before taking it back to worked out');
  },
  rr_schedule: async (ctx) => {
    if (ctx.t.key === 'cancel' && (await postedParts(ctx.db, ctx.a.companyId, 'rr_schedule', ctx.row.id)).length) badState('This schedule has journals in Finance: reverse the Finance postings before cancelling it');
  },
};

/** The fields a posted asset's depreciation follows. */
const DEPRECIATION_INPUTS = ['cost', 'residualValue', 'usefulLifeMonths', 'method', 'dvRatePct', 'depreciationStart', 'acquisitionDate', 'currency'];

/** The parts of a record posted to Finance and not reversed from here (months, 'whole', 'deferral'). */
async function postedParts(db: D1Database, companyId: string, object: string, id: string): Promise<string[]> {
  // a journal reversed in Finance itself no longer counts, though its key is freed only at the next post
  const rows = await db.prepare("SELECT ev.idempotency_key AS k FROM erp_integration_events ev WHERE ev.company_id = ? AND ev.source_type = ? AND ev.source_id = ? AND ev.kind = 'finance.journal' AND ev.status = 'done' AND NOT EXISTS (SELECT 1 FROM fin_journals j WHERE j.id = ev.target_ref AND j.org_id = ev.target_org_id AND j.reversed_by_id IS NOT NULL)").bind(companyId, object, id).all<{ k: string }>();
  return rows.results.map((r) => r.k.split(':').slice(4).join(':'));
}

const AFTER: Record<string, After> = {
  sc_change: async (ctx) => {
    if (ctx.t.key !== 'apply') return [];
    const lines = ctx.lines ?? [];
    await checkBeforeApply(ctx.db, ctx.a.companyId, lines, str(ctx.data.effectiveDate), ctx.today);
    const settings = await loadSettings(ctx.db, ctx.a.companyId);
    return applyStmts(ctx.db, ctx.a, { id: ctx.row.id, number: ctx.row.number, version: ctx.row.version + 1, effectiveDate: str(ctx.data.effectiveDate) }, lines, settings.currency);
  },
  lc_voucher: async (ctx) => {
    if (ctx.t.key !== 'apply') return [];
    const d = ctx.data;
    const total = (ctx.lines ?? []).reduce((n, l) => n + Math.round(num(l.amount)), 0);
    if (!(total > 0)) badState('Add the charges first');
    const settings = await loadSettings(ctx.db, ctx.a.companyId);
    const rows = await shareCharges(ctx.db, ctx.a.companyId, settings, str(d.purchaseOrder), total, d.method === 'quantity' ? 'quantity' : 'value');
    if (!rows.length) badState('Nothing has been received on this order yet: record the receipt first');
    if (!rows.some((r) => r.toStock > 0)) badState('None of the goods received on this order is still in stock: nothing can be added to stock');
    // the figures as applied, kept on the record
    d.totalCharges = total;
    d.addedToStock = rows.reduce((n, r) => n + r.toStock, 0);
    d.alreadyIssued = rows.reduce((n, r) => n + r.alreadyIssued, 0);
    return applyCharges(ctx.db, ctx.a, settings, rows, { id: ctx.row.id, number: ctx.row.number });
  },
  cal_record: async (ctx) => {
    if (ctx.t.key !== 'complete') return [];
    const ins = await getObj(ctx.db, ctx.a.companyId, 'cal_instrument', ctx.data.instrument);
    if (!ins) return [];
    const d = { ...ins.data };
    const date = str(ctx.data.date);
    // a pass moves the due date on; a fail takes the instrument out of service until it is put right
    if (ctx.data.asLeft === 'pass' && (!d.lastCalibrated || date >= str(d.lastCalibrated))) {
      d.lastCalibrated = date;
      d.nextDue = addDays(date, num(d.intervalDays) || 365);
    }
    const fail = ctx.data.asLeft === 'fail';
    const status = fail && ins.row.status === 'in_service' ? 'out_of_service' : ins.row.status;
    return [
      ctx.db
        .prepare('UPDATE erp_objects SET data_json = ?, due_date = ?, status = ?, status_at = CASE WHEN status <> ? THEN ? ELSE status_at END, version = version + 1, updated_at = ? WHERE company_id = ? AND id = ?')
        .bind(JSON.stringify(d), d.nextDue ?? null, status, status, Date.now(), Date.now(), ctx.a.companyId, ins.row.id),
    ];
  },
};

export async function beforeStep(ctx: StepCtx) {
  await BEFORE[ctx.def.key]?.(ctx);
}

export async function afterStep(ctx: StepCtx): Promise<D1PreparedStatement[]> {
  return (await AFTER[ctx.def.key]?.(ctx)) ?? [];
}

/** After a fuel purchase or trip, the vehicle's odometer moves on to the highest reading recorded. */
export function vehicleOdometerStmt(db: D1Database, companyId: string, def: ObjectDef, data: Data): D1PreparedStatement | null {
  const reading = def.key === 'fl_fuel' ? num(data.odometer) : def.key === 'fl_trip' ? num(data.endOdometer) : 0;
  if (!reading || typeof data.vehicle !== 'string') return null;
  return db
    .prepare("UPDATE erp_objects SET data_json = json_set(data_json, '$.odometer', ?), updated_at = ? WHERE company_id = ? AND object = 'fl_vehicle' AND id = ? AND COALESCE(CAST(json_extract(data_json, '$.odometer') AS INTEGER), 0) < ?")
    .bind(reading, Date.now(), companyId, data.vehicle, reading);
}
