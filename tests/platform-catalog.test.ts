// The BIZOMAT platform catalogue (src/data/platform-catalog.ts) and the CAD tool list (src/data/cad-tools.ts): facts the
// product pages and AI search rely on. They must match the applications' own code and point only at public pages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CAD, CRM, FINANCE, PLATFORM_CATALOG, WORK } from '../src/data/platform-catalog.ts';
import { CAD_TOOL_GROUPS } from '../src/data/cad-tools.ts';
import { APP_URLS } from '../src/config/platform.ts';
import { buildDiscoveryIndex } from '../src/utils/discovery-index.ts';
import { prepare, search } from '../src/lib/discovery/search.ts';

const read = (p: string) => readFileSync(join(process.cwd(), p), 'utf8');

test('the CAD tool list is the CAD application\'s own list, tool for tool', () => {
  const catalog = read('apps/cad/opensketch/catalog.py');
  const names = [...catalog.matchAll(/\("((?:sw_\w+)|request_upload)",/g)].map((m) => m[1]);
  const ours = CAD_TOOL_GROUPS.flatMap((g) => g.tools.map((t) => t.name));
  assert.deepEqual(ours, names);
  assert.equal(ours.length, CAD.toolCount);
  assert.equal(new Set(ours).size, ours.length);
});

test('Project Management facts match the application', () => {
  const readme = read('apps/work/README.md');
  assert.match(readme, /25 column types/);
  assert.match(readme, /11 widget types/);
  for (const v of ['Table', 'Kanban', 'Calendar', 'Chart', 'Workload', 'Form', 'Map', 'Files']) assert.ok(readme.includes(v), `README lists the ${v} view`);
  assert.equal(WORK.views.length, 9);
});

test('Customer Relationship Management facts are the application\'s own lists, item for item', () => {
  const block = (file: string, start: RegExp) => { const t = read(file); const i = t.search(start); assert.ok(i >= 0, `${file}: ${start}`); return t.slice(i, t.indexOf(']', i)); };
  const objectBlock = (file: string, start: RegExp) => { const t = read(file); const i = t.search(start); assert.ok(i >= 0, `${file}: ${start}`); return t.slice(i, t.indexOf('}', i)); };
  const defaults = 'apps/work/src/shared/crm/defaults.ts';
  const labels = (text: string) => [...text.matchAll(/o\('[a-z_]+', '([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(labels(block(defaults, /leadStatuses: \[/)), [...CRM.leadStatuses]);
  assert.deepEqual(labels(block(defaults, /activityTypes: \[/)), [...CRM.activityTypes]);
  const pipeline = read(defaults).slice(read(defaults).indexOf('DEFAULT_PIPELINE'));
  assert.deepEqual([...pipeline.slice(0, pipeline.indexOf('};')).matchAll(/\{ name: '([^']+)', probability: (\d+) \}/g)].map((m) => ({ name: m[1], probability: Number(m[2]) })), CRM.stages.map((s) => ({ ...s })));
  assert.deepEqual([...objectBlock('apps/work/src/shared/crm/fields.ts', /CUSTOM_FIELD_TYPE_LABELS/).matchAll(/: '([^']+)'/g)].map((m) => m[1]), [...CRM.customFieldTypes]);
  assert.deepEqual([...objectBlock('apps/work/src/worker/crm/routes-insights.ts', /export const REPORTS = \{/).matchAll(/: '([^']+)'/g)].map((m) => m[1]), [...CRM.reports]);
  const presets = read('apps/work/src/shared/crm/automations.ts');
  assert.deepEqual([...presets.slice(presets.indexOf('PRESETS')).matchAll(/^ {4}name: '([^']+)'/gm)].map((m) => m[1]), [...CRM.automations]);
  assert.deepEqual([...objectBlock('apps/work/src/shared/crm/roles.ts', /CRM_ROLE_LABELS: Record/).matchAll(/: '([^']+)'/g)].map((m) => m[1]), CRM.roles.map((r) => r.name));
  assert.equal(CRM.capabilities.length, 6);
});

test('Finance facts are the application\'s own lists, item for item', () => {
  const objectBlock = (file: string, start: RegExp) => { const t = read(file); const i = t.search(start); assert.ok(i >= 0, `${file}: ${start}`); return t.slice(i, t.indexOf('}', i)); };
  assert.deepEqual([...objectBlock('apps/work/src/worker/fin/reports.ts', /export const REPORTS = \{/).matchAll(/: '([^']+)'/g)].map((m) => m[1]), [...FINANCE.reports]);
  assert.deepEqual([...objectBlock('apps/work/src/shared/fin/roles.ts', /FIN_ROLE_LABELS: Record/).matchAll(/: '([^']+)'/g)].map((m) => m[1]), FINANCE.roles.map((r) => r.name));
  const descriptions = objectBlock('apps/work/src/shared/fin/roles.ts', /FIN_ROLE_DESCRIPTIONS: Record/);
  for (const r of FINANCE.roles) assert.ok(descriptions.includes(`'${r.text}'`), `${r.name}: the application's own description`);
  const tax = read('apps/work/src/shared/fin/tax.ts');
  // Australia's starting codes only (the New Zealand and UK codes follow in their own lists)
  const auCodes = tax.slice(tax.indexOf('DEFAULT_TAX_CODES'), tax.indexOf('];', tax.indexOf('DEFAULT_TAX_CODES')));
  assert.deepEqual([...auCodes.matchAll(/code: '([A-Z]+)', name: '([^']+)'/g)].map((m) => ({ code: m[1], name: m[2] })), FINANCE.taxCodes.map((t) => ({ ...t })));
  const dates = read('apps/work/src/shared/fin/dates.ts');
  const freq = /FREQUENCIES: Frequency\[\] = \[([^\]]+)\]/.exec(dates)![1];
  assert.deepEqual([...freq.matchAll(/'([a-z]+)'/g)].map((m) => m[1][0].toUpperCase() + m[1].slice(1)), [...FINANCE.frequencies]);
  const statement = read('apps/work/src/shared/fin/statement.ts');
  for (const f of ['parseCsvStatement', 'parseOfx', 'parseQif']) assert.match(statement, new RegExp(`export function ${f}`));
  assert.equal(FINANCE.capabilities.length, 6);
  // What it does not do is said plainly, and nothing claims otherwise.
  assert.match(FINANCE.limits, /does not connect to banks/);
  assert.match(FINANCE.limits, /does not make them/);
  assert.match(FINANCE.limits, /not a certified/);
  const text = JSON.stringify(FINANCE);
  for (const claim of [/certified (?!tax, payroll)/i, /lodge(s|ment)? (your|the) BAS/i, /bank feed/i, /process(es)? payments/i]) assert.doesNotMatch(text, claim);
});

test('every catalogue entry is public and points at a real page or an application\'s public documentation', () => {
  const ids = new Set<string>();
  for (const e of PLATFORM_CATALOG) {
    assert.ok(!ids.has(e.id), `${e.id} is unique`);
    ids.add(e.id);
    assert.ok(e.summary.length >= 30 && e.summary.length <= 300, `${e.id} summary length`);
    assert.equal(e.keywords, e.keywords.toLowerCase(), `${e.id} keywords are lower case`);
    if (e.url.startsWith('/')) {
      const path = e.url.split('#')[0].replace(/^\/|\/$/g, '');
      // A Knowledge Centre guide is one page of src/pages/learn/[guide].astro, made from src/data/learn/guides/<id>.ts.
      const guide = path.match(/^learn\/([a-z0-9-]+)$/)?.[1];
      const page = path ? [`src/pages/${path}.astro`, `src/pages/${path}/index.astro`, ...(guide ? [`src/data/learn/guides/${guide}.ts`] : [])] : ['src/pages/index.astro'];
      assert.ok(page.some((p) => existsSync(join(process.cwd(), p))), `${e.id}: ${e.url} has a page`);
    } else {
      const u = new URL(e.url);
      assert.ok(Object.values(APP_URLS).some((a) => `${u.origin}${u.pathname}` === `${a}/docs`), `${e.id}: external links go only to an application's public docs`);
    }
    assert.doesNotMatch(`${e.title} ${e.summary}`, /@[a-z0-9-]+\.|password:|token:|\b\d{3}-\d{3}\b/i, `${e.id} holds no personal or secret data`);
  }
});

test('the search index carries the platform pages and nothing private', () => {
  const index = buildDiscoveryIndex();
  assert.equal(index.pages?.length, PLATFORM_CATALOG.length);
  for (const p of index.pages ?? []) assert.ok(p.u.startsWith('/') || Object.values(APP_URLS).some((a) => p.u.startsWith(a)), p.u);
  const text = JSON.stringify(index);
  assert.doesNotMatch(text, /workspace_id|r2_key|users\.json|bridge\.sqlite|oss_[a-z0-9]|osa_|osr_/i, 'no application data or keys');
});

test('the example searches return relevant products, tools and readings, each with a reason', () => {
  const e = prepare(buildDiscoveryIndex());
  const ask = (q: string) => search(e, { question: q });
  const tools = ask('Find a tool to calculate engineering dimensions.');
  assert.equal(tools.mode, 'results');
  assert.equal(tools.platform[0]?.url, '/tools/');
  assert.ok(tools.tools.length >= 3);
  const cad = ask('How can I automate SolidWorks?');
  assert.ok(cad.platform.some((h) => h.url === '/systems/#engineering'), 'the Engineering Automation page');
  const work = ask('Show me project management capabilities.');
  assert.equal(work.platform[0]?.url, '/systems/#projects');
  const crm = ask('I need a CRM to manage leads and my sales pipeline.');
  assert.equal(crm.platform[0]?.url, '/systems/#crm', 'the CRM page');
  assert.ok(ask('Is there a guide to getting started with the CRM?').platform.some((h) => h.url === '/learn/#crm'), 'the CRM guide in the Knowledge Centre');
  const guides = ask('Find guides about business automation.');
  assert.ok(guides.platform.some((h) => h.url === '/library/'));
  assert.ok(guides.readings.length >= 1);
  for (const o of [tools, cad, work, crm, guides]) for (const h of [...o.platform, ...o.tools, ...o.readings]) assert.match(h.reason, /^(Matches|Related)/);
  // A product page never crowds out the calculators: a plain engineering question still gets its tools first.
  const bolt = ask('bolt torque');
  assert.equal(bolt.platform.length, 0);
  assert.ok(bolt.tools.length >= 3);
});
