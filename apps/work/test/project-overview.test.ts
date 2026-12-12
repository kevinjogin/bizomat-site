// A board as a project (routes/project.ts, shared/project.ts, shared/task-import.ts): the overview and scope saved with
// a version so two people never save over each other, milestones as tasks, and tasks imported from an AI assistant's
// answer into groups, with owners, statuses, dates, milestones and subtasks.
import { describe, expect, it } from 'vitest';
import { createBoard, signup } from './helpers';
import { parseTasks, toIsoDate } from '../src/shared/task-import';
import { sanitizeOverview } from '../src/shared/project';
import { richHtml, richPlain, sanitizeRich } from '../src/shared/rich-text';

describe('reading tasks from pasted text', () => {
  it('reads a Markdown table, an outline, CSV and JSON', () => {
    const table = parseTasks(`| Phase | Task | Owner | Start | Due | Milestone | Subtasks |
|---|---|---|---|---|---|---|
| Design | Site survey | Kevin | 2026-12-14 | 16/12/2026 |  | Book access; Take photos |
| Design | **Design approved** | @Alex |  | 18 Dec 2026 | Yes |  |`);
    expect(table.format).toBe('table');
    expect(table.tasks.map((t) => [t.group, t.name, t.owner, t.start, t.due, t.milestone, t.subtasks.length])).toEqual([
      ['Design', 'Site survey', 'Kevin', '2026-12-14', '2026-12-16', false, 2],
      ['Design', 'Design approved', 'Alex', null, '2026-12-18', true, 0],
    ]);
    const outline = parseTasks(`## Phase 1\n1. Kick-off meeting — agree goals (Owner: Kevin, due 2026-12-15)\n   - Send agenda\n2. Milestone: Requirements signed off (2026-12-20)\n\n## Phase 2\n- Build prototype from 2026-12-21 to 2027-01-10 @Sam`);
    expect(outline.format).toBe('outline');
    expect(outline.tasks.map((t) => [t.group, t.name, t.description, t.owner, t.start, t.due, t.milestone, t.subtasks])).toEqual([
      ['Phase 1', 'Kick-off meeting', 'agree goals', 'Kevin', null, '2026-12-15', false, ['Send agenda']],
      ['Phase 1', 'Requirements signed off', '', '', null, '2026-12-20', true, []],
      ['Phase 2', 'Build prototype', '', 'Sam', '2026-12-21', '2027-01-10', false, []],
    ]);
    const csv = parseTasks('Task,Owner,Due date,Type\n"Order parts, long lead",Kevin,20/12/2026,Task\nHandover,Client,2027-02-01,Milestone');
    expect(csv.tasks.map((t) => [t.name, t.due, t.milestone])).toEqual([['Order parts, long lead', '2026-12-20', false], ['Handover', '2027-02-01', true]]);
    const json = parseTasks('{"groups":[{"name":"Build","tasks":[{"title":"Frame","dueDate":"2027-01-05","subtasks":["Cut","Weld"]}]}]}');
    expect(json.tasks.map((t) => [t.group, t.name, t.due, t.subtasks])).toEqual([['Build', 'Frame', '2027-01-05', ['Cut', 'Weld']]]);
    expect(parseTasks('Clean site\nPaint walls').tasks.map((t) => t.name)).toEqual(['Clean site', 'Paint walls']);
    expect(parseTasks('   ').format).toBe('empty');
  });

  it('reads dates as written in Australia and refuses impossible ones', () => {
    expect(toIsoDate('03/02/2027')).toBe('2027-02-03');
    expect(toIsoDate('Feb 3, 2027')).toBe('2027-02-03');
    expect(toIsoDate('31/02/2027')).toBeNull();
    expect(parseTasks('| Task | Due |\n|---|---|\n| A | soon |').warnings.length).toBe(1);
  });

  it('keeps rich text to safe formatting', () => {
    const doc = sanitizeRich({
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Aims' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Bold <b>', marks: [{ type: 'bold' }, { type: 'textStyle' }] }, { type: 'text', text: ' bad link', marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }] }, { type: 'text', text: ' good', marks: [{ type: 'link', attrs: { href: 'https://example.com' } }] }] },
        { type: 'image', attrs: { src: 'https://example.com/x.png' } },
        { type: 'script', content: [{ type: 'text', text: 'x' }] },
        { type: 'taskList', content: [{ type: 'taskItem', attrs: { checked: true }, content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Signed' }] }] }] },
      ],
    })!;
    expect(doc.content.map((n) => n.type)).toEqual(['heading', 'paragraph', 'taskList']);
    expect(doc.content[0].attrs).toEqual({ level: 2 });
    expect(doc.content[1].content![0].marks).toEqual([{ type: 'bold' }]);
    expect(doc.content[1].content![1].marks).toBeUndefined();
    expect(richPlain(doc)).toBe('Aims\nBold <b> bad link good\n[x] Signed');
    const html = richHtml(doc);
    expect(html).toContain('<strong>Bold &lt;b&gt;</strong>');
    expect(html).toContain('<a href="https://example.com/" rel="noopener noreferrer nofollow"> good</a>');
    expect(html).not.toContain('javascript');
    // text written before rich text reads as paragraphs and bullets; empty text is nothing
    expect(richPlain(sanitizeRich('First line\n\n- one\n- two'))).toBe('First line\n- one\n- two');
    expect(sanitizeRich('   ')).toBeNull();
    expect(sanitizeRich({ type: 'doc', content: [{ type: 'paragraph' }] })).toBeNull();
  });

  it('keeps the overview to its shape and limits', () => {
    const o = sanitizeOverview({ health: 'bad', startDate: '2026-13-40', team: [{ name: '' }, { name: 'Jo', role: 'Engineer' }], scope: [{ text: 'x', status: 'agreed' }, { text: '' }], extra: 1 });
    expect(o.health).toBe('not_started');
    expect(o.startDate).toBeNull();
    expect(o.team.map((t) => t.name)).toEqual(['Jo']);
    expect(o.scope.map((s) => s.status)).toEqual(['agreed']);
    expect('extra' in o).toBe(false);
  });
});

