import { env } from 'cloudflare:test';
import { expect, it } from 'vitest';
import { strFromU8, unzipSync } from 'fflate';
import { addMember, createBoard, signup } from './helpers';

it('limits every private export to the named platform administrator and keeps it out of shared history', async () => {
  const kevin = await signup('Kevin', 'kevin@kevos.com');
  const other = await signup('Other admin');
  const { board } = await createBoard(kevin, 'Plant improvements');
  await addMember(kevin, other, 'admin');
  const path = '/api/boards/' + board.id + '/reports/alg-executive';
  const params = { period: { mode: 'month', month: '2025-03' }, timezone: 'Australia/Sydney', commentary: { decisions: 'Approve the inspection' } };
  expect((await kevin.req('POST', path, { ...params, format: 'html' })).status).toBe(404);
  for (const user of [kevin, other]) {
    await env.DB.prepare("INSERT INTO platform_admins(user_id, role, granted_by, granted_at) VALUES (?, 'admin', 'test', ?)").bind(user.userId, Date.now()).run();
  }
  for (const format of ['html', 'docx', 'pdf', 'xlsx', 'csv']) {
    expect((await other.req('POST', path, { ...params, format })).status).toBe(404);
    const response = await kevin.req('POST', path, { ...params, format });
    expect(response.status).toBe(200);
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (format === 'docx') {
      const files = unzipSync(bytes);
      expect(strFromU8(files['word/document.xml'])).toContain('Approve the inspection');
      expect(Object.keys(files).some(k => k.endsWith('.png'))).toBe(true);
    }
    if (format === 'html') expect(strFromU8(bytes)).toContain('CEO and Executive Team');
    if (format === 'pdf') expect(strFromU8(bytes.slice(0, 5))).toBe('%PDF-');
  }
  expect((await kevin.req('POST', path, { ...params, format: 'pdf', period: { mode: 'range', start: '2025-01-01', end: '2025-01-31' } })).status).toBe(200);
  expect((await kevin.json('GET', '/api/boards/' + board.id + '/reports')).reports).toEqual([]);
});
