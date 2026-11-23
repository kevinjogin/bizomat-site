// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream B: the printable hazardous
// chemicals register of a site (print/chemicals/:siteId): its last review, the person who completed it and the contact
// person, every entry with its classification as on the current safety data sheet, use, where kept, largest quantity,
// safety data sheet dates, PPE and exception, a QR label, the references Not verified.
// A browser print, outside the ERP's frame (Print.tsx); registers-common.tsx PrintLayout is its frame.
// Stub made by the W2 scaffold; stream B fills it in.

export function ChemicalsRegisterPrint(_props: { companyId: string }) {
  return (
    <main className="mt-print-page">
      <h1>Hazardous chemicals register</h1>
      <p className="muted">This printable page is being built.</p>
    </main>
  );
}
