// The Marketplace and Intelligence staff console in the ERP (/erp/mkt-admin), for BIZOMAT's named staff: the dashboard,
// supplier review and verification, listing moderation, categories, RFQ monitoring, complaints, notifications, the
// document access log, research sources, surveys, the consent register, publications, the audit log, staff roles and the
// switches. Every action is checked against the person's roles on the server (src/worker/marketplace/staff.ts); this
// screen shows only the sections the person's permissions open. Two-factor sign-in is required.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, errorMessage, get, post, put, setReauthHandler } from '../../lib/api';
import { appUrl } from '../../lib/base';
import { usePageTitle } from '../../lib/hooks';
import { Loading, PageHeader } from '../../components/ui/ui';
import { Modal, useToast } from '../../components/ui/overlays';
import '../../styles/maintenance.css';
import '../../styles/erp.css';
import '../../styles/marketplace.css';
import { DISCLAIMER, dateText, money, openDocument, timeText, type Category } from './api';
import { Q, Table, useAct, useStaff } from './staff-common';
import { Notice } from './common';
import { ResearchArea } from './Research';

const A = '/mkt-admin';
const codeOf = (e: unknown) => (e instanceof ApiError ? (e.details as { code?: string } | undefined)?.code : undefined);

export interface StaffMe {
  roles: { role: string; label: string }[];
  can: Record<string, boolean>;
}

export function StaffConsole() {
  usePageTitle('Marketplace and Intelligence console');
  const me = useQuery({ queryKey: ['mkt-admin', 'me'], queryFn: () => get<StaffMe>(`${A}/me`), retry: false });
  const probe = useQuery({ queryKey: ['mkt-admin', 'probe'], queryFn: () => get(`${A}/dashboard`), retry: false, enabled: !!me.data });
  if (me.error) return <div className="page"><PageHeader title="Not available" /><p className="muted">This console is for BIZOMAT’s Marketplace and Intelligence staff.</p></div>;
  if (!me.data) return <Loading />;
  const mfa = codeOf(probe.error);
  if (mfa === 'MFA_ENROLMENT_REQUIRED' || mfa === 'MFA_REQUIRED') return <SecurityGate enrol={mfa === 'MFA_ENROLMENT_REQUIRED'} />;
  if (!probe.data && !probe.error) return <Loading />;
  const can = me.data.can;
  const tab = (to: string, label: string, perm: string, end = false) => (can[perm] ? <NavLink key={to} to={`/mkt-admin${to}`} end={end} className={({ isActive }) => `tab${isActive ? ' active' : ''}`}>{label}</NavLink> : null);
  return (
    <div className="page crm-page">
      <StaffReauth />
      <PageHeader title="Marketplace and Intelligence console" subtitle={`Your roles: ${me.data.roles.map((r) => r.label).join(', ')}. Every action is recorded.`} />
      <nav className="tabs mt-tabs erp-area-tabs" aria-label="Console sections">
        {tab('', 'Dashboard', 'dashboard.view', true)}
        {tab('/suppliers', 'Suppliers', 'suppliers.view')}
        {tab('/listings', 'Listings', 'suppliers.view')}
        {tab('/categories', 'Categories', 'suppliers.view')}
        {tab('/rfqs', 'Requests', 'rfqs.view')}
        {tab('/complaints', 'Complaints', 'complaints.view')}
        {tab('/notifications', 'Notifications', 'notifications.view')}
        {tab('/access', 'Document access', 'access_log.view')}
        {tab('/research', 'Research', 'research.view')}
        {tab('/audit', 'Audit log', 'audit.search')}
        {tab('/staff', 'Staff roles', 'staff.manage')}
        {tab('/flags', 'Switches', 'flags.view')}
      </nav>
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path="suppliers" element={<Suppliers />} />
        <Route path="suppliers/:company" element={<SupplierReview can={can} />} />
        <Route path="listings" element={<Listings can={can} />} />
        <Route path="categories" element={<Categories can={can} />} />
        <Route path="rfqs" element={<Rfqs />} />
        <Route path="rfqs/:id" element={<RfqReview can={can} />} />
        <Route path="complaints" element={<Complaints can={can} />} />
        <Route path="notifications" element={<Notifications can={can} />} />
        <Route path="access" element={<AccessLog />} />
        <Route path="research/*" element={<ResearchArea can={can} />} />
        <Route path="audit" element={<Audit />} />
        <Route path="staff" element={<Staff />} />
        <Route path="flags" element={<Flags />} />
      </Routes>
    </div>
  );
}

// ------------------------------------------------------------------ two-factor sign-in

function SecurityGate({ enrol }: { enrol: boolean }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [start, setStart] = useState<{ secret: string; qr: string | null } | null>(null);
  const [code, setCode] = useState('');
  const [codes, setCodes] = useState<string[] | null>(null);
  const done = () => qc.invalidateQueries({ queryKey: ['mkt-admin'] });
  return (
    <div className="page crm-page">
      <PageHeader title="Two-factor sign-in" subtitle="The Marketplace and Intelligence console needs a code from an authenticator app, every session." />
      <section className="card card-pad stack">
        {codes ? (
          <>
            <p>Keep these recovery codes somewhere safe. Each works once. They are not shown again.</p>
            <pre>{codes.join('\n')}</pre>
            <button className="btn primary" onClick={() => void done()}>Continue</button>
          </>
        ) : enrol && !start ? (
          <button className="btn primary" onClick={async () => { try { setStart(await post(`${A}/security/mfa/start`, {})); } catch (err) { toast(errorMessage(err), 'error'); } }}>Set up an authenticator app</button>
        ) : (
          <>
            {start ? <>{start.qr ? <img src={start.qr} alt="QR code for your authenticator app" width={200} height={200} /> : null}<p className="small">Or type this key: <code>{start.secret}</code></p></> : <p>Enter the 6-digit code from your authenticator app.</p>}
            <div className="row"><input aria-label="Code" className="input" inputMode="numeric" maxLength={8} value={code} onChange={(e) => setCode(e.target.value)} /><button className="btn primary" onClick={async () => {
              try {
                if (start) {
                  const r = await post<{ recoveryCodes: string[] }>(`${A}/security/mfa/confirm`, { code: code.trim() });
                  setCodes(r.recoveryCodes);
                } else {
                  await post(`${A}/security/verify`, { code: code.trim() });
                  await done();
                }
              } catch (err) {
                toast(errorMessage(err), 'error');
              }
            }}>Confirm</button></div>
          </>
        )}
      </section>
    </div>
  );
}

