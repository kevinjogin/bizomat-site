import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';
import { useExitAnimation } from '../../lib/ui';
import { focusFromScript, nextControl } from '../../lib/focus';

// ------------------------------------------------------------------ Modal

const FOCUSABLE = 'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])';

/** Whether this overlay is the one on top: a confirm opened over a dialog takes Tab and Escape, not the dialog under it. */
function onTop(el: HTMLElement | null): boolean {
  const all = document.querySelectorAll('.overlay:not(.ui-exit)');
  return !!el && all[all.length - 1] === el;
}

/**
 * Where the focus goes when a dialog or a panel closes: back to what had it before it opened, when that is still on the
 * page. When it is gone (the button that opened it was replaced, as Complete or Put on hold are once they have acted),
 * the place given, else the record's or page's title, else the page's heading, else the page itself, once the page has
 * drawn the change; never when something else has taken the focus meanwhile.
 */
function restoreFocus(prev: HTMLElement | null, fallback?: HTMLElement | null) {
  if (prev?.isConnected && prev !== document.body) {
    prev.focus?.();
    return;
  }
  requestAnimationFrame(() => {
    const now = document.activeElement;
    if (now && now !== document.body) return;
    const main = document.getElementById('main');
    const target = (fallback?.isConnected ? fallback : null) ?? main?.querySelector<HTMLElement>('h2.mt-title, [data-page-title]') ?? main?.querySelector<HTMLElement>('h1') ?? main?.querySelector<HTMLElement>('h2') ?? main;
    if (target) focusFromScript(target);
  });
}

/**
 * Whether Escape belongs to a picker whose list is open (in its search box, or in the list itself): it closes the list
 * only, and the dialog around it stays (system/maintenance/pickers.tsx).
 */
function listOpen(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  if (t.getAttribute('role') === 'combobox') return t.getAttribute('aria-expanded') === 'true';
  for (const box of document.querySelectorAll<HTMLElement>('[role="combobox"][aria-expanded="true"][aria-controls]')) {
    if (document.getElementById(box.getAttribute('aria-controls') ?? '')?.contains(t)) return true;
  }
  return false;
}

/**
 * Keeps Tab inside `box`: from the last control to the first and back, and from anywhere outside it to the control
 * after `from` (what was pressed or focused last inside the box), else its first. The focus falls outside when the
 * person clicks plain text in the box (the box itself never takes it) or the button that had it is disabled, as
 * "Completing…" is; Tab then goes on from that point, as the browser does on a page.
 */
function trapTab(e: KeyboardEvent, box: HTMLElement, from: Node | null) {
  const focusables = box.querySelectorAll<HTMLElement>(FOCUSABLE);
  if (!focusables.length) {
    e.preventDefault();
    focusFromScript(box);
    return;
  }
  const f = focusables[0];
  const l = focusables[focusables.length - 1];
  if (!box.contains(document.activeElement)) {
    e.preventDefault();
    const at = from?.isConnected && box.contains(from) ? from : null;
    ((at ? nextControl(focusables, at, e.shiftKey) : null) ?? (e.shiftKey ? l : f)).focus();
  } else if (e.shiftKey && (document.activeElement === f || document.activeElement === box)) {
    e.preventDefault();
    l.focus();
  } else if (!e.shiftKey && document.activeElement === l) {
    e.preventDefault();
    f.focus();
  }
}

