// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream C: Asbestos registers by
// site: a register with its entries or its dated statement that no asbestos is identified, its plans (Controlled
// documents, read only), label checks, reviews, copies given and handover; and one entry.
// Stub made by the W2 scaffold; stream C fills it in.
import type { WhsMe } from './api';

export function AsbestosPage(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="Asbestos">
      <h2>Asbestos</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}

export function AsbestosRegisterDetail(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="Asbestos register">
      <h2>Asbestos register</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}

export function AsbestosItemDetail(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="Asbestos register entry">
      <h2>Asbestos register entry</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}
