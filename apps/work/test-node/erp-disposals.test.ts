// Disposals of fixed assets on the Node runtime (node:sqlite and the data folder's file store), over real HTTP:
// migration 0043 is additive (it only creates an erp_ table and its indexes, lists no extensible kinds in a CHECK, has
// no foreign key to the CRM's, Finance's or the company area's tables, and every earlier table is unchanged after it),
// and its reverse script takes it back out keeping every earlier row; then a sale with GST in a person's own company
// (alone in it, so the approval records the segregation exception): posted once under three requests at the same
// moment, its buyer's invoice made once, reversed once under two, posted again, and the database itself refusing a
// second live disposal of all of the asset.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startServer, type RunningServer } from '../src/node/runtime.ts';
import { applyMigrations, readMigrationsDir } from '../src/node/store/migrations.ts';
import { openDatabase } from '../src/node/store/sqlite.ts';
import { PASSWORD, tempDir, testConfig } from './helpers.ts';

const root = tempDir('work-erp-disposals-');
const staticDir = join(root, 'static');
mkdirSync(staticDir, { recursive: true });
writeFileSync(join(staticDir, 'index.html'), '<!doctype html><title>Work</title><div id="root"></div>');

const NAME = '0043_erp_disposals.sql';

describe('migration 0043', () => {
  const all = readMigrationsDir('migrations');
  const m = all.find((x) => x.name === NAME)!;

  it('only creates an erp_ table and its indexes, and lists no extensible kinds in a CHECK', () => {
    expect(m).toBeTruthy();
    const sql = m.sql
      .split('\n')
      .map((l) => l.replace(/--.*$/, ''))
      .join('\n');
    expect(sql).not.toMatch(/CREATE TRIGGER/);
    const statements = sql
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean);
    expect(statements).toHaveLength(4);
    for (const s of statements) expect(s, s.slice(0, 80)).toMatch(/^CREATE (TABLE erp_\w+ \(|(UNIQUE )?INDEX erp_\w+ ON erp_\w+\()/);
    expect(sql.replace(/ON DELETE (CASCADE|SET NULL)/g, '')).not.toMatch(/\b(ALTER|DROP|INSERT|UPDATE|DELETE|REPLACE)\b/i);
    const checks = sql.match(/CHECK \((?:[^()]|\([^()]*\))*\)/g) ?? [];
    expect(checks.length).toBe(3);
    for (const kind of ['sale', 'trade_in', 'scrapped', 'retired', 'lost', 'donated', 'other', 'disposed', 'written_off', 'AUD']) {
      expect(checks.filter((c) => c.includes(`'${kind}'`)), kind).toEqual([]);
    }
    // the disposal, the asset and the journal are references: no foreign key to them, nor to the CRM's or the company area's
    expect(sql).not.toMatch(/REFERENCES (crm_|fin_|co_|erp_)/);
  });

  it('leaves every earlier table exactly as it was, and its reverse script takes it back out keeping every row', () => {
    const db = openDatabase(join(root, 'additive.sqlite'));
    applyMigrations(db, all.filter((x) => x.name < m.name));
    const schema = () => db.prepare("SELECT type, name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type, name").all() as any[];
    const before = schema();
    db.prepare("INSERT INTO erp_done (company_id, key, created_at) VALUES ('co-1', 'kept', 1)").run();
    expect(applyMigrations(db, all.filter((x) => x.name <= m.name))).toContain(m.name);
    const after = schema();
    const old = new Set(before.map((r) => `${r.type}:${r.name}`));
    expect(after.filter((r) => old.has(`${r.type}:${r.name}`))).toEqual(before);
    expect(after.filter((r) => !old.has(`${r.type}:${r.name}`)).map((r) => `${r.type}:${r.name}`).sort()).toEqual(['index:erp_fa_disposals_asset', 'index:erp_fa_disposals_live', 'index:erp_fa_disposals_whole', 'table:erp_fa_disposals']);
    db.prepare("INSERT INTO erp_fa_disposals (company_id, disposal_id, asset_id, portion_bp, disposal_month, fin_org_id, journal_id, currency, cost_cents, accumulated_cents, proceeds_cents, costs_cents, gain_loss_cents, posted_at) VALUES ('co-1', 'd-1', 'a-1', 10000, '2026-10', 'o-1', 'j-1', 'AUD', 100, 40, 70, 0, 10, 1)").run();
    db.exec(readFileSync(`migrations-reverse/${NAME}`, 'utf8'));
    expect(schema()).toEqual(before);
    expect((db.prepare("SELECT COUNT(*) AS n FROM erp_done WHERE company_id = 'co-1'").get() as any).n).toBe(1);
    db.close();
  });
});

let server: RunningServer;
beforeAll(async () => {
  server = await startServer(testConfig(join(root, 'data'), staticDir));
});
afterAll(async () => {
  await server?.close();
});

interface Session {
  cookie: string;
  csrf: string;
}

async function signup(name: string): Promise<Session> {
  const res = await fetch(`${server.url}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: server.url },
    body: JSON.stringify({ email: `node.disposal.${Date.now()}.${Math.random().toString(36).slice(2, 6)}@example.com`, name, password: PASSWORD }),
  });
  expect(res.status).toBe(201);
  const data = (await res.json()) as { csrfToken: string };
  return { cookie: res.headers.getSetCookie().map((c) => c.split(';')[0]).find((c) => c.includes('workos_sid='))!, csrf: data.csrfToken };
}

async function call(s: Session, method: string, path: string, body?: unknown) {
  return fetch(`${server.url}${path}`, {
    method,
    headers: { Cookie: s.cookie, 'X-CSRF-Token': s.csrf, Origin: server.url, ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function json<T = any>(s: Session, method: string, path: string, body?: unknown): Promise<T> {
  const res = await call(s, method, path, body);
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status}: ${text}`);
  return JSON.parse(text) as T;
}

/** The month k months before this one (YYYY-MM, UTC). */
function ym(k: number) {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - k, 1)).toISOString().slice(0, 7);
}
const monthEnd = (m: string) => new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0)).toISOString().slice(0, 10);

