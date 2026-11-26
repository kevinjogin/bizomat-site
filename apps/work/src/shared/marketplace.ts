// BIZOMAT Marketplace, Phase 1 (owner's brief "BIZOMAT Marketplace, Phase 1 Foundation", 25 Nov 2026;
// docs/marketplace/README.md): the fixed lists the server enforces and the screens show, with their plain-language
// labels. Migration 0045 seeds the same categories (test-node/marketplace-migration.test.ts keeps the two equal).
//
// Three things are kept apart everywhere they are shown:
//   - business identity checks: BIZOMAT checked who the business is (its registration, name, address, contact);
//   - documents sighted: BIZOMAT saw a certificate, licence or insurance document issued by someone else, and recorded
//     its issuer and expiry date. BIZOMAT does not certify anyone, and a document sighted is not a certification by
//     BIZOMAT;
//   - quality assurance: BIZOMAT does not assess the quality of any supplier's products, services or work.

export interface Category {
  id: string;
  name: string;
  children: { id: string; name: string }[];
}

/** The industrial category taxonomy (BIZOMAT's own list, two levels). Ids are permanent: rename, never re-use. */
export const CATEGORIES: readonly Category[] = [
  { id: 'metal-fabrication', name: 'Metal fabrication and welding', children: [
    { id: 'sheet-metal', name: 'Sheet metal work' },
    { id: 'structural-steel', name: 'Structural steel' },
    { id: 'welding', name: 'Welding' },
    { id: 'profile-cutting', name: 'Laser, plasma and waterjet cutting' },
  ] },
  { id: 'machining', name: 'Machining and precision engineering', children: [
    { id: 'cnc-milling', name: 'CNC milling' },
    { id: 'cnc-turning', name: 'CNC turning' },
    { id: 'grinding', name: 'Grinding and finishing' },
    { id: 'toolmaking', name: 'Toolmaking, jigs and fixtures' },
  ] },
  { id: 'forming-moulding', name: 'Casting, forging and moulding', children: [
    { id: 'metal-casting', name: 'Metal casting' },
    { id: 'forging', name: 'Forging' },
    { id: 'injection-moulding', name: 'Plastic injection moulding' },
    { id: 'rubber-composites', name: 'Rubber and composite moulding' },
  ] },
  { id: 'surface-treatment', name: 'Surface treatment and coatings', children: [
    { id: 'powder-coating', name: 'Powder coating and painting' },
    { id: 'galvanising', name: 'Galvanising' },
    { id: 'plating', name: 'Plating and anodising' },
    { id: 'blasting', name: 'Abrasive blasting' },
  ] },
  { id: 'electrical', name: 'Electrical and electronics', children: [
    { id: 'electrical-contracting', name: 'Industrial electrical contracting' },
    { id: 'switchboards', name: 'Switchboards and control panels' },
    { id: 'electronics-assembly', name: 'Electronics and PCB assembly' },
    { id: 'cable-assemblies', name: 'Cable and wire harness assemblies' },
  ] },
  { id: 'automation', name: 'Automation and controls', children: [
    { id: 'plc-scada', name: 'PLC and SCADA' },
    { id: 'robotics', name: 'Robotics' },
    { id: 'instrumentation', name: 'Instrumentation' },
    { id: 'special-machines', name: 'Special purpose machines' },
  ] },
  { id: 'mechanical', name: 'Mechanical, hydraulics and pneumatics', children: [
    { id: 'hydraulics', name: 'Hydraulics' },
    { id: 'pneumatics', name: 'Pneumatics' },
    { id: 'pumps-valves', name: 'Pumps and valves' },
    { id: 'power-transmission', name: 'Bearings, gears and power transmission' },
  ] },
  { id: 'maintenance-services', name: 'Maintenance and repair services', children: [
    { id: 'plant-maintenance', name: 'Plant maintenance' },
    { id: 'equipment-repair', name: 'Equipment repair and overhaul' },
    { id: 'calibration-services', name: 'Calibration services' },
    { id: 'condition-monitoring', name: 'Condition monitoring' },
  ] },
  { id: 'engineering-services', name: 'Engineering and design services', children: [
    { id: 'mechanical-design', name: 'Mechanical design' },
    { id: 'structural-design', name: 'Structural and civil design' },
    { id: 'drafting', name: 'Drafting and CAD' },
    { id: 'testing-inspection', name: 'Testing and inspection services' },
  ] },
  { id: 'industrial-supplies', name: 'Industrial materials and supplies', children: [
    { id: 'metals', name: 'Steel and metals' },
    { id: 'plastics', name: 'Plastics and composites' },
    { id: 'fasteners', name: 'Fasteners and fixings' },
    { id: 'tools-consumables', name: 'Tools and consumables' },
  ] },
  { id: 'logistics', name: 'Packaging, warehousing and logistics', children: [
    { id: 'packaging', name: 'Industrial packaging' },
    { id: 'freight', name: 'Freight and transport' },
    { id: 'warehousing', name: 'Warehousing' },
    { id: 'materials-handling', name: 'Materials handling equipment' },
  ] },
  { id: 'safety-environment', name: 'Safety and environmental', children: [
    { id: 'ppe', name: 'Personal protective equipment' },
    { id: 'safety-equipment', name: 'Safety equipment and signage' },
    { id: 'waste-recycling', name: 'Waste and recycling' },
    { id: 'environmental-services', name: 'Environmental services' },
  ] },
  { id: 'construction', name: 'Industrial construction and civil', children: [
    { id: 'industrial-building', name: 'Industrial building' },
    { id: 'civil-works', name: 'Civil works' },
    { id: 'access-scaffolding', name: 'Access and scaffolding' },
    { id: 'building-services', name: 'Building services' },
  ] },
];

