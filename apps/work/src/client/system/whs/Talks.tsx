// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream D: A safety talk: its topics
// and notes, the sign-on from a phone (one "Sign on" button), the presenter's QR code shown large, the names added for
// people without accounts, and closing it.
// Stub made by the W2 scaffold; stream D fills it in.
import type { WhsMe } from './api';

export function TalkDetail(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="Safety talk">
      <h2>Safety talk</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}
