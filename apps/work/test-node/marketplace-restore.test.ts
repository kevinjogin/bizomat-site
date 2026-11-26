// A backup and restore rehearsal of the Marketplace on the Node runtime (Phase 5; docs/marketplace/READINESS-2026-11-25.md,
// "Backup and restore"): a supplier with a private document and a request for quotation are made on a running server;
// the data folder is backed up while it runs with the production tool (scripts/migrate/backup-data-dir.mjs); the copy is
// restored into an empty folder as BIZOMAT-OPERATIONS.md section 5 says, checked with verify-data-dir.mjs, and a new server
// on it serves the same records and the document, through the same access checks. Prints counts only.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterAll, describe, expect, it } from 'vitest';
import { startServer, type RunningServer } from '../src/node/runtime.ts';
import { PASSWORD, tempDir, testConfig } from './helpers.ts';

const root = tempDir('work-mkt-restore-');
const staticDir = join(root, 'static');
mkdirSync(staticDir, { recursive: true });
writeFileSync(join(staticDir, 'index.html'), '<!doctype html><title>Work</title><div id="root"></div>');
const servers: RunningServer[] = [];
afterAll(async () => {
  for (const s of servers) await s.close().catch(() => undefined);
});

interface Session {
  url: string;
  cookie: string;
  csrf: string;
}

async function signup(url: string, name: string): Promise<Session> {
  const res = await fetch(`${url}/api/auth/signup`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: url }, body: JSON.stringify({ email: `mkt.restore.${Date.now()}.${Math.random().toString(36).slice(2, 6)}@example.com`, name, password: PASSWORD }) });
  expect(res.status).toBe(201);
  const data = (await res.json()) as { csrfToken: string };
  return { url, cookie: res.headers.getSetCookie().map((c) => c.split(';')[0]).find((c) => c.includes('workos_sid='))!, csrf: data.csrfToken };
}

