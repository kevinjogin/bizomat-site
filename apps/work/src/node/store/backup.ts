// The copy of the database the Node server keeps before it applies migrations (pre-migration-backups/, 12 Nov 2026),
// made safe for a volume that is nearly full (20 Dec 2026).
//
// Deploy runs 132 and 133 of 19 Dec 2026 left the Fly work Machine failing its health checks, the second one with code
// identical to the last good deploy. A full-database copy written onto the same volume as the database is the step
// that can fill it: VACUUM INTO stops with "database or disk is full" and leaves a partial file behind, which keeps the
// disk full on every later start. So the copy is now:
//   - written to <name>.partial and renamed only when complete, and removed when it fails;
//   - preceded by removing any .partial left by an earlier start, and the oldest copies beyond the number kept;
//   - refused with a clear error, before anything is written, when the volume cannot hold it with a margin.
// Refusing stops the start (the migration never runs without its copy), but the database is untouched and the reason is
// in the log, instead of a full disk.

import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync, statfsSync } from 'node:fs';
import type { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';

export const BACKUP_DIR = 'pre-migration-backups';
export const KEEP_BACKUPS = 5;
/** Free space the volume keeps beyond the copy itself: SQLite's journal, the CAD data and the logs need room too. */
export const SPACE_MARGIN_BYTES = 64 * 1024 * 1024;

export type Log = (event: Record<string, unknown>) => void;

export interface BackupOptions {
  keep?: number;
  /** Bytes free for an unprivileged writer at `dir` (tests pass a stand-in). */
  freeBytes?: (dir: string) => number;
  log?: Log;
  now?: () => Date;
}

export class BackupSpaceError extends Error {
  constructor(
    public needed: number,
    public free: number,
  ) {
    super(`Not enough free space for the pre-migration backup: needs ${mb(needed)} MB with margin, ${mb(free)} MB free. Free space on the volume (old files in ${BACKUP_DIR}/, or extend the volume), then restart.`);
    this.name = 'BackupSpaceError';
  }
}

const mb = (n: number) => Math.ceil(n / (1024 * 1024));

export function volumeFreeBytes(dir: string): number {
  const s = statfsSync(dir);
  return Number(s.bavail) * Number(s.bsize);
}

/** Bytes the copy will take: the database's used pages (VACUUM INTO leaves the free pages out). */
export function estimatedCopyBytes(db: DatabaseSync): number {
  const pages = Number((db.prepare('PRAGMA page_count').get() as { page_count: number }).page_count);
  const free = Number((db.prepare('PRAGMA freelist_count').get() as { freelist_count: number }).freelist_count);
  const size = Number((db.prepare('PRAGMA page_size').get() as { page_size: number }).page_size);
  return Math.max(0, pages - free) * size;
}

function backups(dir: string): string[] {
  return readdirSync(dir)
    .filter((f) => f.startsWith('db-before-') && f.endsWith('.sqlite'))
    .sort((a, b) => statSync(join(dir, b)).mtimeMs - statSync(join(dir, a)).mtimeMs || b.localeCompare(a));
}

/** Removes copies an earlier start left unfinished. Returns their names. Safe to call on every start. */
export function removePartialBackups(root: string, log?: Log): string[] {
  const dir = join(root, BACKUP_DIR);
  if (!existsSync(dir)) return [];
  const partial = readdirSync(dir).filter((f) => f.endsWith('.partial'));
  for (const f of partial) rmSync(join(dir, f), { force: true });
  if (partial.length) log?.({ event: 'pre_migration_backup_partial_removed', files: partial });
  return partial;
}

/**
 * Keeps a transaction-consistent copy of `db` before migrations run. Returns the copy's path.
 * Throws BackupSpaceError, having written nothing, when the volume cannot hold the copy and the margin.
 */
export function preMigrationBackup(db: DatabaseSync, root: string, firstPending: string, options: BackupOptions = {}): string {
  const keep = Math.max(1, options.keep ?? KEEP_BACKUPS);
  const log = options.log;
  const dir = join(root, BACKUP_DIR);
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  removePartialBackups(root, log);
  // Make room first: after this copy there are at most `keep`.
  for (const f of backups(dir).slice(keep - 1)) rmSync(join(dir, f), { force: true });
  const needed = estimatedCopyBytes(db) + SPACE_MARGIN_BYTES;
  const free = (options.freeBytes ?? volumeFreeBytes)(dir);
  if (free < needed) {
    log?.({ event: 'pre_migration_backup_no_space', needed, free });
    throw new BackupSpaceError(needed, free);
  }
  const stamp = (options.now?.() ?? new Date()).toISOString().replace(/[:.]/g, '-');
  const file = join(dir, `db-before-${firstPending.replace(/\.sql$/, '')}-${stamp}.sqlite`);
  const partial = `${file}.partial`;
  try {
    db.exec(`VACUUM INTO '${partial.replace(/'/g, "''")}'`);
    renameSync(partial, file);
  } catch (e) {
    rmSync(partial, { force: true });
    log?.({ event: 'pre_migration_backup_failed', error: (e as Error).message.slice(0, 200) });
    throw e;
  }
  log?.({ event: 'pre_migration_backup', file });
  return file;
}
