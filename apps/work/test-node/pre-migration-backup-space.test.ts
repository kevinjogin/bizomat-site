// The pre-migration copy on a nearly full volume (20 Dec 2026, store/backup.ts): deploy runs 132 and 133 of 19 Dec left
// the Fly work Machine failing its health checks, the second with code identical to the last good deploy.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { createRuntime } from '../src/node/runtime.ts';
import { BACKUP_DIR, BackupSpaceError, SPACE_MARGIN_BYTES, preMigrationBackup, removePartialBackups } from '../src/node/store/backup.ts';
import { readMigrationsDir } from '../src/node/store/migrations.ts';
import { openDatabase } from '../src/node/store/sqlite.ts';
import type { NodeConfig } from '../src/node/config.ts';

const dirs: string[] = [];
afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));
const temp = () => {
  const d = mkdtempSync(join(tmpdir(), 'work-backup-space-'));
  dirs.push(d);
  return d;
};
function config(dataDir: string): NodeConfig {
  return { port: 0, host: '127.0.0.1', dataDir, staticDir: dataDir, vars: { ENVIRONMENT: 'test', APP_NAME: 'T', APP_URL: 'http://example.com', ALLOW_SIGNUP: 'true', SESSION_TTL_HOURS: '1' }, trustProxy: false, version: null, cron: false, maxBodyBytes: 1 << 20, shutdownTimeoutMs: 1000 };
}

describe('pre-migration backup on a nearly full volume', () => {
  it('refuses before writing anything when the volume cannot hold the copy, and leaves the database unmigrated', () => {
    const dir = temp();
    const all = readMigrationsDir('migrations');
    let rt = createRuntime(config(dir), { migrations: all.filter((m) => m.name < '0006') });
    rt.close();
    const events: Record<string, unknown>[] = [];
    expect(() => createRuntime(config(dir), { migrations: all, log: (e) => events.push(e), freeBytes: () => 1024 })).toThrow(BackupSpaceError);
    expect(readdirSync(join(dir, BACKUP_DIR))).toEqual([]);
    expect(events.some((e) => e.event === 'pre_migration_backup_no_space')).toBe(true);
    // With room the same start succeeds and migrates.
    rt = createRuntime(config(dir), { migrations: all, freeBytes: () => Number.MAX_SAFE_INTEGER });
    expect(readdirSync(join(dir, BACKUP_DIR))).toHaveLength(1);
    expect(rt.migrationsApplied[0]).toMatch(/^0006/);
    rt.close();
  });

  it('removes a copy an earlier start left unfinished, on every start, even with nothing to migrate', () => {
    const dir = temp();
    const all = readMigrationsDir('migrations');
    let rt = createRuntime(config(dir), { migrations: all });
    rt.close();
    mkdirSync(join(dir, BACKUP_DIR), { recursive: true });
    const leftover = join(dir, BACKUP_DIR, 'db-before-0066_project_budgets_billing-2026-12-19T11-20-00-000Z.sqlite.partial');
    writeFileSync(leftover, Buffer.alloc(4096));
    const events: Record<string, unknown>[] = [];
    rt = createRuntime(config(dir), { migrations: all, log: (e) => events.push(e) });
    expect(existsSync(leftover)).toBe(false);
    expect(events.some((e) => e.event === 'pre_migration_backup_partial_removed')).toBe(true);
    rt.close();
  });

  it('makes room first: the oldest copies beyond the number kept go before the new one is written', () => {
    const root = temp();
    const db = openDatabase(join(root, 'db.sqlite'));
    db.exec('CREATE TABLE t (x INTEGER)');
    const dir = join(root, BACKUP_DIR);
    mkdirSync(dir, { recursive: true });
    for (let i = 1; i <= 4; i++) {
      const f = join(dir, `db-before-000${i}-old.sqlite`);
      writeFileSync(f, 'x');
      utimesSync(f, i * 1000, i * 1000);
    }
    const file = preMigrationBackup(db, root, '0009_next.sql', { keep: 3, freeBytes: () => Number.MAX_SAFE_INTEGER, now: () => new Date('2026-12-20T00:00:00Z') });
    db.close();
    const left = readdirSync(dir).sort();
    expect(left).toHaveLength(3);
    expect(left).toContain('db-before-0003-old.sqlite');
    expect(left).toContain('db-before-0004-old.sqlite');
    expect(file.endsWith('db-before-0009_next-2026-12-20T00-00-00-000Z.sqlite')).toBe(true);
  });

  it('counts the margin in the space it needs', () => {
    const root = temp();
    const db = openDatabase(join(root, 'db.sqlite'));
    db.exec('CREATE TABLE t (x INTEGER)');
    let seen = 0;
    expect(() => preMigrationBackup(db, root, '0001.sql', { freeBytes: () => SPACE_MARGIN_BYTES })).toThrow(/Not enough free space/);
    preMigrationBackup(db, root, '0001.sql', { freeBytes: () => (seen = SPACE_MARGIN_BYTES * 2) });
    expect(seen).toBeGreaterThan(0);
    db.close();
  });

  it('removePartialBackups is harmless when there is no backup folder', () => {
    expect(removePartialBackups(temp())).toEqual([]);
  });
});
