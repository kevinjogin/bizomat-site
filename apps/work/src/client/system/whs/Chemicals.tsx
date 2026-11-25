// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream B: the hazardous chemicals
// register: the list with its views and filters, a new entry (from a product or WHS's own), an entry with its places,
// safety data sheets, label checks and control reviews, and the CSV import with its dry run. Every member reads the
// register and the current sheets; WHS staff keep it. BIZOMAT classifies nothing: the classification shown is the one
// written on the current sheet.
import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api, get, patch, post } from '../../lib/api';
import { usePageTitle } from '../../lib/hooks';
import { Icon } from '../../components/ui/Icon';
import { EmptyState, ErrorBox, Loading } from '../../components/ui/ui';
import { csvHref, dateText, localToday, whsPage, whsPath, type Retention, type WhsMe } from './api';
import { History, Props, Section, StatusBadge, WhsFiles, WhsUpload, useWhsAct } from './common';
import { LabelChecksPanel, RetentionNote, ReviewsPanel } from './registers-common';
import { Modal } from '../../components/ui/overlays';
import { appUrl } from '../../lib/base';
import { DueText, W2FormDialog, apiValues, type W2Field } from './w2-forms';

export interface SdsSummary { id: string; nameOnSds: string; signalWord: string; hazardClasses: string[]; pictograms: string[]; issueDate: string | null; obtainedOn: string; notClassified: boolean }
interface Entry { id: string; number: string; productId: string | null; productNumber: string | null; name: string; manufacturer: string; supplierName: string | null; useText: string; ppe: string; exception: string; exceptionLabel: string; exceptionReason: string; addedOn: string; status: string; statusLabel: string; discontinuedOn: string | null; discontinuedReason: string; imported: boolean; sds: SdsSummary | null; sdsOld: boolean }
export interface SdsVersion { id: string; status: string; statusLabel: string; nameOnSds: string; manufacturer: string; issueDate: string | null; obtainedOn: string; obtainedFrom: string; notClassified: boolean; signalWord: string; hazardClasses: string[]; hazardStatements: string[]; pictograms: string[]; unNumber: string; dgClass: string; packingGroup: string; notes: string; fileName: string; fileUrl: string; translationUrl: string | null }
interface Place { id: string; siteName: string | null; locationCode: string | null; warehouseName: string | null; area: string; maxQuantity: number | null; unit: string; removed: boolean }
interface EntryView { chemical: Entry; sds: { current: SdsVersion | null; versions: SdsVersion[] }; places: Place[]; onHand: { locationCode: string; warehouseName: string; siteName: string | null; quantity: number }[] | null; labelChecks: any[]; reviews: any[]; reviewDue: string; reviewOverdue: boolean; reviewSuggested: boolean; retention: Retention; files: any[]; history: any[]; can: { edit: boolean; view: boolean; quantities: boolean } }

/** The classification as written on the sheet (BIZOMAT classifies nothing); pictogram codes are written, not only drawn. */
export function Classification({ sds }: { sds: Pick<SdsSummary, 'signalWord' | 'hazardClasses' | 'pictograms' | 'notClassified'> | null }) {
  if (!sds) return <span className="badge warning">No current safety data sheet</span>;
  if (sds.notClassified) return <span className="small">Not classified as hazardous on its sheet</span>;
  return <span className="small">{[sds.signalWord, sds.hazardClasses.join('; '), sds.pictograms.length ? `Pictograms ${sds.pictograms.join(', ')}` : ''].filter(Boolean).join('. ') || 'Nothing transcribed'}</span>;
}