/** Every category id, top level and children. */
export const CATEGORY_IDS: readonly string[] = CATEGORIES.flatMap((c) => [c.id, ...c.children.map((x) => x.id)]);

export const SUPPLIER_STATUSES = ['draft', 'submitted', 'approved', 'rejected', 'suspended', 'withdrawn'] as const;
export type SupplierStatus = (typeof SUPPLIER_STATUSES)[number];
export const SUPPLIER_STATUS_LABELS: Record<SupplierStatus, string> = {
  draft: 'Draft: not submitted',
  submitted: 'Submitted: waiting for review',
  approved: 'Approved: listed in the Marketplace',
  rejected: 'Not approved',
  suspended: 'Suspended by BIZOMAT',
  withdrawn: 'Withdrawn by the business',
};

/** Number of employees, in the size bands the Australian Bureau of Statistics uses for businesses. */
export const EMPLOYEE_BANDS = ['', '1-4', '5-19', '20-199', '200+'] as const;

export const LOCATION_KINDS = ['head_office', 'branch', 'factory', 'warehouse', 'service_centre'] as const;
export type LocationKind = (typeof LOCATION_KINDS)[number];
export const LOCATION_KIND_LABELS: Record<LocationKind, string> = {
  head_office: 'Head office',
  branch: 'Branch',
  factory: 'Factory or workshop',
  warehouse: 'Warehouse',
  service_centre: 'Service centre',
};

export const AU_STATES = ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'] as const;

export const LISTING_KINDS = ['product', 'service'] as const;
export const LISTING_STATUSES = ['draft', 'published', 'removed'] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

export const EVIDENCE_KINDS = ['business_registration', 'certificate', 'licence', 'insurance', 'other'] as const;
export type EvidenceKind = (typeof EVIDENCE_KINDS)[number];
export const EVIDENCE_KIND_LABELS: Record<EvidenceKind, string> = {
  business_registration: 'Business registration document',
  certificate: 'Certificate (for example a management system or product certificate)',
  licence: 'Licence or accreditation',
  insurance: 'Insurance certificate of currency',
  other: 'Other document',
};

