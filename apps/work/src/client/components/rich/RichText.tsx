// Rich text for short pieces of writing (the project Overview's summary, goal, scope items and notes, other details):
// a compact TipTap editor with its toolbar, and a viewer that draws the stored document as React elements (never as
// HTML). The document is shared/rich-text.ts's: text formatting, headings, lists, checklists, quotes and links.
import { useRef, useState, type ReactNode } from 'react';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TaskList } from '@tiptap/extension-task-list';
import { TaskItem } from '@tiptap/extension-task-item';
import { Placeholder } from '@tiptap/extension-placeholder';
import { Icon } from '../ui/Icon';
import { safeHref, sanitizeRich, type RichDoc, type RichMark, type RichNode } from '../../../shared/rich-text';
import '../../styles/rich.css';

export type { RichDoc } from '../../../shared/rich-text';

const EMPTY: RichDoc = { type: 'doc', content: [{ type: 'paragraph' }] };

/** The editor: value in, a clean document (or null when empty) out on every change. */
export function RichEditor({ value, onChange, placeholder, label, autoFocus, compact, onSubmit }: { value: RichDoc | null; onChange: (doc: RichDoc | null) => void; placeholder?: string; label: string; autoFocus?: boolean; compact?: boolean; onSubmit?: () => void }) {
  const change = useRef(onChange);
  change.current = onChange;
  const submit = useRef(onSubmit);
  submit.current = onSubmit;
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        codeBlock: false,
        link: { openOnClick: false, autolink: true, protocols: ['mailto'], HTMLAttributes: { rel: 'noopener noreferrer nofollow', target: '_blank' } },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: placeholder ?? 'Write here…' }),
    ],
    content: (value ?? EMPTY) as any,
    autofocus: autoFocus ? 'end' : false,
    editorProps: {
      attributes: { 'aria-label': label, role: 'textbox', 'aria-multiline': 'true', class: 'rich-input' },
      handleKeyDown: (_view, e) => {
        // Ctrl or Cmd and Enter saves, where the form allows it
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && submit.current) {
          submit.current();
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => change.current(sanitizeRich(ed.getJSON())),
  });
  return (
    <div className={`rich-editor${compact ? ' compact' : ''}`}>
      {editor ? <RichToolbar editor={editor} compact={compact} /> : null}
      <EditorContent editor={editor} />
    </div>
  );
}

function Btn({ label, icon, text, active, onClick }: { label: string; icon?: string; text?: string; active?: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`rich-tb${active ? ' on' : ''}`} aria-label={label} title={label} aria-pressed={!!active} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>
      {icon ? <Icon name={icon} size={14} /> : <span className="rich-tb-text">{text}</span>}
    </button>
  );
}

