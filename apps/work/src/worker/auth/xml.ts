// A small, strict XML reader and Exclusive XML Canonicalization (exc-c14n, without comments) for SAML single sign-on
// (saml.ts). Workers have no DOMParser, and a signature can only be checked over the canonical form of what was signed.
//
// The reader refuses a DOCTYPE (so no entity expansion, external entities or billion laughs), knows the five predefined
// entities and character references, turns CDATA into text, drops comments and processing instructions, normalises
// line endings (XML 1.0, 2.11) and whitespace in attribute values (3.3.3), and resolves namespaces. Canonicalization
// follows W3C "Exclusive XML Canonicalization 1.0": a namespace declaration is written where it is visibly used and not
// already in force from an output ancestor; prefixes named in an InclusiveNamespaces PrefixList are treated as in
// Canonical XML 1.0; attributes are sorted by namespace URI then local name; empty elements become start-end pairs.

export interface XmlText {
  type: 'text';
  value: string;
}

export interface XmlAttr {
  name: string;
  prefix: string;
  local: string;
  value: string;
}

export interface XmlElement {
  type: 'el';
  name: string;
  prefix: string;
  local: string;
  attrs: XmlAttr[];
  /** Namespace declarations made on this element: prefix ('' for the default) to URI. */
  decls: Map<string, string>;
  children: (XmlElement | XmlText)[];
  parent: XmlElement | null;
}

export class XmlError extends Error {}

const XML_NS = 'http://www.w3.org/XML/1998/namespace';
const NAME = /^[A-Za-z_][A-Za-z0-9._:-]*$/;

function decode(s: string): string {
  return s.replace(/&(#x[0-9A-Fa-f]+|#[0-9]+|lt|gt|amp|quot|apos);/g, (_, e: string) => {
    if (e === 'lt') return '<';
    if (e === 'gt') return '>';
    if (e === 'amp') return '&';
    if (e === 'quot') return '"';
    if (e === 'apos') return "'";
    const n = e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    if (!Number.isFinite(n) || n > 0x10ffff) throw new XmlError('Bad character reference');
    return String.fromCodePoint(n);
  });
}

function split(qname: string): { prefix: string; local: string } {
  const i = qname.indexOf(':');
  return i < 0 ? { prefix: '', local: qname } : { prefix: qname.slice(0, i), local: qname.slice(i + 1) };
}