/** Days before an expiry date when a document counts as expiring soon. */
export const EXPIRING_SOON_DAYS = 30;

export const CHECK_AREAS = ['identity', 'document'] as const;
export type CheckArea = (typeof CHECK_AREAS)[number];
export const CHECK_AREA_LABELS: Record<CheckArea, string> = {
  identity: 'Business identity checks',
  document: 'Documents sighted',
};

export interface CheckType {
  area: CheckArea;
  label: string;
  /** What the public profile says about a passed check of this type. */
  publicLabel: string;
  /** A document of the supplier's, not expired and scanned clean, must be named. */
  needsDocument: boolean;
}

/** The checks a platform admin records. Identity checks are about who the business is; document checks only record that
 * a document issued by someone else was sighted. Neither is a certification or a quality assessment by BIZOMAT. */
export const CHECK_TYPES = {
  abn_registry: { area: 'identity', label: 'ABN looked up on the Australian Business Register and active', publicLabel: 'ABN active on the Australian Business Register', needsDocument: false },
  company_register: { area: 'identity', label: 'Company number looked up on its national register and active', publicLabel: 'Registration active on the national company register', needsDocument: false },
  business_name: { area: 'identity', label: 'Business name matches the register', publicLabel: 'Business name matches the register', needsDocument: false },
  registration_document: { area: 'identity', label: 'Registration document sighted', publicLabel: 'Registration document sighted', needsDocument: true },
  business_address: { area: 'identity', label: 'Business address confirmed', publicLabel: 'Business address confirmed', needsDocument: false },
  business_contact: { area: 'identity', label: 'Business contact confirmed', publicLabel: 'Business contact confirmed', needsDocument: false },
  certificate_sighted: { area: 'document', label: 'Certificate sighted (issued by a third party)', publicLabel: 'Certificate sighted', needsDocument: true },
  licence_sighted: { area: 'document', label: 'Licence or accreditation sighted', publicLabel: 'Licence or accreditation sighted', needsDocument: true },
  insurance_sighted: { area: 'document', label: 'Insurance certificate of currency sighted', publicLabel: 'Insurance certificate of currency sighted', needsDocument: true },
} as const satisfies Record<string, CheckType>;
export type CheckTypeKey = keyof typeof CHECK_TYPES;
export const CHECK_TYPE_KEYS = Object.keys(CHECK_TYPES) as CheckTypeKey[];

/** The statement every supplier profile and the Marketplace's pages carry. */
export const MARKETPLACE_DISCLAIMER =
  'BIZOMAT checks business identity and records documents it has sighted. It does not certify suppliers, does not assess the quality of their products, services or work, and is not a party to any transaction. Buyers and suppliers agree, contract, invoice and pay each other directly.';

/** A date (YYYY-MM-DD) is past when it is before today (UTC). */
export function isPast(date: string | null | undefined, today = new Date().toISOString().slice(0, 10)): boolean {
  return !!date && date < today;
}

export type ExpiryState = 'none' | 'valid' | 'expiring' | 'expired';
export function expiryState(expiresOn: string | null | undefined, at = Date.now()): ExpiryState {
  if (!expiresOn) return 'none';
  const today = new Date(at).toISOString().slice(0, 10);
  if (expiresOn < today) return 'expired';
  const soon = new Date(at + EXPIRING_SOON_DAYS * 86_400_000).toISOString().slice(0, 10);
  return expiresOn <= soon ? 'expiring' : 'valid';
}

/** A URL-safe name from a display name: lower case letters, digits and single hyphens, 3 to 60 characters. */
export function slugify(name: string): string {
  const s = name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50)
    .replace(/-+$/g, '');
  return s.length >= 3 ? s : `supplier-${s || 'business'}`.slice(0, 50);
}