describe('a board as a project', () => {
  it('saves the overview and scope with a version, never over someone else’s save', async () => {
    const c = await signup('Kevin Planner');
    const b = await createBoard(c);
    const empty = await c.json('GET', `/api/boards/${b.board.id}/overview`);
    expect(empty.version).toBe(0);
    expect(empty.canEdit).toBe(true);
    const saved = await c.json('PATCH', `/api/boards/${b.board.id}/overview`, {
      version: 0,
      overview: { summary: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Upgrade the pump station', marks: [{ type: 'bold' }] }] }] }, client: 'Riverside Water', clientCoordinator: { name: 'Alex', email: 'alex@example.com' }, managerId: c.userId, health: 'on_track', team: [{ userId: c.userId, name: 'Kevin Planner', role: 'PM' }, { name: 'Jo Chen', role: 'Client engineer' }], scope: [{ id: 's1', text: 'Two pumps', status: 'agreed' }, { id: 's2', text: 'SCADA link', status: 'not_agreed', changedBy: 'someone-else' }] },
    });
    expect(saved.version).toBe(1);
    expect(saved.overview.client).toBe('Riverside Water');
    expect(saved.overview.summary.content[0].content[0]).toEqual({ type: 'text', text: 'Upgrade the pump station', marks: [{ type: 'bold' }] });
    expect(richPlain(saved.overview.scope[1].text)).toBe('SCADA link');
    // who set a scope item's status comes from the session, never the request
    expect(saved.overview.scope.map((s: any) => s.changedBy)).toEqual([c.userId, c.userId]);
    // a save made from an older version is refused
    expect((await c.req('PATCH', `/api/boards/${b.board.id}/overview`, { version: 0, overview: { summary: 'Mine' } })).status).toBe(409);
    // the manager must be in the workspace
    const other = await signup('Outsider');
    expect((await c.req('PATCH', `/api/boards/${b.board.id}/overview`, { version: 1, overview: { ...saved.overview, managerId: other.userId } })).status).toBe(400);
    // someone outside the workspace cannot read or change it
    expect((await other.req('GET', `/api/boards/${b.board.id}/overview`)).status).toBe(404);
    expect((await other.req('PATCH', `/api/boards/${b.board.id}/overview`, { version: 1, overview: {} })).status).toBe(404);
  });

  it('adds milestones, marks tasks as milestones and imports tasks', async () => {
    const c = await signup('Kevin Planner');
    const b = await createBoard(c);
    const [person, status, due] = b.columns;
    const ms = await c.json('POST', `/api/boards/${b.board.id}/milestones`, { name: 'Design approved', date: '2026-12-20', groupId: b.groups[0].id });
    let p = await c.json('GET', `/api/boards/${b.board.id}/overview`);
    expect(p.milestones).toEqual([expect.objectContaining({ itemId: ms.id, name: 'Design approved', date: '2026-12-20', done: false })]);
    const task = await c.json('POST', `/api/boards/${b.board.id}/items`, { name: 'Handover', values: { [due.id]: '2027-02-15' } });
    await c.json('POST', `/api/items/${task.id}/milestone`, { milestone: true });
    await c.json('POST', `/api/items/${ms.id}/milestone`, { milestone: false });
    p = await c.json('GET', `/api/boards/${b.board.id}/overview`);
    expect(p.milestones.map((m: any) => [m.name, m.date])).toEqual([['Handover', '2027-02-15']]);

    const res = await c.json('POST', `/api/boards/${b.board.id}/import`, {
      tasks: [
        { name: 'Site survey', group: 'Design work', owner: 'Kevin Planner', status: 'Done', due: '2026-12-16', subtasks: ['Book access', 'Take photos'] },
        { name: 'Install pumps', group: 'design WORK', owner: 'Nobody Known', status: 'Half way' },
        { name: 'Commissioning', group: 'Commissioning', milestone: true, due: '2027-02-10' },
      ],
    });
    expect(res).toMatchObject({ tasks: 3, subtasks: 2, milestones: 1, groups: ['Design work', 'Commissioning'] });
    expect(res.notes.join(' ')).toContain('Nobody Known');
    expect(res.notes.join(' ')).toContain('Half way');
    const bundle = await c.json('GET', `/api/boards/${b.board.id}`);
    const survey = bundle.items.find((i: any) => i.name === 'Site survey');
    expect(survey.values[person.id]).toBe(c.userId);
    expect(survey.values[status.id]).toBe('done');
    expect(survey.values[due.id]).toBe('2026-12-16');
    expect(bundle.items.filter((i: any) => i.parentItemId === survey.id).map((i: any) => i.name).sort()).toEqual(['Book access', 'Take photos']);
    const design = bundle.groups.find((g: any) => g.name === 'Design work');
    expect(bundle.items.find((i: any) => i.name === 'Install pumps').groupId).toBe(design.id);
    p = await c.json('GET', `/api/boards/${b.board.id}/overview`);
    expect(p.milestones.map((m: any) => m.name)).toEqual(['Commissioning', 'Handover']);
    expect(p.stats.done).toBeGreaterThanOrEqual(1);
    // nothing is made from an empty list, or by someone outside the workspace
    expect((await c.req('POST', `/api/boards/${b.board.id}/import`, { tasks: [] })).status).toBe(400);
    const other = await signup('Outsider');
    expect((await other.req('POST', `/api/boards/${b.board.id}/import`, { tasks: [{ name: 'x' }] })).status).toBe(404);
  });

  it('puts the Overview, flagged milestones and the project’s documents into the project report', async () => {
    const c = await signup('Kevin Planner');
    const b = await createBoard(c, 'Pump station upgrade');
    // a fresh project says its Overview is not filled in yet
    const blank = await c.json('POST', `/api/boards/${b.board.id}/reports/preview`, { type: 'inception', timezone: 'UTC' });
    expect(blank.report.project.recorded).toBe(false);
    expect(blank.html).toContain('has not been filled in yet');

    await c.json('PATCH', `/api/boards/${b.board.id}/overview`, {
      version: 0,
      overview: {
        summary: 'Replace the two duty pumps.', goal: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Cut energy use by a quarter.', marks: [{ type: 'bold' }] }] }] }, client: 'Riverside Water', clientCoordinator: { name: 'Alex Morgan', role: 'Site manager', email: 'alex@example.com' },
        managerId: c.userId, health: 'at_risk', targetDate: '2027-02-15', reference: 'PO 45821', fields: [{ label: 'Contract type', value: 'Fixed price' }],
        team: [{ userId: c.userId, name: 'Kevin Planner', role: 'Project manager' }, { name: 'Jo Chen', role: 'Client engineer' }],
        scope: [{ id: 's1', text: 'Two variable-speed pumps', status: 'agreed', note: 'At kick-off' }, { id: 's2', text: 'SCADA link', status: 'not_agreed' }],
      },
    });
    const ms = await c.json('POST', `/api/boards/${b.board.id}/milestones`, { name: 'Design approved', date: '2026-12-20' });
    await c.json('POST', `/api/workspaces/${c.workspaceId}/documents`, { title: 'Meeting notes', boardId: b.board.id });
    await c.json('POST', `/api/workspaces/${c.workspaceId}/documents`, { title: 'Private note', boardId: b.board.id, visibility: 'private' });

    const { report, html } = await c.json('POST', `/api/boards/${b.board.id}/reports/preview`, { type: 'inception', timezone: 'UTC' });
    expect(report.project).toMatchObject({ recorded: true, client: 'Riverside Water', manager: 'Kevin Planner', healthLabel: 'At risk', targetDate: '2027-02-15', reference: 'PO 45821' });
    expect(report.project.team.map((t: any) => [t.name, t.inWorkspace])).toEqual([['Kevin Planner', true], ['Jo Chen', false]]);
    expect(report.project.scope.agreed.map((s: any) => [richPlain(s.text), s.by])).toEqual([['Two variable-speed pumps', 'Kevin Planner']]);
    expect(report.project.scope.notAgreed.map((s: any) => richPlain(s.text))).toEqual(['SCADA link']);
    // only documents everyone in the workspace may open
    expect(report.project.documents.map((d: any) => d.title)).toEqual(['Meeting notes']);
    // a task marked as a milestone is a milestone in the report
    expect(report.overview.milestones.map((m: any) => m.itemId ?? m.id)).toContain(ms.id);
    for (const text of ['Project summary', 'Replace the two duty pumps.', 'Cut energy use by a quarter.', 'Alex Morgan, Site manager', 'Contract type', 'Fixed price', 'Jo Chen', 'Scope agreed (1)', 'Scope not agreed (1)', 'Meeting notes', 'Riverside Water']) expect(html).toContain(text);
    expect(html).not.toContain('Private note');
    expect(html).toContain('<strong>Cut energy use by a quarter.</strong>');

    // the saved report keeps it in every format
    const saved = await c.json('POST', `/api/boards/${b.board.id}/reports`, { type: 'inception', timezone: 'UTC' });
    for (const f of ['pdf', 'xlsx', 'html']) expect((await c.req('GET', `/api/reports/${saved.id}/download/${f}`)).status).toBe(200);
    const page = await (await c.req('GET', `/api/reports/${saved.id}/download/html`)).text();
    expect(page).toContain('SCADA link');
  });
});
