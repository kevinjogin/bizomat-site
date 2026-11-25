// BIZOMAT WHS, Release W2: a registered company with the WHS roles and two sites, for the registers' tests (as
// whs-hours.test.ts builds its own).
import { signup, uniqueEmail, type Client } from './helpers';
import { abnValid } from '../src/worker/company/verify';

function newAbn(): string {
  for (;;) {
    const n = String(10 + Math.floor(Math.random() * 89)) + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');
    if (abnValid(n)) return n;
  }
}

export async function registerCompany(c: Client, name: string) {
  const res = await c.req('POST', '/api/company/companies', { kind: 'business', name, legalName: '', abn: newAbn(), acn: '', email: uniqueEmail('accounts'), phone: '(02) 9876 5432', addressLine1: '12 Example Street', addressLine2: '', suburb: 'Sydney', state: 'NSW', postcode: '2000', website: '' });
  const data = (await res.json()) as any;
  if (res.status !== 201) throw new Error(`create company ${res.status}: ${JSON.stringify(data)}`);
  return data.company.id as string;
}

export async function joinCompany(owner: Client, companyId: string, invitee: Client) {
  const inv = await owner.json('POST', `/api/company/c/${companyId}/invitations`, { email: invitee.email, role: 'member', tasksRole: 'member', crmRole: null, finRole: null });
  const token = decodeURIComponent(inv.url.split('/join/')[1]);
  await invitee.json('POST', `/api/company/invitations/${token}/accept`, {});
}

export type Who = 'manager' | 'officer' | 'investigator' | 'hsr' | 'health' | 'worker' | 'worker2' | 'exec';

/** A registered company with every WHS role, two plain workers and two sites. */
export async function team(label: string) {
  const owner = await signup(`${label} Owner`);
  const co = await registerCompany(owner, `${label} Works`);
  const people = {} as Record<Who, Client>;
  for (const [key, role] of [
    ['manager', 'whs_manager'],
    ['officer', 'whs_officer'],
    ['investigator', 'whs_investigator'],
    ['hsr', 'whs_hsr'],
    ['health', 'health_officer'],
    ['worker', null],
    ['worker2', null],
    ['exec', 'executive'],
  ] as const) {
    const p = await signup(`${label} ${key}`);
    await joinCompany(owner, co, p);
    if (role) await owner.json('PUT', `/api/erp/c/${co}/roles/${p.userId}`, { roles: [role] });
    people[key] = p;
  }
  const siteA = await owner.json('POST', `/api/maintenance/c/${co}/sites`, { code: 'A', name: `${label} site A` });
  const siteB = await owner.json('POST', `/api/maintenance/c/${co}/sites`, { code: 'B', name: `${label} site B` });
  return { owner, co, siteA: siteA.id as string, siteB: siteB.id as string, ...people };
}

export const w = (co: string, path = '') => `/api/whs/c/${co}${path}`;
export const errorOf = async (res: Response) => ((await res.json()) as any).error as string;
/** Today in UTC, YYYY-MM-DD, and `n` days from it. */
export const day = (n = 0) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
