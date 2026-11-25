// BIZOMAT WHS, Release W2 (the registers): the pieces every register screen shares. The retention words and the Not
// verified references each record shows, the append-only logs of reviews, copies given and label checks with the
// dialog that adds one, a QR label that opens the ERP address (sign-in needed), and the printable page's frame (a
// browser print: no PDF is made on the server). The server decides who may see and do what (src/worker/whs/access.ts);
// these only show its answers.
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { post } from '../../lib/api';
import { appUrl } from '../../lib/base';
import { usePageTitle } from '../../lib/hooks';
import { Icon } from '../../components/ui/Icon';
import { Modal } from '../../components/ui/overlays';
import { dateText, localToday, whsPath, type Labels, type Retention, type WhsCopyGiven, type WhsLabelCheck, type WhsMe, type WhsReview } from './api';
import { Section, options, useWhsAct } from './common';

const label = (map: Labels, k: string | null | undefined) => (k ? (map[k] ?? k) : '');

/** How long the law read would have the record kept, Not verified, and that BIZOMAT keeps every record. */
export function RetentionNote({ retention }: { retention: Retention }) {
  return (
    <p className={`whs-retention small${retention.held ? ' whs-retention-held' : ''}`}>
      <Icon name="archive" size={14} />
      <span>
        {retention.text}. <span className="muted">{retention.keeps}</span>
      </span>
    </p>
  );
}

/** A legal reference, always marked Not verified (a competent person verifies it before it is relied on). */
export function NotVerifiedRef({ reference, children }: { reference: string; children?: ReactNode }) {
  return (
    <span className="whs-ref small">
      <span className="badge">Not verified</span> {reference}
      {children ? <> {children}</> : null}
    </span>
  );
}

/** A person of the company or, for someone without an account, a typed name. */
function PersonOrName({ me, idPrefix, legend, userId, name, onUser, onName }: { me: WhsMe; idPrefix: string; legend: string; userId: string; name: string; onUser: (v: string) => void; onName: (v: string) => void }) {
  return (
    <fieldset className="whs-person-or-name">
      <legend>{legend}</legend>
      <div className="field">
        <label htmlFor={`${idPrefix}-user`}>Person in the company</label>
        <select id={`${idPrefix}-user`} className="select" value={userId} onChange={(e) => onUser(e.target.value)}>
          <option value="">Someone without an account</option>
          {me.people.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
              {p.id === me.user.id ? ' (you)' : ''}
            </option>
          ))}
        </select>
      </div>
      {!userId ? (
        <div className="field">
          <label htmlFor={`${idPrefix}-name`}>Name</label>
          <input id={`${idPrefix}-name`} className="input" maxLength={200} value={name} onChange={(e) => onName(e.target.value)} />
        </div>
      ) : null}
    </fieldset>
  );
}

// ------------------------------------------------------------------ reviews

/**
 * The reviews of one register record (POST /c/:company/reviews; the record's own answer lists them, newest first). The
 * reasons a review is made come from the server's list for that kind of record.
 */
export function ReviewsPanel({ companyId, me, entityType, entityId, siteId, reviews, canAdd, onSaved, title = 'Reviews' }: { companyId: string; me: WhsMe; entityType: string; entityId: string; siteId?: string | null; reviews: WhsReview[]; canAdd: boolean; onSaved: () => void; title?: string }) {
  const [open, setOpen] = useState(false);
  const triggers = me.lists.registers.reviewTriggers[entityType] ?? {};
  return (
    <Section title={title} actions={canAdd ? <button type="button" className="btn sm" onClick={() => setOpen(true)}><Icon name="plus" size={14} /> Record a review</button> : undefined}>
      {reviews.length ? (
        <div className="crm-table-scroll">
          <table className="data-table responsive">
            <thead>
              <tr><th>Reviewed</th><th>Why</th><th>Outcome</th><th>Consulted</th><th>Contact person</th><th>Reviewed by</th></tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id}>
                  <td data-label="Reviewed">{dateText(r.reviewedOn)}</td>
                  <td data-label="Why">{label(triggers, r.trigger)}{r.reason ? <div className="muted small">{r.reason}</div> : null}</td>
                  <td data-label="Outcome">{r.outcome || <span className="muted">Not written</span>}{r.changesMade ? <div className="small">Changes made</div> : null}</td>
                  <td data-label="Consulted">{[r.hsrConsulted ? 'Health and safety representative' : '', r.consulted].filter(Boolean).join('; ') || <span className="muted">Not recorded</span>}</td>
                  <td data-label="Contact person">{r.contactName || <span className="muted">Not named</span>}</td>
                  <td data-label="Reviewed by">{r.reviewedByName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted small">No review recorded yet.</p>
      )}
      {open ? <ReviewDialog companyId={companyId} me={me} entityType={entityType} entityId={entityId} siteId={siteId ?? null} triggers={triggers} onClose={() => setOpen(false)} onSaved={onSaved} /> : null}
    </Section>
  );
}

