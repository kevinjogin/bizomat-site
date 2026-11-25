// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream A: Safety information by
// site, for every person in the company: the emergency plans in use, the first aiders and kits, the hazardous chemicals
// with their current safety data sheets and the asbestos registers with their plans; read only, with links to the
// printable pages. Never quantities on hand for people who may not see them, never health information.
// Stub made by the W2 scaffold; stream A fills it in.
import type { WhsMe } from './api';

export function SafetyInfoPage(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="Safety information">
      <h2>Safety information</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}
