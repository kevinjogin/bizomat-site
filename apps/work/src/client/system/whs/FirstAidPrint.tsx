// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream D: the printable first
// aiders and kits of a site (print/first-aid/:siteId) and the kits' QR label sheet (print/labels/kits?siteId=).
// A browser print, outside the ERP's frame (Print.tsx); registers-common.tsx PrintLayout is its frame.
// Stub made by the W2 scaffold; stream D fills it in.

export function FirstAidSitePrint(_props: { companyId: string }) {
  return (
    <main className="mt-print-page">
      <h1>First aiders and kits</h1>
      <p className="muted">This printable page is being built.</p>
    </main>
  );
}

export function KitLabelsPrint(_props: { companyId: string }) {
  return (
    <main className="mt-print-page">
      <h1>First aid kit labels</h1>
      <p className="muted">This printable page is being built.</p>
    </main>
  );
}
