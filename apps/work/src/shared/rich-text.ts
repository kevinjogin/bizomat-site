// Rich text for the project Overview (summary, goal, scope items and notes, other details): TipTap / ProseMirror JSON
// limited to text formatting. One sanitiser for the server (what is stored) and the screens (what is shown); plain text
// for search, tables and spreadsheets; safe HTML for the HTML report. Text written before rich text (a plain string) is
// read as paragraphs, with "- " lines as a bullet list.

export interface RichMark {
  type: 'bold' | 'italic' | 'underline' | 'strike' | 'code' | 'link';
  attrs?: { href: string };
}
export interface RichNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichNode[];
  text?: string;
  marks?: RichMark[];
}
export interface RichDoc {
  type: 'doc';
  content: RichNode[];
}

const BLOCKS = new Set(['paragraph', 'heading', 'bulletList', 'orderedList', 'listItem', 'taskList', 'taskItem', 'blockquote', 'horizontalRule']);
const INLINE = new Set(['text', 'hardBreak']);
const MARKS = new Set(['bold', 'italic', 'underline', 'strike', 'code', 'link']);
export const RICH_MAX_CHARS = 20_000;

/** A link a reader may follow: http(s) and mailto only. */
export function safeHref(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  if (/^mailto:[^\s<>"]+$/i.test(s)) return s.slice(0, 500);
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString().slice(0, 2000) : null;
  } catch {
    return null;
  }
}

function clean(node: unknown, depth: number, budget: { n: number }): RichNode | null {
  if (!node || typeof node !== 'object' || depth > 20 || budget.n <= 0) return null;
  const n = node as RichNode;
  const type = String(n.type ?? '');
  if (type === 'text') {
    if (typeof n.text !== 'string' || !n.text) return null;
    const text = n.text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, budget.n);
    if (!text) return null;
    budget.n -= text.length;
    const marks: RichMark[] = [];
    for (const m of Array.isArray(n.marks) ? n.marks : []) {
      if (!m || !MARKS.has(m.type) || marks.some((x) => x.type === m.type)) continue;
      if (m.type === 'link') {
        const href = safeHref(m.attrs?.href);
        if (href) marks.push({ type: 'link', attrs: { href } });
      } else marks.push({ type: m.type });
    }
    return marks.length ? { type, text, marks } : { type, text };
  }
  if (type === 'hardBreak' || type === 'horizontalRule') return { type };
  if (!BLOCKS.has(type)) return null;
  const out: RichNode = { type };
  if (type === 'heading') out.attrs = { level: Math.min(3, Math.max(2, Number(n.attrs?.level) || 3)) };
  if (type === 'taskItem') out.attrs = { checked: n.attrs?.checked === true };
  if (type === 'orderedList' && Number(n.attrs?.start) > 1) out.attrs = { start: Math.min(9999, Math.floor(Number(n.attrs!.start))) };
  const kids = (Array.isArray(n.content) ? n.content : []).map((c) => clean(c, depth + 1, budget)).filter((c): c is RichNode => !!c);
  // lists hold items, items hold blocks, text blocks hold inline content
  const inlineOnly = type === 'paragraph' || type === 'heading';
  const fitting = kids.filter((k) =>
    inlineOnly ? INLINE.has(k.type)
    : type === 'bulletList' || type === 'orderedList' ? k.type === 'listItem'
    : type === 'taskList' ? k.type === 'taskItem'
    : !INLINE.has(k.type),
  );
  if ((type === 'bulletList' || type === 'orderedList' || type === 'taskList') && !fitting.length) return null;
  if (type === 'listItem' || type === 'taskItem' || type === 'blockquote') {
    out.content = fitting.length ? fitting : [{ type: 'paragraph' }];
    return out;
  }
  if (fitting.length) out.content = fitting;
  return out;
}

/** Plain text (a string written before rich text) as paragraphs, with "- " or "* " lines as bullets. */
export function richFromText(text: string): RichDoc {
  const content: RichNode[] = [];
  let list: RichNode | null = null;
  let para: string[] = [];
  const flush = () => {
    if (para.length) {
      const inline: RichNode[] = [];
      para.forEach((l, i) => {
        if (i) inline.push({ type: 'hardBreak' });
        inline.push({ type: 'text', text: l });
      });
      content.push({ type: 'paragraph', content: inline });
    }
    para = [];
  };
  for (const raw of text.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trimEnd();
    const b = /^\s*[-*•]\s+(.*)$/.exec(line);
    if (b) {
      flush();
      if (!list) content.push((list = { type: 'bulletList', content: [] }));
      list.content!.push({ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: b[1] }] }] });
    } else if (!line.trim()) {
      flush();
      list = null;
    } else {
      list = null;
      para.push(line.trim());
    }
  }
  flush();
  return { type: 'doc', content };
}