export function ChemicalsPage({ companyId, me }: { companyId: string; me: WhsMe }) {
  usePageTitle('Hazardous chemicals');
  const [sp, setSp] = useSearchParams();
  const f = { siteId: sp.get('siteId') ?? '', view: sp.get('view') ?? '', status: sp.get('status') ?? 'active', q: sp.get('q') ?? '' };
  const set = (k: keyof typeof f, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v);
    else n.delete(k);
    setSp(n, { replace: true });
  };
  const query = new URLSearchParams({ today: localToday(), ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)) });
  const q = useQuery({ queryKey: ['whs', companyId, 'chemicals', query.toString()], queryFn: () => get<{ chemicals: Entry[] }>(whsPath(companyId, `/chemicals?${query}`)) });
  return (
    <div className="stack">
      <div className="row wrap">
        <p className="muted small grow">BIZOMAT classifies nothing: each entry shows the classification written on its current safety data sheet.</p>
        {me.can.registers ? <Link className="btn primary" to={whsPage(companyId, '/chemicals/new')}><Icon name="plus" /> New entry</Link> : null}
        {me.can.registers ? <Link className="btn" to={whsPage(companyId, '/chemicals/import')}><Icon name="upload" /> Import</Link> : null}
        <a className="btn" href={csvHref(companyId, `/chemicals?${query}`)} download><Icon name="download" /> Export CSV</a>
        {f.siteId ? <Link className="btn" to={`/c/${encodeURIComponent(companyId)}/whs/print/chemicals/${f.siteId}`}><Icon name="doc" /> Print this site’s register</Link> : null}
      </div>
      <div className="form-grid">
        <div className="field"><label htmlFor="ch-q">Search</label><input id="ch-q" className="input" value={f.q} onChange={(e) => set('q', e.target.value)} /></div>
        <div className="field"><label htmlFor="ch-site">Site</label><select id="ch-site" className="select" value={f.siteId} onChange={(e) => set('siteId', e.target.value)}><option value="">Every site</option>{me.sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
        <div className="field"><label htmlFor="ch-view">Show</label><select id="ch-view" className="select" value={f.view} onChange={(e) => set('view', e.target.value)}><option value="">Every entry</option>{Object.entries(me.lists.registers.chemicalViews).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <div className="field"><label htmlFor="ch-st">Status</label><select id="ch-st" className="select" value={f.status} onChange={(e) => set('status', e.target.value)}>{Object.entries(me.lists.registers.chemicalStatus).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
      </div>
      {q.error ? <ErrorBox error={q.error} retry={() => q.refetch()} /> : !q.data ? <Loading /> : !q.data.chemicals.length ? <EmptyState icon="droplet" title="No entries here" /> : (
        <div className="crm-table-scroll">
          <table className="data-table responsive mt-table">
            <thead><tr><th scope="col">Number</th><th scope="col">Name</th><th scope="col">Classification on its sheet</th><th scope="col">Sheet</th><th scope="col">Status</th></tr></thead>
            <tbody>
              {q.data.chemicals.map((x) => (
                <tr key={x.id}>
                  <td data-label="Number"><Link to={whsPage(companyId, `/chemicals/${x.id}`)}>{x.number}</Link></td>
                  <td data-label="Name">{x.name}{x.productNumber ? <span className="small muted"> ({x.productNumber})</span> : null}{x.exception ? <span className="badge"> {x.exceptionLabel}</span> : null}</td>
                  <td data-label="Classification"><Classification sds={x.sds} /></td>
                  <td data-label="Sheet">{x.sds ? `${x.sds.issueDate ? `Issued ${dateText(x.sds.issueDate)}` : `Obtained ${dateText(x.sds.obtainedOn)}`}${x.sdsOld ? ' (older than the set age)' : ''}` : 'None'}</td>
                  <td data-label="Status"><StatusBadge status={x.status === 'active' ? 'open' : 'closed'} label={x.statusLabel} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function NewChemicalPage({ companyId, me }: { companyId: string; me: WhsMe }) {
  usePageTitle('New register entry');
  const nav = useNavigate();
  const act = useWhsAct(companyId);
  const [mode, setMode] = useState<'product' | 'own'>('product');
  const products = useQuery({ queryKey: ['whs', companyId, 'products-for-register'], queryFn: () => get<{ products: { id: string; number: string; name: string; hazchem: string }[] }>(`/erp/c/${encodeURIComponent(companyId)}/products?limit=500`), retry: false });
  const [v, setV] = useState<Record<string, string>>({ addedOn: localToday() });
  const set = (k: string) => (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value }));
  const save = async () => {
    const body: Record<string, unknown> = { useText: v.useText ?? '', ppe: v.ppe ?? '', exception: v.exception ?? '', exceptionReason: v.exceptionReason ?? '', addedOn: v.addedOn };
    if (mode === 'product') body.productId = v.productId;
    else Object.assign(body, { name: v.name, manufacturer: v.manufacturer ?? '', supplierName: v.supplierName ?? '' });
    const r = await act(() => post<{ id: string }>(whsPath(companyId, `/chemicals?today=${localToday()}`), body), 'Added to the register');
    if (r) nav(whsPage(companyId, `/chemicals/${r.id}`));
  };
  const ok = mode === 'product' ? !!v.productId : !!(v.name ?? '').trim();
  return (
    <div className="stack">
      <div className="row wrap"><Link to={whsPage(companyId, '/chemicals')} className="btn sm"><Icon name="chevronLeft" size={14} /> Hazardous chemicals</Link><h2 className="grow" tabIndex={-1}>New register entry</h2></div>
      <fieldset className="row wrap">
        <legend>The chemical is</legend>
        <label className="checkbox"><input type="radio" name="ch-mode" checked={mode === 'product'} onChange={() => setMode('product')} /> A product in Products (its name, suppliers and sheets are read from there)</label>
        <label className="checkbox"><input type="radio" name="ch-mode" checked={mode === 'own'} onChange={() => setMode('own')} /> Not a product we buy or make (WHS keeps its details)</label>
      </fieldset>
      <div className="form-grid">
        {mode === 'product' ? (
          <div className="field span-2"><label htmlFor="nc-p">Product (required)</label><select id="nc-p" className="select" value={v.productId ?? ''} onChange={set('productId')}><option value="">Choose a product</option>{(products.data?.products ?? []).filter((p) => p.hazchem !== 'no').map((p) => <option key={p.id} value={p.id}>{p.number} {p.name}{p.hazchem === 'not_stated' ? ' (hazard not stated: it will be marked hazardous)' : ''}</option>)}</select>{products.error ? <p className="small whs-warning" role="alert">The products could not be loaded: you may not have access to Products in this company. Ask an ERP administrator, or add the entry as your own chemical.</p> : null}</div>
        ) : (
          <>
            <div className="field"><label htmlFor="nc-n">Name (required)</label><input id="nc-n" className="input" maxLength={200} value={v.name ?? ''} onChange={set('name')} /></div>
            <div className="field"><label htmlFor="nc-m">Manufacturer</label><input id="nc-m" className="input" maxLength={200} value={v.manufacturer ?? ''} onChange={set('manufacturer')} /></div>
            <div className="field"><label htmlFor="nc-s">Supplier</label><input id="nc-s" className="input" maxLength={200} value={v.supplierName ?? ''} onChange={set('supplierName')} /></div>
          </>
        )}
        <div className="field span-2"><label htmlFor="nc-use">Use</label><textarea id="nc-use" className="textarea" rows={2} value={v.useText ?? ''} onChange={set('useText')} /></div>
        <div className="field span-2"><label htmlFor="nc-ppe">PPE</label><input id="nc-ppe" className="input" maxLength={1000} value={v.ppe ?? ''} onChange={set('ppe')} /></div>
        <div className="field"><label htmlFor="nc-ex">Exception</label><select id="nc-ex" className="select" value={v.exception ?? ''} onChange={set('exception')}><option value="">None</option>{Object.entries(me.lists.registers.chemicalExceptions).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        {v.exception ? <div className="field"><label htmlFor="nc-exr">Why it applies (required)</label><input id="nc-exr" className="input" maxLength={1000} value={v.exceptionReason ?? ''} onChange={set('exceptionReason')} /></div> : null}
        <div className="field"><label htmlFor="nc-add">Added on</label><input id="nc-add" type="date" className="input" value={v.addedOn} max={localToday()} onChange={set('addedOn')} /></div>
      </div>
      <div className="row"><button type="button" className="btn primary" disabled={!ok} onClick={() => void save()}>Add to the register</button></div>
    </div>
  );
}

/** Adds a safety data sheet version: the file as obtained, and its transcription. Used by WHS and by Products. */
export function SdsUploadDialog({ title, path, current, onClose, onSaved }: { title: string; path: string; current: string | null; onClose: () => void; onSaved: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [v, setV] = useState<Record<string, string | boolean>>({ obtainedOn: localToday(), signalWord: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k: string) => (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value }));
  const list = (s: unknown) => String(s ?? '').split(/\n|;/).map((x) => x.trim()).filter(Boolean);
  const save = async () => {
    if (!file) return;
    setBusy(true);
    setErr('');
    try {
      const fd = new FormData();
      fd.set('file', file);
      fd.set('data', JSON.stringify({ nameOnSds: v.nameOnSds, manufacturer: v.manufacturer || undefined, issueDate: v.issueDate || null, obtainedOn: v.obtainedOn, obtainedFrom: v.obtainedFrom || undefined, notClassified: !!v.notClassified, signalWord: v.signalWord, hazardClasses: list(v.hazardClasses), hazardStatements: list(v.hazardStatements), pictograms: list(v.pictograms), unNumber: v.unNumber || undefined, dgClass: v.dgClass || undefined, packingGroup: v.packingGroup || undefined, notes: v.notes || undefined, expectedCurrentId: current }));
      await api(path, { method: 'POST', form: fd });
      onSaved();
      onClose();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not save');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal wide title={title} onClose={onClose} footer={<><button type="button" className="btn" onClick={onClose}>Back</button><button type="button" className="btn primary" disabled={!file || !String(v.nameOnSds ?? '').trim() || busy} onClick={() => void save()}>{busy ? 'Saving…' : 'Add this version'}</button></>}>
      <div className="stack">
        <p className="small muted">The sheet is kept exactly as obtained. Copy what it says: BIZOMAT does not classify or change it. {current ? 'The current version becomes superseded and is kept.' : ''}</p>
        {err ? <p className="whs-warning small" role="alert">{err}</p> : null}
        <div className="form-grid">
          <div className="field span-2"><label htmlFor="sds-file">The sheet (PDF or picture, required)</label><input id="sds-file" type="file" accept=".pdf,image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
          <div className="field"><label htmlFor="sds-name">Product name on the sheet (required)</label><input id="sds-name" className="input" maxLength={200} value={String(v.nameOnSds ?? '')} onChange={set('nameOnSds')} /></div>
          <div className="field"><label htmlFor="sds-man">Manufacturer or importer</label><input id="sds-man" className="input" maxLength={200} value={String(v.manufacturer ?? '')} onChange={set('manufacturer')} /></div>
          <div className="field"><label htmlFor="sds-iss">Issue date</label><input id="sds-iss" type="date" className="input" value={String(v.issueDate ?? '')} onChange={set('issueDate')} /></div>
          <div className="field"><label htmlFor="sds-obt">Obtained on</label><input id="sds-obt" type="date" className="input" value={String(v.obtainedOn ?? '')} onChange={set('obtainedOn')} /></div>
          <div className="field"><label htmlFor="sds-from">Obtained from</label><input id="sds-from" className="input" maxLength={300} value={String(v.obtainedFrom ?? '')} onChange={set('obtainedFrom')} /></div>
          <div className="field"><label htmlFor="sds-sig">Signal word</label><select id="sds-sig" className="select" value={String(v.signalWord ?? '')} onChange={set('signalWord')}><option value="">None</option><option value="Danger">Danger</option><option value="Warning">Warning</option></select></div>
          <label className="checkbox mt-field-end"><input type="checkbox" checked={!!v.notClassified} onChange={(e) => setV((x) => ({ ...x, notClassified: e.target.checked }))} /> The sheet says it is not classified as hazardous</label>
          <div className="field span-2"><label htmlFor="sds-hc">Hazard classes (one a line)</label><textarea id="sds-hc" className="textarea" rows={2} value={String(v.hazardClasses ?? '')} onChange={set('hazardClasses')} /></div>
          <div className="field span-2"><label htmlFor="sds-hs">Hazard statements (one a line)</label><textarea id="sds-hs" className="textarea" rows={2} value={String(v.hazardStatements ?? '')} onChange={set('hazardStatements')} /></div>
          <div className="field"><label htmlFor="sds-pic">Pictogram codes (such as GHS02; one a line)</label><textarea id="sds-pic" className="textarea" rows={2} value={String(v.pictograms ?? '')} onChange={set('pictograms')} /></div>
          <div className="field"><label htmlFor="sds-un">UN number</label><input id="sds-un" className="input" maxLength={20} value={String(v.unNumber ?? '')} onChange={set('unNumber')} /></div>
          <div className="field"><label htmlFor="sds-dg">Dangerous goods class</label><input id="sds-dg" className="input" maxLength={20} value={String(v.dgClass ?? '')} onChange={set('dgClass')} /></div>
          <div className="field"><label htmlFor="sds-pg">Packing group</label><input id="sds-pg" className="input" maxLength={10} value={String(v.packingGroup ?? '')} onChange={set('packingGroup')} /></div>
        </div>
      </div>
    </Modal>
  );
}

/** The versions of a sheet, current first; files open for every reader. */
export function SdsVersions({ versions }: { versions: SdsVersion[] }) {
  if (!versions.length) return <p className="muted small">No safety data sheet yet.</p>;
  return (
    <ul className="erp-list">
      {versions.map((s) => (
        <li key={s.id} className="stack">
          <div className="row wrap">
            <StatusBadge status={s.status === 'current' ? 'open' : 'closed'} label={s.statusLabel} />
            <strong className="grow">{s.nameOnSds}</strong>
            <span className="small muted">{s.issueDate ? `Issued ${dateText(s.issueDate)}, ` : ''}obtained {dateText(s.obtainedOn)}</span>
            <a className="btn sm" href={appUrl(s.fileUrl)} target="_blank" rel="noreferrer"><Icon name="doc" size={14} /> Open the sheet</a>
            {s.translationUrl ? <a className="btn sm" href={appUrl(s.translationUrl)} target="_blank" rel="noreferrer">Translation (not part of the original)</a> : null}
          </div>
          <Classification sds={s} />
          {s.unNumber || s.dgClass ? <span className="small">Transport: {[s.unNumber && `UN ${s.unNumber}`, s.dgClass && `class ${s.dgClass}`, s.packingGroup && `packing group ${s.packingGroup}`].filter(Boolean).join(', ')}</span> : null}
        </li>
      ))}
    </ul>
  );
}

export function ChemicalDetail({ companyId, me }: { companyId: string; me: WhsMe }) {
  const { id = '' } = useParams();
  const q = useQuery({ queryKey: ['whs', companyId, 'chemical', id], queryFn: () => get<EntryView>(whsPath(companyId, `/chemicals/${id}?today=${localToday()}`)) });
  const act = useWhsAct(companyId);
  const [dialog, setDialog] = useState<'' | 'edit' | 'place' | 'sds' | 'discontinue' | 'link'>('');
  usePageTitle(q.data ? `${q.data.chemical.number} hazardous chemical` : 'Hazardous chemical');
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const { chemical: x, can } = q.data;
  const refetch = () => void q.refetch();
  const placeFields: W2Field[] = [{ key: 'siteId', label: 'Site', type: 'site', blank: 'Not a site: an Inventory location' }, { key: 'area', label: 'Area', type: 'text' }, { key: 'maxQuantity', label: 'Largest quantity kept', type: 'number', min: 0 }, { key: 'unit', label: 'Unit', type: 'text', max: 20 }];
  return (
    <div className="stack">
      <div className="row wrap">
        <Link to={whsPage(companyId, '/chemicals')} className="btn sm"><Icon name="chevronLeft" size={14} /> Hazardous chemicals</Link>
        <h2 className="grow" tabIndex={-1}>{x.number}: {x.name}</h2>
        <StatusBadge status={x.status === 'active' ? 'open' : 'closed'} label={x.statusLabel} />
        {can.edit ? <button type="button" className="btn primary" onClick={() => setDialog('sds')}><Icon name="upload" /> Add a safety data sheet</button> : null}
        {can.edit ? <button type="button" className="btn" onClick={() => setDialog('edit')}>Change</button> : null}
        {can.edit && !x.productId ? <button type="button" className="btn" onClick={() => setDialog('link')}>Link to a product</button> : null}
        {can.edit && x.status === 'active' ? <button type="button" className="btn" onClick={() => setDialog('discontinue')}>Discontinue</button> : null}
        {can.edit && x.status !== 'active' ? <button type="button" className="btn" onClick={() => void act(() => post(whsPath(companyId, `/chemicals/${x.id}/restore`), {}), 'Back in the register')}>Restore</button> : null}
      </div>
      {q.data.reviewSuggested && can.view ? <p className="whs-warning small" role="note">A new safety data sheet was added since the latest control review: a control review is suggested.</p> : null}
      <Section title="The entry">
        <Props items={[['Product', x.productNumber ? `${x.productNumber} (identity read from Products)` : 'Not a product: WHS keeps its details'], ['Manufacturer', x.manufacturer || '—'], ...(x.productId ? [] : [['Supplier', x.supplierName || '—'] as [string, string]]), ['Use', x.useText || '—'], ['PPE', x.ppe || '—'], ['Exception', x.exception ? `${x.exceptionLabel}: ${x.exceptionReason}` : 'None'], ['Added', dateText(x.addedOn)], ...(x.status !== 'active' ? [['Discontinued', `${dateText(x.discontinuedOn)}: ${x.discontinuedReason}`] as [string, string]] : []), ['Control review', <DueText key="r" date={q.data.reviewDue} overdue={q.data.reviewOverdue} />]]} />
      </Section>
      <Section title="Safety data sheets"><SdsVersions versions={q.data.sds.versions} /></Section>
      <Section title="Places" actions={can.edit ? <button type="button" className="btn sm" onClick={() => setDialog('place')}><Icon name="plus" size={14} /> Add a place</button> : undefined}>
        {q.data.places.filter((p) => !p.removed).length ? (
          <ul className="erp-list">
            {q.data.places.filter((p) => !p.removed).map((p, i) => (
              <li key={p.id} className="row wrap">
                <span className="grow">{p.locationCode ? `${p.warehouseName} ${p.locationCode}` : p.siteName}{p.area ? `: ${p.area}` : ''}</span>
                {p.maxQuantity != null ? <span className="small muted">Up to {p.maxQuantity} {p.unit}</span> : null}
                {can.edit ? <button type="button" className="btn sm" aria-label={`Remove place ${i + 1}: ${p.area || p.siteName || p.locationCode}`} onClick={() => void act(() => post(whsPath(companyId, `/chemicals/${x.id}/places/${p.id}/remove`), {}), 'Place removed')}>Remove</button> : null}
              </li>
            ))}
          </ul>
        ) : <p className="muted small">No place recorded.</p>}
        {q.data.onHand ? <p className="small">On hand now (from Inventory): {q.data.onHand.length ? q.data.onHand.map((o) => `${o.warehouseName} ${o.locationCode}: ${o.quantity}`).join('; ') : 'none'}</p> : null}
      </Section>
      <LabelChecksPanel companyId={companyId} me={me} entityType="chemical" entityId={x.id} checks={q.data.labelChecks} canAdd={me.can.registers} onSaved={refetch} />
      {can.view ? <ReviewsPanel companyId={companyId} me={me} entityType="chemical" entityId={x.id} reviews={q.data.reviews} canAdd={me.can.registers} onSaved={refetch} title="Control reviews" /> : null}
      <RetentionNote retention={q.data.retention} />
      <Section title="Files" actions={can.edit ? <WhsUpload companyId={companyId} kind="chemical" id={x.id} onDone={refetch} /> : undefined}><WhsFiles companyId={companyId} files={q.data.files} onRemoved={refetch} canRemove={can.edit} /></Section>
      {q.data.history.length ? <History events={q.data.history} /> : null}
      {dialog === 'sds' ? <SdsUploadDialog title={`A safety data sheet for ${x.number}`} path={whsPath(companyId, `/chemicals/${x.id}/sds?today=${localToday()}`)} current={q.data.sds.current?.id ?? null} onClose={() => setDialog('')} onSaved={refetch} /> : null}
      {dialog === 'place' ? <W2FormDialog title="Add a place" me={me} submitLabel="Add" fields={placeFields} ready={(v) => !!v.siteId} intro="Places at an Inventory location are added from the import, or by WHS managers mapping warehouses to sites." onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, `/chemicals/${x.id}/places`), apiValues(placeFields, v)), 'Place added'))} onClose={() => setDialog('')} /> : null}
      {dialog === 'edit' ? <W2FormDialog wide title={`Change ${x.number}`} me={me} submitLabel="Save" initial={{ useText: x.useText, ppe: x.ppe, ...(x.productId ? {} : { name: x.name, manufacturer: x.manufacturer, supplierName: x.supplierName ?? '' }) }} fields={[...(x.productId ? [] : [{ key: 'name', label: 'Name', type: 'text', required: true } as W2Field, { key: 'manufacturer', label: 'Manufacturer', type: 'text' } as W2Field, { key: 'supplierName', label: 'Supplier', type: 'text' } as W2Field]), { key: 'useText', label: 'Use', type: 'textarea' }, { key: 'ppe', label: 'PPE', type: 'text', max: 1000 }]} onSubmit={async (v) => !!(await act(() => patch(whsPath(companyId, `/chemicals/${x.id}`), v), 'Entry saved'))} onClose={() => setDialog('')} /> : null}
      {dialog === 'discontinue' ? <W2FormDialog title={`Discontinue ${x.number}`} me={me} submitLabel="Discontinue" initial={{ on: localToday() }} fields={[{ key: 'on', label: 'Date', type: 'date', required: true }, { key: 'reason', label: 'Why', type: 'textarea', required: true, max: 1000 }]} onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, `/chemicals/${x.id}/discontinue`), v), 'Discontinued'))} onClose={() => setDialog('')} /> : null}
      {dialog === 'link' ? <LinkProductDialog companyId={companyId} me={me} entryId={x.id} onClose={() => setDialog('')} /> : null}
    </div>
  );
}