function RichToolbar({ editor, compact }: { editor: Editor; compact?: boolean }) {
  const [linking, setLinking] = useState(false);
  const [href, setHref] = useState('');
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h: e.isActive('heading', { level: 3 }),
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      underline: e.isActive('underline'),
      strike: e.isActive('strike'),
      bullet: e.isActive('bulletList'),
      ordered: e.isActive('orderedList'),
      task: e.isActive('taskList'),
      quote: e.isActive('blockquote'),
      link: e.isActive('link'),
    }),
  });
  const chain = () => editor.chain().focus();
  const applyLink = () => {
    const safe = href.trim() ? safeHref(/^[a-z][a-z0-9+.-]*:/i.test(href.trim()) ? href.trim() : `https://${href.trim()}`) : null;
    if (safe) chain().extendMarkRange('link').setLink({ href: safe }).run();
    else chain().extendMarkRange('link').unsetLink().run();
    setLinking(false);
  };
  return (
    <div className="rich-toolbar" role="toolbar" aria-label="Formatting">
      <Btn label="Bold (Ctrl+B)" icon="bold" active={s.bold} onClick={() => chain().toggleBold().run()} />
      <Btn label="Italic (Ctrl+I)" icon="italic" active={s.italic} onClick={() => chain().toggleItalic().run()} />
      <Btn label="Underline (Ctrl+U)" text="U" active={s.underline} onClick={() => chain().toggleUnderline().run()} />
      <Btn label="Strikethrough" icon="strike" active={s.strike} onClick={() => chain().toggleStrike().run()} />
      <span className="rich-sep" aria-hidden="true" />
      {!compact ? <Btn label="Heading" text="H" active={s.h} onClick={() => chain().toggleHeading({ level: 3 }).run()} /> : null}
      <Btn label="Bulleted list" icon="list" active={s.bullet} onClick={() => chain().toggleBulletList().run()} />
      <Btn label="Numbered list" icon="listOrdered" active={s.ordered} onClick={() => chain().toggleOrderedList().run()} />
      <Btn label="Checklist" icon="checkSquare" active={s.task} onClick={() => chain().toggleTaskList().run()} />
      {!compact ? <Btn label="Quote" icon="quote" active={s.quote} onClick={() => chain().toggleBlockquote().run()} /> : null}
      <span className="rich-sep" aria-hidden="true" />
      <Btn label={s.link ? 'Change or remove the link' : 'Add a link'} icon="link" active={s.link} onClick={() => { setHref(String(editor.getAttributes('link').href ?? '')); setLinking((v) => !v); }} />
      <Btn label="Clear formatting" text="Tx" onClick={() => chain().unsetAllMarks().clearNodes().run()} />
      {linking ? (
        <span className="rich-link">
          <label className="sr-only" htmlFor="rich-link-input">Link address</label>
          <input id="rich-link-input" className="input sm" value={href} placeholder="https://… or mailto:…" autoFocus onChange={(e) => setHref(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyLink(); } if (e.key === 'Escape') setLinking(false); }} />
          <button type="button" className="btn sm" onClick={applyLink}>{href.trim() ? 'Apply' : 'Remove'}</button>
        </span>
      ) : null}
    </div>
  );
}

/** Draws a stored document. Text is React text; links are http(s) or mailto only and open in a new tab. */
export function RichView({ doc, className, inline }: { doc: RichDoc | null | undefined; className?: string; inline?: boolean }) {
  const d = doc ? sanitizeRich(doc) : null;
  if (!d) return null;
  return <div className={`rich-view${inline ? ' inline' : ''}${className ? ` ${className}` : ''}`}>{d.content.map((n, i) => node(n, i))}</div>;
}

function marks(text: string, ms: RichMark[] | undefined, key: number): ReactNode {
  let out: ReactNode = text;
  for (const m of ms ?? []) {
    if (m.type === 'bold') out = <strong>{out}</strong>;
    else if (m.type === 'italic') out = <em>{out}</em>;
    else if (m.type === 'underline') out = <u>{out}</u>;
    else if (m.type === 'strike') out = <s>{out}</s>;
    else if (m.type === 'code') out = <code>{out}</code>;
    else if (m.type === 'link') {
      const href = safeHref(m.attrs?.href);
      if (href) out = <a href={href} target="_blank" rel="noopener noreferrer nofollow">{out}</a>;
    }
  }
  return <span key={key}>{out}</span>;
}

function node(n: RichNode, key: number): ReactNode {
  const kids = () => (n.content ?? []).map((c, i) => node(c, i));
  switch (n.type) {
    case 'text':
      return marks(n.text ?? '', n.marks, key);
    case 'hardBreak':
      return <br key={key} />;
    case 'horizontalRule':
      return <hr key={key} />;
    case 'paragraph':
      return <p key={key}>{kids()}</p>;
    case 'heading':
      return Number(n.attrs?.level) === 2 ? <h4 key={key}>{kids()}</h4> : <h5 key={key}>{kids()}</h5>;
    case 'bulletList':
      return <ul key={key}>{kids()}</ul>;
    case 'orderedList':
      return <ol key={key} start={Number(n.attrs?.start) > 1 ? Number(n.attrs!.start) : undefined}>{kids()}</ol>;
    case 'taskList':
      return <ul key={key} className="rich-checklist">{kids()}</ul>;
    case 'taskItem':
      return (
        <li key={key} className={n.attrs?.checked ? 'done' : ''}>
          <span className="rich-check" aria-label={n.attrs?.checked ? 'Done' : 'Not done'} role="img">{n.attrs?.checked ? <Icon name="check" size={11} /> : null}</span>
          <div>{kids()}</div>
        </li>
      );
    case 'listItem':
      return <li key={key}>{kids()}</li>;
    case 'blockquote':
      return <blockquote key={key}>{kids()}</blockquote>;
    default:
      return null;
  }
}