/** Parses a document; returns its root element. */
export function parseXml(input: string, maxLength = 512 * 1024): XmlElement {
  if (input.length > maxLength) throw new XmlError('The XML is too large');
  const src = input.replace(/\r\n?/g, '\n');
  let i = 0;
  let root: XmlElement | null = null;
  let cur: XmlElement | null = null;
  let depth = 0;
  const pushText = (raw: string) => {
    if (!cur) {
      if (raw.trim()) throw new XmlError('Text outside the root element');
      return;
    }
    if (raw.includes('&') && /&(?!(#x[0-9A-Fa-f]+|#[0-9]+|lt|gt|amp|quot|apos);)/.test(raw)) throw new XmlError('Unknown entity');
    const value = decode(raw);
    const last = cur.children[cur.children.length - 1];
    if (last && last.type === 'text') last.value += value;
    else if (value) cur.children.push({ type: 'text', value });
  };
  while (i < src.length) {
    const lt = src.indexOf('<', i);
    if (lt < 0) {
      pushText(src.slice(i));
      break;
    }
    if (lt > i) pushText(src.slice(i, lt));
    if (src.startsWith('<!--', lt)) {
      const end = src.indexOf('-->', lt + 4);
      if (end < 0) throw new XmlError('Unclosed comment');
      i = end + 3;
      continue;
    }
    if (src.startsWith('<![CDATA[', lt)) {
      const end = src.indexOf(']]>', lt + 9);
      if (end < 0 || !cur) throw new XmlError('Bad CDATA section');
      const value = src.slice(lt + 9, end);
      const last = cur.children[cur.children.length - 1];
      if (last && last.type === 'text') last.value += value;
      else if (value) cur.children.push({ type: 'text', value });
      i = end + 3;
      continue;
    }
    if (src.startsWith('<!', lt)) throw new XmlError('A DOCTYPE or declaration is not accepted');
    if (src.startsWith('<?', lt)) {
      const end = src.indexOf('?>', lt + 2);
      if (end < 0) throw new XmlError('Unclosed processing instruction');
      i = end + 2;
      continue;
    }
    if (src.startsWith('</', lt)) {
      const end = src.indexOf('>', lt);
      if (end < 0 || !cur) throw new XmlError('Bad end tag');
      const name = src.slice(lt + 2, end).trim();
      if (name !== cur.name) throw new XmlError(`End tag ${name} does not close ${cur.name}`);
      cur = cur.parent;
      depth -= 1;
      i = end + 1;
      continue;
    }
    // a start tag: read the name, then attributes up to > or />
    let j = lt + 1;
    while (j < src.length && !/[\s/>]/.test(src[j])) j++;
    const name = src.slice(lt + 1, j);
    if (!NAME.test(name)) throw new XmlError('Bad element name');
    const attrs: XmlAttr[] = [];
    const decls = new Map<string, string>();
    let selfClose = false;
    for (;;) {
      while (j < src.length && /\s/.test(src[j])) j++;
      if (j >= src.length) throw new XmlError('Unclosed start tag');
      if (src[j] === '>') {
        j++;
        break;
      }
      if (src.startsWith('/>', j)) {
        selfClose = true;
        j += 2;
        break;
      }
      let k = j;
      while (k < src.length && !/[\s=]/.test(src[k])) k++;
      const an = src.slice(j, k);
      if (!NAME.test(an)) throw new XmlError('Bad attribute name');
      while (k < src.length && /\s/.test(src[k])) k++;
      if (src[k] !== '=') throw new XmlError('Attribute without a value');
      k++;
      while (k < src.length && /\s/.test(src[k])) k++;
      const q = src[k];
      if (q !== '"' && q !== "'") throw new XmlError('Attribute value without quotes');
      const close = src.indexOf(q, k + 1);
      if (close < 0) throw new XmlError('Unclosed attribute value');
      const rawVal = src.slice(k + 1, close);
      if (rawVal.includes('<')) throw new XmlError('< in an attribute value');
      if (/&(?!(#x[0-9A-Fa-f]+|#[0-9]+|lt|gt|amp|quot|apos);)/.test(rawVal)) throw new XmlError('Unknown entity');
      const value = decode(rawVal.replace(/[\t\n]/g, ' '));
      if (an === 'xmlns') decls.set('', value);
      else if (an.startsWith('xmlns:')) decls.set(an.slice(6), value);
      else {
        if (attrs.some((a) => a.name === an)) throw new XmlError('Repeated attribute');
        attrs.push({ name: an, ...split(an), value });
      }
      j = close + 1;
    }
    const el: XmlElement = { type: 'el', name, ...split(name), attrs, decls, children: [], parent: cur };
    if (cur) cur.children.push(el);
    else if (root) throw new XmlError('More than one root element');
    else root = el;
    if (++depth > 64) throw new XmlError('The XML is nested too deeply');
    if (selfClose) depth -= 1;
    else cur = el;
    i = j;
  }
  if (!root || cur) throw new XmlError('The XML is incomplete');
  return root;
}

/** The namespace URI a prefix has at an element ('' when undeclared or the default is none). */
export function nsOf(el: XmlElement | null, prefix: string): string {
  if (prefix === 'xml') return XML_NS;
  for (let e = el; e; e = e.parent) if (e.decls.has(prefix)) return e.decls.get(prefix)!;
  return '';
}

export const nsUri = (el: XmlElement) => nsOf(el, el.prefix);
export const attrNs = (el: XmlElement, a: XmlAttr) => (a.prefix ? nsOf(el, a.prefix) : '');

export const isEl = (n: XmlElement | XmlText): n is XmlElement => n.type === 'el';

/** Child elements with a namespace and local name. */
export function kids(el: XmlElement, ns: string, local: string): XmlElement[] {
  return el.children.filter(isEl).filter((c) => c.local === local && nsUri(c) === ns);
}
export const kid = (el: XmlElement, ns: string, local: string) => kids(el, ns, local)[0] ?? null;

/** Every element under (and including) one, in document order. */
export function walk(el: XmlElement, out: XmlElement[] = []): XmlElement[] {
  out.push(el);
  for (const c of el.children) if (isEl(c)) walk(c, out);
  return out;
}

export const attr = (el: XmlElement, name: string) => el.attrs.find((a) => a.name === name)?.value ?? null;

export function textOf(el: XmlElement): string {
  return el.children.map((c) => (isEl(c) ? textOf(c) : c.value)).join('');
}

const escText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\r/g, '&#xD;');
const escAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;').replace(/\t/g, '&#x9;').replace(/\n/g, '&#xA;').replace(/\r/g, '&#xD;');

/** Every namespace in scope at an element (nearest declaration wins). */
function inScope(el: XmlElement): Map<string, string> {
  const chain: XmlElement[] = [];
  for (let e: XmlElement | null = el; e; e = e.parent) chain.unshift(e);
  const m = new Map<string, string>();
  for (const e of chain) for (const [p, u] of e.decls) m.set(p, u);
  return m;
}

/**
 * The exclusive canonical form of an element and its content. `exclude` is left out with its content (the enveloped
 * signature transform); `inclusive` are the prefixes of an InclusiveNamespaces PrefixList ("#default" for the default).
 */
export function excC14n(el: XmlElement, opts: { exclude?: XmlElement | null; inclusive?: string[] } = {}): string {
  const incl = new Set((opts.inclusive ?? []).map((p) => (p === '#default' ? '' : p)));
  const out: string[] = [];
  const render = (e: XmlElement, rendered: Map<string, string>) => {
    const scope = inScope(e);
    const used = new Set<string>([e.prefix]);
    for (const a of e.attrs) if (a.prefix && a.prefix !== 'xml') used.add(a.prefix);
    for (const p of incl) if (scope.has(p)) used.add(p);
    const decls: [string, string][] = [];
    const next = new Map(rendered);
    for (const p of used) {
      const uri = scope.get(p) ?? '';
      if (p === '') {
        // the default namespace: written when it differs from the one in force in the output (none at the apex)
        const have = rendered.get('') ?? '';
        if (uri !== have) {
          decls.push(['', uri]);
          next.set('', uri);
        }
        continue;
      }
      if (rendered.get(p) !== uri) {
        decls.push([p, uri]);
        next.set(p, uri);
      }
    }
    decls.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    const attrs = e.attrs
      .map((a) => ({ a, ns: a.prefix ? (a.prefix === 'xml' ? XML_NS : scope.get(a.prefix) ?? '') : '' }))
      .sort((x, y) => (x.ns === y.ns ? (x.a.local < y.a.local ? -1 : x.a.local > y.a.local ? 1 : 0) : x.ns < y.ns ? -1 : 1));
    out.push(`<${e.name}`);
    for (const [p, u] of decls) out.push(p ? ` xmlns:${p}="${escAttr(u)}"` : ` xmlns="${escAttr(u)}"`);
    for (const { a } of attrs) out.push(` ${a.name}="${escAttr(a.value)}"`);
    out.push('>');
    for (const c of e.children) {
      if (isEl(c)) {
        if (c !== opts.exclude) render(c, next);
      } else out.push(escText(c.value));
    }
    out.push(`</${e.name}>`);
  };
  render(el, new Map());
  return out.join('');
}