/** Sensitive actions (granting a role, identified responses) need the password and a code from the last 10 minutes. */
function StaffReauth() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const pending = useRef<((ok: boolean) => void) | null>(null);
  useEffect(() => {
    setReauthHandler(() => new Promise<boolean>((resolve) => { pending.current?.(false); pending.current = resolve; setPassword(''); setCode(''); setError(null); setOpen(true); }));
    return () => setReauthHandler(null);
  }, []);
  const finish = (ok: boolean) => { setOpen(false); setPassword(''); pending.current?.(ok); pending.current = null; };
  if (!open) return null;
  return (
    <Modal title="Confirm it is you" onClose={() => finish(false)} footer={<><button className="btn" onClick={() => finish(false)}>Cancel</button><button className="btn primary" onClick={async () => { try { await post(`${A}/security/reauth`, { password, code: code.replace(/\s/g, '') }); finish(true); } catch (err) { setError(errorMessage(err)); } }}>Confirm</button></>}>
      <div className="form-grid">
        <div className="field mkt-span-2"><label htmlFor="sr-pw">Password</label><input id="sr-pw" type="password" className="input" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        <div className="field mkt-span-2"><label htmlFor="sr-code">Code from your authenticator app</label><input id="sr-code" className="input" inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} /></div>
        {error ? <p className="mkt-span-2" role="alert">{error}</p> : null}
      </div>
    </Modal>
  );
}

// ------------------------------------------------------------------ shared pieces

const ask = (text: string) => (window.prompt(text) ?? '').trim();

// ------------------------------------------------------------------ dashboard

function Dashboard() {
  const q = useStaff('/dashboard');
  const M = ({ label, value, to }: { label: string; value: ReactNode; to?: string }) => (
    <div className="mkt-metric">{to ? <a href={appUrl(`/mkt-admin${to}`)}><strong>{value}</strong></a> : <strong>{value}</strong>}<span className="muted small">{label}</span></div>
  );
  return (
    <Q q={q}>
      {(d: any) => (
        <div className="stack">
          <section className="card card-pad stack" aria-labelledby="mkt-attention">
            <h2 id="mkt-attention" className="crm-subhead">Needs attention</h2>
            {d.attention.length ? <ul>{d.attention.map((a: string) => <li key={a}>{a}</li>)}</ul> : <p className="muted">Nothing needs attention.</p>}
            <p className="small muted">Switches: {Object.entries(d.switches as Record<string, boolean>).map(([k, v]) => `${k} ${v ? 'on' : 'off'}`).join(', ')}. They are changed only in the Control Centre, with the owner’s approval.</p>
          </section>
          <section className="card card-pad stack"><h2 className="crm-subhead">Documents and email</h2><div className="mkt-metrics">
            <M label="Malware scanner" value={d.documents.scanner === 'available' ? 'Working' : d.documents.scanner === 'off' ? 'Switched off' : 'Not answering'} />
            <M label="Scanner last asked for work" value={d.documents.scannerLastPollAt ? timeText(d.documents.scannerLastPollAt) : 'Never'} />
            <M label="Documents waiting for a malware scan" value={d.documents.scan.pending} />
            <M label="Being scanned" value={d.documents.scan.scanning} />
            <M label="Could not be scanned" value={d.documents.scan.failed} />
            <M label="Found infected (blocked)" value={d.documents.scan.infected} />
            <M label="Oldest waiting since" value={d.documents.scan.oldestPendingAt ? timeText(d.documents.scan.oldestPendingAt) : 'None waiting'} />
            <M label={`Marketplace emails today (limit ${d.email.limits.platformPerDay})`} value={d.email.today} to="/notifications" />
            <M label="Surveys whose answers are deleted within 30 days" value={d.retention.surveysDueWithin30Days} />
          </div></section>
          <section className="card card-pad stack"><h2 className="crm-subhead">Supplier applications</h2><div className="mkt-metrics">
            <M label="Identity check pending" value={d.applications.stages.identity_check_pending} to="/suppliers" />
            <M label="Documents to review" value={d.applications.stages.evidence_review_pending} to="/suppliers" />
            <M label="Waiting for a decision" value={d.applications.stages.submitted} to="/suppliers" />
            <M label="More information asked" value={d.applications.stages.info_required} to="/suppliers" />
          </div>
          {d.applications.reviewers.length ? <Table head={['Reviewer, last 30 days', 'Decisions', 'Checks recorded']} rows={d.applications.reviewers.map((r: any) => [r.name, r.decisions, r.checks])} /> : <p className="muted small">No reviews in the last 30 days.</p>}
          </section>
          <section className="card card-pad stack"><h2 className="crm-subhead">Public search, last 24 hours</h2>
            <Table head={['Route', 'Requests', 'Server errors', `Slow (${d.search.slowMs} ms or more)`, 'Average', 'Longest']} rows={d.search.routes.map((r: any) => [r.route, r.requests, r.errors, r.slow, r.averageMs === null ? 'None' : `${r.averageMs} ms`, `${r.maxMs} ms`])} />
          </section>
          <section className="card card-pad stack"><h2 className="crm-subhead">Suppliers and listings</h2><div className="mkt-metrics">
            <M label="Applications waiting" value={d.suppliers.pendingApplications} to="/suppliers" />
            <M label="Changes waiting" value={d.suppliers.changesWaiting} />
            <M label="Approved suppliers" value={d.suppliers.approved} />
            <M label="Suspended" value={d.suppliers.suspended} />
            <M label="Active listings" value={d.listings.active} />
            <M label="Documents expiring in 30 days" value={d.evidence.expiringIn30Days} />
            <M label="Documents expired" value={d.evidence.expired} />
          </div></section>
          <section className="card card-pad stack"><h2 className="crm-subhead">Requests for quotation</h2><div className="mkt-metrics">
            <M label="Submitted" value={d.rfqs.submitted} />
            <M label="Held for review" value={d.rfqs.heldForReview} to="/rfqs" />
            <M label="Open" value={d.rfqs.open} />
            <M label="Invitations awaiting a response" value={d.rfqs.invitationsAwaitingResponse} />
            <M label="Supplier response rate" value={d.rfqs.responseRate === null ? 'None yet' : `${d.rfqs.responseRate}%`} />
            <M label="Quotations received" value={d.rfqs.quotationsReceived} />
            {Object.entries(d.rfqs.outcomes as Record<string, number>).map(([k, v]) => <M key={k} label={`Outcome: ${k === 'none' ? 'not recorded' : k.replace('_', ' ')}`} value={v} />)}
          </div></section>
          <section className="card card-pad stack"><h2 className="crm-subhead">Complaints, research and delivery</h2><div className="mkt-metrics">
            <M label="Open complaints" value={d.complaints.open} to="/complaints" />
            <M label="Survey responses" value={d.research.surveyResponses} />
            <M label="Consent withdrawals" value={d.research.consentWithdrawals} />
            <M label="Publications awaiting approval" value={d.research.publicationsAwaitingApproval} />
            <M label="Notification failures" value={d.notifications.failed} to="/notifications" />
          </div>
          {d.research.surveys.length ? <Table head={['Survey', 'Status', 'Responses']} rows={d.research.surveys.map((s: any) => [s.title, s.status, s.responses])} /> : null}
          </section>
        </div>
      )}
    </Q>
  );
}

