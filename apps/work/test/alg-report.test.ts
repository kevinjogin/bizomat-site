import { buildAlgDelivery, displayAmounts } from '../src/worker/services/reports/alg-delivery';
import type { ItemDTO, ColumnDTO } from '../src/shared/types';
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
    if (format === 'html') {
      const html = strFromU8(bytes);
      expect(html).toContain('Prepared by Kevin Jogin &amp; Ranjeet Singh');
      expect(html).toContain('A4 portrait');
      expect(html).toContain('Total cost recorded in period');
      expect(html).not.toMatch(/Confidential|CEO and Executive Team|Data notes|Financial position|Risks and issues/);
    }
    if (format === 'pdf') expect(strFromU8(bytes.slice(0, 5))).toBe('%PDF-');
  }
  expect((await kevin.req('POST', path, { ...params, format: 'pdf', period: { mode: 'range', start: '2025-01-01', end: '2025-01-31' } })).status).toBe(200);
  expect((await kevin.json('GET', '/api/boards/' + board.id + '/reports')).reports).toEqual([]);
});

it('reports period changes and remaining forecasts without mixing currencies or counting subitems twice', () => {
  const item = { id: 'a', name: 'Guard installation', createdAt: 1, groupId: 'g', parentItemId: null } as ItemDTO;
  const columns = [
    ['paid', 'actual_cost', 'AUD'], ['price', 'estimated_cost', 'AUD'], ['usd', 'actual_cost', 'USD'],
  ].map(([id, financeRole, currency]) => ({ id, boardId: 'board', title: id, type: 'currency', settings: { financeRole, currency }, position: 0, width: 120, hidden: false, required: false, description: '' }) satisfies ColumnDTO);
  const input = {
    items: [item, { ...item, id: 'sub', parentItemId: 'a' }], columns, boardCurrency: 'AUD', workspaceCurrency: 'AUD',
    start: 10, end: 20, completed: new Set<string>(), touched: new Set(['a']), groupName: new Map(), issues: new Map([['a','Blocked']]),
    financeAllowed: true, isDone: () => false, milestone: () => false,
    valueAt: (_item: ItemDTO, id: string, at: number) => id === 'paid' ? (at < 10 ? '100.15' : '125.55') : id === 'usd' ? (at < 10 ? 20 : 15) : 200,
  };
  const delivery = buildAlgDelivery(input);
  expect(delivery.rows).toHaveLength(1);
  expect(delivery.rows[0].status).toBe('Blocked');
  expect(displayAmounts(delivery.actual)).toBe('AUD 25.40 / -USD 5.00');
  expect(displayAmounts(delivery.forecast)).toBe('AUD 74.45');
  expect(buildAlgDelivery({ ...input, financeAllowed: false }).actual.size).toBe(0);
  expect(buildAlgDelivery({ ...input, isDone: () => true }).forecast.size).toBe(0);
});
