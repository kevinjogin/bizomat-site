// BIZOMAT Marketplace and Intelligence on the Node runtime (node:sqlite), migrations 0045 to 0049: additive (new mkt_
// and intel_ objects, and one column on company_evidence), no reference to the ERP's, Finance's, the CRM's,
// Maintenance's or WHS's tables, the category seed equal to the code's taxonomy, the append-only guards holding, the
// reverse scripts giving back the 0044 schema with every earlier row kept, the public routes reading only the published
// tables, and the server starting on them with every switch off.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startServer, type RunningServer } from '../src/node/runtime.ts';
import { applyMigrations, readMigrationsDir } from '../src/node/store/migrations.ts';
import { openDatabase } from '../src/node/store/sqlite.ts';
import { CATEGORIES } from '../src/shared/marketplace.ts';
import { tempDir, testConfig } from './helpers.ts';

const root = tempDir('work-marketplace-');
const NAMES = ['0045_marketplace.sql', '0046_marketplace_admin.sql', '0047_marketplace_rfq.sql', '0048_intelligence.sql', '0049_marketplace_pilot.sql'];
const all = readMigrationsDir('migrations');
const ours = all.filter((m) => NAMES.includes(m.name));
const strip = (sql: string) =>
  sql
    .split('\n')
    .map((l) => l.replace(/--.*$/, ''))
    .join('\n');

describe('migrations 0045 to 0049', () => {
  it('are all present, in order, straight after 0044', () => {
    expect(ours.map((m) => m.name)).toEqual(NAMES);
    const at = all.findIndex((m) => m.name === NAMES[0]);
    expect(all[at - 1].name).toBe('0044_whs_registers.sql');
    expect(all.slice(at, at + NAMES.length).map((m) => m.name)).toEqual(NAMES);
  });

  it('create only mkt_ and intel_ objects (and one indexed column on company_evidence), and refer to no module’s private tables', () => {
    for (const m of ours) {
      const sql = strip(m.sql);
      for (const [, name] of sql.matchAll(/CREATE (?:UNIQUE )?(?:TABLE|INDEX|TRIGGER) (\w+)/g)) expect(name, `${m.name}: ${name}`).toMatch(/^(mkt_|intel_|company_evidence_purpose$)/);
      expect(sql, m.name).not.toMatch(/REFERENCES (erp_|fin_|crm_|mt_|whs_|billing_)/);
      expect(sql, m.name).not.toMatch(/\b(FROM|JOIN|INTO|UPDATE)\s+(erp_|fin_|crm_|mt_|whs_|billing_)/);
      expect(sql, m.name).not.toMatch(/\bDROP\b/);
      const alters = [...sql.matchAll(/ALTER TABLE (\w+)/g)].map((x) => x[1]);
      expect(alters, m.name).toEqual(m.name.startsWith('0045') ? ['company_evidence'] : m.name.startsWith('0049') ? [...m.sql.matchAll(/ALTER TABLE (\w+)/g)].map((x) => x[1]).filter((t) => t.startsWith('intel_') || t.startsWith('mkt_')) : []);
    }
  });

  it('seed exactly the taxonomy of src/shared/marketplace.ts', () => {
    const db = openDatabase(join(root, 'seed.sqlite'));
    applyMigrations(db, all);
    const rows = db.prepare('SELECT id, parent_id, name, position FROM mkt_categories ORDER BY parent_id IS NOT NULL, position').all() as any[];
    const expected = CATEGORIES.flatMap((c, i) => [{ id: c.id, parent_id: null, name: c.name, position: i + 1 }, ...c.children.map((x, j) => ({ id: x.id, parent_id: c.id, name: x.name, position: j + 1 }))]);
    expect(rows.map((r) => ({ ...r })).sort((a, b) => a.id.localeCompare(b.id))).toEqual(expected.sort((a, b) => a.id.localeCompare(b.id)));
    db.close();
  });

  it('leave every earlier table as it was (company_evidence gains only its purpose), and their reverse scripts give back the 0044 schema with every row kept', () => {
    const db = openDatabase(join(root, 'additive.sqlite'));
    applyMigrations(db, all.filter((x) => x.name < NAMES[0]));
    const schema = () => db.prepare("SELECT type, name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type, name").all() as any[];
    const before = schema();
    db.prepare("INSERT INTO company_evidence (id, company_id, file_key, file_name, content_type, size, sha256, uploaded_at) VALUES ('ev-1', 'co-1', 'evidence/co-1/ev-1', 'a.pdf', 'application/pdf', 5, 'x', 1)").run();
    db.prepare("INSERT INTO erp_done (company_id, key, created_at) VALUES ('co-1', 'kept', 1)").run();
    expect(applyMigrations(db, all.filter((x) => x.name <= NAMES.at(-1)!))).toEqual(NAMES);
    const after = schema();
    const changed = before.filter((r) => !after.some((a) => a.type === r.type && a.name === r.name && a.sql === r.sql)).map((r) => r.name);
    expect(changed).toEqual(['company_evidence']);
    expect((db.prepare("SELECT purpose FROM company_evidence WHERE id = 'ev-1'").get() as any).purpose).toBe('verification');
    for (const n of [...NAMES].reverse()) db.exec(readFileSync(`migrations-reverse/${n}`, 'utf8'));
    expect(schema()).toEqual(before);
    expect((db.prepare("SELECT COUNT(*) AS n FROM company_evidence WHERE id = 'ev-1'").get() as any).n).toBe(1);
    expect((db.prepare("SELECT COUNT(*) AS n FROM erp_done WHERE company_id = 'co-1'").get() as any).n).toBe(1);
    // and forward again
    db.exec("DELETE FROM d1_migrations WHERE name >= '0045'");
    expect(applyMigrations(db, all.filter((x) => x.name <= NAMES.at(-1)!))).toEqual(NAMES);
    db.close();
  });

  it('hold their append-only and never-changed guards on node:sqlite', () => {
    const db = openDatabase(join(root, 'guards.sqlite'));
    applyMigrations(db, all);
    db.prepare("INSERT INTO mkt_events (id, company_id, actor_kind, action, entity_type, summary, created_at) VALUES ('e1', 'co', 'admin', 'x.test', 'test', 's', 1)").run();
    expect(() => db.prepare("UPDATE mkt_events SET summary = 'changed' WHERE id = 'e1'").run()).toThrow(/append-only/);
    expect(() => db.prepare("DELETE FROM mkt_events WHERE id = 'e1'").run()).toThrow(/append-only/);
    db.prepare("INSERT INTO mkt_file_access (id, file_id, file_kind, actor_role, action, created_at) VALUES ('a1', 'f', 'rfq', 'buyer', 'download', 1)").run();
    expect(() => db.prepare("DELETE FROM mkt_file_access WHERE id = 'a1'").run()).toThrow(/append-only/);
    db.prepare("INSERT INTO intel_surveys (id, title, purpose, opens_on, closes_on, consent_text, created_at, updated_at) VALUES ('s1', 'Survey', 'A purpose that is long enough', '2026-01-01', '2026-02-01', 'Consent text long enough here', 1, 1)").run();
    db.prepare("INSERT INTO intel_consents (id, survey_id, user_id, kind, action, consent_version, created_at) VALUES ('k1', 's1', NULL, 'participation', 'given', 1, 1)").run();
    expect(() => db.prepare("UPDATE intel_consents SET action = 'withdrawn' WHERE id = 'k1'").run()).toThrow(/append-only/);
    // a publication cannot be published without methodology and an approver
    expect(() => db.prepare("INSERT INTO intel_publications (id, slug, title, status, published_at, created_at, updated_at) VALUES ('p1', 'p-one', 'Pub', 'published', 1, 1, 1)").run()).toThrow();
    db.close();
  });
});