async function call<T = any>(s: Session, method: string, path: string, body?: unknown): Promise<T> {
  const form = body instanceof FormData;
  const res = await fetch(`${s.url}${path}`, { method, headers: { Cookie: s.cookie, 'X-CSRF-Token': s.csrf, Origin: s.url, ...(body !== undefined && !form ? { 'Content-Type': 'application/json' } : {}) }, body: body === undefined ? undefined : form ? body : JSON.stringify(body) });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status}: ${text}`);
  return (text ? JSON.parse(text) : null) as T;
}

const abn = () => {
  const ok = (n: string) => {
    const w = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
    const d = n.split('').map(Number);
    d[0] -= 1;
    return d.reduce((t, x, i) => t + x * w[i], 0) % 89 === 0;
  };
  for (;;) {
    const n = String(10 + Math.floor(Math.random() * 89)) + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');
    if (ok(n)) return n;
  }
};

describe('backup and restore', () => {
  it('restores the Marketplace’s records and private documents from a backup made while the server ran', async () => {
    const dataA = join(root, 'a');
    const a = await startServer(testConfig(dataA, staticDir));
    servers.push(a);
    // the switches, as a platform admin would set them
    const db = new DatabaseSync(join(dataA, 'db.sqlite'));
    for (const k of ['marketplace_enabled', 'marketplace_rfq']) db.prepare("INSERT OR REPLACE INTO feature_flags (key, scope, scope_id, value, reason, updated_by, updated_at) VALUES (?, 'global', '', 'on', 'rehearsal', 'test', ?)").run(k, Date.now());
    const owner = await signup(a.url, 'Restore Owner');
    const co = await call(owner, 'POST', '/api/company/companies', { kind: 'business', name: 'Restore Works', legalName: 'Restore Works Pty Ltd', abn: abn(), acn: '', email: `accounts.${Date.now()}@example.com`, phone: '(02) 9876 5432', addressLine1: '1 Test Street', addressLine2: '', suburb: 'Sydney', state: 'NSW', postcode: '2000', website: '' });
    const id = co.company.id as string;
    const mk = (p: string) => `/api/marketplace/c/${id}${p}`;
    await call(owner, 'POST', mk('/register'), { displayName: 'Restore Works', confirm: true });
    await call(owner, 'PUT', mk('/profile'), { displayName: 'Restore Works', summary: 'Precision parts for the rehearsal of a restore.', primaryCategoryId: 'machining' });
    await call(owner, 'POST', mk('/locations'), { kind: 'factory', suburb: 'Penrith', state: 'NSW', postcode: '2750' });
    await call(owner, 'POST', mk('/capabilities'), { categoryId: 'cnc-milling', title: 'CNC milling' });
    const form = new FormData();
    form.set('kind', 'insurance');
    form.set('title', 'Public liability');
    form.set('file', new File(['%PDF-1.4\n% rehearsal document\n'], 'liability.pdf', { type: 'application/pdf' }));
    const ev = (await call(owner, 'POST', mk('/evidence'), form)).evidence;
    await call(owner, 'POST', mk('/submit'), {});
    const rfq = (await call(owner, 'POST', mk('/rfqs'), { title: 'Rehearsal request', replyBy: new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10), lines: [{ item: 'Bracket', quantity: 5 }] })).rfq;
    db.prepare("UPDATE company_evidence SET scan_status = 'clean' WHERE company_id = ?").run(id);
    db.close();

    // the backup, while the server runs
    const backup = join(root, 'backup');
    const b = spawnSync(process.execPath, ['scripts/migrate/backup-data-dir.mjs', dataA, backup], { encoding: 'utf8' });
    expect(b.status, b.stderr).toBe(0);
    await a.close();

    // the restore: an empty folder, the copy, the check, a new server
    const dataC = join(root, 'c');
    cpSync(backup, dataC, { recursive: true });
    const v = spawnSync(process.execPath, ['scripts/migrate/verify-data-dir.mjs', dataC], { encoding: 'utf8' });
    expect(v.status, `${v.stdout}\n${v.stderr}`).toBe(0);
    // the check now covers the company's documents too (Phase 6): the Marketplace document is among the files checked
    const checked = Number(/Files: referenced (\d+), checked (\d+)/.exec(v.stdout)?.[2] ?? -1);
    expect(checked, v.stdout).toBeGreaterThanOrEqual(1);
    // and a copy that lost the document's bytes fails the check, naming the document (never its content)
    const dataD = join(root, 'd');
    cpSync(backup, dataD, { recursive: true });
    const stored = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? (f.name === '.tmp' ? [] : stored(join(dir, f.name))) : [join(dir, f.name)]));
    for (const f of stored(join(dataD, 'files'))) rmSync(f);
    const broken = spawnSync(process.execPath, ['scripts/migrate/verify-data-dir.mjs', dataD], { encoding: 'utf8' });
    expect(broken.status).toBe(1);
    expect(`${broken.stdout}${broken.stderr}`).toMatch(/PROBLEM: object file missing: company_document \S+/);
    expect(`${broken.stdout}${broken.stderr}`).not.toContain('rehearsal document');
    const c = await startServer(testConfig(dataC, staticDir));
    servers.push(c);
    // the same session works on the restored server (the sessions table was restored with everything else)
    const restored: Session = { ...owner, url: c.url };
    const view = await call(restored, 'GET', mk(''));
    expect(view.supplier).toMatchObject({ displayName: 'Restore Works', status: 'submitted' });
    expect(view.locations).toHaveLength(1);
    expect(view.evidence.map((e: any) => e.id)).toEqual([ev.id]);
    expect((await call(restored, 'GET', mk(`/rfqs/${rfq.id}`))).rfq.title).toBe('Rehearsal request');
    const events = (await call(restored, 'GET', mk('/events'))).events.map((e: any) => e.action);
    expect(events).toEqual(expect.arrayContaining(['supplier.registered', 'evidence.uploaded', 'supplier.submitted', 'rfq.created']));
    // the private document, through a new short-lived link, byte for byte
    const link = await call(restored, 'POST', mk(`/evidence/${ev.id}/link`), {});
    const doc = await fetch(`${c.url}${link.url}`, { headers: { Cookie: restored.cookie } });
    expect(doc.status).toBe(200);
    expect(await doc.text()).toBe('%PDF-1.4\n% rehearsal document\n');
  });
});