/** Any stored or submitted value as a clean document, or null when it holds no text. */
export function sanitizeRich(v: unknown, max = RICH_MAX_CHARS): RichDoc | null {
  if (v == null) return null;
  if (typeof v === 'string') return v.trim() ? sanitizeRich(richFromText(v.slice(0, max)), max) : null;
  if (typeof v !== 'object' || (v as RichNode).type !== 'doc') return null;
  const budget = { n: max };
  const content = (Array.isArray((v as RichNode).content) ? (v as RichNode).content! : []).map((c) => clean(c, 1, budget)).filter((c): c is RichNode => !!c && !INLINE.has(c.type));
  const doc: RichDoc = { type: 'doc', content };
  return richPlain(doc) ? doc : null;
}

/** The text of a document: blocks on their own lines, list items with a dash, checklist items with [ ] or [x]. */
export function richPlain(doc: RichDoc | null | undefined | string): string {
  if (!doc) return '';
  if (typeof doc === 'string') return doc;
  const lines: string[] = [];
  const inline = (n: RichNode): string => (n.content ?? []).map((c) => (c.type === 'text' ? c.text ?? '' : c.type === 'hardBreak' ? '\n' : '')).join('');
  const walk = (n: RichNode, prefix: string) => {
    if (n.type === 'paragraph' || n.type === 'heading') {
      const t = inline(n);
      if (t.trim()) lines.push(prefix + t);
    } else if (n.type === 'bulletList' || n.type === 'orderedList' || n.type === 'taskList') {
      (n.content ?? []).forEach((item, i) => {
        const mark = n.type === 'orderedList' ? `${i + 1}. ` : n.type === 'taskList' ? (item.attrs?.checked ? '[x] ' : '[ ] ') : '- ';
        (item.content ?? []).forEach((b, k) => walk(b, k === 0 ? `${prefix}${mark}` : `${prefix}   `));
      });
    } else if (n.type === 'blockquote') (n.content ?? []).forEach((b) => walk(b, `${prefix}> `));
    else if (n.type === 'horizontalRule') lines.push('---');
  };
  doc.content.forEach((n) => walk(n, ''));
  return lines.join('\n').trim();
}

/** Plain text on one line, for previews and table cells. */
export function richOneLine(doc: RichDoc | null | undefined | string): string {
  return richPlain(doc).replace(/\s+/g, ' ').trim();
}

const escHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Safe HTML from a document (every text escaped, links http(s) or mailto only), for the HTML report. */
export function richHtml(doc: RichDoc | null | undefined | string): string {
  const d = typeof doc === 'string' ? sanitizeRich(doc) : doc;
  if (!d) return '';
  const tags: Record<string, string> = { bold: 'strong', italic: 'em', underline: 'u', strike: 's', code: 'code' };
  const node = (n: RichNode): string => {
    switch (n.type) {
      case 'text': {
        let s = escHtml(n.text ?? '');
        for (const m of n.marks ?? []) {
          if (m.type === 'link') {
            const href = safeHref(m.attrs?.href);
            if (href) s = `<a href="${escHtml(href)}" rel="noopener noreferrer nofollow">${s}</a>`;
          } else s = `<${tags[m.type]}>${s}</${tags[m.type]}>`;
        }
        return s;
      }
      case 'hardBreak':
        return '<br>';
      case 'horizontalRule':
        return '<hr>';
      case 'paragraph':
        return `<p>${kids(n)}</p>`;
      case 'heading':
        return `<h${Number(n.attrs?.level) === 2 ? 4 : 5}>${kids(n)}</h${Number(n.attrs?.level) === 2 ? 4 : 5}>`;
      case 'bulletList':
        return `<ul>${kids(n)}</ul>`;
      case 'orderedList':
        return `<ol${Number(n.attrs?.start) > 1 ? ` start="${Number(n.attrs!.start)}"` : ''}>${kids(n)}</ol>`;
      case 'taskList':
        return `<ul class="checklist">${kids(n)}</ul>`;
      case 'taskItem':
        return `<li class="${n.attrs?.checked ? 'done' : 'todo'}">${n.attrs?.checked ? '&#9745;' : '&#9744;'} ${kids(n)}</li>`;
      case 'listItem':
        return `<li>${kids(n)}</li>`;
      case 'blockquote':
        return `<blockquote>${kids(n)}</blockquote>`;
      default:
        return '';
    }
  };
  const kids = (n: RichNode) => (n.content ?? []).map(node).join('');
  return d.content.map(node).join('');
}
