// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream C: the printable evacuation
// summary of a plan (print/evacuation/:planId; never health information), the plan's QR label sheet
// (print/labels/plan/:planId), and, for wardens and health officers only, the confidential "help to evacuate" sheet of
// a site (print/help-to-evacuate/:siteId).
// A browser print, outside the ERP's frame (Print.tsx); registers-common.tsx PrintLayout is its frame.
// Stub made by the W2 scaffold; stream C fills it in.

export function EvacuationSummaryPrint(_props: { companyId: string }) {
  return (
    <main className="mt-print-page">
      <h1>Evacuation summary</h1>
      <p className="muted">This printable page is being built.</p>
    </main>
  );
}

export function PlanLabelsPrint(_props: { companyId: string }) {
  return (
    <main className="mt-print-page">
      <h1>Emergency plan labels</h1>
      <p className="muted">This printable page is being built.</p>
    </main>
  );
}

export function HelpToEvacuatePrint(_props: { companyId: string }) {
  return (
    <main className="mt-print-page">
      <h1>Help to evacuate</h1>
      <p className="muted">This printable page is being built.</p>
    </main>
  );
}