function LinkProductDialog({ companyId, me, entryId, onClose }: { companyId: string; me: WhsMe; entryId: string; onClose: () => void }) {
  const act = useWhsAct(companyId);
  const products = useQuery({ queryKey: ['whs', companyId, 'products-for-register'], queryFn: () => get<{ products: { id: string; number: string; name: string; hazchem: string }[] }>(`/erp/c/${encodeURIComponent(companyId)}/products?limit=500`), retry: false });
  const opts = Object.fromEntries((products.data?.products ?? []).filter((p) => p.hazchem !== 'no').map((p) => [p.id, `${p.number} ${p.name}`]));
  return <W2FormDialog title="Link to a product" me={me} submitLabel="Link" intro={<>The entry then reads its name and suppliers from Products, and its safety data sheets move to the product (they are not copied). This cannot be undone.{products.error ? <span className="whs-warning" role="alert"> The products could not be loaded: you may not have access to Products in this company.</span> : null}</>} fields={[{ key: 'productId', label: 'Product', type: 'select', options: opts, required: true }]} onSubmit={async (v) => !!(await act(() => post(whsPath(companyId, `/chemicals/${entryId}/link-product`), { productId: v.productId }), 'Linked to the product'))} onClose={onClose} />;
}

export function ChemicalsImportPage({ companyId, me }: { companyId: string; me: WhsMe }) {
  usePageTitle('Import the register');
  const act = useWhsAct(companyId);
  const [csv, setCsv] = useState('');
  const [dry, setDry] = useState<{ token: string; ready: number; refused: number; rows: { row: number; ok: boolean; errors: string[]; name: string }[] } | null>(null);
  const [said, setSaid] = useState('');
  if (!me.can.registers) return <EmptyState icon="lock" title="Only WHS staff import the register" />;
  return (
    <div className="stack">
      <div className="row wrap"><Link to={whsPage(companyId, '/chemicals')} className="btn sm"><Icon name="chevronLeft" size={14} /> Hazardous chemicals</Link><h2 className="grow" tabIndex={-1}>Import the register</h2></div>
      <p className="small">A CSV file with a header row. Columns: Product (number or SKU), Name, Manufacturer, Supplier, Site (code), Warehouse and Location (codes), Area, Max quantity, Unit, Use, PPE, Exception, Exception reason, Added on. The import never creates products, sites or locations. At most 1,000 rows.</p>
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
      <div className="field"><label htmlFor="imp-file">The file</label><input id="imp-file" type="file" accept=".csv,text/csv" onChange={async (e) => { const f = e.target.files?.[0]; setDry(null); setCsv(f ? await f.text() : ''); }} /></div>
      <div className="row"><button type="button" className="btn" disabled={!csv} onClick={async () => { const r = await act(() => post<any>(whsPath(companyId, `/chemicals/import?today=${localToday()}`), { csv, dryRun: true }), ''); if (r) { setDry(r); setSaid(`${r.ready} rows ready, ${r.refused} refused.`); } }}>Check the file</button></div>
      {dry ? (
        <Section title={`${dry.ready} rows ready, ${dry.refused} refused`}>
          <ul className="erp-list">{dry.rows.map((r) => <li key={r.row} className="row wrap"><span>Row {r.row}</span><span className="grow">{r.name}</span>{r.ok ? <span className="badge success">Ready</span> : <span className="badge danger">{r.errors.join('; ')}</span>}</li>)}</ul>
          <div className="row"><button type="button" className="btn primary" disabled={!dry.ready} onClick={async () => { const r = await act(() => post<any>(whsPath(companyId, `/chemicals/import?today=${localToday()}`), { csv, token: dry.token }), 'Imported'); if (r) { setSaid(`${r.imported} entries imported.`); setDry(null); setCsv(''); } }}>Import {dry.ready} rows</button></div>
        </Section>
      ) : null}
    </div>
  );
}
