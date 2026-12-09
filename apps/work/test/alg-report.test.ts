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
  const item: ItemDTO = {
    id: 'a', name: 'Guard installation', boardId: 'board', groupId: 'g', parentItemId: null,
    description: '', position: 0, createdBy: 'test', createdAt: 1, updatedAt: 1, completedAt: null, archivedAt: null,
    values: { paid: '125.55', price: 200, usd: 15 },
  };
  const columns = [
    ['paid', 'actual_cost', 'AUD'], ['price', 'estimated_cost', 'AUD'], ['usd', 'actual_cost', 'USD'],
  ].map(([id, financeRole, currency]) => ({ id, boardId: 'board', title: id, type: 'currency', settings: { financeRole, currency }, position: 0, width: 120, hidden: false, required: false, description: '' }) satisfies ColumnDTO);
  const input = {
    items: [item, { ...item, id: 'sub', parentItemId: 'a' }], columns, boardCurrency: 'AUD', workspaceCurrency: 'AUD',
    start: 10, end: 20, generatedAt: 30, completed: new Set<string>(),
    financeAllowed: true, statusAt: () => 'in_progress' as const,
    valueAt: (_item: ItemDTO, id: string, at: number) => id === 'paid' ? (at < 10 ? '100.15' : '125.55') : id === 'usd' ? (at < 10 ? 20 : 15) : 200,
  };
  const delivery = buildAlgDelivery(input);
  expect(delivery.rows).toHaveLength(2);
  expect(delivery.rows.every(row => row.bucket === 'forecast')).toBe(true);
  expect(displayAmounts(delivery.actual)).toBe('AUD 25.40 / -USD 5.00');
  expect(displayAmounts(delivery.categoryTotals.forecast.get('Activities')!.actual)).toBe(displayAmounts(delivery.actual));
  expect(displayAmounts(delivery.forecast)).toBe('AUD 74.45');
  expect(buildAlgDelivery({ ...input, financeAllowed: false }).actual.size).toBe(0);
  expect(buildAlgDelivery({ ...input, statusAt: () => 'done' }).forecast.size).toBe(0);
});

it('lists every task on a long report and keeps scheduled dates out of priorities', async () => {
  const delivered = Array.from({ length: 100 }, (_, i) => ({
    name: 'Completed task ' + (i + 1), bucket: 'completed', category: 'Tooling and Fixtures', actual: new Map<string, bigint>(), actualToDate: new Map<string, bigint>(), price: new Map<string, bigint>(),
  }));
  const priorities = {
    ...delivered[0], name: 'Adjust guard: install — brackets', bucket: 'forecast',
    actual: new Map([['AUD', 0n]]), actualToDate: new Map([['AUD', 4200000n]]),
  };
  const upcoming = { ...delivered[0], name: 'Order spares', category: 'Production Support', bucket: 'forecast' };
  const report = {
    meta: { projectName: 'Plant improvements', generatedAt: Date.UTC(2026, 11, 9), period: { label: 'November 2026', timezone: 'Australia/Sydney' } },
    overview: { completed: 100, total: 102, percent: 98, blocked: 0, overdue: 0, hasStatusColumn: true },
    summary: { status: { label: 'On track' }, commentary: {} },
    algDelivery: { rows: [priorities, ...delivered, upcoming], actual: new Map([['AUD', 1254000n]]), forecast: new Map(), categoryTotals: { completed: new Map([['Tooling and Fixtures', { actual: new Map([['AUD', 1254000n]]), prices: new Map() }]]), forecast: new Map() }, completedPrices: new Map(), openPrices: new Map() },
    next: { planned: [{ name: priorities.name, due: '2026-12-15' }] },
  } as unknown as ReportData;
  const html = strFromU8(await executiveExport(report, 'html'));
  for (const item of delivered) expect(html).toContain('<td>' + item.name + '</td><td>Not recorded</td>');
  expect(html).toContain('<h4>Tooling and Fixtures</h4><table');
  expect(html).toContain('<td>Adjust guard install brackets</td><td>Actual to date AUD 420.00</td>');
  expect(html).toContain('Category actual cost AUD 125.40');
  expect(html).toContain('<h4>Production Support</h4><table');
  expect(html).toContain('<td>Order spares</td><td>Not recorded</td>');
  expect(html).not.toMatch(/<h[23]>(Delivery highlights|Next period priorities|Upcoming forecast)<\/h[23]>/);
  expect(html).not.toContain('2026-12-15');
  const docx = unzipSync(await executiveExport(report, 'docx'));
  expect(strFromU8(docx['word/document.xml'])).toContain('Completed task 100');
  const pdf = await PDFDocument.load(await executiveExport(report, 'pdf'));
  expect(pdf.getPageCount()).toBeGreaterThan(2);
  expect(pdf.getPages().every(page => page.getHeight() > page.getWidth())).toBe(true);
});

