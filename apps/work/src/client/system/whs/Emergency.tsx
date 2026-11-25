// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream C: Emergency plans: the
// plans by site, a plan with its procedures, people, equipment, reviews and copies given, and a drill or test recorded
// on a phone by WHS staff, the coordinator or a warden of the plan.
// Stub made by the W2 scaffold; stream C fills it in.
import type { WhsMe } from './api';

export function EmergencyPage(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="Emergency plans">
      <h2>Emergency plans</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}

export function EmergencyPlanDetail(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="Emergency plan">
      <h2>Emergency plan</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}

export function DrillPage(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="Record a drill">
      <h2>Record a drill</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}
