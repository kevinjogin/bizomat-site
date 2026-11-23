// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, sections 3 I and 7), stream A: the Record tab of an
// incident (incidents/:id/record, wired in Incidents.tsx by stream A): the notice's details and how notice was given, what
// followed it, the site preservation record, the people of the incident (their jurisdiction fields only to WHS staff)
// and, for health officers only, each person's health details; with the retention words, Not verified.
// Stub made by the W2 scaffold; stream A fills it in.
import type { WhsMe } from './api';

export function IncidentRecordTab(_props: { companyId: string; me: WhsMe; incidentId: string }) {
  return (
    <section className="stack" aria-label="Incident record">
      <h2>Incident record</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}
