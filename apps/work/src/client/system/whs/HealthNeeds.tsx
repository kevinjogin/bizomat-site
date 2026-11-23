// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream D: Your information for
// emergencies: help needed to evacuate or a first aid need, shared only with consent, the form naming who will read it
// before it is saved; withdrawing consent clears it at once.
// Stub made by the W2 scaffold; stream D fills it in.
import type { WhsMe } from './api';

export function MyHealthNeedsPage(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="Your information for emergencies">
      <h2>Your information for emergencies</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}