export function Modal({ title, onClose, children, footer, wide, xl, labelledBy, returnFocus }: { title: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean; /** Nearly full screen (report preview). */ xl?: boolean; labelledBy?: string; /** Where the focus goes on closing when what opened the dialog is gone. */ returnFocus?: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLDivElement>(null);
  const returnRef = useRef(returnFocus);
  // The latest onClose, read when it is needed: the focus effect below runs once, when the dialog opens. A parent that
  // passes a new handler on every render (a page re-rendered each second by a running timer) would otherwise run it
  // again and pull the focus back to the first field while the person types in another.
  const closeRef = useRef(onClose);
  useLayoutEffect(() => {
    closeRef.current = onClose;
    returnRef.current = returnFocus;
  });
  const overlay = useRef<HTMLDivElement>(null);
  useExitAnimation([overlay]);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const first = ref.current?.querySelector<HTMLElement>('input, textarea, select, button:not(.modal-close)');
    // A dialog with no field yet (its content still loading) takes the focus itself, so the focus is never left behind it.
    if (first) first.focus();
    else if (ref.current) focusFromScript(ref.current);
    // What was pressed or focused last inside the dialog: Tab goes on from there when the focus has fallen outside it.
    let from: Node | null = null;
    const mark = (e: Event) => {
      if (e.target instanceof Node && ref.current?.contains(e.target)) from = e.target;
    };
    const onKey = (e: KeyboardEvent) => {
      // Only the dialog on top acts, and a menu open inside it closes first.
      if (!onTop(overlay.current)) return;
      if (e.key === 'Escape') {
        if (listOpen(e.target) || document.querySelector('.popover')) return;
        e.stopPropagation();
        closeRef.current();
      }
      if (e.key === 'Tab' && ref.current) trapTab(e, ref.current, from);
    };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', mark, true);
    document.addEventListener('focusin', mark, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', mark, true);
      document.removeEventListener('focusin', mark, true);
      restoreFocus(prev, returnRef.current?.current);
    };
  }, []);
  const id = labelledBy ?? 'modal-title';
  return createPortal(
    <div className="overlay" ref={overlay} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal${wide || xl ? ' wide' : ''}${xl ? ' xl' : ''}`} role="dialog" aria-modal="true" aria-labelledby={id} ref={ref}>
        <div className="modal-header">
          <h2 id={id} className="grow">
            {title}
          </h2>
          <button className="btn ghost icon sm modal-close" onClick={onClose} aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer ? <div className="modal-footer">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}

// ----------------------------------------------------------------- Drawer

/**
 * A panel that slides in from the right over the screen (the board's item panel has the same classes), with its own
 * title, body and footer. Escape, the close button and a click beside it close it; Tab stays inside it.
 */
export function Drawer({ title, onClose, children, footer, labelledBy = 'drawer-title', returnFocus }: { title: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode; labelledBy?: string; /** Where the focus goes on closing when what opened the panel is gone. */ returnFocus?: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  useExitAnimation([scrim, ref]);
  // As in Modal: the latest onClose, so the focus effect runs once and never pulls the focus back on a re-render.
  const closeRef = useRef(onClose);
  const returnRef = useRef(returnFocus);
  useLayoutEffect(() => {
    closeRef.current = onClose;
    returnRef.current = returnFocus;
  });
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    (ref.current?.querySelector<HTMLElement>('input, textarea, select, button:not(.drawer-close)') ?? ref.current)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('.popover, .overlay:not(.ui-exit)')) {
        e.stopPropagation();
        closeRef.current();
      }
      if (e.key === 'Tab' && ref.current) {
        const focusables = ref.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        const f = focusables[0];
        const l = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === f) {
          e.preventDefault();
          l.focus();
        } else if (!e.shiftKey && document.activeElement === l) {
          e.preventDefault();
          f.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      restoreFocus(prev, returnRef.current?.current);
    };
  }, []);
  return createPortal(
    <>
      <div className="sidepanel-overlay" ref={scrim} onClick={onClose} />
      <aside className="sidepanel" role="dialog" aria-modal="true" aria-labelledby={labelledBy} ref={ref} tabIndex={-1}>
        <div className="modal-header">
          <h2 id={labelledBy} className="grow">
            {title}
          </h2>
          <button className="btn ghost icon sm drawer-close" onClick={onClose} aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        <div className="modal-body grow">{children}</div>
        {footer ? <div className="modal-footer">{footer}</div> : null}
      </aside>
    </>,
    document.body,
  );
}

// ------------------------------------------------------- Confirm dialogs

interface ConfirmOpts {
  title: string;
  message?: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
  /** Require typing this text to enable the confirm button. */
  typeToConfirm?: string;
}

const ConfirmCtx = createContext<(o: ConfirmOpts) => Promise<boolean>>(async () => false);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null);
  const [typed, setTyped] = useState('');
  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => {
    setTyped('');
    setState({ ...o, resolve });
  }), []);
  const close = (v: boolean) => {
    state?.resolve(v);
    setState(null);
  };
  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      {state ? (
        <Modal
          title={state.title}
          onClose={() => close(false)}
          footer={
            <>
              <button className="btn" onClick={() => close(false)}>
                Cancel
              </button>
              <button className={`btn ${state.danger ? 'danger' : 'primary'}`} disabled={!!state.typeToConfirm && typed !== state.typeToConfirm} onClick={() => close(true)}>
                {state.confirmLabel ?? 'Confirm'}
              </button>
            </>
          }
        >
          {state.message ? <div style={{ marginBottom: 'var(--ui-s12, 12px)' }}>{state.message}</div> : null}
          {state.typeToConfirm ? (
            <div className="field">
              <label htmlFor="confirm-type">
                Type <strong>{state.typeToConfirm}</strong> to confirm
              </label>
              <input id="confirm-type" className="input" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
            </div>
          ) : null}
        </Modal>
      ) : null}
    </ConfirmCtx.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmCtx);

// ----------------------------------------------------------------- Toasts

interface Toast {
  id: number;
  message: string;
  kind: 'info' | 'error';
  action?: { label: string; run: () => void };
}
const ToastCtx = createContext<(message: string, kind?: 'info' | 'error', action?: Toast['action']) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((message: string, kind: 'info' | 'error' = 'info', action?: Toast['action']) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-3), { id, message, kind, action }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 6000 : 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      {createPortal(
        <div className="toasts" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast ${t.kind === 'error' ? 'error' : ''}`}>
              <span>{t.message}</span>
              {t.action ? (
                <button className="btn sm" onClick={t.action.run}>
                  {t.action.label}
                </button>
              ) : null}
            </div>
          ))}
        </div>,
        document.body,
      )}
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

