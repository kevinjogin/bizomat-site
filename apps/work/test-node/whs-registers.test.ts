// BIZOMAT WHS, Release W2 (the registers) on the Node runtime (node:sqlite). The scaffold's part: migration 0044 is
// additive (new tables, indexes and triggers, three columns on earlier tables, no extensible kind listed in a CHECK),
// leaves every earlier table as it was apart from those columns, and its reverse file gives back the 0043 schema object
// for object (and 0044 applies again on top); the database's own protections hold on node:sqlite (append-only logs,
// nothing deleted, the safety data sheet rules, the asbestos statement and entries, withdrawn consent, closed talks),
// an account can still be deleted with rows in the append-only tables (the frozen names stay), and the example
// company's removal empties every table of the release, children before parents. Stream A adds the main routes over
// HTTP and the example company made and removed with the new records.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { applyMigrations, readMigrationsDir } from '../src/node/store/migrations.ts';
import { openDatabase, type DatabaseSync } from '../src/node/store/sqlite.ts';
import { WHS_PURGE_ORDER } from '../src/worker/system/example.ts';
import { tempDir } from './helpers.ts';

const root = tempDir('work-whs-w2-');
const all = readMigrationsDir('migrations');
const m = all.find((x) => x.name.startsWith('0044_'))!;
const reverse = readFileSync('migrations-reverse/0044_whs_registers.sql', 'utf8');
const before = all.filter((x) => x.name < m.name);
// Up to and including 0044: later migrations (0045 on) are not this release's and are checked by their own tests.
const through = all.filter((x) => x.name <= m.name);
const stripComments = (sql: string) =>
  sql
    .split('\n')
    .map((l) => l.replace(/--.*$/, ''))
    .join('\n');

type Obj = { type: string; name: string; sql: string | null };
const schema = (db: DatabaseSync) => db.prepare("SELECT type, name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type, name").all() as unknown as Obj[];
const columns = (db: DatabaseSync, table: string) => (db.prepare(`SELECT name FROM pragma_table_info('${table}')`).all() as { name: string }[]).map((r) => r.name);

let n = 0;
function fresh(upTo: 'before' | 'all' = 'all'): DatabaseSync {
  const db = openDatabase(join(root, `db-${++n}.sqlite`));
  applyMigrations(db, upTo === 'all' ? through : before);
  return db;
}

/** The kinds lists-w2.ts checks in code: none may be fixed in a CHECK, so later releases add to them without a migration. */
const EXTENSIBLE = ['new_sds', 'hsr_request', 'not_effective', 'before_work', 'demolition', 'emergency_service', 'in_place', 'fixed', 'missing', 'by_hand', 'written_requested', 'written_sent', 'principal_contractor', 'other_business', 'injured', 'exposed', 'labour_hire', 'contractor', 'nature', 'mechanism', 'breakdown', 'in_transit', 'consumer', 'good', 'damaged', 'chief_warden', 'deputy_warden', 'warden', 'alarm_test', 'shelter', 'desktop', 'workplace', 'vehicle', 'portable', 'after_use', 'hospital', 'ambulance', 'doctor', 'meeting', 'toolbox', 'survey', 'hsr', 'supervisor', 'inspector_attended', 'regulator_advised', 'record_fields'];