it('keeps November completions and forecasts current open work using its own category and entered prices', () => {
  const start = Date.UTC(2026, 10, 1);
  const end = Date.UTC(2026, 11, 1) - 1;
  const generatedAt = Date.UTC(2026, 11, 9);
  const fields = { boardId: 'board', position: 0, width: 120, hidden: false, required: false, description: '' };
  const category: ColumnDTO = { ...fields, id: 'category', title: 'Category', type: 'text', settings: {} };
  const price: ColumnDTO = { ...fields, id: 'price', title: 'Price', type: 'currency', settings: { currency: 'AUD' } };
  const item: ItemDTO = {
    id: 'nov', name: 'November project', boardId: 'board', groupId: 'g', parentItemId: null,
    description: '', position: 0, createdBy: 'test', createdAt: start - 7, updatedAt: start + 7,
    completedAt: start + 7, archivedAt: null, values: { category: 'Plant', price: 800 },
  };
  const items = [
    item,
    { ...item, id: 'nov-child', parentItemId: item.id, name: 'November subtask', values: { price: 200 } },
    { ...item, id: 'old', name: 'Earlier completion', completedAt: start - 1 },
    { ...item, id: 'working', parentItemId: item.id, name: 'Open subtask', completedAt: null, values: { category: 'Tooling', price: 600 } },
    { ...item, id: 'todo', name: 'December task', createdAt: end + 5, completedAt: null, values: { category: 'Planning' } },
  ];
  const delivery = buildAlgDelivery({
    items, columns: [category, price], categoryColumn: category, boardCurrency: 'AUD', workspaceCurrency: null,
    start, end, generatedAt, completed: new Set(), financeAllowed: true,
    statusAt: task => task.completedAt ? 'done' : task.id === 'working' ? 'in_progress' : 'not_started',
    valueAt: (task, column) => task.values[column],
  });
  expect(delivery.rows.map(({ name, bucket, category: label }) => [name, bucket, label])).toEqual([
    ['November project', 'completed', 'Plant'],
    ['November subtask', 'completed', 'Plant'],
    ['December task', 'forecast', 'Planning'],
    ['Open subtask', 'forecast', 'Tooling'],
  ]);
  expect(displayAmounts(delivery.completedPrices)).toBe('AUD 200.00');
  expect(displayAmounts(delivery.openPrices)).toBe('AUD 600.00');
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
  expect(report).toContain('<h3>Completed work</h3>');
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

it('uses the current category and unassigned finance price without using the board group', async () => {
  const owner = kevin;
  await env.DB.prepare("INSERT OR IGNORE INTO platform_admins(user_id, role, granted_by, granted_at) VALUES (?, 'admin', 'test', ?)").bind(owner.userId, Date.now()).run();
  const { board, columns, groups } = await createBoard(owner, 'ALG category and price');
  const base = '/api/boards/' + board.id;
  const category = await owner.json<ColumnDTO>('POST', base + '/columns', { title: 'Category', type: 'dropdown', settings: {
    options: [{ id: 'tools', label: 'Tooling', color: '#5b5bd6' }, { id: 'plant', label: 'Equipment', color: '#5b5bd6' }],
  } });
  const price = await owner.json<ColumnDTO>('POST', base + '/columns', { title: 'Price', type: 'currency', settings: { currency: 'AUD' } });
  const done = columns.find((column: ColumnDTO) => column.type === 'status') as ColumnDTO;
  const groupId = groups[0].id;
  const delivered = await owner.json<ItemDTO>('POST', base + '/items', { name: 'Delivered bracket', groupId, values: { [category.id]: ['tools'], [price.id]: 420, [done.id]: 'done' } });
  await owner.json('POST', base + '/items', { name: 'Upcoming repair', groupId, values: { [category.id]: ['tools'], [price.id]: 100, [done.id]: 'todo' } });
  await owner.json('POST', base + '/items', { name: 'General support', groupId, values: { [done.id]: 'todo' } });
  await owner.json('PATCH', '/api/items/' + delivered.id, { values: { [category.id]: ['plant'] } });

  const today = completedDay(delivered, 'Australia/Sydney')!;
  const response = await owner.req('POST', base + '/reports/alg-executive', {
    period: { mode: 'range', start: today, end: today }, timezone: 'Australia/Sydney', format: 'html',
  });
  const html = await response.text();
  expect(response.status).toBe(200);
  const compactHtml = html.slice(html.indexOf('<small>EXECUTIVE REPORT'));
  expect(compactHtml).toContain('<h2>Activities</h2>');
  expect(compactHtml).toContain('<h4>Activities</h4><table');
  expect(compactHtml).not.toContain('Uncategorised');
  expect(compactHtml).toContain('<h4>Equipment</h4><table');
  expect(compactHtml).toContain('<h4>Tooling</h4><table');
  expect(compactHtml).not.toContain('<h4>' + groups[0].name + '</h4>');
  expect(compactHtml).toContain('<td>Delivered bracket</td><td>Price AUD 420.00</td>');
  expect(compactHtml).toContain('<td>Upcoming repair</td><td>Price AUD 100.00</td>');
  expect(compactHtml).toContain('Recorded prices on completed work AUD 420.00');
  expect(compactHtml).toContain('Recorded prices on open work AUD 100.00');
  expect(compactHtml).toContain('<p>Report date ');
  expect(compactHtml).not.toContain('>Status<');
  expect(compactHtml).toContain('<h3>Forecast</h3>');
});

it('detects the populated category column for the report and groups completed work and forecast separately', async () => {
  const { board, columns, groups } = await createBoard(kevin, 'Daily tasks report');
  const base = '/api/boards/' + board.id;
  await kevin.json('POST', base + '/columns', { title: 'Category', type: 'text' });
  const category = await kevin.json<ColumnDTO>('POST', base + '/columns', { title: 'Task Catagory (s)', type: 'dropdown', settings: {
    options: [
      { id: 'production', label: 'Production', color: '#5b5bd6' },
      { id: 'maintenance', label: 'Maintenance', color: '#5b5bd6' },
      { id: 'projects', label: 'Projects', color: '#5b5bd6' },
    ],
  } });
  const status = columns.find((column: ColumnDTO) => column.type === 'status') as ColumnDTO;
  const add = (name: string, state: string, value: string[], parentItemId?: string) => kevin.json<ItemDTO>('POST', base + '/items', {
    name, groupId: groups[0].id, parentItemId, values: { [status.id]: state, [category.id]: value },
  });
  const parent = await add('Plant repairs', 'working', ['maintenance']);
  const completed = await add('Replaced worn component', 'done', [], parent.id);
  await add('Completed first article', 'done', ['production']);
  const project = await add('Plan new line', 'todo', ['projects']);
  await env.DB.prepare('UPDATE items SET values_json = json_set(values_json, ?, ?) WHERE id = ?')
    .bind(`$."${category.id}"`, 'Projects', project.id).run();
  const day = completedDay(completed, 'Australia/Sydney')!;
  const response = await kevin.req('POST', base + '/reports/alg-executive', {
    period: { mode: 'range', start: day, end: day }, timezone: 'Australia/Sydney', format: 'html',
  });
  const html = await response.text();
  expect(response.status).toBe(200);
  expect(html).toContain('data-alg-category-field="Task Catagory (s)" data-alg-categorised="4" data-alg-task-count="4"');
  const [done, forecast] = html.split('<h3>Forecast</h3>');
  expect(done).toMatch(/<h4>Maintenance<\/h4>[\s\S]*?<td>Replaced worn component<\/td>/);
  expect(done).toMatch(/<h4>Production<\/h4>[\s\S]*?<td>Completed first article<\/td>/);
  expect(forecast).toMatch(/<h4>Projects<\/h4>[\s\S]*?<td>Plan new line<\/td>/);
  expect(html).not.toContain('<h4>Activities</h4>');
});
