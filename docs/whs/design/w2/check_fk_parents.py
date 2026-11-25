# BIZOMAT WHS Release W2: a check of migration 0043 (design record; docs/whs/design/design-w2.md, section 5).
# Run from the repository root: python3 docs/whs/design/w2/check_fk_parents.py
# Plain SQLite with foreign keys on: migrations 0001 to 0042, then 0043 from apps/work/migrations.
import glob, os, sqlite3, sys
MIGRATIONS = 'apps/work/migrations'
M43 = os.path.join(MIGRATIONS, '0044_whs_registers.sql')
REVERSE = 'apps/work/migrations-reverse/0044_whs_registers.sql'
EARLIER = [m for m in sorted(glob.glob(os.path.join(MIGRATIONS, '*.sql'))) if os.path.basename(m) < '0043']
# the table wrangler and the Node runtime record migrations in (the reverse file takes its own line out of it)
D1 = 'CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL);'
db = sqlite3.connect(':memory:')
db.executescript(D1)
for m in EARLIER: db.executescript(open(m).read())
before = {r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table'")}
db.executescript(open(M43).read())
new = [r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table'") if r[0] not in before]
def unique_sets(t):
    sets = []
    pk = [r[1] for r in sorted(db.execute(f"PRAGMA table_info({t})"), key=lambda r: r[5]) if r[5] > 0]
    if pk: sets.append(tuple(pk))
    for idx in db.execute(f"PRAGMA index_list({t})"):
        if idx[2] and idx[4] == 0 or (idx[2] and idx[3] in ('u','pk')):
            cols = tuple(r[2] for r in db.execute(f"PRAGMA index_info('{idx[1]}')"))
            partial = idx[4]
            if not partial: sets.append(cols)
    return [set(s) for s in sets]
bad = 0
for t in new:
    fks = {}
    for r in db.execute(f"PRAGMA foreign_key_list({t})"):
        fks.setdefault(r[0], {'table': r[2], 'to': [], 'from': []})
        fks[r[0]]['to'].append(r[4]); fks[r[0]]['from'].append(r[3])
    for k, f in fks.items():
        to = set(c for c in f['to'] if c)
        if not to: continue
        if to not in unique_sets(f['table']):
            print('NO UNIQUE PARENT KEY', t, f); bad += 1
print('new tables checked:', len(new), 'problems:', bad)
# also exercise one insert per new table with all FK columns NULL where nullable, to surface 'foreign key mismatch'