describe('migration 0044', () => {
  const sql = stripComments(m.sql);

  it('only adds tables, indexes and triggers of its own and three columns, and lists no extensible kind in a CHECK', () => {
    expect(m.name).toBe('0044_whs_registers.sql');
    const creates = sql.match(/^CREATE [^\n]*/gm) ?? [];
    expect(creates.length).toBeGreaterThan(100);
    for (const s of creates) {
      expect(s, s.slice(0, 100)).toMatch(/^CREATE (TABLE (whs_\w+|erp_sds) \(|(UNIQUE )?INDEX (whs_\w+|erp_sds_\w+|erp_products_hazchem) ON (whs_\w+|erp_sds|erp_products)\(|TRIGGER (whs_\w+|erp_sds_\w+) BEFORE (UPDATE|DELETE)( OF [\w, ]+)? ON (whs_\w+|erp_sds) )/);
    }
    // the only statements besides CREATE: the three new columns, with constant defaults
    const top = sql.replace(/BEGIN .*? END;/g, '');
    const alters = top.match(/^\s*ALTER[^\n]*/gim)?.map((s) => s.trim()) ?? [];
    expect(alters).toEqual([
      "ALTER TABLE whs_settings ADD COLUMN registers_json TEXT NOT NULL DEFAULT '{}';",
      "ALTER TABLE whs_reg_notices ADD COLUMN phone_details TEXT NOT NULL DEFAULT '';",
      'ALTER TABLE erp_products ADD COLUMN hazchem INTEGER;',
    ]);
    expect(top).not.toMatch(/^\s*(DROP|INSERT|UPDATE|DELETE|REPLACE)\b/im);
    // no trigger on INSERT (the move to Cloudflare replays rows as plain INSERTs: scripts/migrate/to-cloudflare.mjs);
    // those rules are the code's guards (whs/util.ts W2_INSERT_GUARDS). Triggers only refuse.
    expect(sql).not.toMatch(/\bINSERT\s+ON\b/i);
    const bodies = sql.match(/BEGIN (.*?) END;/g) ?? [];
    expect(bodies.length).toBeGreaterThan(35);
    for (const body of bodies) expect(body, body.slice(0, 80)).toMatch(/^BEGIN SELECT RAISE\(ABORT, '(WHS_AUDIT|WHS_PROTECTED|ERP_SDS): [^']*(''[^']*)*'\); END;$/);
    const checks = sql.match(/CHECK \((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g) ?? [];
    expect(checks.length).toBeGreaterThan(80);
    for (const kind of EXTENSIBLE) expect(checks.filter((c) => c.includes(`'${kind}'`)), kind).toEqual([]);
  });

  it('leaves every earlier table as it was, apart from the three new columns', () => {
    const db = fresh('before');
    const old = schema(db);
    const oldColumns = Object.fromEntries(['erp_products', 'whs_reg_notices', 'whs_settings'].map((t) => [t, columns(db, t)]));
    expect(applyMigrations(db, through)).toContain(m.name);
    const after = schema(db);
    const key = (o: Obj) => `${o.type}:${o.name}`;
    const was = new Map(old.map((o) => [key(o), o]));
    const changed = after.filter((o) => was.has(key(o)) && was.get(key(o))!.sql !== o.sql).map((o) => o.name);
    expect(changed.sort()).toEqual(['erp_products', 'whs_reg_notices', 'whs_settings']);
    expect(columns(db, 'erp_products')).toEqual([...oldColumns.erp_products, 'hazchem']);
    expect(columns(db, 'whs_reg_notices')).toEqual([...oldColumns.whs_reg_notices, 'phone_details']);
    expect(columns(db, 'whs_settings')).toEqual([...oldColumns.whs_settings, 'registers_json']);
    // nothing earlier is gone, and everything new is the release's own
    expect(old.filter((o) => !after.some((a) => key(a) === key(o)))).toEqual([]);
    const added = after.filter((o) => !was.has(key(o)));
    for (const o of added) expect(o.name, o.name).toMatch(/^(whs_|erp_sds|erp_products_hazchem$)/);
    const tables = added.filter((o) => o.type === 'table').map((o) => o.name);
    expect(tables.length).toBe(29);
    for (const t of tables) expect(columns(db, t), t).toContain('company_id');
    expect(db.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
    db.close();
  });

  it('its reverse gives back the 0043 schema object for object, and 0044 applies again', () => {
    const was = fresh('before');
    const target = schema(was);
    was.close();
    const db = fresh('all');
    db.prepare("INSERT INTO feature_flags (key, scope, scope_id, value, reason, updated_by, updated_at) VALUES ('whs_reminder_emails', 'global', '', 'off', 'test', 'test', 1)").run();
    db.exec(reverse);
    expect(schema(db)).toEqual(target);
    expect((db.prepare("SELECT COUNT(*) AS n FROM d1_migrations WHERE name = '0044_whs_registers.sql'").get() as { n: number }).n).toBe(0);
    expect((db.prepare("SELECT COUNT(*) AS n FROM feature_flags WHERE key = 'whs_reminder_emails'").get() as { n: number }).n).toBe(0);
    expect(applyMigrations(db, through)).toEqual(['0044_whs_registers.sql']);
    expect(db.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
    db.close();
  });
});

describe('the registers’ own protections on node:sqlite', () => {
  const C = 'co-w2';
  const setup = () => {
    const db = fresh('all');
    for (const [id, name] of [['u1', 'Pat Example'], ['u2', 'Sam Example']]) db.prepare('INSERT INTO users (id, email, name, created_at, updated_at) VALUES (?, ?, ?, 1, 1)').run(id, `${id}@example.com`, name);
    db.prepare("INSERT INTO mt_sites (id, company_id, code, name, created_at, updated_at) VALUES ('s1', ?, 'S1', 'Site one', 1, 1)").run(C);
    db.prepare("INSERT INTO erp_products (id, company_id, number, name, type, created_at, updated_at) VALUES ('p1', ?, 'PRD-1', 'Solvent', 'consumable', 1, 1)").run(C);
    return db;
  };
  const refused = (db: DatabaseSync, q: string, args: unknown[] = [], msg?: RegExp) => expect(() => db.prepare(q).run(...(args as any[]))).toThrow(msg ?? /./);
  const run = (db: DatabaseSync, q: string, ...args: unknown[]) => db.prepare(q).run(...(args as any[]));

  it('keeps each field of a chemical in one place, and safety data sheets as obtained', () => {
    const db = setup();
    run(db, "INSERT INTO whs_chemicals (id, company_id, number, name, added_on, created_at, updated_at) VALUES ('c1', ?, 'CHM-00001', 'Home cleaner', '2026-11-22', 1, 1)", C);
    // an entry that names a product holds no identity of its own
    refused(db, "INSERT INTO whs_chemicals (id, company_id, number, product_id, name, added_on, created_at, updated_at) VALUES ('c2', ?, 'CHM-00002', 'p1', 'a copy', '2026-11-22', 1, 1)", [C], /CHECK/);
    const sds = (id: string, owner: string, key: string) => `INSERT INTO erp_sds (id, company_id, ${owner}, name_on_sds, obtained_on, file_name, mime, size, r2_key, created_at, updated_at) VALUES ('${id}', ?, ?, 'Cleaner', '2026-11-01', 'a.pdf', 'application/pdf', 1, '${key}', 1, 1)`;
    run(db, sds('d1', 'chemical_id', 'k1'), C, 'c1');
    refused(db, sds('d2', 'chemical_id', 'k2'), [C, 'c1'], /UNIQUE/); // one current version
    refused(db, "UPDATE erp_sds SET r2_key = 'other' WHERE id = 'd1'", [], /kept as obtained/);
    refused(db, "INSERT INTO erp_sds (id, company_id, product_id, chemical_id, name_on_sds, obtained_on, file_name, mime, size, r2_key, created_at, updated_at) VALUES ('d3', ?, 'p1', 'c1', 'x', '2026-11-01', 'a.pdf', 'application/pdf', 1, 'k3', 1, 1)", [C], /CHECK/);
    // linking moves the sheets first: the same rows, re-keyed
    refused(db, "UPDATE whs_chemicals SET product_id = 'p1', name = '' WHERE id = 'c1'", [], /move the entry/);
    run(db, "UPDATE erp_sds SET product_id = 'p1', chemical_id = NULL WHERE company_id = ? AND chemical_id = 'c1'", C);
    run(db, "UPDATE whs_chemicals SET product_id = 'p1', name = '', manufacturer = '' WHERE id = 'c1'");
    refused(db, "UPDATE whs_chemicals SET product_id = NULL, name = 'back' WHERE id = 'c1'", [], /stays with its product/);
    run(db, "UPDATE erp_sds SET status = 'superseded', superseded_at = 2 WHERE id = 'd1'");
    refused(db, "UPDATE erp_sds SET status = 'current' WHERE id = 'd1'", [], /kept as it was/);
    refused(db, "DELETE FROM erp_sds WHERE id = 'd1'", [], /are kept/);
    refused(db, "DELETE FROM whs_chemicals WHERE id = 'c1'", [], /discontinued, not deleted/);
    // a place is a site or an Inventory location, never both
    refused(db, "INSERT INTO whs_chemical_places (id, company_id, chemical_id, created_at, updated_at) VALUES ('pl1', ?, 'c1', 1, 1)", [C], /CHECK/);
    run(db, "INSERT INTO whs_chemical_places (id, company_id, chemical_id, site_id, area, created_at, updated_at) VALUES ('pl1', ?, 'c1', 's1', 'Bay 2', 1, 1)", C);
    db.close();
  });

  it('refuses the statement while entries stand, and keeps a removed entry removed', () => {
    const db = setup();
    run(db, "INSERT INTO whs_asbestos_registers (id, company_id, number, site_id, building, none_identified, statement_on, statement_basis, statement_by_name, created_at, updated_at) VALUES ('a1', ?, 'ASB-00001', 's1', 'Office', 1, '2026-11-22', 'Built in 2015', 'Pat', 1, 1)", C);
    const item = "INSERT INTO whs_asbestos_items (id, company_id, register_id, seq, location, identified_on, created_at, updated_at) VALUES ('i1', ?, 'a1', 1, 'Eaves', '2026-11-22', 1, 1)";
    // (an entry while the statement stands is refused by the code's guard, with the insert: test/whs-registers.test.ts)
    run(db, "UPDATE whs_asbestos_registers SET none_identified = 0, statement_on = NULL WHERE id = 'a1'");
    run(db, item, C);
    refused(db, "UPDATE whs_asbestos_registers SET none_identified = 1, statement_on = '2026-11-22', statement_basis = 'abc', statement_by_name = 'Pat' WHERE id = 'a1'", [], /not removed/);
    run(db, "UPDATE whs_asbestos_items SET status = 'removed', removed_on = '2026-11-23' WHERE id = 'i1'");
    refused(db, "UPDATE whs_asbestos_items SET status = 'present' WHERE id = 'i1'", [], /stays removed/);
    refused(db, "DELETE FROM whs_asbestos_items WHERE id = 'i1'", [], /cannot be deleted/);
    db.close();
  });

  it('clears shared health information when consent is withdrawn, for good', () => {
    const db = setup();
    run(db, "INSERT INTO whs_health_needs (id, company_id, kind, person_user_id, person_name, details, consent_on, consent_how, consent_recorded_by, consent_recorded_by_name, created_at, updated_at) VALUES ('h1', ?, 'evacuation', 'u1', 'Pat', 'Needs help on the stairs', '2026-11-22', 'in_app', 'u1', 'Pat', 1, 1)", C);
    refused(db, "UPDATE whs_health_needs SET status = 'withdrawn', withdrawn_on = '2026-11-23' WHERE id = 'h1'", [], /CHECK/);
    run(db, "UPDATE whs_health_needs SET status = 'withdrawn', withdrawn_on = '2026-11-23', details = '' WHERE id = 'h1'");
    refused(db, "UPDATE whs_health_needs SET status = 'active', details = 'again' WHERE id = 'h1'", [], /new consent/);
    refused(db, "DELETE FROM whs_health_needs WHERE id = 'h1'", [], /cannot be deleted/);
    db.close();
  });

  it('keeps a closed talk and its sign-ons as they are, one sign-on per member (a new sign-on after closing: the code’s guard)', () => {
    const db = setup();
    run(db, "INSERT INTO whs_talks (id, company_id, number, held_on, presenter_name, topics, created_at, updated_at) VALUES ('t1', ?, 'TLK-00001', '2026-11-22', 'Pat', 'Ladders', 1, 1)", C);
    run(db, "INSERT INTO whs_talk_attendees (id, company_id, talk_id, user_id, name, signed_at, how) VALUES ('ta1', ?, 't1', 'u2', 'Sam', 1, 'self')", C);
    refused(db, "INSERT INTO whs_talk_attendees (id, company_id, talk_id, user_id, name, signed_at, how) VALUES ('ta2', ?, 't1', 'u2', 'Sam', 2, 'self')", [C], /UNIQUE/);
    run(db, "UPDATE whs_talks SET status = 'closed', closed_at = 3 WHERE id = 't1'");
    refused(db, "UPDATE whs_talks SET topics = 'changed' WHERE id = 't1'", [], /kept as it is/);
    refused(db, "UPDATE whs_talk_attendees SET removed_at = 5 WHERE id = 'ta1'", [], /closed/);
    db.close();
  });

  it('keeps the logs append-only, and lets an account go while the frozen names stay', () => {
    const db = setup();
    run(db, "INSERT INTO whs_reviews (id, company_id, entity_type, entity_id, reviewed_on, reviewed_by, reviewed_by_name, created_at) VALUES ('r1', ?, 'chemical_register', 's1', '2026-11-22', 'u2', 'Sam Example', 1)", C);
    run(db, "INSERT INTO whs_label_checks (id, company_id, entity_type, entity_id, checked_on, result, checked_by, checked_by_name, created_at) VALUES ('l1', ?, 'chemical', 'c1', '2026-11-22', 'in_place', 'u2', 'Sam Example', 1)", C);
    run(db, "INSERT INTO whs_copies_given (id, company_id, entity_type, entity_id, given_on, purpose, to_name, given_by, given_by_name, created_at) VALUES ('g1', ?, 'emergency_plan', 'e1', '2026-11-22', 'emergency_service', 'Fire station (example)', 'u2', 'Sam Example', 1)", C);
    run(db, "INSERT INTO whs_fa_kits (id, company_id, number, site_id, location, responsible_user_id, created_at, updated_at) VALUES ('k1', ?, 'KIT-0001', 's1', 'Workshop wall', 'u2', 1, 1)", C);
    run(db, "INSERT INTO whs_fa_kit_checks (id, company_id, kit_id, checked_on, complete, checked_by, checked_by_name, client_key, created_at) VALUES ('kc1', ?, 'k1', '2026-11-22', 1, 'u2', 'Sam Example', 'phone-key-0001', 1)", C);
    refused(db, "INSERT INTO whs_fa_kit_checks (id, company_id, kit_id, checked_on, complete, checked_by_name, client_key, created_at) VALUES ('kc2', ?, 'k1', '2026-11-22', 1, 'Sam Example', 'phone-key-0001', 2)", [C], /UNIQUE/);
    for (const [t, col] of [['whs_reviews', 'outcome'], ['whs_label_checks', 'note'], ['whs_copies_given', 'note'], ['whs_fa_kit_checks', 'note']]) {
      refused(db, `UPDATE ${t} SET ${col} = 'changed' WHERE company_id = ?`, [C], /append-only/);
      refused(db, `DELETE FROM ${t} WHERE company_id = ?`, [C], /append-only/);
    }
    run(db, "DELETE FROM users WHERE id = 'u2'");
    expect(db.prepare("SELECT reviewed_by, reviewed_by_name FROM whs_reviews WHERE id = 'r1'").get()).toEqual({ reviewed_by: null, reviewed_by_name: 'Sam Example' });
    expect(db.prepare("SELECT checked_by, checked_by_name FROM whs_fa_kit_checks WHERE id = 'kc1'").get()).toEqual({ checked_by: null, checked_by_name: 'Sam Example' });
    expect(db.prepare("SELECT responsible_user_id FROM whs_fa_kits WHERE id = 'k1'").get()).toEqual({ responsible_user_id: null });
    db.close();
  });

  it('empties every table of the release when the example company is removed, children before parents', () => {
    const db = setup();
    // the company's tables (the jurisdiction packs, rules and their history are platform data: no company)
    const tables = (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND (name LIKE 'whs\\_%' ESCAPE '\\' OR name = 'erp_sds')").all() as { name: string }[]).map((r) => r.name).filter((t) => columns(db, t).includes('company_id'));
    // every company WHS table, and erp_sds, once; whs_purges (which lets the protected rows go) last
    expect([...WHS_PURGE_ORDER].sort()).toEqual([...tables].sort());
    expect(new Set(WHS_PURGE_ORDER).size).toBe(WHS_PURGE_ORDER.length);
    expect(WHS_PURGE_ORDER[WHS_PURGE_ORDER.length - 1]).toBe('whs_purges');
    // a table is emptied before every table it points at
    for (const child of WHS_PURGE_ORDER) {
      for (const fk of db.prepare(`SELECT DISTINCT "table" AS parent FROM pragma_foreign_key_list('${child}')`).all() as { parent: string }[]) {
        if (fk.parent === child || !WHS_PURGE_ORDER.includes(fk.parent)) continue;
        expect(WHS_PURGE_ORDER.indexOf(child), `${child} before ${fk.parent}`).toBeLessThan(WHS_PURGE_ORDER.indexOf(fk.parent));
      }
    }
    // with rows in the protected tables, the removal goes through in one transaction
    run(db, "INSERT INTO whs_chemicals (id, company_id, number, product_id, added_on, created_at, updated_at) VALUES ('c1', ?, 'CHM-00001', 'p1', '2026-11-22', 1, 1)", C);
    run(db, "INSERT INTO erp_sds (id, company_id, product_id, name_on_sds, obtained_on, file_name, mime, size, r2_key, created_at, updated_at) VALUES ('d1', ?, 'p1', 'Solvent', '2026-11-01', 'a.pdf', 'application/pdf', 1, 'k1', 1, 1)", C);
    run(db, "INSERT INTO whs_emergency_plans (id, company_id, number, site_id, title, created_at, updated_at) VALUES ('e1', ?, 'EP-0001', 's1', 'Site one plan', 1, 1)", C);
    run(db, "INSERT INTO whs_plan_people (id, company_id, plan_id, role, user_id, name, created_at) VALUES ('pp1', ?, 'e1', 'chief_warden', 'u1', 'Pat', 1)", C);
    run(db, "INSERT INTO whs_drills (id, company_id, number, plan_id, held_on, kind, recorded_by_name, created_at, updated_at) VALUES ('dr1', ?, 'DRL-00001', 'e1', '2026-11-20', 'evacuation', 'Pat', 1, 1)", C);
    run(db, "INSERT INTO whs_reviews (id, company_id, entity_type, entity_id, reviewed_on, reviewed_by_name, created_at) VALUES ('r1', ?, 'emergency_plan', 'e1', '2026-11-22', 'Pat', 1)", C);
    run(db, "INSERT INTO whs_consultations (id, company_id, number, held_on, led_by_name, matter, created_at, updated_at) VALUES ('k1', ?, 'CON-00001', '2026-11-22', 'Pat', 'A guard', 1, 1)", C);
    run(db, "INSERT INTO whs_consultation_people (id, company_id, consultation_id, user_id, name, created_at) VALUES ('kp1', ?, 'k1', 'u2', 'Sam', 1)", C);
    db.exec('BEGIN');
    run(db, 'INSERT INTO whs_purges (company_id, started_at) VALUES (?, 1)', C);
    for (const t of WHS_PURGE_ORDER) run(db, `DELETE FROM ${t} WHERE company_id = ?`, C);
    db.exec('COMMIT');
    for (const t of WHS_PURGE_ORDER) expect((db.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE company_id = ?`).get(C) as { n: number }).n, t).toBe(0);
    expect(db.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
    db.close();
  });
});
