// BIZOMAT Marketplace and Intelligence in the ERP: the shapes the API returns (src/worker/marketplace,
// src/worker/intelligence), addresses and small helpers. The server decides what each person may see and do; the screens
// only show it.
import { api, get, post } from '../../lib/api';
import { appUrl } from '../../lib/base';

export const mkPath = (companyId: string, path = '') => `/marketplace/c/${companyId}${path}`;
export const mkPage = (companyId: string, path = '') => `/c/${companyId}/marketplace${path}`;

export const DISCLAIMER =
  'BIZOMAT checks business identity and records documents it has sighted. It does not certify suppliers, does not assess the quality of their products, services or work, and is not a party to any transaction. Buyers and suppliers agree, contract, invoice and pay each other directly.';

export interface Category {
  id: string;
  name: string;
  archived?: boolean;
  children: { id: string; name: string; archived?: boolean }[];
}

export interface Supplier {
  slug: string;
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | 'suspended' | 'withdrawn';
  statusLabel: string;
  displayName: string;
  summary: string;
  description: string;
  website: string;
  publicEmail: string;
  publicPhone: string;
  yearEstablished: number | null;
  employees: string;
  primaryCategoryId: string | null;
  changesPending: boolean;
  changesSubmitted: boolean;
  submittedAt: number | null;
  decision: string | null;
  decisionNote: string;
  decidedAt: number | null;
  approvedAt: number | null;
}

export interface Location {
  id: string;
  kind: string;
  kindLabel: string;
  label: string;
  addressLine: string;
  suburb: string;
  state: string;
  postcode: string;
  country: string;
}

export interface Capability {
  id: string;
  categoryId: string;
  title: string;
  description: string;
  materials: string;
  capacity: string;
  standards: string;
  processes?: string;
  equipment?: string;
}

export interface Listing {
  id: string;
  kind: 'product' | 'service';
  title: string;
  summary: string;
  description: string;
  categoryId: string;
  reference: string;
  status: 'draft' | 'published' | 'removed';
  removedByAdmin: boolean;
  removedReason: string;
  updatedAt: number;
}

export interface Evidence {
  id: string;
  kind: string;
  kindLabel: string;
  title: string;
  issuer: string;
  reference: string;
  issuedOn: string | null;
  expiresOn: string | null;
  expiry: 'none' | 'valid' | 'expiring' | 'expired';
  fileName: string;
  size: number;
  scanStatus: string;
  uploadedAt: number;
  removedAt: number | null;
  review?: { status: 'pending' | 'verified' | 'rejected' | 'expired'; reviewer: string | null; reviewedAt: number | null } | null;
  reviewLabel?: string;
  documentId?: string | null;
}

export interface Check {
  id: string;
  area: 'identity' | 'document';
  type: string;
  label: string;
  result: 'passed' | 'failed';
  subject: string;
  validUntil: string | null;
  checkedAt: number;
  revokedAt: number | null;
  revokedReason: string;
  note?: string;
  checkedBy?: string;
  evidenceId?: string | null;
}

export interface SupplierView {
  enabled: boolean;
  company?: { id: string; name: string; legalName: string; abn: string | null; abnStatus: string; registrationStatus: string };
  role?: string;
  can?: { edit: boolean; manage: boolean };
  categories?: Category[];
  supplier?: Supplier | null;
  locations?: Location[];
  capabilities?: Capability[];
  listings?: Listing[];
  evidence?: Evidence[] | null;
  checks?: Check[];
  published?: { version: number; approvedAt: number; url: string } | null;
  problems?: string[];
  application?: { stage: string; label: string; infoRequest: string };
  identityLookups?: { source: string; outcome: 'verified' | 'unsuccessful' | 'unavailable'; detail: string; checkedAt: number }[];
  alerts?: { title: string; link: string; at: number }[];
  participation?: { version: number; statement: string };
}

export interface MktEvent {
  id: string;
  actorName: string;
  actorKind: string;
  action: string;
  summary: string;
  at: number;
  area?: string;
  company?: string | null;
}

export const dateText = (t: number | string | null | undefined) => {
  if (!t) return '';
  const d = typeof t === 'number' ? new Date(t) : new Date(`${t}T00:00:00Z`);
  return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: typeof t === 'number' ? undefined : 'UTC' });
};
export const timeText = (t: number | null | undefined) => (t ? new Date(t).toLocaleString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');

export const money = (cents: number, currency: string) => {
  try {
    return new Intl.NumberFormat('en-AU', { style: 'currency', currency }).format(cents / 100);
  } catch {
    return `${currency} ${(cents / 100).toFixed(2)}`;
  }
};

/** "1234.50" -> 123450; '' -> null; anything else -> 'bad'. */
export const toCents = (s: string): number | null | 'bad' => {
  const v = s.trim().replace(/,/g, '');
  if (!v) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(v)) return 'bad';
  return Math.round(Number(v) * 100);
};

export const categoryName = (cats: Category[] | undefined, id: string | null | undefined) => {
  if (!id || !cats) return '';
  for (const c of cats) {
    if (c.id === id) return c.name;
    const x = c.children.find((k) => k.id === id);
    if (x) return `${c.name}: ${x.name}`;
  }
  return id;
};

/** Opens a private document: asks the server for a five-minute, single-use link, then downloads it. */
export async function openDocument(linkPath: string, body: unknown = {}) {
  const r = await post<{ url: string }>(linkPath, body);
  const a = document.createElement('a');
  a.href = appUrl(r.url);
  a.rel = 'noopener';
  a.click();
}

export const uploadForm = (path: string, form: FormData) => api(path, { method: 'POST', form });
export const getJson = get;
