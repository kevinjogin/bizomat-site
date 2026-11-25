// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream B: The hazardous chemicals
// register: the list with its views and filters, a new entry (from a product or WHS's own), an entry with its places,
// safety data sheets, label checks and control reviews, and the CSV import with its dry run.
// Stub made by the W2 scaffold; stream B fills it in.
import type { WhsMe } from './api';

export function ChemicalsPage(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="Hazardous chemicals">
      <h2>Hazardous chemicals</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}

export function NewChemicalPage(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="New register entry">
      <h2>New register entry</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}

export function ChemicalDetail(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="Hazardous chemical">
      <h2>Hazardous chemical</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}

export function ChemicalsImportPage(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="Import the register">
      <h2>Import the register</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}
