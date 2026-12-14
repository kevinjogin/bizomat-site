// A board as a project (routes/project.ts, shared/project.ts, shared/task-import.ts): the overview and scope saved with
// a version so two people never save over each other, milestones as tasks, and tasks imported from an AI assistant's
// answer into groups, with owners, statuses, dates, milestones and subtasks.
import { describe, expect, it } from 'vitest';
import { createBoard, signup } from './helpers';
import { parseTasks, toIsoDate } from '../src/shared/task-import';
import { sanitizeOverview } from '../src/shared/project';
import { richHtml, richPlain, sanitizeRich } from '../src/shared/rich-text';
import { buildRoadmap, monthTicks, weekPos } from '../src/worker/services/reports/roadmap';
import { roadmapSvg } from '../src/worker/services/reports/html';
import { DEFAULT_SECTIONS, REPORT_AUDIENCE, REPORT_TYPE_LABELS, STANDARD_REPORT_TYPES } from '../src/shared/reports';
import { defaultClassification } from '../src/worker/services/reports/build';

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

describe('the project overview dashboard and roadmap in reports', () => {
  const task = (groupId: string, name: string, start: string | null, due: string | null, milestone = false, done = false) => ({
    groupId,
    start,
    row: { id: name, key: null, name, group: groupId, status: '', statusClass: done ? 'done' : 'not_started', owners: [], due, priority: null, progress: null, createdAt: 0, completedAt: null, description: '', overdue: false, milestone } as any,
  });
  const groups = [
    { id: 'g1', name: 'Design', color: '#1f6fd1', archived_at: null },
    { id: 'g2', name: 'Build', color: 'not a colour', archived_at: null },
    { id: 'g3', name: 'Ideas', color: '#64748b', archived_at: null },
    { id: 'g4', name: 'Old', color: '#64748b', archived_at: 1 },
  ];

  it('draws one bar per group from its tasks’ dates and the milestones on their dates, estimating nothing', () => {
    const rm = buildRoadmap({
      groups,
      tasks: [
        task('g1', 'Survey', '2027-01-06', '2027-01-15'),
        task('g1', 'Design approved', null, '2027-01-29', true, true),
        task('g2', 'Fabricate', '2027-02-01', '2027-03-12'),
        task('g2', 'Handover', null, '2027-03-19', true),
        task('g3', 'Someday', null, null),
        task('g3', 'Undated milestone', null, null, true),
        task('g4', 'Archived group task', '2026-01-01', '2026-01-02'),
      ],
      statusDate: '2027-02-10',
      projectStart: '2024-01-01',
      targetFinish: '2035-12-31',
    });
    // Use exact task bounds, including a midweek start, ignoring project-level dates.
    expect([rm.start, rm.end, rm.weeks]).toEqual(['2027-01-06', '2027-03-19', 11]);
    expect(rm.bars.map((b) => [b.group, b.start, b.end, b.tasks, b.done, b.color])).toEqual([
      ['Design', '2027-01-06', '2027-01-29', 2, 1, '#1f6fd1'],
      ['Build', '2027-02-01', '2027-03-19', 2, 0, '#234ed8'],
    ]);
    expect(rm.milestones.map((m) => [m.name, m.date, m.done])).toEqual([['Design approved', '2027-01-29', true], ['Handover', '2027-03-19', false]]);
    expect(rm.unscheduledGroups).toEqual(['Ideas']);
    expect(rm.undatedMilestones).toBe(1);
    expect(weekPos(rm, '2027-01-13')).toBe(1);
    expect(monthTicks(rm).map((t) => t.label)).toEqual(['Jan 2027', 'Feb', 'Mar']);
    const svg = roadmapSvg(rm);
    for (const text of ['HIGH-LEVEL PROJECT ROADMAP', 'Design', 'Build', 'MILESTONES', 'Handover', '2027-01-06', '2027-03-19']) expect(svg).toContain(text);
    expect(svg).not.toContain('Someday');
  });

  it('ignores invalid, reversed, archived and project-only dates and leaves missing endpoints blank', () => {
    const rm = buildRoadmap({ groups, tasks: [
      task('g1', 'Due only', null, '2027-05-02'), task('g1', 'Invalid', null, '2027-02-30'),
      task('g2', 'Reversed', '2027-05-25', '2027-01-01'), task('g4', 'Archived', null, '2027-10-01', true),
    ], statusDate: '2027-02-10', projectStart: '2027-01-01', targetFinish: '2027-12-31' });
    expect([rm.start, rm.end, rm.bars.length]).toEqual(['2027-05-02', '2027-05-02', 1]);
    expect(rm.bars[0].assignedStart).toBeNull();
    expect(rm.milestones).toEqual([]);
  });

  it('says so when nothing has a date', () => {
    const rm = buildRoadmap({ groups, tasks: [task('g1', 'Survey', null, null)], statusDate: '2027-02-10', projectStart: null, targetFinish: null });
    expect([rm.start, rm.bars.length, rm.unscheduledGroups]).toEqual([null, 0, ['Design']]);
    expect(roadmapSvg(rm)).toContain('No task on this board has a date yet');
  });

  it('offers the project overview and roadmap report, drawn from the board in every format', async () => {
    expect(REPORT_TYPE_LABELS.project_overview).toBe('Project overview and roadmap');
    expect(DEFAULT_SECTIONS.project_overview).toEqual(['cover', 'overview', 'dashboard', 'roadmap', 'milestones', 'documents']);
    const c = await signup('Kevin Planner');
    const b = await createBoard(c, 'Creo automation');
    await c.json('PATCH', `/api/boards/${b.board.id}/overview`, {
      version: 0,
      overview: {
        client: 'Example Client',
        targetDate: '2027-06-04',
        scope: [
          { id: 's1', text: 'PDF to Creo models', status: 'agreed' },
          { id: 's2', text: 'Manufacturing drawings', status: 'agreed' },
          { id: 's3', text: 'Commercial agreement', status: 'not_agreed' },
        ],
      },
    });
    await c.json('POST', `/api/boards/${b.board.id}/milestones`, { name: 'Proof of concept', date: '2027-01-29' });
    await c.json('POST', `/api/boards/${b.board.id}/milestones`, { name: 'Final handover', date: '2027-06-04' });
    const { report, html } = await c.json('POST', `/api/boards/${b.board.id}/reports/preview`, { type: 'project_overview', timezone: 'UTC' });
    expect(report.meta.sections).toEqual(['cover', 'overview', 'dashboard', 'roadmap', 'milestones', 'documents']);
    expect(report.roadmap.milestones.map((m: any) => [m.name, m.date])).toEqual([['Proof of concept', '2027-01-29'], ['Final handover', '2027-06-04']]);
    for (const text of ['PROJECT OVERVIEW', 'SCOPE ITEMS', 'AGREED IN PRINCIPLE', 'PENDING AGREEMENT', '66.7% agreed in principle', 'HIGH-LEVEL PROJECT ROADMAP', 'Proof of concept', 'Final handover', 'Example Client']) expect(html).toContain(text);
    const endpoint = `/api/boards/${b.board.id}/reports`;
    const options = { type: 'client', timezone: 'UTC', sections: ['workflow', 'approach'], commentary: { approach: 'BIZOMAT plans <review> with the client.' } };
    const scoped = await c.json('POST', endpoint + '/preview', options);
    expect(scoped.html).toContain('KEVOS® plans &lt;review&gt;');
    expect(scoped.html).toContain('Proof of concept');
    expect(scoped.html).not.toContain('HIGH-LEVEL PROJECT ROADMAP');
    expect(scoped.report.roadmap).toBeUndefined();
    const one = await c.json('POST', endpoint + '/preview', { ...options, sections: ['roadmap'] });
    expect(one.html).toContain('HIGH-LEVEL PROJECT ROADMAP');
    expect(one.html).not.toContain('Our approach');
    const privateReport = await c.json('POST', endpoint, options);
    const csv = await (await c.req('GET', '/api/reports/' + privateReport.id + '/download/csv')).text();
    expect(csv).toContain('Stage,Work,Start,Finish');
    expect(csv).not.toContain('Owners');
    const saved = await c.json('POST', `/api/boards/${b.board.id}/reports`, { type: 'project_overview', timezone: 'UTC' });
    for (const f of ['pdf', 'xlsx', 'html', 'csv']) expect((await c.req('GET', `/api/reports/${saved.id}/download/${f}`)).status).toBe(200);
  });
});

