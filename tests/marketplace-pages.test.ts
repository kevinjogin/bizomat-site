// BIZOMAT Marketplace and Intelligence on the website (src/pages/marketplace, src/pages/intelligence; owner's briefs of
// 25 Nov 2026, docs/marketplace/README.md): the public pages read only the ERP's public API, build what they show with DOM
// methods (never HTML from the data), say that BIZOMAT takes no payment and is not a party to any transaction, keep
// identity checks, documents sighted and quality apart, and never call a supplier certified by BIZOMAT.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const PAGES = ['src/pages/marketplace/index.astro', 'src/pages/marketplace/suppliers.astro', 'src/pages/marketplace/supplier.astro', 'src/pages/intelligence/index.astro', 'src/pages/intelligence/publication.astro'];
const read = (f: string) => readFileSync(f, 'utf8');

test('the public pages call only the public APIs and never write HTML from the data', () => {
  for (const f of PAGES) {
    const raw = read(f);
    const api = /const API = '([^']+)'/.exec(raw)?.[1];
    const src = api ? raw.replaceAll('${API}', api) : raw;
    const calls = [...src.matchAll(/fetch\(`?'?([^`'),]+)/g)].map((m) => m[1]);
    assert.ok(calls.length >= 1, `${f} reads the API`);
    for (const c of calls) assert.match(c, /^\/erp\/api\/(marketplace-public|intelligence-public)(\/|\$\{path\})/, `${f}: ${c}`);
    assert.doesNotMatch(src, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/, f);
    assert.match(src, /<script is:inline type="module">/, `${f}: an inline module script (hashed by postbuild)`);
  }
});

test('the Marketplace says BIZOMAT takes no payment and is not a party, and keeps checks, documents and quality apart', () => {
  const landing = read('src/pages/marketplace/index.astro');
  assert.match(landing, /takes no payment, holds no funds and charges no commission/);
  assert.match(landing, /negotiate, contract, invoice and pay each other directly/);
  for (const h of ['Business identity checks', 'Documents sighted', 'Quality']) assert.match(landing, new RegExp(`<h3>${h}</h3>`));
  assert.match(landing, /does not certify anyone/);
  assert.match(landing, /does not assess the quality/);
  const profile = read('src/pages/marketplace/supplier.astro');
  assert.match(profile, /Business identity checks by BIZOMAT/);
  assert.match(profile, /Not a certification by BIZOMAT/);
  for (const f of PAGES) assert.doesNotMatch(read(f), /certified by BIZOMAT|BIZOMAT certifies|verified supplier|quality assured/i, f);
});

test('the profile shows no street address, document or note fields', () => {
  const profile = read('src/pages/marketplace/supplier.astro');
  for (const field of ['addressLine', 'address_line', 'fileName', 'reference', 'note']) assert.ok(!new RegExp(`\\b[a-z]\\.${field}\\b`).test(profile), field);
});