describe('disposals on the Node runtime', () => {
  it('posts a sale once under three requests at once, invoices the buyer once, reverses once under two, and posts again', async () => {
    const s = await signup('Node Disposer');
    const own = (await json(s, 'GET', '/api/maintenance/companies')).companies.find((c: any) => c.kind === 'own');
    const x = (p: string) => `/api/erp/c/${own.id}/x${p}`;
    const fin = await json(s, 'POST', '/api/fin/orgs', { name: 'Node Disposer Finance', kind: 'business', currency: 'AUD', timezone: 'Australia/Sydney', gstRegistered: true });
    const f = (p: string) => `/api/fin/orgs/${fin.id}${p}`;
    await json(s, 'POST', f('/accounts'), { code: '735', name: 'Disposal proceeds clearing', subtype: 'current_asset' });
    await json(s, 'POST', f('/accounts'), { code: '280', name: 'Gain on disposal of assets', subtype: 'other_income' });
    const buyer = await json(s, 'POST', f('/contacts'), { name: 'Node Buyer', kind: 'customer' });
    const settings = await json(s, 'GET', x('/postings'));
    const pick = Object.fromEntries(settings.roles.filter((r: any) => ['dep_expense', 'dep_accumulated', 'disp_cost', 'disp_proceeds', 'disp_costs', 'disp_gain'].includes(r.role)).map((r: any) => [r.role, r.suggested.id]));
    await json(s, 'PUT', x('/postings'), { accounts: pick });

    // 24,000.00 over 24 months from ten months ago (1,000.00 a month); nine months posted; sold in the tenth for 16,500.00
    // before GST with 300.00 of costs: book value 15,000.00, a gain of 1,200.00
    const asset = await json(s, 'POST', x('/o/fa_asset'), { data: { name: 'Node router', category: 'plant', acquisitionDate: `${ym(10)}-05`, cost: 2_400_000, usefulLifeMonths: 24, method: 'straight_line', currency: 'AUD' } });
    const placed = await json(s, 'POST', x(`/o/fa_asset/${asset.record.id}/step/place`), {});
    expect(placed.record.sodException).toBe(true);
    await json(s, 'POST', x(`/o/fa_asset/${asset.record.id}/action/post`), { input: { upTo: monthEnd(ym(2)) } });
    const d = await json(s, 'POST', x('/o/fa_disposal'), { data: { asset: asset.record.id, disposalType: 'sale', disposalDate: `${ym(1)}-12`, reason: 'Replaced', buyer: `fin:${buyer.id}`, proceedsVia: 'invoice', proceeds: 1_650_000, taxCode: 'GST', disposalCosts: 30_000 } });
    expect(d.record.data).toMatchObject({ cost: 2_400_000, accumulated: 900_000, bookValue: 1_500_000, gainLoss: 120_000 });
    const approved = await json(s, 'POST', x(`/o/fa_disposal/${d.record.id}/step/approve`), {});
    expect(approved.record.sodException).toBe(true);

    const three = await Promise.all([1, 2, 3].map(() => call(s, 'POST', x(`/o/fa_disposal/${d.record.id}/action/post`), { input: {} })));
    expect(three.map((r) => r.status).sort()).toEqual([200, 409, 409]);
    const db = openDatabase(join(root, 'data', 'db.sqlite'));
    try {
      const journals = () => db.prepare("SELECT id, reverses_id FROM fin_journals WHERE org_id = ? AND source_id = ? AND status = 'posted' ORDER BY number").all(fin.id, d.record.id) as any[];
      expect(journals()).toHaveLength(1);
      const lines = db.prepare('SELECT a.code, l.debit, l.credit FROM fin_journal_lines l JOIN fin_accounts a ON a.id = l.account_id WHERE l.journal_id = ? ORDER BY l.line_no').all(journals()[0].id) as any[];
      expect(lines.map((l) => [l.code, l.debit, l.credit])).toEqual([
        ['790', 900_000, 0],
        ['735', 1_650_000, 0],
        ['710', 0, 2_400_000],
        ['735', 0, 30_000],
        ['280', 0, 120_000],
      ]);
      expect(db.prepare("SELECT subtotal, tax_total, total, status FROM fin_docs WHERE org_id = ? AND kind = 'invoice'").all(fin.id)).toEqual([{ subtotal: 1_650_000, tax_total: 165_000, total: 1_815_000, status: 'draft' }]);
      expect((db.prepare("SELECT status FROM erp_objects WHERE company_id = ? AND id = ?").get(own.id, asset.record.id) as any).status).toBe('disposed');
      // the database itself refuses a second live disposal of all of the asset
      expect(() => db.prepare("INSERT INTO erp_fa_disposals (company_id, disposal_id, asset_id, portion_bp, disposal_month, fin_org_id, journal_id, currency, cost_cents, accumulated_cents, proceeds_cents, costs_cents, gain_loss_cents, posted_at) VALUES (?, 'other', ?, 10000, ?, ?, 'j', 'AUD', 0, 0, 0, 0, 0, 1)").run(own.id, asset.record.id, ym(1), fin.id)).toThrow(/UNIQUE constraint failed/);

      const two = await Promise.all([1, 2].map(() => call(s, 'POST', x(`/o/fa_disposal/${d.record.id}/action/unpost`), { input: { reason: 'Buyer withdrew' } })));
      expect(two.map((r) => r.status).sort()).toEqual([200, 409]);
      expect(journals().filter((j) => j.reverses_id)).toHaveLength(1);
      expect((db.prepare("SELECT status FROM erp_objects WHERE company_id = ? AND id = ?").get(own.id, asset.record.id) as any).status).toBe('in_service');
      await json(s, 'POST', x(`/o/fa_disposal/${d.record.id}/action/post`), { input: {} });
      expect(journals()).toHaveLength(3);
      expect(db.prepare('SELECT COUNT(*) AS n FROM erp_fa_disposals WHERE company_id = ? AND asset_id = ? AND reversed_at IS NULL').get(own.id, asset.record.id)).toEqual({ n: 1 });
      // still one invoice: it was made once and stays in Finance
      expect((db.prepare("SELECT COUNT(*) AS n FROM fin_docs WHERE org_id = ? AND kind = 'invoice'").get(fin.id) as any).n).toBe(1);
      const unbalanced = db.prepare("SELECT COUNT(*) AS n FROM (SELECT j.id FROM fin_journals j JOIN fin_journal_lines l ON l.journal_id = j.id WHERE j.org_id = ? AND j.status = 'posted' GROUP BY j.id HAVING SUM(l.debit) <> SUM(l.credit))").get(fin.id) as any;
      expect(unbalanced.n).toBe(0);
    } finally {
      db.close();
    }
  });
});
