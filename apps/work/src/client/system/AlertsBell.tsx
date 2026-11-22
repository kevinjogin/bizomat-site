// The ERP alerts bell in the top bar: the person's alerts in the company being worked in (erp_alerts, through
// GET /api/erp/c/:company/x/alerts), with the unread count; opening one marks it read and follows its link inside the ERP.
// It shows only where the person has Maintenance in that company (the maintenance /me answers), because Maintenance's
// alerts are what it was added for; the modules framework's alerts of the same company show in it too. Guests, and a
// company whose Maintenance is switched off, get no bell. It asks again every minute.
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { get, post } from '../lib/api';
import { timeAgo } from '../lib/format';
import { Icon } from '../components/ui/Icon';
import { Popover } from '../components/ui/overlays';
import { useMtMe } from './maintenance/api';

interface ErpAlert {
  id: string;
  kind: string;
  title: string;
  body: string;
  link: string;
  at: number;
  read: boolean;
}

const short = (s: string) => (s.length > 140 ? `${s.slice(0, 139)}…` : s);
const PANEL_ID = 'erp-alerts-panel';
const TABBABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function AlertsBell({ companyId }: { companyId?: string }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const mt = useMtMe(companyId ?? '');
  const panel = useRef<HTMLDivElement>(null);
  // The panel takes the focus when it opens: Mark all read, else the first alert, else the panel itself.
  useEffect(() => {
    if (!open) return;
    const t = requestAnimationFrame(() => {
      const box = panel.current;
      if (!box) return;
      (box.querySelector<HTMLElement>('.crm-pop-head button') ?? box.querySelector<HTMLElement>('.crm-notif') ?? box).focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(t);
  }, [open]);
  // Escape, or a click beside the panel, gives the focus back to the bell (a click on something else moves it there).
  const close = useCallback(() => {
    setOpen(false);
    anchor?.focus();
  }, [anchor]);
  const key = ['system', 'alerts', companyId];
  const path = `/erp/c/${encodeURIComponent(companyId ?? '')}/x/alerts`;
  const q = useQuery({ queryKey: key, queryFn: () => get<{ alerts: ErpAlert[]; unread: number }>(path), enabled: !!companyId && !!mt.data, refetchInterval: 60_000, staleTime: 30_000, retry: false });
  if (!companyId || !mt.data || q.error) return null;
  // The panel is drawn at the end of the page, but the focus moves as if it sat straight after the bell: Shift+Tab from
  // its first control (or the panel itself) closes it and goes back to the bell, Tab from its last closes it and goes on
  // to what follows the bell.
  const tabOut = (e: KeyboardEvent<HTMLDivElement>) => {
    const box = panel.current;
    if (!box) return;
    const inside = Array.from(box.querySelectorAll<HTMLElement>(TABBABLE));
    const at = document.activeElement;
    if (e.shiftKey) {
      if (!inside.length || at === box || at === inside[0]) {
        e.preventDefault();
        close();
      }
      return;
    }
    if (inside.length && at !== inside[inside.length - 1]) return;
    e.preventDefault();
    setOpen(false);
    const page = Array.from(document.querySelectorAll<HTMLElement>(TABBABLE)).filter((el) => !box.contains(el) && el.getClientRects().length > 0);
    const after = anchor ? page[page.indexOf(anchor) + 1] : undefined;
    (after ?? anchor)?.focus();
  };
  // Up and down arrows move between the alerts.
  const arrows = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Tab') return tabOut(e);
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const items = Array.from(panel.current?.querySelectorAll<HTMLElement>('.crm-notif') ?? []);
    if (!items.length) return;
    e.preventDefault();
    const i = items.indexOf(document.activeElement as HTMLElement);
    const down = e.key === 'ArrowDown';
    const n = items.length;
    items[i < 0 ? (down ? 0 : n - 1) : down ? (i + 1) % n : (i - 1 + n) % n].focus();
  };
  const unread = q.data?.unread ?? 0;
  const refresh = () => qc.invalidateQueries({ queryKey: key });
  const readAll = async () => {
    await post(`${path}/read`, { all: true }).catch(() => null);
    await refresh();
    // The button goes once nothing is unread: the focus stays in the panel.
    if (!panel.current?.contains(document.activeElement) || document.activeElement === document.body) panel.current?.focus();
  };
  const openAlert = async (a: ErpAlert) => {
    setOpen(false);
    if (!a.read) await post(`${path}/read`, { ids: [a.id] }).catch(() => null);
    void refresh();
    if (a.link.startsWith('/c/')) navigate(a.link);
    else anchor?.focus();
  };
  return (
    <>
      <button ref={setAnchor} className="btn ghost icon crm-bell" aria-label={`Alerts${unread ? `, ${unread} unread` : ''}`} aria-expanded={open} aria-haspopup="dialog" aria-controls={open ? PANEL_ID : undefined} onClick={() => setOpen((o) => !o)}>
        <Icon name="bell" />
        {unread ? <span className="crm-bell-count" aria-hidden>{unread > 99 ? '99+' : unread}</span> : null}
      </button>
      {open && anchor ? (
        <Popover anchor={anchor} onClose={close} align="end" width={360} role="dialog" label="Alerts">
          <div id={PANEL_ID} ref={panel} tabIndex={-1} onKeyDown={arrows}>
            <div className="row crm-pop-head">
              <strong className="grow">Alerts</strong>
              {unread ? <button className="btn ghost sm" onClick={readAll}>Mark all read</button> : null}
            </div>
            <div className="crm-notif-list">
              {!q.data ? <p className="muted small crm-pad">Loading…</p> : null}
              {(q.data?.alerts ?? []).map((a) => (
                <button key={a.id} className={`crm-notif${a.read ? '' : ' unread'}`} onClick={() => void openAlert(a)}>
                  <span className="crm-notif-title">{a.read ? null : <span className="sr-only">Unread: </span>}{a.title}</span>
                  {a.body ? <span className="muted small">{short(a.body)}</span> : null}
                  <span className="muted small">{timeAgo(a.at)}</span>
                </button>
              ))}
              {q.data && !q.data.alerts.length ? <p className="muted small crm-pad">No alerts yet.</p> : null}
            </div>
            <div className="crm-pop-foot muted">The 50 newest alerts in this company.</div>
          </div>
        </Popover>
      ) : null}
    </>
  );
}