// --------------------------------------------------------------- Popover

export function Popover({
  anchor,
  point,
  onClose,
  children,
  align = 'start',
  width,
  role = 'menu',
  label,
}: {
  anchor?: RefObject<HTMLElement | null> | HTMLElement | null;
  point?: { x: number; y: number };
  onClose: () => void;
  children: ReactNode;
  align?: 'start' | 'end' | 'center';
  width?: number;
  /** 'menu' (default) for menus; 'dialog' for a small panel such as a group's details. */
  role?: 'menu' | 'dialog';
  label?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const a = anchor && 'current' in (anchor as any) ? (anchor as RefObject<HTMLElement>).current : (anchor as HTMLElement | null);
    const rect = point ? { left: point.x, right: point.x, top: point.y, bottom: point.y, width: 0 } : a?.getBoundingClientRect();
    if (!rect) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let left = align === 'end' ? rect.right - w : align === 'center' ? rect.left + rect.width / 2 - w / 2 : rect.left;
    let top = rect.bottom + 4;
    if (left + w > window.innerWidth - 8) left = window.innerWidth - w - 8;
    if (left < 8) left = 8;
    if (top + h > window.innerHeight - 8) top = Math.max(8, rect.top - h - 4);
    setPos({ top, left });
  }, [anchor, point, align]);
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && ref.current) {
        const items = Array.from(ref.current.querySelectorAll<HTMLElement>('.menu-item:not([disabled])'));
        if (!items.length) return;
        e.preventDefault();
        const i = items.indexOf(document.activeElement as HTMLElement);
        const next = e.key === 'ArrowDown' ? items[(i + 1) % items.length] : items[(i - 1 + items.length) % items.length];
        next.focus();
      }
    };
    const t = setTimeout(() => document.addEventListener('mousedown', onDown), 0);
    document.addEventListener('keydown', onKey, true);
    return () => {
      clearTimeout(t);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [onClose]);
  return createPortal(
    <div ref={ref} className="popover" style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999, width }} role={role} aria-label={label}>
      {children}
    </div>,
    document.body,
  );
}

export function MenuItem({ icon, children, onClick, danger, shortcut, disabled, active }: { icon?: string; children: ReactNode; onClick: () => void; danger?: boolean; shortcut?: string; disabled?: boolean; active?: boolean }) {
  return (
    <button className={`menu-item${danger ? ' danger' : ''}${active ? ' active' : ''}`} role="menuitem" onClick={onClick} disabled={disabled}>
      {icon ? <Icon name={icon} size={15} /> : null}
      <span className="grow ellipsis menu-item-body">{children}</span>
      {shortcut ? <span className="shortcut">{shortcut}</span> : null}
    </button>
  );
}

export const MenuSep = () => <div className="menu-sep" role="separator" />;

/** Button that opens a dropdown menu. */
export function Dropdown({ trigger, children, align, width, label }: { trigger: (open: () => void, ref: RefObject<HTMLButtonElement | null>) => ReactNode; children: (close: () => void) => ReactNode; align?: 'start' | 'end'; width?: number; label?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <>
      {trigger(() => setOpen((o) => !o), ref)}
      {open ? (
        <Popover anchor={ref} onClose={() => setOpen(false)} align={align} width={width}>
          {label ? <div className="menu-label">{label}</div> : null}
          {children(() => setOpen(false))}
        </Popover>
      ) : null}
    </>
  );
}

/** Right-click context menu helper. */
export function useContextMenu() {
  const [menu, setMenu] = useState<{ x: number; y: number; data: any } | null>(null);
  const open = (e: React.MouseEvent, data: any) => {
    e.preventDefault();
    setMenu({ x: e.clientX, y: e.clientY, data });
  };
  return { menu, open, close: () => setMenu(null) };
}
