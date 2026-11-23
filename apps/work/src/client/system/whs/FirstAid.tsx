// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7), stream D: First aid: the overview
// by site (arrangements, first aiders, kits), a kit with its checks, a kit check on a phone, and first aid treatment
// records (health information: only their readers).
// Stub made by the W2 scaffold; stream D fills it in.
import type { WhsMe } from './api';

export function FirstAidPage(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="First aid">
      <h2>First aid</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}

export function KitDetail(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="First aid kit">
      <h2>First aid kit</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}

export function KitCheckPage(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="Check a first aid kit">
      <h2>Check a first aid kit</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}

export function TreatmentsPage(_props: { companyId: string; me: WhsMe }) {
  return (
    <section className="stack" aria-label="First aid treatment">
      <h2>First aid treatment</h2>
      <p className="muted">This page is being built.</p>
    </section>
  );
}
