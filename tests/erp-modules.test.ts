import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { websiteModules } from '../scripts/erp/website-modules.ts';
import { CATALOGUE } from '../apps/work/src/shared/erp-catalogue.ts';
import { ERP_MODULES, MODULE_AREAS, MODULE_STATUS_LABELS } from '../src/data/erp-modules.ts';

// Every module of BIZOMAT ERP on /systems/ (owner, 21 Nov 2026: "List all 97 modules on the Systems page"). The website's
// image is built without apps/, so the page reads a generated copy of the ERP's own catalogue
// (apps/work/src/shared/erp-catalogue.ts -> src/data/erp-modules.ts, scripts/erp/website-modules.ts).
const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');

test('the website copy of the module catalogue is in step with the ERP catalogue', () => {
  assert.equal(read('src/data/erp-modules.ts'), websiteModules(), 'run: node scripts/erp/website-modules.ts (or npx tsx scripts/erp/modules-doc.ts)');
  assert.equal(ERP_MODULES.length, CATALOGUE.length);
  // One command writes both the ERP's tracking document and this copy.
  assert.match(read('scripts/erp/modules-doc.ts'), /writeFileSync\(WEBSITE_MODULES_FILE, websiteModules\(\)\)/);
});

test('every module has its number, area, status and what it does today', () => {
  assert.ok(ERP_MODULES.length >= 97, 'the 97-module catalogue');
  assert.deepEqual(ERP_MODULES.map((m) => m.n), ERP_MODULES.map((_, i) => i + 1), 'numbered 1 to the last, in order');
  const areas = new Set(MODULE_AREAS.map((a) => a.id));
  for (const m of ERP_MODULES) {
    assert.ok(m.name.trim() && m.now.trim(), `module ${m.n} has a name and says what it does today`);
    assert.ok(areas.has(m.area), `module ${m.n}: area ${m.area}`);
    assert.ok(m.status in MODULE_STATUS_LABELS, `module ${m.n}: status ${m.status}`);
    // A partly built module says what does not work yet.
    if (m.status === 'partial') assert.ok(m.gaps?.trim(), `module ${m.n} is partly built and says what is missing`);
  }
  // Only what the page shows is copied: no screen addresses, framework keys or test files.
  assert.doesNotMatch(read('src/data/erp-modules.ts'), /"(path|module|evidence|depends)":/);
});

test('/systems/ lists every module in the BIZOMAT ERP section, by business area', () => {
  const page = read('src/pages/systems/index.astro');
  assert.match(page, /\{s\.id === 'erp' && <ModuleCatalogue \/>\}/);
  assert.match(page, /<a class="sys-glance__learn" href="#modules"><strong>All \{ERP_MODULES\.length\} modules<\/strong>/);
  assert.match(page, /\[data-modules-all\]/);
  const list = read('src/components/systems/ModuleCatalogue.astro');
  assert.match(list, /<div class="sys-modules" id="modules">/);
  assert.match(list, /<h3 id="modules-title">All \{ERP_MODULES\.length\} modules<\/h3>/);
  assert.match(list, /MODULE_AREAS\.map/);
  assert.match(list, /<details class="sys-modules__area" id=\{`modules-\$\{a\.id\.toLowerCase\(\)\}`\}>/);
  assert.match(list, /<li id=\{`module-\$\{m\.n\}`\}/);
  assert.match(list, /<strong>Not yet:<\/strong> \{m\.gaps\}/);
  // Every status the catalogue can hold has a badge and a meaning.
  for (const st of Object.keys(MODULE_STATUS_LABELS)) assert.match(list, new RegExp(`\\b${st}: '`), `${st} has a badge and a meaning`);
  // The ERP's own section no longer keeps a shorter hand-written list that could disagree with the catalogue.
  const erp = read('src/components/systems/full/Erp.astro');
  assert.doesNotMatch(erp, /const modules:/);
  assert.match(erp, /<Button href="#modules" variant="secondary" data-cta="systems-erp-all-modules">See all \{ERP_MODULES\.length\} modules<\/Button>/);
  assert.match(erp, /featureList: ERP_MODULES\.filter/);
});
