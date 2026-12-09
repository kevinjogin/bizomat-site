import { executiveExport } from '../src/worker/services/reports/alg';
import type { ReportData } from '../src/worker/services/reports/build';
import { PDFDocument } from 'pdf-lib';
import { completedDay, taskStatusBackground } from '../src/client/board/completion';
import { buildAlgDelivery, displayAmounts } from '../src/worker/services/reports/alg-delivery';
import type { ItemDTO, ColumnDTO } from '../src/shared/types';
import { env } from 'cloudflare:test';
import { beforeAll, expect, it } from 'vitest';
import { strFromU8, unzipSync } from 'fflate';
import { addMember, createBoard, signup, type Client } from './helpers';

let kevin: Client;
beforeAll(async () => { kevin = await signup('Kevin', 'kevin@kevos.com'); });

it('limits every private export to the named platform administrator and keeps it out of shared history', async () => {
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
    financeAllowed: true, statusAt: () => 'in_progress' as const,
    valueAt: (_item: ItemDTO, id: string, at: number) => id === 'paid' ? (at < 10 ? '100.15' : '125.55') : id === 'usd' ? (at < 10 ? 20 : 15) : 200,
  };
  const delivery = buildAlgDelivery(input);
  expect(delivery.rows).toHaveLength(2);
  expect(delivery.rows.every(row => row.section === 'priorities')).toBe(true);
  expect(delivery.rows.some(row => row.status === 'Blocked')).toBe(true);
  expect(displayAmounts(delivery.actual)).toBe('AUD 25.40 / -USD 5.00');
  expect(displayAmounts(delivery.actualByGroup.get('g')!)).toBe(displayAmounts(delivery.actual));
  expect(displayAmounts(delivery.forecast)).toBe('AUD 74.45');
  expect(buildAlgDelivery({ ...input, financeAllowed: false }).actual.size).toBe(0);
  expect(buildAlgDelivery({ ...input, statusAt: () => 'done' }).forecast.size).toBe(0);
});

it('lists every task on a long report and keeps scheduled dates out of priorities', async () => {
  const delivered = Array.from({ length: 100 }, (_, i) => ({
    name: 'Completed task ' + (i + 1), status: 'Completed', group: 'Tooling and Fixtures', groupId: 'tooling', section: 'delivery' as const, actual: new Map<string, bigint>(),
  }));
  const priorities = { ...delivered[0], name: 'Finish guard: install — brackets', status: 'In progress', section: 'priorities' as const };
  const upcoming = { ...delivered[0], name: 'Order spares', group: 'Production Support', groupId: 'production', status: 'To do', section: 'upcoming' as const };
  const report = {
    meta: { projectName: 'Plant improvements', period: { label: 'November 2026' } },
    overview: { completed: 100, total: 102, percent: 98, blocked: 0, overdue: 0, hasStatusColumn: true },
    summary: { status: { label: 'On track' }, commentary: {} },
    algDelivery: { rows: [...delivered, priorities, upcoming], actual: new Map([['AUD', 1254000n]]), forecast: new Map(), actualByGroup: new Map([['tooling', new Map([['AUD', 1254000n]])]]) },
    next: { planned: [{ name: priorities.name, due: '2026-12-15' }] },
  } as unknown as ReportData;
  const html = strFromU8(await executiveExport(report, 'html'));
  for (const item of delivered) expect(html).toContain(item.name + ' (Completed');
  expect(html).toContain('<h2>Tooling and Fixtures</h2><h3>Delivery highlights</h3>');
  expect(html).toContain('Next period priorities</h3><ul><li>Finish guard install brackets');
  expect(html).toContain('Category cost</h3><ul><li>Recorded in period AUD 125.40');
  expect(html).toContain('<h2>Production Support</h2><h3>Upcoming forecast</h3><ul><li>Order spares');
  expect(html).not.toContain('2026-12-15');
  const docx = unzipSync(await executiveExport(report, 'docx'));
  expect(strFromU8(docx['word/document.xml'])).toContain('Completed task 100');
  const pdf = await PDFDocument.load(await executiveExport(report, 'pdf'));
  expect(pdf.getPageCount()).toBeGreaterThan(2);
  expect(pdf.getPages().every(page => page.getHeight() > page.getWidth())).toBe(true);
});

it('records completion and excludes cancelled tasks and their subtasks from ALG totals and exports', async () => {
  const owner = kevin;
  await env.DB.prepare("INSERT OR IGNORE INTO platform_admins(user_id, role, granted_by, granted_at) VALUES (?, 'admin', 'test', ?)").bind(owner.userId, Date.now()).run();
  const { board, columns } = await createBoard(owner, 'Cancelled work', { templateId: 'project-plan', withSampleItems: false });
  const status = columns.find((column: ColumnDTO) => column.type === 'status') as ColumnDTO;
  await env.DB.prepare('UPDATE columns SET settings_json = ? WHERE id = ?').bind(JSON.stringify({
    labels: [{ id: 'working', label: 'In progress', color: '#f5a524' }, { id: 'done', label: 'Done', color: '#00a36c', done: true }],
  }), status.id).run();

  const create = (name: string, id: string, parentItemId?: string) =>
    owner.json<ItemDTO>('POST', '/api/boards/' + board.id + '/items', { name, parentItemId, values: { [status.id]: id } });
  const retained = await create('Delivered guard', 'done');
  const cancelled = await create('Cancelled fixture', 'done');
  await create('Removed fixture subtask', 'working', cancelled.id);
  expect(retained.completedAt).toEqual(expect.any(Number));
  const updated = await owner.json<ItemDTO>('PATCH', '/api/items/' + cancelled.id, { values: { [status.id]: 'cancelled' } });
  expect(updated.completedAt).toBeNull();

  const today = completedDay(retained, 'Australia/Sydney')!;
  const response = await owner.req('POST', '/api/boards/' + board.id + '/reports/alg-executive', {
    format: 'html', timezone: 'Australia/Sydney', period: { mode: 'range', start: today, end: today },
  });
  const report = await response.text();
  expect(response.status).toBe(200);
  expect(report).toContain('Delivered guard');
  expect(report).toContain('1 of 1');
  expect(report).not.toContain('Cancelled fixture');
  expect(report).not.toContain('Removed fixture subtask');
});

it('uses subtask status colours to draw the parent status gradient', () => {
  const column: ColumnDTO = { id: 'status', boardId: 'board', title: 'Status', type: 'status', position: 0, width: 150, hidden: false, required: false, description: '', settings: { labels: [
    { id: 'done', label: 'Done', color: '#00a36c' },
    { id: 'working', label: 'In progress', color: '#f5a524' },
  ] } };
  const parent: ItemDTO = {
    id: 'parent', boardId: 'board', groupId: 'group', parentItemId: null, name: 'Parent', description: '', position: 0,
    values: { status: 'working' }, createdBy: 'test', createdAt: 0, updatedAt: 0, completedAt: null, archivedAt: null,
  };
  const children = [
    { ...parent, id: 'done', parentItemId: parent.id, values: { status: 'done' } },
    { ...parent, id: 'working', parentItemId: parent.id },
    { ...parent, id: 'not-started', parentItemId: parent.id, values: {} },
  ];
  const gradient = taskStatusBackground(parent, column, children);
  expect(gradient).toMatch(/^linear-gradient/);
  for (const colour of ['#00a36c', '#f5a524', '#94a3b8']) expect(gradient).toContain(colour);
  expect(taskStatusBackground({ ...parent, values: { status: 'cancelled' } }, column, children)).toBe('#475569');
});
