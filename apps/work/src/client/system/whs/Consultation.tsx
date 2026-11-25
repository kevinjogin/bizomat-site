// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream D: Consultation records: the
// list (within the server's consultation scope) and one record with its people, links and actions.
// Stub made by the W2 scaffold; stream D fills it in.
import type { WhsMe } from './api';

export function ConsultationsPage(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="Consultation and talks">
      <h2>Consultation and talks</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}

export function ConsultationDetail(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="Consultation">
      <h2>Consultation</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}
