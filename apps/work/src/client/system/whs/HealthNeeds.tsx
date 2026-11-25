// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, sections 3 H 21 and 4.3), stream D: "Your
// information for emergencies". A person shares help needed to evacuate, or a first aid need, only with their consent:
// the form names who will read it before they save. Withdrawing consent clears the shared text at once, for good.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { get, post } from '../../lib/api';
import { usePageTitle } from '../../lib/hooks';
import { Icon } from '../../components/ui/Icon';
import { ErrorBox, Loading } from '../../components/ui/ui';
import { dateText, whsPage, whsPath, type WhsMe } from './api';
import { Section, StatusBadge, useWhsAct } from './common';

interface Need { id: string; kind: string; kindLabel: string; details: string; consentOn: string; status: string; statusLabel: string; withdrawnOn: string | null; reviewOn: string | null; sites: { id: string; name: string }[] }
interface Readers { healthOfficers: string[]; wardens?: string[]; firstAiders?: string[]; note: string }

export function MyHealthNeedsPage({ companyId, me }: { companyId: string; me: WhsMe }) {
  usePageTitle('Your information for emergencies');
  const [kind, setKind] = useState<'evacuation' | 'first_aid'>('evacuation');
  const [sites, setSites] = useState<string[]>([]);
  const [details, setDetails] = useState('');
  const [consent, setConsent] = useState(false);
  const [said, setSaid] = useState('');
  const act = useWhsAct(companyId);
  const q = useQuery({ queryKey: ['whs', companyId, 'health-needs-mine', kind, sites.join(',')], queryFn: () => get<{ needs: Need[]; readers: Readers }>(whsPath(companyId, `/health-needs/mine?kind=${kind}&sites=${sites.join(',')}`)) });
  if (q.error) return <ErrorBox error={q.error} retry={() => q.refetch()} />;
  if (!q.data) return <Loading />;
  const readers = q.data.readers;
  const siteReaders = kind === 'evacuation' ? (readers.wardens ?? []) : (readers.firstAiders ?? []);
  const save = async () => {
    const r = await act(() => post(whsPath(companyId, '/health-needs/mine'), { kind, details, siteIds: sites, consent }), 'Shared');
    if (r) {
      setDetails('');
      setConsent(false);
      setSaid('Your information is shared.');
    }
  };
  return (
    <div className="stack">
      <div className="row wrap">
        <Link to={whsPage(companyId, '/first-aid')} className="btn sm"><Icon name="chevronLeft" size={14} /> First aid</Link>
        <h2 className="grow" tabIndex={-1}>Your information for emergencies</h2>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{said}</p>
      <p className="small">Share this only if you want to. It helps wardens get you out safely, or first aiders help you, in an emergency. You can withdraw it at any time, and it is then cleared.</p>
      <Section title="Share something">
        <form className="stack" onSubmit={(e) => { e.preventDefault(); if (consent && details.trim() && sites.length) void save(); }}>
          <fieldset className="row wrap">
            <legend>What it is</legend>
            {Object.entries(me.lists.registers.healthNeedKinds).map(([k, label]) => (
              <label key={k} className="checkbox"><input type="radio" name="hn-kind" checked={kind === k} onChange={() => setKind(k as 'evacuation' | 'first_aid')} /> {label}</label>
            ))}
          </fieldset>
          <fieldset className="row wrap">
            <legend>Sites it is for (required)</legend>
            {me.sites.map((s) => (
              <label key={s.id} className="checkbox"><input type="checkbox" checked={sites.includes(s.id)} onChange={(e) => setSites((a) => (e.target.checked ? [...a, s.id] : a.filter((x) => x !== s.id)))} /> {s.name}</label>
            ))}
          </fieldset>
          <div className="field"><label htmlFor="hn-details">What is needed (required)</label><textarea id="hn-details" className="textarea" rows={3} maxLength={3000} value={details} onChange={(e) => setDetails(e.target.value)} /></div>
          <div className="whs-readers small" aria-live="polite">
            <strong>Who will read it:</strong> you; health officers ({readers.healthOfficers.join(', ') || 'none named yet'}); and {kind === 'evacuation' ? 'the wardens' : 'the first aiders'} of the sites you choose ({sites.length ? siteReaders.join(', ') || 'none named yet' : 'choose a site'}).
          </div>
          <label className="checkbox"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I agree to share this with the people named above</label>
          <button type="submit" className="btn primary" disabled={!consent || !details.trim() || !sites.length}>Share</button>
        </form>
      </Section>
      <Section title="What you have shared">
        {q.data.needs.length ? (
          <ul className="erp-list">
            {q.data.needs.map((n) => (
              <li key={n.id} className="stack">
                <div className="row wrap"><strong className="grow">{n.kindLabel}</strong><StatusBadge status={n.status === 'active' ? 'open' : 'closed'} label={n.statusLabel} /></div>
                {n.status === 'active' ? <p className="small">{n.details}</p> : <p className="small muted">Withdrawn on {dateText(n.withdrawnOn)}: the information was cleared.</p>}
                <p className="small muted">Sites: {n.sites.map((s) => s.name).join(', ') || 'none'}. Shared {dateText(n.consentOn)}.</p>
                {n.status === 'active' ? <div className="row"><button type="button" className="btn sm" onClick={() => { if (window.confirm('Withdraw your consent? The information is cleared at once and cannot be brought back.')) void act(() => post(whsPath(companyId, `/health-needs/${n.id}/withdraw`), {}), 'Consent withdrawn: the information was cleared'); }}>Withdraw consent</button></div> : null}
              </li>
            ))}
          </ul>
        ) : <p className="muted small">You have not shared anything.</p>}
      </Section>
    </div>
  );
}