// ------------------------------------------------------------------ suppliers

function Suppliers() {
  const [status, setStatus] = useState('submitted');
  const q = useStaff(`/suppliers?status=${status}`, [status]);
  return (
    <section className="card card-pad stack">
      <div className="row"><h2 className="crm-subhead grow">Suppliers</h2><select aria-label="Status" className="select" value={status} onChange={(e) => setStatus(e.target.value)}>{[['submitted', 'Waiting for review'], ['identity_check_pending', 'Identity check pending'], ['evidence_review_pending', 'Documents to review'], ['info_required', 'More information asked'], ['changes', 'Changes waiting'], ['approved', 'Approved'], ['rejected', 'Not approved'], ['suspended', 'Suspended'], ['draft', 'Drafts'], ['', 'All']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
      <Q q={q}>{(d: any) => <Table head={['Supplier', 'Company', 'ABN', 'Stage', 'Documents', 'Passed checks', 'Submitted']} rows={d.suppliers.map((s: any) => [<a key="a" href={appUrl(`/mkt-admin/suppliers/${s.companyId}`)}>{s.displayName}</a>, s.companyName, `${s.abn ?? ''} ${s.abnStatus === 'active' ? '(register: active)' : s.abnStatus === 'format_ok' ? '(format checked)' : ''}`, (s.stageLabel ?? s.statusLabel) + (s.changesWaiting ? ' (changes waiting)' : ''), s.documents, s.passedChecks, dateText(s.submittedAt)])} />}</Q>
    </section>
  );
}

function SupplierReview({ can }: { can: Record<string, boolean> }) {
  const { company = '' } = useParams();
  const q = useStaff(`/suppliers/${company}`);
  const act = useAct();
  const toast = useToast();
  const [check, setCheck] = useState({ checkType: 'abn_registry', result: 'passed', evidenceId: '', subject: '', note: '', validUntil: '' });
  return (
    <Q q={q}>
      {(d: any) => (
        <div className="stack">
          <section className="card card-pad stack">
            <div className="row wrap"><h2 className="crm-subhead grow">{d.supplier.displayName}</h2><span className="badge">{d.application?.label ?? d.supplier.statusLabel}</span></div>
            {d.application?.infoRequest && d.application.stage === 'info_required' ? <p className="small"><strong>More information asked</strong> ({timeText(d.application.infoRequestedAt)}): {d.application.infoRequest}</p> : null}
            <div className="small">Contact for BIZOMAT (private): {d.supplier.contactName || 'none'} {d.supplier.contactEmail} {d.supplier.contactPhone}. Areas served: {d.supplier.areasServed || 'not stated'}. Participation statement {d.application?.participationVersion ? `version ${d.application.participationVersion}, accepted ${timeText(d.application.participationAcceptedAt)}` : 'not recorded'}.</div>
            {d.possibleDuplicates?.length ? <div className="notice"><strong>Possible duplicates</strong> (for your judgement, never a refusal): {d.possibleDuplicates.map((x: any) => `${x.displayName} (${x.status}: ${x.reasons.join(', ')})`).join('; ')}</div> : null}
            {d.identityLookups?.length ? <Table head={['Register look-up', 'Number', 'Outcome', 'What it said', 'When']} rows={d.identityLookups.map((l: any) => [l.source === 'abn_lookup' ? 'ABN Lookup (automated)' : l.source === 'companies_house' ? 'Companies House (automated)' : 'No register (manual review)', l.identifier, l.outcome, l.detail, timeText(l.checkedAt)])} /> : null}
            {d.conflictOfInterest ? <p className="badge danger">You work in this business: another member of staff must decide about it.</p> : null}
            {d.company ? <div className="small"><div><strong>Registered company</strong>: {d.company.legal_name || d.company.name}, ABN {d.company.abn ?? 'none'} ({d.company.abn_status === 'active' ? 'active on the register' : d.company.abn_status === 'format_ok' ? 'format checked only' : d.company.abn_status}). Registration status: {d.company.registrationStatus.replace(/_/g, ' ')}.</div><div>{d.company.address_line1}, {d.company.suburb} {d.company.state} {d.company.postcode}. {d.company.email} {d.company.email_verified_at ? '(confirmed)' : '(not confirmed)'}, {d.company.phone}</div></div> : null}
            <p>{d.supplier.summary}</p>
            <p className="small">{d.supplier.description}</p>
            <div className="small">Website {d.supplier.website || 'none'}. Public email {d.supplier.publicEmail || 'none'}, phone {d.supplier.publicPhone || 'none'}.</div>
            <Table head={['Location', 'Street (private)', 'Place']} rows={d.locations.map((l: any) => [l.label || l.kind, l.addressLine, `${l.suburb} ${l.state} ${l.postcode} ${l.country}`])} />
            <Table head={['Capability', 'Processes', 'Equipment', 'Materials', 'Capacity', 'Standards (declared)']} rows={d.capabilities.map((x: any) => [x.title, x.processes, x.equipment, x.materials, x.capacity, x.standards])} />
            {can['suppliers.decide'] ? (
              <div className="row wrap">
                <button className="btn primary" onClick={() => void act(() => post(`${A}/suppliers/${company}/approve`, { note: ask('A note for the record (optional)') }), 'Approved and published')}>Approve{d.supplier.changesSubmitted ? ' changes' : ''}</button>
                {d.supplier.status === 'submitted' ? <button className="btn" onClick={() => { const note = ask('What does the business need to add or change? It is told this note.'); if (note) void act(() => post(`${A}/suppliers/${company}/request-info`, { note }), 'Sent back for more information'); }}>Ask for more information</button> : null}
                <button className="btn" onClick={() => { const note = ask('Why not? The business is told.'); if (note) void act(() => post(`${A}/suppliers/${company}/reject`, { note }), 'Not approved'); }}>Do not approve</button>
                {d.supplier.status === 'suspended' ? <button className="btn" onClick={() => { const note = ask('Why is it reinstated?'); if (note) void act(() => post(`${A}/suppliers/${company}/reinstate`, { note }), 'Reinstated'); }}>Reinstate</button> : <button className="btn ghost danger" onClick={() => { const note = ask('Why is it suspended? The business is told.'); if (note) void act(() => post(`${A}/suppliers/${company}/suspend`, { note }), 'Suspended'); }}>Suspend</button>}
              </div>
            ) : null}
          </section>
          <section className="card card-pad stack">
            <h2 className="crm-subhead">Documents</h2>
            <Notice>Private. Opening one is recorded with your name. A document is opened only after its malware scan is clean.</Notice>
            <Table head={['Document', 'Issuer', 'Expires', 'Scan', 'Review', '']} rows={d.evidence.map((e: any) => [`${e.title} (${e.kindLabel})${e.removedAt ? ' (withdrawn)' : ''}`, e.issuer, `${dateText(e.expiresOn)} ${e.expiry === 'expired' ? '(expired)' : e.expiry === 'expiring' ? '(expiring)' : ''}`, e.scanStatus, `${e.reviewLabel ?? ''}${e.review?.reviewer ? ` by ${e.review.reviewer}` : ''}`, can['evidence.open'] && e.scanStatus === 'clean' ? <button key="o" className="btn sm" onClick={() => void openDocument(`${A}/suppliers/${company}/evidence/${e.id}/link`).catch((err) => toast(errorMessage(err), 'error'))}>Open</button> : can['evidence.open'] && e.scanStatus === 'failed' && e.documentId ? <button key="r" className="btn sm" onClick={() => { const reason = (window.prompt('Why is it scanned again? (recorded)') ?? '').trim(); if (reason) void post(`${A}/documents/${e.documentId}/rescan`, { reason }).then(() => toast('Sent back to the malware scanner')).catch((err) => toast(errorMessage(err), 'error')); }}>Scan again</button> : ''])} />
          </section>
          <section className="card card-pad stack">
            <div className="row"><h2 className="crm-subhead grow">Verification record</h2>{can['checks.record'] ? <button className="btn sm" onClick={() => void act(() => post(`${A}/suppliers/${company}/identity-lookup`, {}), 'Looked up on the register')}>Look up the register again</button> : null}</div>
            <Notice>Business identity checks are about who the business is. Documents sighted only record that BIZOMAT saw a document issued by someone else. BIZOMAT certifies no one and assesses no quality.</Notice>
            <Table head={['Check', 'Area', 'Result', 'Subject', 'Valid until', 'Recorded', 'Note (private)', '']} rows={d.checks.map((k: any) => [k.label, k.area === 'identity' ? 'Identity' : 'Document sighted', k.revokedAt ? `Revoked: ${k.revokedReason}` : k.result, k.subject, dateText(k.validUntil), `${timeText(k.checkedAt)} by ${k.checkedBy}${k.automated ? ' (automated)' : ''}`, k.note, can['checks.record'] && !k.revokedAt ? <button key="r" className="btn sm ghost danger" onClick={() => { const reason = ask('Why is it revoked?'); if (reason) void act(() => post(`${A}/suppliers/${company}/checks/${k.id}/revoke`, { reason }), 'Revoked'); }}>Revoke</button> : ''])} />
            {can['checks.record'] ? (
              <div className="form-grid">
                <div className="field"><label htmlFor="ck-type">Check</label><select id="ck-type" className="select" value={check.checkType} onChange={(e) => setCheck({ ...check, checkType: e.target.value })}>{d.checkTypes.map((t: any) => <option key={t.key} value={t.key}>{t.area === 'identity' ? 'Identity: ' : 'Document: '}{t.label}</option>)}</select></div>
                <div className="field"><label htmlFor="ck-res">Result</label><select id="ck-res" className="select" value={check.result} onChange={(e) => setCheck({ ...check, result: e.target.value })}><option value="passed">Passed</option><option value="failed">Not passed</option></select></div>
                <div className="field"><label htmlFor="ck-doc">Document it rests on</label><select id="ck-doc" className="select" value={check.evidenceId} onChange={(e) => setCheck({ ...check, evidenceId: e.target.value })}><option value="">None</option>{d.evidence.filter((e: any) => !e.removedAt).map((e: any) => <option key={e.id} value={e.id}>{e.title}</option>)}</select></div>
                <div className="field"><label htmlFor="ck-sub">Subject (for a document: the standard it names)</label><input id="ck-sub" className="input" maxLength={160} value={check.subject} onChange={(e) => setCheck({ ...check, subject: e.target.value })} /></div>
                <div className="field"><label htmlFor="ck-until">Valid until (optional)</label><input id="ck-until" type="date" className="input" value={check.validUntil} onChange={(e) => setCheck({ ...check, validUntil: e.target.value })} /></div>
                <div className="field"><label htmlFor="ck-note">Note (private)</label><input id="ck-note" className="input" maxLength={1000} value={check.note} onChange={(e) => setCheck({ ...check, note: e.target.value })} /></div>
                <div className="row mkt-span-2"><div className="grow" /><button className="btn primary" onClick={() => void act(() => post(`${A}/suppliers/${company}/checks`, { ...check, evidenceId: check.evidenceId || null, validUntil: check.validUntil || null }), 'Check recorded')}>Record check</button></div>
              </div>
            ) : null}
          </section>
          <section className="card card-pad stack">
            <h2 className="crm-subhead">History</h2>
            <ul className="mkt-list">{d.events.map((e: any) => <li key={e.id}><span className="muted small">{timeText(e.at)}</span> {e.summary} <span className="muted small">({e.actorKind === 'admin' ? 'BIZOMAT' : 'business'}: {e.actorName})</span></li>)}</ul>
          </section>
        </div>
      )}
    </Q>
  );
}

function Listings({ can }: { can: Record<string, boolean> }) {
  const [status, setStatus] = useState('published');
  const q = useStaff(`/listings?status=${status}`, [status]);
  const act = useAct();
  return (
    <section className="card card-pad stack">
      <div className="row"><h2 className="crm-subhead grow">Listings</h2><select aria-label="Status" className="select" value={status} onChange={(e) => setStatus(e.target.value)}><option value="published">Published</option><option value="draft">Drafts</option><option value="removed">Removed</option></select></div>
      <Q q={q}>{(d: any) => <Table head={['Listing', 'Supplier', 'Status', '']} rows={d.listings.map((l: any) => [l.title, l.supplier, l.removedByAdmin ? `Removed by BIZOMAT: ${l.removedReason}` : l.status, can['listings.moderate'] ? (l.removedByAdmin ? <button key="r" className="btn sm" onClick={() => { const reason = ask('Why is it restored?'); if (reason) void act(() => post(`${A}/listings/${l.companyId}/${l.id}/restore`, { reason }), 'Restored as a draft'); }}>Restore</button> : l.status !== 'removed' ? <button key="r" className="btn sm ghost danger" onClick={() => { const reason = ask('Why is it removed? The business is told.'); if (reason) void act(() => post(`${A}/listings/${l.companyId}/${l.id}/remove`, { reason }), 'Removed'); }}>Remove</button> : '') : ''])} />}</Q>
    </section>
  );
}

function Categories({ can }: { can: Record<string, boolean> }) {
  const q = useStaff<{ categories: Category[] }>('/categories');
  const act = useAct();
  const [f, setF] = useState({ id: '', name: '', parentId: '' });
  return (
    <section className="card card-pad stack">
      <h2 className="crm-subhead">Industrial categories</h2>
      <Notice>Two levels. Ids are permanent: rename or archive a category, never re-use its id.</Notice>
      <Q q={q}>{(d) => <ul className="mkt-list">{d.categories.map((c) => <li key={c.id}><strong>{c.name}</strong> <span className="muted small">{c.id}{c.archived ? ' (archived)' : ''}</span>{can['categories.manage'] ? <button className="btn sm" onClick={() => void act(() => put(`${A}/categories/${c.id}`, { name: c.name, archived: !c.archived }), 'Saved')}>{c.archived ? 'Restore' : 'Archive'}</button> : null}<div className="small">{c.children.map((x) => `${x.name}${x.archived ? ' (archived)' : ''}`).join(', ')}</div></li>)}</ul>}</Q>
      {can['categories.manage'] ? (
        <div className="form-grid">
          <div className="field"><label htmlFor="cat-id">Id</label><input id="cat-id" className="input" value={f.id} onChange={(e) => setF({ ...f, id: e.target.value })} placeholder="lower-case-and-hyphens" /></div>
          <div className="field"><label htmlFor="cat-name">Name</label><input id="cat-name" className="input" maxLength={80} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
          <div className="field"><label htmlFor="cat-parent">Under</label><select id="cat-parent" className="select" value={f.parentId} onChange={(e) => setF({ ...f, parentId: e.target.value })}><option value="">Top level</option>{q.data?.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div className="row"><button className="btn primary" onClick={() => void act(() => post(`${A}/categories`, { ...f, parentId: f.parentId || null }), 'Category added')}>Add category</button></div>
        </div>
      ) : null}
    </section>
  );
}

// ------------------------------------------------------------------ requests for quotation

function Rfqs() {
  const [view, setView] = useState('');
  const q = useStaff(`/rfqs?view=${view}`, [view]);
  return (
    <section className="card card-pad stack">
      <div className="row"><h2 className="crm-subhead grow">Requests for quotation</h2><select aria-label="View" className="select" value={view} onChange={(e) => setView(e.target.value)}><option value="">All</option><option value="held">Held for review</option><option value="incomplete">Incomplete or stalled</option><option value="reported">Reported</option></select></div>
      <Notice>{DISCLAIMER}</Notice>
      <Q q={q}>{(d: any) => <Table head={['Reference', 'Buyer', 'Title', 'Status', 'Invited', 'Responded', 'Reports', 'Updated']} rows={d.rfqs.map((r: any) => [<a key="a" href={appUrl(`/mkt-admin/rfqs/${r.id}`)}>{r.reference}</a>, r.buyer, r.title, r.status + (r.reviewReasons.length ? ` (${r.reviewReasons.length} review reason${r.reviewReasons.length > 1 ? 's' : ''})` : ''), r.invited, r.responded, r.reports, timeText(r.updatedAt)])} />}</Q>
    </section>
  );
}

function RfqReview({ can }: { can: Record<string, boolean> }) {
  const { id = '' } = useParams();
  const q = useStaff(`/rfqs/${id}`);
  const act = useAct();
  const toast = useToast();
  const nav = useNavigate();
  return (
    <Q q={q}>
      {(d: any) => (
        <div className="stack">
          <section className="card card-pad stack">
            <div className="row"><h2 className="crm-subhead grow">{d.rfq.reference}: {d.rfq.title}</h2><span className="badge">{d.rfq.status}</span></div>
            {d.rfq.reviewReasons.length ? <p>Held because: {d.rfq.reviewReasons.join(' ')}</p> : null}
            <p className="small">{d.rfq.description}</p>
            {can['rfqs.moderate'] && d.rfq.status === 'submitted' ? <div className="row"><button className="btn primary" onClick={() => void act(() => post(`${A}/rfqs/${id}/release`, { note: ask('A note for the record (optional)') }), 'Released and sent')}>Release and send</button><button className="btn ghost danger" onClick={() => { const note = ask('Why is it not sent? The buyer is told.'); if (note) void act(async () => { await post(`${A}/rfqs/${id}/reject`, { note }); nav('/mkt-admin/rfqs'); }, 'Rejected'); }}>Do not send</button></div> : null}
          </section>
          <section className="card card-pad stack"><h2 className="crm-subhead">Invited suppliers</h2><Table head={['Supplier', 'Status', 'Invited', 'Opened', 'Responded']} rows={d.invitations.map((i: any) => [i.supplier, i.status, timeText(i.invitedAt), timeText(i.viewedAt), timeText(i.respondedAt)])} /></section>
          <section className="card card-pad stack"><h2 className="crm-subhead">Quotations</h2><Table head={['Supplier', 'Version', 'Status', 'Total', 'Submitted']} rows={d.quotes.map((x: any) => [d.invitations.find((i: any) => i.supplierCompanyId === x.supplierCompanyId)?.supplier ?? '', x.version, x.status, x.totalCents !== undefined ? money(x.totalCents, x.currency) : 'Not shown to your role', timeText(x.submittedAt)])} /></section>
          <section className="card card-pad stack">
            <h2 className="crm-subhead">Documents</h2>
            <Notice>Opening a request’s document needs a reason and is recorded.</Notice>
            <Table head={['Document', 'From', 'Scan', '']} rows={d.files.map((f: any) => [`${f.title} (${f.fileName})${f.removedAt ? ' (removed)' : ''}`, f.fromBuyer ? 'Buyer' : 'Supplier', f.scanStatus, can['rfq_documents.open'] && f.scanStatus === 'clean' && !f.removedAt ? <button key="o" className="btn sm" onClick={() => { const reason = ask('Why do you need to open it?'); if (reason) void openDocument(`${A}/rfqs/${id}/files/${f.id}/link`, { reason }).catch((err) => toast(errorMessage(err), 'error')); }}>Open</button> : ''])} />
          </section>
          <section className="card card-pad stack"><h2 className="crm-subhead">Notifications</h2><Table head={['To', 'Kind', 'Channel', 'Status', 'Detail', 'Email', 'At']} rows={d.notifications.map((n: any) => [n.user, n.kind, n.channel, n.status, n.detail, `${n.emailStatus ?? ''} ${n.emailError ?? ''}`, timeText(n.at)])} /></section>
          <section className="card card-pad stack"><h2 className="crm-subhead">Document access</h2><Table head={['Who', 'As', 'What', 'Detail', 'At']} rows={d.access.map((a: any) => [a.user, a.role, a.action, a.detail, timeText(a.at)])} /></section>
          <section className="card card-pad stack"><h2 className="crm-subhead">History</h2><ul className="mkt-list">{d.events.map((e: any) => <li key={e.id}><span className="muted small">{timeText(e.at)}</span> {e.summary}</li>)}</ul></section>
        </div>
      )}
    </Q>
  );
}

// ------------------------------------------------------------------ complaints, notifications, access, audit

function Complaints({ can }: { can: Record<string, boolean> }) {
  const q = useStaff('/complaints');
  const act = useAct();
  const set = (id: string, status: string) => {
    const resolution = status === 'resolved' || status === 'dismissed' ? ask('What was done?') : '';
    if ((status === 'resolved' || status === 'dismissed') && !resolution) return;
    void act(() => put(`${A}/complaints/${id}`, { status, resolution, assignToMe: status === 'investigating' }), 'Saved');
  };
  return (
    <section className="card card-pad stack">
      <h2 className="crm-subhead">Complaints and reports</h2>
      <Q q={q}>{(d: any) => <Table head={['About', 'Business', 'Reason', 'Details', 'Reporter', 'Status', '']} rows={d.complaints.map((p: any) => [p.targetType, p.companyName ?? '', p.reason, p.details, p.reporter, `${p.status}${p.assignee ? ` (${p.assignee})` : ''}${p.resolution ? `: ${p.resolution}` : ''}`, can['complaints.handle'] && !['resolved', 'dismissed'].includes(p.status) ? <span key="a" className="row wrap"><button className="btn sm" onClick={() => set(p.id, 'investigating')}>Investigate</button><button className="btn sm" onClick={() => set(p.id, 'resolved')}>Resolve</button><button className="btn sm ghost" onClick={() => set(p.id, 'dismissed')}>Dismiss</button></span> : ''])} />}</Q>
    </section>
  );
}

function Notifications({ can }: { can: Record<string, boolean> }) {
  const [status, setStatus] = useState('failed');
  const q = useStaff(`/notifications?status=${status}`, [status]);
  const act = useAct();
  return (
    <div className="stack">
      <NotificationSettings can={can} />
      <section className="card card-pad stack">
        <div className="row"><h2 className="crm-subhead grow">Notifications</h2><select aria-label="Status" className="select" value={status} onChange={(e) => setStatus(e.target.value)}><option value="failed">Failed</option><option value="pending">Pending (in the outbox)</option><option value="skipped">Skipped</option><option value="queued">Queued</option><option value="delivered">Delivered</option><option value="">All</option></select></div>
        <Notice>Transactional only: each is about a record the person works on. Emails carry a reference and the event, never a message, a price or a document link.</Notice>
        <Q q={q}>{(d: any) => <><p className="small">{d.counts.map((c: any) => `${c.channel.replace('_', '-')} ${c.status}: ${c.n}`).join('. ')}</p><Table head={['Business', 'To', 'Event', 'Channel', 'Status', 'Detail', 'Email now', 'At', '']} rows={d.notifications.map((n: any) => [n.company ?? '', n.user ?? '', n.title || n.kind, n.channel, `${n.status}${n.retryOf ? ' (a retry)' : ''}`, n.detail, `${n.emailStatus ?? ''} ${n.emailError ?? ''}`, timeText(n.at), can['notifications.retry'] && n.retryable ? <button key="r" className="btn sm" onClick={() => void act(() => post(`${A}/notifications/${n.id}/retry`, {}), 'Sent again')}>Send again</button> : ''])} /></>}</Q>
      </section>
    </div>
  );
}

function NotificationSettings({ can }: { can: Record<string, boolean> }) {
  const q = useStaff('/notification-settings');
  const act = useAct();
  const [draft, setDraft] = useState<any>(null);
  return (
    <Q q={q}>
      {(d: any) => {
        const s = draft ?? d.settings;
        const edit = !!can['notifications.manage'];
        const num = (v: string) => Math.max(0, Math.round(Number(v) || 0));
        return (
          <section className="card card-pad stack" aria-labelledby="mkt-notify-settings">
            <h2 id="mkt-notify-settings" className="crm-subhead">Email settings</h2>
            <p className="small muted">Marketplace email is {d.emailSwitch ? 'switched on' : 'switched off'} (marketplace_email, changed in the Control Centre). In-app alerts always arrive; these settings decide the email copies.</p>
            <ul className="mkt-list">{d.categories.map((c: any) => <li key={c.key} className="row"><label className="row grow"><input type="checkbox" disabled={!edit} checked={!!s.categories[c.key]} onChange={(e) => setDraft({ ...s, categories: { ...s.categories, [c.key]: e.target.checked } })} /> {c.label}</label></li>)}</ul>
            <div className="form-grid">
              <div className="field"><label htmlFor="ns-person">A day, per person</label><input id="ns-person" className="input" inputMode="numeric" disabled={!edit} value={s.limits.perPersonPerDay} onChange={(e) => setDraft({ ...s, limits: { ...s.limits, perPersonPerDay: num(e.target.value) } })} /></div>
              <div className="field"><label htmlFor="ns-company">A day, per company</label><input id="ns-company" className="input" inputMode="numeric" disabled={!edit} value={s.limits.perCompanyPerDay} onChange={(e) => setDraft({ ...s, limits: { ...s.limits, perCompanyPerDay: num(e.target.value) } })} /></div>
              <div className="field"><label htmlFor="ns-platform">A day, the whole Marketplace</label><input id="ns-platform" className="input" inputMode="numeric" disabled={!edit} value={s.limits.platformPerDay} onChange={(e) => setDraft({ ...s, limits: { ...s.limits, platformPerDay: num(e.target.value) } })} /><span className="small muted">At most {d.ceiling - 50}: the platform sends {d.ceiling} a day in all.</span></div>
              <div className="field"><label htmlFor="ns-reply">Reply reminder, days before the reply date</label><input id="ns-reply" className="input" inputMode="numeric" disabled={!edit} value={s.reminders.replyByDays} onChange={(e) => setDraft({ ...s, reminders: { ...s.reminders, replyByDays: num(e.target.value) } })} /><span className="small muted">0: no reply reminders.</span></div>
              <div className="field"><label htmlFor="ns-expiry">Document expiry reminders, days before (comma separated)</label><input id="ns-expiry" className="input" disabled={!edit} value={s.reminders.evidenceExpiryDays.join(', ')} onChange={(e) => setDraft({ ...s, reminders: { ...s.reminders, evidenceExpiryDays: e.target.value.split(',').map((x) => num(x)).filter((x) => x > 0).slice(0, 4) } })} /></div>
            </div>
            {edit && draft ? <div className="row"><div className="grow" /><button className="btn" onClick={() => setDraft(null)}>Cancel</button><button className="btn primary" onClick={async () => { const reason = (window.prompt('Why do the settings change? (recorded)') ?? '').trim(); if (reason && (await act(() => put(`${A}/notification-settings`, { ...draft, reason }), 'Settings saved'))) setDraft(null); }}>Save settings</button></div> : null}
          </section>
        );
      }}
    </Q>
  );
}

function AccessLog() {
  const [action, setAction] = useState('');
  const q = useStaff(`/access-log?action=${action}`, [action]);
  return (
    <section className="card card-pad stack">
      <div className="row"><h2 className="crm-subhead grow">Document access</h2><select aria-label="Action" className="select" value={action} onChange={(e) => setAction(e.target.value)}><option value="">All</option><option value="denied">Refused</option><option value="download">Opened</option><option value="link">Links made</option></select></div>
      <Notice>Every link to a private document, every opening and every refused attempt.</Notice>
      <Q q={q}>{(d: any) => <Table head={['When', 'Who', 'As', 'What', 'Document', 'Detail']} rows={d.access.map((a: any) => [timeText(a.at), `${a.user ?? 'Unknown'} ${a.email ?? ''}`, a.role, a.action, `${a.fileKind} ${a.fileId}`, a.detail])} />}</Q>
    </section>
  );
}

function Audit() {
  const [q, setQ] = useState('');
  const [area, setArea] = useState('');
  const [run, setRun] = useState({ q: '', area: '' });
  const res = useStaff(`/audit?q=${encodeURIComponent(run.q)}&area=${run.area}`, [run]);
  return (
    <section className="card card-pad stack">
      <h2 className="crm-subhead">Audit log</h2>
      <div className="row wrap"><input aria-label="Search" className="input grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Words in the summary, an action or a name" /><select aria-label="Area" className="select" value={area} onChange={(e) => setArea(e.target.value)}><option value="">Every area</option><option value="supplier">Suppliers</option><option value="rfq">Requests</option><option value="research">Research</option><option value="admin">Administration</option></select><button className="btn" onClick={() => setRun({ q, area })}>Search</button></div>
      <Q q={res}>{(d: any) => <Table head={['When', 'Area', 'Business', 'Who', 'What']} rows={d.events.map((e: any) => [timeText(e.at), e.area, e.company ?? '', `${e.actorName} (${e.actorKind})`, e.summary])} />}</Q>
    </section>
  );
}

function Staff() {
  const q = useStaff('/staff');
  const act = useAct();
  const [f, setF] = useState({ email: '', role: 'marketplace_admin', reason: '' });
  return (
    <Q q={q}>
      {(d: any) => (
        <div className="stack">
          <section className="card card-pad stack">
            <h2 className="crm-subhead">Super Admins</h2>
            <Notice>BIZOMAT’s platform admins. They are named in the ERP console, not here.</Notice>
            <Table head={['Name', 'Email', 'Platform role']} rows={d.superAdmins.map((a: any) => [a.name, a.email, a.platformRole])} />
          </section>
          <section className="card card-pad stack">
            <h2 className="crm-subhead">Staff roles</h2>
            <Notice>One named account per grant, never a shared account. Granting needs your password and a code.</Notice>
            <Table head={['Name', 'Role', 'Reason', 'Granted', 'Status', '']} rows={d.grants.map((g: any) => [`${g.name} (${g.email})`, g.label, g.reason, `${timeText(g.grantedAt)} by ${g.grantedBy ?? ''}`, g.revokedAt ? `Revoked ${timeText(g.revokedAt)}: ${g.revokedReason}` : 'Active', !g.revokedAt ? <button key="r" className="btn sm ghost danger" onClick={() => { const reason = ask('Why is the role revoked?'); if (reason) void act(() => post(`${A}/staff/${g.id}/revoke`, { reason }), 'Revoked'); }}>Revoke</button> : ''])} />
            <div className="form-grid">
              <div className="field"><label htmlFor="sg-email">Account email</label><input id="sg-email" type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
              <div className="field"><label htmlFor="sg-role">Role</label><select id="sg-role" className="select" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{d.roles.map((r: any) => <option key={r.role} value={r.role}>{r.label}</option>)}</select></div>
              <div className="field mkt-span-2"><label htmlFor="sg-reason">Reason</label><input id="sg-reason" className="input" maxLength={500} value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} /></div>
              <div className="row"><button className="btn primary" onClick={() => void act(() => post(`${A}/staff`, f), 'Role granted')}>Grant role</button></div>
            </div>
          </section>
        </div>
      )}
    </Q>
  );
}

function Flags() {
  const q = useStaff('/flags');
  return (
    <section className="card card-pad stack">
      <h2 className="crm-subhead">Switches</h2>
      <Q q={q}>{(d: any) => <><Notice>{d.note} <a href={appUrl(d.managedIn)}>Admin Control Centre</a>.</Notice><Table head={['Switch', 'Everyone', 'Set for', 'What it does']} rows={d.flags.map((f: any) => [f.label, f.global, f.settings.map((s: any) => `${s.scope}${s.scope_id ? ` ${s.scope_id}` : ''}: ${s.value}`).join(', '), f.description])} /></>}</Q>
    </section>
  );
}

