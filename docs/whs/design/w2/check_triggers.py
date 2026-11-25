# BIZOMAT WHS Release W2: a check of migration 0043 (design record; docs/whs/design/design-w2.md, section 5).
# Run from the repository root: python3 docs/whs/design/w2/check_triggers.py
# Plain SQLite with foreign keys on: migrations 0001 to 0042, then 0043 from apps/work/migrations.
import glob, os, sqlite3, sys
MIGRATIONS = 'apps/work/migrations'
M43 = os.path.join(MIGRATIONS, '0043_whs_registers.sql')
REVERSE = 'apps/work/migrations-reverse/0043_whs_registers.sql'
EARLIER = [m for m in sorted(glob.glob(os.path.join(MIGRATIONS, '*.sql'))) if os.path.basename(m) < '0043']
# the table wrangler and the Node runtime record migrations in (the reverse file takes its own line out of it)
D1 = 'CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL);'
db = sqlite3.connect(':memory:')
db.executescript(D1)
for m in EARLIER: db.executescript(open(m).read())
db.executescript(open(M43).read())
db.execute('PRAGMA foreign_keys = ON')
cols = [r[1] for r in db.execute("PRAGMA table_info(users)")]
req = [r for r in db.execute("PRAGMA table_info(users)") if r[3] and r[4] is None and r[1] != 'id']
vals = {r[1]: ('x@example.com' if 'email' in r[1] else ('h' if r[2].upper().startswith('TEXT') else 1)) for r in req}
def add_user(uid):
    v = dict(vals); v['id'] = uid
    if 'email' in v: v['email'] = uid + '@example.com'
    db.execute(f"INSERT INTO users ({','.join(v)}) VALUES ({','.join('?'*len(v))})", list(v.values()))
add_user('u1'); add_user('u2')
C='co1'; t=1
db.execute("INSERT INTO mt_sites (id, company_id, code, name, created_at, updated_at) VALUES ('s1',?, 'S1','Site',1,1)", (C,))
db.execute("INSERT INTO erp_products (id, company_id, number, name, type, created_at, updated_at) VALUES ('p1',?, 'PRD-1','Solvent','consumable',1,1)", (C,))
ok = lambda sql, a=(): db.execute(sql, a)
def bad(sql, a=(), want=''):
    try:
        db.execute(sql, a); print('  NOT REFUSED:', sql[:90])
    except Exception as e:
        print('  refused:', str(e)[:110])