function ReviewDialog({ companyId, me, entityType, entityId, siteId, triggers, onClose, onSaved }: { companyId: string; me: WhsMe; entityType: string; entityId: string; siteId: string | null; triggers: Labels; onClose: () => void; onSaved: () => void }) {
  const today = localToday();
  const [f, setF] = useState({ reviewedOn: today, trigger: Object.keys(triggers)[0] ?? 'scheduled', reason: '', hsrConsulted: false, consulted: '', outcome: '', changesMade: false, contactUserId: '', contactName: '' });
  const [busy, setBusy] = useState(false);
  const act = useWhsAct(companyId);
  const save = async (e?: FormEvent) => {
    e?.preventDefault();
    setBusy(true);
    const r = await act(
      () => post(whsPath(companyId, '/reviews'), { entityType, entityId, siteId, reviewedOn: f.reviewedOn, trigger: f.trigger, reason: f.reason.trim(), hsrConsulted: f.hsrConsulted, consulted: f.consulted.trim(), outcome: f.outcome.trim(), changesMade: f.changesMade, contactUserId: f.contactUserId || null, contactName: f.contactUserId ? '' : f.contactName.trim() }),
      'Review recorded',
    );
    setBusy(false);
    if (r) {
      onSaved();
      onClose();
    }
  };
  return (
    <Modal title="Record a review" onClose={onClose} footer={<><button type="button" className="btn" onClick={onClose}>Back</button><button type="button" className="btn primary" disabled={busy || !f.reviewedOn} onClick={() => void save()}>{busy ? 'Saving…' : 'Record the review'}</button></>}>
      <form className="stack" onSubmit={save}>
        <p className="muted small">A review is kept as it is recorded: it cannot be changed or removed afterwards.</p>
        <div className="field"><label htmlFor="rv-on">Reviewed on</label><input id="rv-on" type="date" className="input" max={today} value={f.reviewedOn} onChange={(e) => setF({ ...f, reviewedOn: e.target.value })} /></div>
        <div className="field"><label htmlFor="rv-why">Why it was reviewed</label><select id="rv-why" className="select" value={f.trigger} onChange={(e) => setF({ ...f, trigger: e.target.value })}>{options(triggers)}</select></div>
        <div className="field"><label htmlFor="rv-reason">More about why (optional)</label><input id="rv-reason" className="input" maxLength={1000} value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} /></div>
        <label className="checkbox whs-check"><input type="checkbox" checked={f.hsrConsulted} onChange={(e) => setF({ ...f, hsrConsulted: e.target.checked })} /> A health and safety representative was consulted</label>
        <div className="field"><label htmlFor="rv-consulted">Who else was consulted (optional)</label><input id="rv-consulted" className="input" maxLength={1000} value={f.consulted} onChange={(e) => setF({ ...f, consulted: e.target.value })} /></div>
        <div className="field"><label htmlFor="rv-outcome">Outcome</label><textarea id="rv-outcome" className="textarea" rows={3} maxLength={3000} value={f.outcome} onChange={(e) => setF({ ...f, outcome: e.target.value })} /></div>
        <label className="checkbox whs-check"><input type="checkbox" checked={f.changesMade} onChange={(e) => setF({ ...f, changesMade: e.target.checked })} /> Changes were made after this review</label>
        <PersonOrName me={me} idPrefix="rv-contact" legend="Contact person for this register" userId={f.contactUserId} name={f.contactName} onUser={(v) => setF({ ...f, contactUserId: v })} onName={(v) => setF({ ...f, contactName: v })} />
      </form>
    </Modal>
  );
}

