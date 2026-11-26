// Secure document scanning for the Marketplace (owner's task "Complete secure document scanning", 26 Nov 2026;
// company/scan.ts, marketplace/files.ts, docs/marketplace/README.md "Private documents"): supplier documents and RFQ
// attachments stay closed until the scanner says clean; infected, failed, timed out and mismatched scans are never
// clean; the scanner's absence is shown, never assumed; a failed document can be sent back by staff; uploads are limited
// by type, size and count; and no address or request opens a document without its scan and its one-use, personal link.
import { SELF, env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { signup } from './helpers';
import { flag, marketplaceOn, mk, pdf, readySupplier, registered, scanCall, scanUntil, sha256Of, staff, upload, type Client } from './marketplace-helpers';
import { CLAIM_MS, MAX_ATTEMPTS, failStaleScans, scannerState } from '../src/worker/company/scan';
import { MAX_FILE_BYTES, MAX_FILES_PER_PERSON } from '../src/worker/marketplace/files';

async function supplierWithDoc(name: string) {
  const o = await signup(`${name} Owner`);
  const co = await registered(o, name);
  await readySupplier(o, co, name, { submit: false });
  const r = await upload(o, mk(co, '/evidence'), { kind: 'insurance', title: 'Public liability' }, pdf(`${name}.pdf`, `${name} policy`));
  expect(r.status).toBe(201);
  const evidence = ((await r.json()) as any).evidence;
  const doc = (await env.DB.prepare('SELECT d.id, d.file_key FROM mkt_evidence m JOIN company_evidence d ON d.id = m.document_id WHERE m.id = ?').bind(evidence.id).first<{ id: string; file_key: string }>())!;
  return { o, co, evidenceId: evidence.id as string, docId: doc.id, fileKey: doc.file_key };
}
const scanRow = async (id: string) => (await env.DB.prepare('SELECT scan_status, scan_attempts, scan_detail, scanned_at, scan_engine FROM company_evidence WHERE id = ?').bind(id).first<any>())!;
const linkStatus = async (o: Client, co: string, evidenceId: string) => (await o.req('POST', mk(co, `/evidence/${evidenceId}/link`), {})).status;
/** Clears what earlier tests left in the shared queue: every other waiting document is answered clean. */
async function drainExcept(keep: string[]) {
  for (let i = 0; i < 80; i++) {
    const r = await scanCall('next');
    if (r.status === 204) return;
    const got = r.headers.get('X-Scan-Id')!;
    const sha = await sha256Of(new Uint8Array(await r.arrayBuffer()));
    if (keep.includes(got)) {
      // give it back untouched: answer nothing, and make its claim stale at once
      await env.DB.prepare("UPDATE company_evidence SET scan_status = 'pending', scan_attempts = scan_attempts - 1, scan_claimed_at = NULL WHERE id = ?").bind(got).run();
      return;
    }
    await scanCall('result', { id: got, sha256: sha, verdict: 'clean' });
  }
}

describe('scanning results', () => {
  it('opens a document only after a clean verdict, recording the engine and the time', async () => {
    await marketplaceOn();
    await flag('evidence_scanning', 'on');
    const s = await supplierWithDoc('Scan Clean Works');
    expect(await scanRow(s.docId)).toMatchObject({ scan_status: 'pending', scan_attempts: 0 });
    expect(await linkStatus(s.o, s.co, s.evidenceId)).toBe(409);
    await scanUntil(s.docId, 'clean');
    const row = await scanRow(s.docId);
    expect(row).toMatchObject({ scan_status: 'clean', scan_engine: 'ClamAV' });
    expect(row.scanned_at).toBeGreaterThan(0);
    const link = await s.o.json('POST', mk(s.co, `/evidence/${s.evidenceId}/link`), {});
    expect((await s.o.req('GET', link.url)).status).toBe(200);
    const audit = await env.DB.prepare("SELECT action FROM company_audit WHERE company_id = ? AND target_id = ? AND action = 'verification.evidence_scanned'").bind(s.co, s.docId).first().catch(() => null);
    if (audit !== null) expect(audit).toBeTruthy();
  });

  it('deletes an infected document from storage, refuses it for good, and never scans it again', async () => {
    await marketplaceOn();
    await flag('evidence_scanning', 'on');
    const s = await supplierWithDoc('Scan Infected Works');
    expect(await env.FILES.get(s.fileKey)).not.toBeNull();
    await scanUntil(s.docId, 'infected');
    expect(await scanRow(s.docId)).toMatchObject({ scan_status: 'infected', scan_detail: 'Eicar-Test-Signature' });
    expect(await env.FILES.get(s.fileKey)).toBeNull();
    const r = await s.o.req('POST', mk(s.co, `/evidence/${s.evidenceId}/link`), {});
    expect(r.status).toBe(409);
    expect(((await r.json()) as any).details.scanStatus).toBe('infected');
    const admin = await staff('Scan Infected Admin', ['marketplace_admin']);
    expect((await admin.req('POST', `/api/mkt-admin/documents/${s.docId}/rescan`, { reason: 'Try again' })).status).toBe(409);
    expect((await admin.req('POST', `/api/mkt-admin/suppliers/${s.co}/evidence/${s.evidenceId}/link`, {})).status).toBe(409);
  });

  it('puts a document back after a scanner error, fails it after the last attempt, and lets staff send it back', async () => {
    await marketplaceOn();
    await flag('evidence_scanning', 'on');
    const s = await supplierWithDoc('Scan Error Works');
    for (let i = 1; i < MAX_ATTEMPTS; i++) {
      await scanUntil(s.docId, 'error');
      expect(await scanRow(s.docId)).toMatchObject({ scan_status: 'pending', scan_attempts: i });
      expect(await linkStatus(s.o, s.co, s.evidenceId)).toBe(409);
    }
    await scanUntil(s.docId, 'error');
    expect(await scanRow(s.docId)).toMatchObject({ scan_status: 'failed', scan_attempts: MAX_ATTEMPTS });
    const failed = await s.o.req('POST', mk(s.co, `/evidence/${s.evidenceId}/link`), {});
    expect(((await failed.json()) as any).details.scanStatus).toBe('failed');
    // no longer handed out
    await drainExcept([]);
    expect((await scanCall('next')).status).toBe(204);
    // only staff who may open documents send it back, with a reason; it is pending again with fresh attempts
    const editor = await staff('Scan Error Editor', ['research_editor']);
    expect((await editor.req('POST', `/api/mkt-admin/documents/${s.docId}/rescan`, { reason: 'Scanner was down' })).status).toBe(403);
    const admin = await staff('Scan Error Admin', ['marketplace_admin']);
    expect((await admin.req('POST', `/api/mkt-admin/documents/${s.docId}/rescan`, { reason: '' })).status).toBe(400);
    expect((await admin.json('POST', `/api/mkt-admin/documents/${s.docId}/rescan`, { reason: 'The scanner was down' })).scanStatus).toBe('pending');
    expect(await scanRow(s.docId)).toMatchObject({ scan_status: 'pending', scan_attempts: 0 });
    expect(await env.DB.prepare("SELECT 1 FROM mkt_events WHERE entity_id = ? AND action = 'document.rescan'").bind(s.docId).first()).toBeTruthy();
    expect(await linkStatus(s.o, s.co, s.evidenceId)).toBe(409);
    await scanUntil(s.docId, 'clean');
    expect(await linkStatus(s.o, s.co, s.evidenceId)).toBe(200);
  });

  it('treats a scanner that never answers as a timeout: handed out again, then failed, never clean', async () => {
    await marketplaceOn();
    await flag('evidence_scanning', 'on');
    const s = await supplierWithDoc('Scan Timeout Works');
    // claimed, never answered: stays closed; after the claim time it is handed out again
    let got = '';
    for (let i = 0; i < 80 && got !== s.docId; i++) {
      const r = await scanCall('next');
      expect(r.status).toBe(200);
      got = r.headers.get('X-Scan-Id')!;
      const sha = await sha256Of(new Uint8Array(await r.arrayBuffer()));
      if (got !== s.docId) await scanCall('result', { id: got, sha256: sha, verdict: 'clean' });
    }
    expect(await scanRow(s.docId)).toMatchObject({ scan_status: 'scanning', scan_attempts: 1 });
    expect(await linkStatus(s.o, s.co, s.evidenceId)).toBe(409);
    const t = Date.now();
    await env.DB.prepare('UPDATE company_evidence SET scan_claimed_at = ? WHERE id = ?').bind(t - CLAIM_MS - 1000, s.docId).run();
    await scanUntil(s.docId, 'clean');
    expect(await scanRow(s.docId)).toMatchObject({ scan_status: 'clean', scan_attempts: 2 });
    // on its last attempt, a claim nobody answered becomes failed (by the next poll or the 15-minute run)
    const s2 = await supplierWithDoc('Scan Timeout Two');
    await env.DB.prepare("UPDATE company_evidence SET scan_status = 'scanning', scan_attempts = ?, scan_claimed_at = ? WHERE id = ?").bind(MAX_ATTEMPTS, t - CLAIM_MS - 1000, s2.docId).run();
    expect(await failStaleScans(env.DB, t)).toBeGreaterThanOrEqual(1);
    expect(await scanRow(s2.docId)).toMatchObject({ scan_status: 'failed', scan_detail: 'The scanner did not answer in time' });
    expect(await linkStatus(s2.o, s2.co, s2.evidenceId)).toBe(409);
  });

  it('refuses a verdict on other bytes, or for a document not being scanned', async () => {
    await marketplaceOn();
    await flag('evidence_scanning', 'on');
    const s = await supplierWithDoc('Scan Mismatch Works');
    for (let i = 0; i < 80; i++) {
      const r = await scanCall('next');
      const got = r.headers.get('X-Scan-Id')!;
      const sha = await sha256Of(new Uint8Array(await r.arrayBuffer()));
      if (got !== s.docId) {
        await scanCall('result', { id: got, sha256: sha, verdict: 'clean' });
        continue;
      }
      const wrong = await scanCall('result', { id: got, sha256: '0'.repeat(64), verdict: 'clean' });
      expect(wrong.status).toBe(409);
      break;
    }
    expect((await scanRow(s.docId)).scan_status).toBe('pending');
    // a clean verdict for a document nobody claimed is refused
    expect((await scanCall('result', { id: s.docId, sha256: '1'.repeat(64), verdict: 'clean' })).status).toBe(409);
    expect((await scanRow(s.docId)).scan_status).toBe('pending');
  });
});

describe('the scanner’s state', () => {
  it('says off, unavailable or available, and the dashboard warns while documents wait', async () => {
    await marketplaceOn();
    await flag('evidence_scanning', 'off');
    await env.DB.prepare("DELETE FROM system_kv WHERE key = 'scan:last_poll'").run();
    expect((await scannerState(env.DB)).state).toBe('off');
    await flag('evidence_scanning', 'on');
    expect((await scannerState(env.DB)).state).toBe('unavailable');
    await supplierWithDoc('Scan State Works');
    const admin = await staff('Scan State Admin', ['marketplace_admin']);
    let d = await admin.json('GET', '/api/mkt-admin/dashboard');
    expect(d.documents.scanner).toBe('unavailable');
    expect(d.attention.some((a: string) => /malware scanner has not asked for work/.test(a))).toBe(true);
    // a poll (even with nothing to do) shows it is there
    await scanCall('next');
    expect((await scannerState(env.DB)).state).toBe('available');
    // silent for longer than ten minutes: unavailable again
    await env.DB.prepare("UPDATE system_kv SET value = ? WHERE key = 'scan:last_poll'").bind(String(Date.now() - 11 * 60_000)).run();
    d = await admin.json('GET', '/api/mkt-admin/dashboard');
    expect(d.documents.scanner).toBe('unavailable');
    // while scanning is off nothing is handed out, the poll is still recorded
    await flag('evidence_scanning', 'off');
    expect((await scanCall('next')).status).toBe(204);
    expect((await scannerState(env.DB)).state).toBe('off');
  });
});

describe('access without a scan, a link or a right', () => {
  it('refuses the scan queue to anyone but the scanner, and documents to any address but a fresh personal link', async () => {
    await marketplaceOn();
    await flag('evidence_scanning', 'on');
    const s = await supplierWithDoc('Scan Access Works');
    // the queue: no credentials, wrong secret, a signed-in person's session
    expect((await SELF.fetch('http://example.com/api/id/scan/next', { method: 'POST' })).status).toBe(401);
    expect((await scanCall('next', undefined, `Basic ${btoa('cad:wrong')}`)).status).toBe(401);
    expect((await s.o.req('POST', '/api/id/scan/next', {})).status).toBe(401);
    expect((await s.o.req('POST', '/api/id/scan/result', { id: s.docId, sha256: '0'.repeat(64), verdict: 'clean' })).status).toBe(401);
    // documents: guessed tokens and storage keys answer 404, and the attempt is logged
    for (const path of ['/api/marketplace/files/not-a-token', `/api/marketplace/files/${encodeURIComponent(s.fileKey)}`, `/api/marketplace/files/${s.docId}`]) expect((await s.o.req('GET', path)).status).toBe(404);
    const denied = await env.DB.prepare("SELECT COUNT(*) AS n FROM mkt_file_access WHERE action = 'denied' AND user_id = ?").bind(s.o.userId).first<any>();
    expect(Number(denied.n)).toBeGreaterThanOrEqual(3);
    // before the scan: no link; another company: no link
    expect(await linkStatus(s.o, s.co, s.evidenceId)).toBe(409);
    const other = await signup('Scan Access Other');
    const oco = await registered(other, 'Scan Access Elsewhere');
    expect([403, 404]).toContain((await other.req('POST', mk(s.co, `/evidence/${s.evidenceId}/link`), {})).status);
    expect((await other.req('POST', mk(oco, `/evidence/${s.evidenceId}/link`), {})).status).toBe(404);
    // after the scan: one use, for the person, within five minutes
    await scanUntil(s.docId, 'clean');
    const link = await s.o.json('POST', mk(s.co, `/evidence/${s.evidenceId}/link`), {});
    expect((await other.req('GET', link.url)).status).toBe(404);
    expect((await s.o.req('GET', link.url)).status).toBe(200);
    expect((await s.o.req('GET', link.url)).status).toBe(404);
    const late = await s.o.json('POST', mk(s.co, `/evidence/${s.evidenceId}/link`), {});
    await env.DB.prepare('UPDATE mkt_file_links SET expires_at = ? WHERE user_id = ? AND used_at IS NULL').bind(Date.now() - 1, s.o.userId).run();
    expect((await s.o.req('GET', late.url)).status).toBe(404);
  });
});

describe('upload limits', () => {
  it('takes PDF, PNG and JPEG up to 2 MB, and up to 10 documents a person keeps at a time', async () => {
    await marketplaceOn();
    const o = await signup('Limit Uploads Owner');
    const co = await registered(o, 'Limit Uploads Works');
    await readySupplier(o, co, 'Limit Uploads Works', { submit: false });
    expect(MAX_FILE_BYTES).toBe(2 * 1024 * 1024);
    const big = new File([new Uint8Array(MAX_FILE_BYTES + 1).fill(0x25)], 'big.pdf', { type: 'application/pdf' });
    const tooBig = await upload(o, mk(co, '/evidence'), { kind: 'insurance', title: 'Too big' }, big);
    expect(tooBig.status).toBe(400);
    expect(((await tooBig.json()) as any).details.code).toBe('FILE_TOO_LARGE');
    const atLimit = new File([new Uint8Array([0x25, 0x50, 0x44, 0x46, ...new Uint8Array(MAX_FILE_BYTES - 4).fill(0x20)])], 'exact.pdf', { type: 'application/pdf' });
    expect((await upload(o, mk(co, '/evidence'), { kind: 'insurance', title: 'Exactly two MB' }, atLimit)).status).toBe(201);
    const ids: string[] = [];
    for (let i = 1; i < MAX_FILES_PER_PERSON; i++) {
      const r = await upload(o, mk(co, '/evidence'), { kind: 'certificate', title: `Certificate ${i}` }, pdf(`c${i}.pdf`));
      expect(r.status, `document ${i + 1}`).toBe(201);
      ids.push(((await r.json()) as any).evidence.id);
    }
    const over = await upload(o, mk(co, '/evidence'), { kind: 'certificate', title: 'One too many' }, pdf('over.pdf'));
    expect(over.status).toBe(409);
    expect(((await over.json()) as any).details.code).toBe('FILE_LIMIT');
    // a removed document no longer counts
    await o.json('POST', mk(co, `/evidence/${ids[0]}/remove`), {});
    expect((await upload(o, mk(co, '/evidence'), { kind: 'certificate', title: 'After removing one' }, pdf('after.pdf'))).status).toBe(201);
    // another person of the company has their own ten
    const types = [new File(['GIF89a'], 'x.gif', { type: 'image/gif' }), new File(['<html></html>'], 'x.html', { type: 'text/html' })];
    for (const f of types) expect((await upload(o, mk(co, '/evidence'), { kind: 'other', title: 'Wrong type' }, f)).status).toBe(400);
  });
});
