// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream D: the printable sign-on
// sheet of a safety talk (print/talk/:talkId): the recorded names and blank rows.
// A browser print, outside the ERP's frame (Print.tsx); registers-common.tsx PrintLayout is its frame.
// Stub made by the W2 scaffold; stream D fills it in.

export function TalkSignOnPrint(_props: { companyId: string }) {
  return (
    <main className="mt-print-page">
      <h1>Safety talk sign-on sheet</h1>
      <p className="muted">This printable page is being built.</p>
    </main>
  );
}