describe('the three standard reports', () => {
  it('defines an internal report, a client report and a company profile for the client', () => {
    expect(STANDARD_REPORT_TYPES.map((t) => REPORT_TYPE_LABELS[t])).toEqual(['Internal report', 'Client report', 'Company profile for the client']);
    expect(DEFAULT_SECTIONS.internal).toEqual(['cover', 'summary', 'overview', 'dashboard', 'roadmap', 'milestones', 'documents', 'previous', 'current', 'remaining', 'risks', 'finance', 'next', 'timeline', 'categories', 'schedule', 'register', 'notes']);
    // the client report leaves out finances, the risk register and the activity history unless someone adds them
    expect(DEFAULT_SECTIONS.client).toEqual(['cover', 'summary', 'overview', 'dashboard', 'roadmap', 'milestones', 'documents', 'previous', 'next']);
    expect(DEFAULT_SECTIONS.company_profile).toEqual(['cover', 'profile', 'roadmap']);
    expect([REPORT_AUDIENCE.internal, REPORT_AUDIENCE.client, REPORT_AUDIENCE.company_profile, REPORT_AUDIENCE.monthly]).toEqual(['internal', 'client', 'client', undefined]);
    expect(defaultClassification('internal', 'Acme')).toBe('Internal: not for distribution');
    expect(defaultClassification('client', ' Acme ')).toBe('Confidential: prepared for Acme');
    expect(defaultClassification('company_profile', '')).toBe('Confidential: prepared for the client');
    expect(defaultClassification('monthly', 'Acme')).toBeNull();
  });

  it('builds each standard report from the board, labelled for who it is for, in every format', async () => {
    const c = await signup('Kevin Planner');
    const b = await createBoard(c, 'Creo automation');
    await c.json('PATCH', `/api/boards/${b.board.id}/overview`, {
      version: 0,
      overview: {
        summary: 'Convert legacy drawings into native Creo models.',
        client: 'Example Client',
        managerId: c.userId,
        team: [{ name: 'Jo Chen', role: 'Client engineer' }],
        scope: [{ id: 's1', text: 'PDF to Creo models', status: 'agreed' }, { id: 's2', text: 'Commercial agreement', status: 'not_agreed' }],
      },
    });
    await c.json('POST', `/api/boards/${b.board.id}/milestones`, { name: 'Proof of concept', date: '2027-01-29' });

    const internal = await c.json('POST', `/api/boards/${b.board.id}/reports/preview`, { type: 'internal', timezone: 'UTC' });
    expect(internal.report.meta.confidentiality).toBe('Internal: not for distribution');
    expect(internal.html).toContain('Internal report');
    expect(internal.html).toContain('About this report');

    const client = await c.json('POST', `/api/boards/${b.board.id}/reports/preview`, { type: 'client', timezone: 'UTC' });
    expect(client.report.meta.confidentiality).toBe('Confidential: prepared for Example Client');
    expect(client.report.meta.sections).toEqual(['cover', 'summary', 'overview', 'dashboard', 'roadmap', 'milestones', 'documents', 'previous', 'next']);
    for (const text of ['Client report', 'PROJECT OVERVIEW', 'HIGH-LEVEL PROJECT ROADMAP', 'Proof of concept']) expect(client.html).toContain(text);
    expect(client.html).not.toContain('G. Risks and issues');
    // a label the person types wins over the standard one
    const typed = await c.json('POST', `/api/boards/${b.board.id}/reports/preview`, { type: 'client', timezone: 'UTC', confidentiality: 'Commercial in confidence' });
    expect(typed.report.meta.confidentiality).toBe('Commercial in confidence');

    const profile = await c.json('POST', `/api/boards/${b.board.id}/reports/preview`, { type: 'company_profile', timezone: 'UTC' });
    expect(profile.report.companyProfile).toBeTruthy();
    for (const text of ['Company profile', 'Prepared for Example Client', 'Our understanding of your project', 'Convert legacy drawings into native Creo models.', 'Scope we will deliver (1 agreed)', 'PDF to Creo models', 'Still to agree with you (1)', 'Your project team', 'Jo Chen', 'How we will deliver', 'Proof of concept']) expect(profile.html).toContain(text);
    // a profile on its own carries no board-history note
    expect(profile.html).not.toContain('About this report');

    for (const type of STANDARD_REPORT_TYPES) {
      const saved = await c.json('POST', `/api/boards/${b.board.id}/reports`, { type, timezone: 'UTC' });
      for (const f of ['pdf', 'xlsx', 'html', 'csv']) expect((await c.req('GET', `/api/reports/${saved.id}/download/${f}`)).status).toBe(200);
    }
  });
});
