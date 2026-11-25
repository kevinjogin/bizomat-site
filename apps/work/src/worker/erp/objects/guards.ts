// Checks made inside a transaction (one db.batch): a statement that makes the whole batch fail when a condition holds,
// so a journal, the records it changes and the check that nothing changed meanwhile commit together or not at all. The
// statement writes a once-only key without a name, which erp_done refuses (its key is NOT NULL); guardFailed tells that
// refusal apart from a key that was already used (test it first: both are constraint failures). Maintenance has the same
// idiom on its own table (src/worker/maintenance/m2util.ts).

/** Fails its transaction when `cond` (an SQL condition with its own arguments) holds; writes nothing otherwise. */
export const failIfStmt = (db: D1Database, companyId: string, cond: string, args: unknown[] = []) =>
  db.prepare(`INSERT INTO erp_done (company_id, key, created_at) SELECT ?, NULL, 0 WHERE ${cond}`).bind(companyId, ...args);

/** Whether a transaction failed on a failIfStmt guard. */
export const guardFailed = (e: unknown) => /NOT NULL constraint failed: erp_done\.key/i.test(String((e as Error)?.message ?? e));

/** Fails the transaction unless the framework record still has this version (nobody changed it since it was read). */
export const versionGuard = (db: D1Database, companyId: string, id: string, version: number) =>
  failIfStmt(db, companyId, 'NOT EXISTS (SELECT 1 FROM erp_objects WHERE company_id = ? AND id = ? AND version = ?)', [companyId, id, version]);

/** Fails the transaction unless the framework record was written by this transaction (its write token). */
export const writtenGuard = (db: D1Database, companyId: string, id: string, token: string) =>
  failIfStmt(db, companyId, 'NOT EXISTS (SELECT 1 FROM erp_objects WHERE company_id = ? AND id = ? AND write_token = ?)', [companyId, id, token]);