describe('the public routes', () => {
  it('read only the published tables, the taxonomy and the registry rows that say a business is active', () => {
    const allowed = new Set(['mkt_published', 'mkt_published_categories', 'mkt_categories', 'mkt_listings', 'mkt_suppliers', 'mkt_checks', 'mkt_evidence', 'companies', 'co_companies', 'intel_publications', 'intel_publication_sources', 'intel_sources']);
    // util.ts holds the snapshot a platform admin approves (read by staff only); the public routes use its publicChecks.
    const util = readFileSync('src/worker/marketplace/util.ts', 'utf8');
    const publicChecks = util.slice(util.indexOf('export async function publicChecks'), util.indexOf('export const readProfile'));
    expect(publicChecks.length).toBeGreaterThan(100);
    const sources: Record<string, string> = { 'marketplace/public.ts': readFileSync('src/worker/marketplace/public.ts', 'utf8'), 'intelligence/public.ts': readFileSync('src/worker/intelligence/public.ts', 'utf8'), 'util.ts publicChecks': publicChecks };
    for (const [f, src] of Object.entries(sources)) {
      const tables = [...src.matchAll(/\b(?:FROM|JOIN)\s+([a-z_][a-z0-9_]*)\b/g)].map((m) => m[1]).filter((t) => t.includes('_'));
      for (const t of tables) expect(allowed.has(t), `${f}: ${t}`).toBe(true);
    }
  });
});

let server: RunningServer;
beforeAll(async () => {
  const staticDir = join(root, 'static');
  mkdirSync(staticDir, { recursive: true });
  writeFileSync(join(staticDir, 'index.html'), '<!doctype html><title>Work</title><div id="root"></div>');
  server = await startServer(testConfig(join(root, 'data'), staticDir));
});
afterAll(async () => {
  await server?.close();
});

describe('the Node server', () => {
  it('starts on the new migrations with every switch off, and the public endpoints say so', async () => {
    const status = await fetch(`${server.url}/api/marketplace-public/status`);
    expect(status.status).toBe(200);
    expect(((await status.json()) as any).open).toBe(false);
    expect((await fetch(`${server.url}/api/marketplace-public/suppliers`)).status).toBe(404);
    expect((await fetch(`${server.url}/api/intelligence-public/publications`)).status).toBe(404);
    // the ERP mount serves the same API (the website's pages call /erp/api/...)
    expect((await fetch(`${server.url}/erp/api/marketplace-public/status`)).status).toBe(200);
  });
});
