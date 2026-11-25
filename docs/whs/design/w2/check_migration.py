# BIZOMAT WHS Release W2: a check of migration 0043 (design record; docs/whs/design/design-w2.md, section 5).
# Run from the repository root: python3 docs/whs/design/w2/check_migration.py
# Plain SQLite with foreign keys on: migrations 0001 to 0042, then 0043 from apps/work/migrations, and its reverse from apps/work/migrations-reverse.
import glob, os, sqlite3, sys
MIGRATIONS = 'apps/work/migrations'
M43 = os.path.join(MIGRATIONS, '0044_whs_registers.sql')
REVERSE = 'apps/work/migrations-reverse/0044_whs_registers.sql'
EARLIER = [m for m in sorted(glob.glob(os.path.join(MIGRATIONS, '*.sql'))) if os.path.basename(m) < '0043']
# the table wrangler and the Node runtime record migrations in (the reverse file takes its own line out of it)
D1 = 'CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL);'
mig = EARLIER
db = sqlite3.connect(':memory:')
db.execute('PRAGMA foreign_keys = ON')
db.executescript(D1)
for m in mig:
    sql = open(m).read()
    first = sql.splitlines()[0] if sql else ''
    try:
        db.executescript(sql)
    except Exception as e:
        print('FAIL', os.path.basename(m), e); sys.exit(1)
def schema():
    return sorted((r[0], r[1], r[2] or '') for r in db.execute("SELECT type, name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%'"))
before = schema()
print('applied', len(mig), 'migrations; objects', len(before))
db.executescript(open(M43).read())
after = schema()
added = [x for x in after if x not in before]
changed = [x for x in before if x not in after]
print('0043 added objects:', len(added))
print('earlier objects changed (should be only the 3 altered tables):', [c[1] for c in changed])
tables = [x[1] for x in added if x[0]=='table']
print('new tables', len(tables), tables)
print('fk check', db.execute('PRAGMA foreign_key_check').fetchall())
db.executescript(open(REVERSE).read())
back = schema()
diff1 = [x for x in back if x not in before]; diff2 = [x for x in before if x not in back]
print('after reverse, differences from before:', len(diff1), len(diff2))
for d in diff1+diff2: print('  ', d[0], d[1], d[2][:200])