// ------------------------------------------------------------------ copies given

/**
 * The copies given of an asbestos register or plan, or of an emergency plan (POST /c/:company/copies). BIZOMAT records
 * that a person gave the copy; it sends nothing. Shown to WHS readers: the record's answer leaves the list out for others.
 */
export function CopiesPanel({ companyId, me, entityType, entityId, copies, canAdd, onSaved, suppliers = [], title = 'Copies given' }: { companyId: string; me: WhsMe; entityType: string; entityId: string; copies: WhsCopyGiven[]; canAdd: boolean; onSaved: () => void; suppliers?: { id: string; name: string }[]; title?: string }) {
  const [open, setOpen] = useState(false);
  const L = me.lists.registers;
  return (
    <Section title={title} actions={canAdd ? <button type="button" className="btn sm" onClick={() => setOpen(true)}><Icon name="plus" size={14} /> Record a copy given</button> : undefined}>
      {copies.length ? (
        <div className="crm-table-scroll">
          <table className="data-table responsive">
            <thead>
              <tr><th>Given</th><th>To</th><th>Why</th><th>How</th><th>Given by</th></tr>
            </thead>
            <tbody>
              {copies.map((g) => (
                <tr key={g.id}>
                  <td data-label="Given">{dateText(g.givenOn)}</td>
                  <td data-label="To">{g.toName}</td>
                  <td data-label="Why">{label(L.copyPurposes, g.purpose)}{g.note ? <div className="muted small">{g.note}</div> : null}</td>
                  <td data-label="How">{label(L.copyMethods, g.method) || <span className="muted">Not recorded</span>}</td>
                  <td data-label="Given by">{g.givenByName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted small">No copy recorded as given.</p>
      )}
      {open ? <CopyDialog companyId={companyId} me={me} entityType={entityType} entityId={entityId} suppliers={suppliers} onClose={() => setOpen(false)} onSaved={onSaved} /> : null}
    </Section>
  );
}

function CopyDialog({ companyId, me, entityType, entityId, suppliers, onClose, onSaved }: { companyId: string; me: WhsMe; entityType: string; entityId: string; suppliers: { id: string; name: string }[]; onClose: () => void; onSaved: () => void }) {
  const today = localToday();
  const L = me.lists.registers;
  const [f, setF] = useState({ givenOn: today, purpose: Object.keys(L.copyPurposes)[0] ?? 'other', toSupplierId: '', toName: '', method: '', note: '' });
  const [busy, setBusy] = useState(false);
  const act = useWhsAct(companyId);
  const ready = !!f.givenOn && (!!f.toSupplierId || !!f.toName.trim());
  const save = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!ready) return;
    setBusy(true);
    const r = await act(() => post(whsPath(companyId, '/copies'), { entityType, entityId, givenOn: f.givenOn, purpose: f.purpose, toSupplierId: f.toSupplierId || null, toName: f.toSupplierId ? '' : f.toName.trim(), method: f.method, note: f.note.trim() }), 'Copy given recorded');
    setBusy(false);
    if (r) {
      onSaved();
      onClose();
    }
  };
  return (
    <Modal title="Record a copy given" onClose={onClose} footer={<><button type="button" className="btn" onClick={onClose}>Back</button><button type="button" className="btn primary" disabled={busy || !ready} onClick={() => void save()}>{busy ? 'Saving…' : 'Record it'}</button></>}>
      <form className="stack" onSubmit={save}>
        <p className="muted small">BIZOMAT records that you gave a copy. It sends nothing to anyone.</p>
        <div className="field"><label htmlFor="cg-on">Given on</label><input id="cg-on" type="date" className="input" max={today} value={f.givenOn} onChange={(e) => setF({ ...f, givenOn: e.target.value })} /></div>
        <div className="field"><label htmlFor="cg-why">Why</label><select id="cg-why" className="select" value={f.purpose} onChange={(e) => setF({ ...f, purpose: e.target.value })}>{options(L.copyPurposes)}</select></div>
        {suppliers.length ? (
          <div className="field">
            <label htmlFor="cg-supplier">Business it was given to</label>
            <select id="cg-supplier" className="select" value={f.toSupplierId} onChange={(e) => setF({ ...f, toSupplierId: e.target.value })}>
              <option value="">Not a supplier: type the name below</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        ) : null}
        {!f.toSupplierId ? <div className="field"><label htmlFor="cg-name">Given to (name)</label><input id="cg-name" className="input" maxLength={200} value={f.toName} onChange={(e) => setF({ ...f, toName: e.target.value })} /></div> : null}
        <div className="field"><label htmlFor="cg-how">How</label><select id="cg-how" className="select" value={f.method} onChange={(e) => setF({ ...f, method: e.target.value })}><option value="">Not recorded</option>{options(L.copyMethods)}</select></div>
        <div className="field"><label htmlFor="cg-note">Note (optional)</label><input id="cg-note" className="input" maxLength={1000} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></div>
      </form>
    </Modal>
  );
}

// ------------------------------------------------------------------ label checks

/** The label and sign checks of a chemical (optionally by place) or an asbestos entry (POST /c/:company/label-checks). */
export function LabelChecksPanel({ companyId, me, entityType, entityId, checks, places = [], canAdd, onSaved, title = 'Label checks' }: { companyId: string; me: WhsMe; entityType: string; entityId: string; checks: WhsLabelCheck[]; places?: { id: string; name: string }[]; canAdd: boolean; onSaved: () => void; title?: string }) {
  const [open, setOpen] = useState(false);
  const L = me.lists.registers;
  const placeName = (id: string | null) => (id ? (places.find((p) => p.id === id)?.name ?? '') : '');
  return (
    <Section title={title} actions={canAdd ? <button type="button" className="btn sm" onClick={() => setOpen(true)}><Icon name="plus" size={14} /> Record a label check</button> : undefined}>
      {checks.length ? (
        <ul className="whs-log">
          {checks.map((k) => (
            <li key={k.id}>
              <strong>{dateText(k.checkedOn)}</strong> {label(L.labelResults, k.result)}
              {placeName(k.placeId) ? <span className="muted"> · {placeName(k.placeId)}</span> : null}
              <span className="muted small"> · {k.checkedByName}</span>
              {k.note ? <div className="small">{k.note}</div> : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted small">No label check recorded yet.</p>
      )}
      {open ? <LabelCheckDialog companyId={companyId} me={me} entityType={entityType} entityId={entityId} places={places} onClose={() => setOpen(false)} onSaved={onSaved} /> : null}
    </Section>
  );
}

function LabelCheckDialog({ companyId, me, entityType, entityId, places, onClose, onSaved }: { companyId: string; me: WhsMe; entityType: string; entityId: string; places: { id: string; name: string }[]; onClose: () => void; onSaved: () => void }) {
  const today = localToday();
  const L = me.lists.registers;
  const [f, setF] = useState({ checkedOn: today, result: 'in_place', placeId: '', note: '' });
  const [busy, setBusy] = useState(false);
  const act = useWhsAct(companyId);
  const save = async (e?: FormEvent) => {
    e?.preventDefault();
    setBusy(true);
    const r = await act(() => post(whsPath(companyId, '/label-checks'), { entityType, entityId, placeId: f.placeId || null, checkedOn: f.checkedOn, result: f.result, note: f.note.trim() }), 'Label check recorded');
    setBusy(false);
    if (r) {
      onSaved();
      onClose();
    }
  };
  return (
    <Modal title="Record a label check" onClose={onClose} footer={<><button type="button" className="btn" onClick={onClose}>Back</button><button type="button" className="btn primary" disabled={busy || !f.checkedOn} onClick={() => void save()}>{busy ? 'Saving…' : 'Record it'}</button></>}>
      <form className="stack" onSubmit={save}>
        <div className="field"><label htmlFor="lc-on">Checked on</label><input id="lc-on" type="date" className="input" max={today} value={f.checkedOn} onChange={(e) => setF({ ...f, checkedOn: e.target.value })} /></div>
        {places.length ? (
          <div className="field">
            <label htmlFor="lc-place">Place</label>
            <select id="lc-place" className="select" value={f.placeId} onChange={(e) => setF({ ...f, placeId: e.target.value })}>
              <option value="">Every place</option>
              {places.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        ) : null}
        <fieldset className="whs-kinds">
          <legend>What was found</legend>
          {Object.entries(L.labelResults).map(([k, v]) => (
            <label key={k} className="checkbox whs-check"><input type="radio" name="lc-result" checked={f.result === k} onChange={() => setF({ ...f, result: k })} /> {v}</label>
          ))}
        </fieldset>
        <div className="field"><label htmlFor="lc-note">Note (optional)</label><input id="lc-note" className="input" maxLength={1000} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></div>
      </form>
    </Modal>
  );
}

// ------------------------------------------------------------------ QR labels and printable pages

/** The record kinds a QR label can open (GET /c/:company/qr?for=<kind>:<id>). */
export type QrKind = 'kit' | 'plan' | 'chemicals-site' | 'asbestos' | 'talk';

/** A QR code that holds the record's ERP address: opening it needs sign-in (nothing is public). */
export function QrLabel({ companyId, kind, id, title, caption, large }: { companyId: string; kind: QrKind; id: string; title: string; caption?: string; large?: boolean }) {
  const src = appUrl(`/api${whsPath(companyId, `/qr?for=${encodeURIComponent(`${kind}:${id}`)}`)}`);
  return (
    <figure className={`mt-label whs-qr${large ? ' whs-qr-large' : ''}`}>
      <img src={src} alt={`QR code that opens ${title} in BIZOMAT ERP (sign-in needed)`} loading="lazy" />
      <figcaption>
        <strong>{title}</strong>
        {caption ? <span className="small">{caption}</span> : null}
        <span className="small">Scan to open it in BIZOMAT ERP. Sign-in needed.</span>
      </figcaption>
    </figure>
  );
}

/**
 * The frame of a printable register page (opened at /erp/c/<company>/whs/print/..., outside the ERP's frame): the Print
 * and Back buttons, the company, one heading, when it was printed and that the copy in BIZOMAT ERP is the current one,
 * the page, and its legal references, Not verified. A confidential page says so at its top.
 */
export function PrintLayout({ title, companyName, backTo, backLabel, references = [], confidential, children }: { title: string; companyName: string; backTo: string; backLabel: string; references?: string[]; confidential?: string; children: ReactNode }) {
  usePageTitle(title);
  const printed = new Date().toLocaleString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  return (
    <main className="mt-print-page whs-print-page">
      <nav className="mt-print-bar" aria-label={title}>
        <button type="button" className="btn primary" onClick={() => window.print()}>Print</button>
        <Link className="btn" to={backTo}>{backLabel}</Link>
        <span className="muted small">To keep a PDF, choose Save as PDF in the print window.</span>
      </nav>
      <article className="mt-print whs-print" aria-label={title}>
        <header className="mt-print-head">
          <div>
            <div className="small">{companyName}</div>
            <h1>{title}</h1>
          </div>
          <div className="small">Printed {printed}. The copy in BIZOMAT ERP is the current one.</div>
        </header>
        {confidential ? <p className="whs-print-confidential"><strong>{confidential}</strong></p> : null}
        {children}
        {references.length ? (
          <footer className="whs-print-refs small">
            <strong>References (Not verified)</strong>
            <ul>{references.map((r) => <li key={r}>{r}</li>)}</ul>
          </footer>
        ) : null}
      </article>
    </main>
  );
}
