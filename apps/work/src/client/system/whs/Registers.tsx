// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream A: All registers (the
// overview of the registers, for WHS readers): each register of this release with its record counts, what is due and
// what is missing, its references for the company's site jurisdictions (Not verified), and the registers of later
// releases labelled Planned. Never a score, a percentage or a compliance word.
// Stub made by the W2 scaffold; stream A fills it in.
import type { WhsMe } from './api';

export function RegistersPage(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="All registers">
      <h2>All registers</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}