print('chemicals and SDS')
ok("INSERT INTO whs_chemicals (id, company_id, number, name, added_on, created_at, updated_at) VALUES ('c1',?,'CHM-1','Home cleaner','2026-11-22',1,1)", (C,))
bad("INSERT INTO whs_chemicals (id, company_id, number, product_id, name, added_on, created_at, updated_at) VALUES ('c2',?,'CHM-2','p1','copy','2026-11-22',1,1)", (C,))
ok("INSERT INTO erp_sds (id, company_id, chemical_id, name_on_sds, obtained_on, file_name, mime, size, r2_key, created_at, updated_at) VALUES ('d1',?,'c1','Cleaner','2026-11-01','a.pdf','application/pdf',1,'k1',1,1)", (C,))
bad("INSERT INTO erp_sds (id, company_id, chemical_id, name_on_sds, obtained_on, file_name, mime, size, r2_key, created_at, updated_at) VALUES ('d2',?,'c1','Cleaner','2026-11-02','b.pdf','application/pdf',1,'k2',1,1)", (C,))
bad("UPDATE erp_sds SET r2_key='zz' WHERE id='d1'")
bad("UPDATE whs_chemicals SET product_id='p1', name='' WHERE id='c1'")
ok("UPDATE erp_sds SET product_id='p1', chemical_id=NULL WHERE company_id=? AND chemical_id='c1'", (C,))
ok("UPDATE whs_chemicals SET product_id='p1', name='', manufacturer='' WHERE id='c1'")
# (refused by the code's guard in the same transaction since the build: no INSERT trigger in 0043)
bad("UPDATE whs_chemicals SET product_id=NULL, name='back' WHERE id='c1'")
ok("UPDATE erp_sds SET status='superseded', superseded_at=2 WHERE id='d1'")
bad("UPDATE erp_sds SET status='current' WHERE id='d1'")
bad("DELETE FROM erp_sds WHERE id='d1'")
bad("DELETE FROM whs_chemicals WHERE id='c1'")
print('asbestos')
ok("INSERT INTO whs_asbestos_registers (id, company_id, number, site_id, building, none_identified, statement_on, statement_basis, statement_by_name, created_at, updated_at) VALUES ('a1',?,'ASB-1','s1','Shed',1,'2026-11-22','Built 2015, none found','Pat',1,1)", (C,))
# (refused by the code's guard in the same transaction since the build: no INSERT trigger in 0043)
ok("UPDATE whs_asbestos_registers SET none_identified=0, statement_on=NULL WHERE id='a1'")
ok("INSERT INTO whs_asbestos_items (id, company_id, register_id, seq, location, identified_on, created_at, updated_at) VALUES ('i1',?,'a1',1,'Eaves','2026-11-22',1,1)", (C,))
bad("UPDATE whs_asbestos_registers SET none_identified=1, statement_on='2026-11-22', statement_basis='abc', statement_by_name='P' WHERE id='a1'")
ok("UPDATE whs_asbestos_items SET status='removed', removed_on='2026-11-23' WHERE id='i1'")
bad("UPDATE whs_asbestos_items SET status='present' WHERE id='i1'")
print('health needs')
ok("INSERT INTO whs_health_needs (id, company_id, kind, person_user_id, person_name, details, consent_on, consent_how, consent_recorded_by, consent_recorded_by_name, created_at, updated_at) VALUES ('h1',?,'evacuation','u1','Pat','Needs help on stairs','2026-11-22','in_app','u1','Pat',1,1)", (C,))
bad("UPDATE whs_health_needs SET status='withdrawn', withdrawn_on='2026-11-23' WHERE id='h1'")
ok("UPDATE whs_health_needs SET status='withdrawn', withdrawn_on='2026-11-23', details='' WHERE id='h1'")
bad("UPDATE whs_health_needs SET status='active', details='again' WHERE id='h1'")
print('talks')
ok("INSERT INTO whs_talks (id, company_id, number, held_on, presenter_name, topics, created_at, updated_at) VALUES ('t1',?,'TLK-1','2026-11-22','Pat','Ladders',1,1)", (C,))
ok("INSERT INTO whs_talk_attendees (id, company_id, talk_id, user_id, name, signed_at, how) VALUES ('ta1',?,'t1','u2','Sam',1,'self')", (C,))
bad("INSERT INTO whs_talk_attendees (id, company_id, talk_id, user_id, name, signed_at, how) VALUES ('ta2',?,'t1','u2','Sam',2,'self')", (C,))
ok("UPDATE whs_talks SET status='closed', closed_at=3 WHERE id='t1'")
# (refused by the code's guard in the same transaction since the build: no INSERT trigger in 0043)
bad("UPDATE whs_talks SET topics='changed' WHERE id='t1'")
print('append-only with account deletion')
ok("INSERT INTO whs_reviews (id, company_id, entity_type, entity_id, reviewed_on, reviewed_by, reviewed_by_name, created_at) VALUES ('r1',?,'chemical','c1','2026-11-22','u2','Sam',1)", (C,))
bad("UPDATE whs_reviews SET outcome='x' WHERE id='r1'")
ok("DELETE FROM users WHERE id='u2'")
print('  review after account deletion:', db.execute("SELECT reviewed_by, reviewed_by_name FROM whs_reviews WHERE id='r1'").fetchone())
print('  attendee after account deletion:', db.execute("SELECT user_id, name FROM whs_talk_attendees WHERE id='ta1'").fetchone())
print('purge')
ok("INSERT INTO whs_purges (company_id, started_at) VALUES (?, 1)", (C,))
for tname in ['erp_sds','whs_talk_attendees','whs_talks','whs_health_needs','whs_asbestos_items','whs_asbestos_registers','whs_reviews','whs_chemicals']:
    db.execute(f"DELETE FROM {tname} WHERE company_id=?", (C,))
print('  purge passed')
