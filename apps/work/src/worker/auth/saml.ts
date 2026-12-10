// SAML 2.0 single sign-on for a company (catalogue module 4, completed 10 Dec 2026; docs/platform/sso.md). Behind the
// flag sso_saml, which ships off: nothing here answers for a company until a platform admin switches it on for it.
//
// BIZOMAT is the service provider. A company's owner or administrator records its identity provider (entity id, sign-in
// address, signing certificate) and the email domains it signs in. A person of one of those domains starts at BIZOMAT
// (HTTP-Redirect binding with a signed-in request id), signs in at the provider, and comes back with a signed answer
// (HTTP-POST binding) to the assertion consumer service, which checks, before making a session:
//
//   * the answer is well formed XML without a DOCTYPE (xml.ts), and holds exactly one assertion, not encrypted;
//   * a signature over the assertion, or over the response that holds it, verifies with the company's certificate:
//     RSA with SHA-256 or SHA-512, exclusive canonicalization, the enveloped-signature transform only, the reference
//     pointing at the element it is in, and that id unique in the document (signature wrapping refused); the
//     certificate in the answer itself is never trusted;
//   * the status is Success; the response's Destination and the confirmation's Recipient are this company's address;
//     InResponseTo is a request BIZOMAT made for this company in the last ten minutes, used once;
//   * the issuer is the company's provider; the audience is BIZOMAT's entity id for the company; the time limits hold
//     (three minutes' allowance for clocks); the assertion id was not used before (replay refused);
//   * the email is in one of the company's domains, belongs to an existing account that is an active member of the
//     company and is not disabled. Nobody is created by single sign-on: people are invited as before.
//
// The provider's own sign-in (and its second factor) stands for BIZOMAT's: the session is marked as made by 'saml'.
// Tested with a stand-in provider (test/sso-saml.test.ts); never presented as certified with any named provider.

import { Hono, type Context } from 'hono';
import { z } from 'zod';
import { deflateSync } from 'fflate';
import type { AppEnv, Env } from '../env';
import { HttpError, body, clientIp, newId, notFound, now, parseJson } from '../lib/util';
import { rateLimit } from './rate-limit';
import { createSession, requireAuth } from './session';
import { flagOn } from '../platform/flags';
import { appBase } from '../services/app-url';
import { audit } from '../services/audit';
import { XmlError, attr, excC14n, isEl, kid, kids, nsUri, parseXml, textOf, walk, type XmlElement } from './xml';

const NS = {
  protocol: 'urn:oasis:names:tc:SAML:2.0:protocol',
  assertion: 'urn:oasis:names:tc:SAML:2.0:assertion',
  dsig: 'http://www.w3.org/2000/09/xmldsig#',
};
const EXC_C14N = 'http://www.w3.org/2001/10/xml-exc-c14n#';
const ENVELOPED = 'http://www.w3.org/2000/09/xmldsig#enveloped-signature';
const SIG_ALGS: Record<string, string> = { 'http://www.w3.org/2001/04/xmldsig-more#rsa-sha256': 'SHA-256', 'http://www.w3.org/2001/04/xmldsig-more#rsa-sha512': 'SHA-512' };
const DIGESTS: Record<string, string> = { 'http://www.w3.org/2001/04/xmlenc#sha256': 'SHA-256', 'http://www.w3.org/2001/04/xmlenc#sha512': 'SHA-512' };
const SKEW_MS = 3 * 60_000;
const REQUEST_MS = 10 * 60_000;

// ------------------------------------------------------------------ certificates and signatures

const b64 = (s: string) => Uint8Array.from(atob(s.replace(/\s+/g, '')), (ch) => ch.charCodeAt(0));
const toB64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));

/** The DER bytes of a certificate given as PEM or bare base64. */
export function certDer(cert: string): Uint8Array {
  const inner = cert.replace(/-----BEGIN CERTIFICATE-----|-----END CERTIFICATE-----/g, '').replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/]+=*$/.test(inner)) throw new HttpError(400, 'The certificate is not PEM or base64');
  return b64(inner);
}

/** One DER element: tag, where its content starts and ends. */
function der(buf: Uint8Array, at: number): { tag: number; start: number; end: number } {
  const tag = buf[at];
  let len = buf[at + 1];
  let start = at + 2;
  if (len & 0x80) {
    const n = len & 0x7f;
    if (n < 1 || n > 4) throw new HttpError(400, 'The certificate could not be read');
    len = 0;
    for (let i = 0; i < n; i++) len = len * 256 + buf[start + i];
    start += n;
  }
  if (start + len > buf.length) throw new HttpError(400, 'The certificate could not be read');
  return { tag, start, end: start + len };
}

/** The SubjectPublicKeyInfo of an X.509 certificate (Certificate > tbsCertificate > its seventh field, after the optional version). */
export function spkiOf(certificate: Uint8Array): Uint8Array {
  const cert = der(certificate, 0);
  if (cert.tag !== 0x30) throw new HttpError(400, 'The certificate could not be read');
  const tbs = der(certificate, cert.start);
  if (tbs.tag !== 0x30) throw new HttpError(400, 'The certificate could not be read');
  let at = tbs.start;
  const first = der(certificate, at);
  if (first.tag === 0xa0) at = first.end; // [0] version
  // serial, signature algorithm, issuer, validity, subject
  for (let i = 0; i < 5; i++) at = der(certificate, at).end;
  const spki = der(certificate, at);
  if (spki.tag !== 0x30) throw new HttpError(400, 'The certificate holds no public key');
  return certificate.slice(at, spki.end);
}

async function importKey(cert: string, hash: string): Promise<CryptoKey> {
  try {
    return await crypto.subtle.importKey('spki', spkiOf(certDer(cert)), { name: 'RSASSA-PKCS1-v1_5', hash }, false, ['verify']);
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(400, 'The certificate does not hold an RSA public key');
  }
}

const idOf = (el: XmlElement) => attr(el, 'ID') ?? attr(el, 'Id') ?? attr(el, 'id');

/**
 * Verifies the enveloped signature that is a direct child of `target`, over `target`, with the certificate. Returns
 * false when there is none; throws when there is one and it is wrong.
 */
export async function verifyEnveloped(doc: XmlElement, target: XmlElement, cert: string): Promise<boolean> {
  const sigs = kids(target, NS.dsig, 'Signature');
  if (!sigs.length) return false;
  if (sigs.length > 1) throw new HttpError(400, 'More than one signature on one element');
  const sig = sigs[0];
  const si = kid(sig, NS.dsig, 'SignedInfo');
  const sv = kid(sig, NS.dsig, 'SignatureValue');
  if (!si || !sv) throw new HttpError(400, 'The signature is incomplete');
  const c14n = kid(si, NS.dsig, 'CanonicalizationMethod');
  if (attr(c14n!, 'Algorithm') !== EXC_C14N) throw new HttpError(400, 'Only exclusive canonicalization is accepted');
  const hash = SIG_ALGS[attr(kid(si, NS.dsig, 'SignatureMethod')!, 'Algorithm') ?? ''];
  if (!hash) throw new HttpError(400, 'The signature must use RSA with SHA-256 or SHA-512');
  const refs = kids(si, NS.dsig, 'Reference');
  if (refs.length !== 1) throw new HttpError(400, 'The signature must have exactly one reference');
  const ref = refs[0];
  const id = idOf(target);
  if (!id || attr(ref, 'URI') !== `#${id}`) throw new HttpError(400, 'The signature does not refer to the element it is in');
  // signature wrapping: the id must name one element only
  if (walk(doc).filter((e) => idOf(e) === id).length !== 1) throw new HttpError(400, 'An id is used more than once');
  let inclusive: string[] = [];
  const transforms = kid(ref, NS.dsig, 'Transforms');
  const tlist = transforms ? kids(transforms, NS.dsig, 'Transform') : [];
  for (const t of tlist) {
    const alg = attr(t, 'Algorithm');
    if (alg === ENVELOPED) continue;
    if (alg !== EXC_C14N) throw new HttpError(400, 'A transform that is not accepted');
    const inc = t.children.filter(isEl).find((x) => x.local === 'InclusiveNamespaces');
    if (inc) inclusive = (attr(inc, 'PrefixList') ?? '').split(/\s+/).filter(Boolean);
  }
  if (!tlist.some((t) => attr(t, 'Algorithm') === ENVELOPED)) throw new HttpError(400, 'The signature must be enveloped');
  const dhash = DIGESTS[attr(kid(ref, NS.dsig, 'DigestMethod')!, 'Algorithm') ?? ''];
  if (!dhash) throw new HttpError(400, 'The digest must be SHA-256 or SHA-512');
  const digest = new Uint8Array(await crypto.subtle.digest(dhash, new TextEncoder().encode(excC14n(target, { exclude: sig, inclusive }))));
  const given = textOf(kid(ref, NS.dsig, 'DigestValue')!).replace(/\s+/g, '');
  if (toB64(digest) !== given) throw new HttpError(400, 'The signed content was changed');
  const siInclusive = (() => {
    const inc = c14n!.children.filter(isEl).find((x) => x.local === 'InclusiveNamespaces');
    return inc ? (attr(inc, 'PrefixList') ?? '').split(/\s+/).filter(Boolean) : [];
  })();
  const key = await importKey(cert, hash);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64(textOf(sv)), new TextEncoder().encode(excC14n(si, { inclusive: siInclusive })));
  if (!ok) throw new HttpError(400, 'The signature does not verify with the company’s certificate');
  return true;
}

// ------------------------------------------------------------------ the answer

export interface Connection {
  id: string;
  company_id: string;
  idp_entity_id: string;
  sso_url: string;
  certificate: string;
  domains_json: string;
  enabled: number;
  allow_password: number;
}

export function spUrls(env: Env, companyId: string) {
  const base = appBase(env);
  return { entityId: `${base.href}/api/auth/sso/${companyId}/metadata`, acs: `${base.href}/api/auth/sso/${companyId}/acs` };
}

const time = (s: string | null) => (s ? Date.parse(s) : NaN);

/** Checks a SAMLResponse (base64) for a connection; returns the email, the assertion id and the request id answered. */
export async function checkResponse(env: Env, conn: Connection, samlResponse: string, at = now()): Promise<{ email: string; assertionId: string; inResponseTo: string; expiresAt: number }> {
  let xml: string;
  try {
    xml = new TextDecoder('utf-8', { fatal: true }).decode(b64(samlResponse));
  } catch {
    throw new HttpError(400, 'The answer is not base64 text');
  }
  let doc: XmlElement;
  try {
    doc = parseXml(xml);
  } catch (e) {
    throw new HttpError(400, `The answer is not acceptable XML: ${(e as XmlError).message}`);
  }
  if (doc.local !== 'Response' || nsUri(doc) !== NS.protocol) throw new HttpError(400, 'The answer is not a SAML response');
  const { acs, entityId } = spUrls(env, conn.company_id);
  const dest = attr(doc, 'Destination');
  if (dest && dest !== acs) throw new HttpError(400, 'The answer was sent to another address');
  const code = kid(kid(doc, NS.protocol, 'Status') ?? doc, NS.protocol, 'StatusCode');
  if (!code || attr(code, 'Value') !== 'urn:oasis:names:tc:SAML:2.0:status:Success') throw new HttpError(401, 'The identity provider did not sign the person in');
  if (walk(doc).some((e) => e.local === 'EncryptedAssertion')) throw new HttpError(400, 'Encrypted assertions are not accepted');
  const assertions = walk(doc).filter((e) => e.local === 'Assertion' && nsUri(e) === NS.assertion);
  if (assertions.length !== 1 || assertions[0].parent !== doc) throw new HttpError(400, 'The answer must hold exactly one assertion');
  const a = assertions[0];
  const signedAssertion = await verifyEnveloped(doc, a, conn.certificate);
  const signedResponse = await verifyEnveloped(doc, doc, conn.certificate);
  if (!signedAssertion && !signedResponse) throw new HttpError(400, 'The answer is not signed');
  const inResponseTo = attr(doc, 'InResponseTo') ?? '';
  const issuer = kid(a, NS.assertion, 'Issuer');
  if (!issuer || textOf(issuer).trim() !== conn.idp_entity_id) throw new HttpError(400, 'The answer is from another identity provider');
  const cond = kid(a, NS.assertion, 'Conditions');
  if (!cond) throw new HttpError(400, 'The assertion has no conditions');
  const nb = time(attr(cond, 'NotBefore'));
  const na = time(attr(cond, 'NotOnOrAfter'));
  if ((Number.isFinite(nb) && at + SKEW_MS < nb) || !Number.isFinite(na) || at - SKEW_MS >= na) throw new HttpError(400, 'The assertion is outside its time limits');
  const audiences = kids(cond, NS.assertion, 'AudienceRestriction').flatMap((r) => kids(r, NS.assertion, 'Audience').map((x) => textOf(x).trim()));
  if (!audiences.includes(entityId)) throw new HttpError(400, 'The assertion is for another service');
  const subject = kid(a, NS.assertion, 'Subject');
  if (!subject) throw new HttpError(400, 'The assertion has no subject');
  const confirmed = kids(subject, NS.assertion, 'SubjectConfirmation').some((sc) => {
    if (attr(sc, 'Method') !== 'urn:oasis:names:tc:SAML:2.0:cm:bearer') return false;
    const d = kid(sc, NS.assertion, 'SubjectConfirmationData');
    if (!d) return false;
    const until = time(attr(d, 'NotOnOrAfter'));
    return attr(d, 'Recipient') === acs && Number.isFinite(until) && at - SKEW_MS < until && (attr(d, 'InResponseTo') ?? inResponseTo) === inResponseTo;
  });
  if (!confirmed) throw new HttpError(400, 'The subject is not confirmed for this address');
  if (!inResponseTo) throw new HttpError(400, 'The answer does not answer a sign-in started at BIZOMAT');
  const nameId = kid(subject, NS.assertion, 'NameID');
  let email = nameId ? textOf(nameId).trim() : '';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    const names = ['email', 'mail', 'emailaddress', 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress', 'urn:oid:0.9.2342.19200300.100.1.3'];
    const st = kid(a, NS.assertion, 'AttributeStatement');
    const at2 = st ? kids(st, NS.assertion, 'Attribute').find((x) => names.includes((attr(x, 'Name') ?? '').toLowerCase())) : null;
    email = at2 ? textOf(kid(at2, NS.assertion, 'AttributeValue') ?? at2).trim() : '';
  }
  email = email.toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new HttpError(400, 'The assertion gives no email address');
  const assertionId = idOf(a);
  if (!assertionId) throw new HttpError(400, 'The assertion has no id');
  return { email, assertionId, inResponseTo, expiresAt: na };
}

// ------------------------------------------------------------------ routes (/api/auth/sso)

export const ssoRoutes = new Hono<AppEnv>();

async function connectionFor(env: Env, companyId: string, enabledOnly: boolean): Promise<Connection | null> {
  if (!(await flagOn(env.DB, 'sso_saml', { companyId }).catch(() => false))) return null;
  const c = await env.DB.prepare('SELECT * FROM sso_connections WHERE company_id = ?').bind(companyId.slice(0, 64)).first<Connection>();
  if (!c || (enabledOnly && !c.enabled)) return null;
  return c;
}

/** Which company signs in an email's domain, if any (for the sign-in page's "Continue with single sign-on"). */
ssoRoutes.get('/discover', async (c) => {
  await rateLimit(c.env.DB, `sso-discover:${clientIp(c)}`, 60, 60_000);
  const email = (c.req.query('email') ?? '').trim().toLowerCase();
  const domain = email.split('@')[1] ?? '';
  if (!domain) return c.json({ sso: false });
  const rows = await c.env.DB.prepare('SELECT company_id, domains_json FROM sso_connections WHERE enabled = 1 LIMIT 500').all<{ company_id: string; domains_json: string }>();
  for (const r of rows.results) {
    if (!parseJson<string[]>(r.domains_json, []).includes(domain)) continue;
    if (!(await flagOn(c.env.DB, 'sso_saml', { companyId: r.company_id }).catch(() => false))) continue;
    return c.json({ sso: true, start: `/api/auth/sso/${r.company_id}/start` });
  }
  return c.json({ sso: false });
});

ssoRoutes.get('/:company/metadata', async (c) => {
  const conn = await connectionFor(c.env, c.req.param('company'), false);
  if (!conn) throw notFound('Single sign-on');
  const { entityId, acs } = spUrls(c.env, conn.company_id);
  const xml = `<?xml version="1.0" encoding="UTF-8"?><md:EntityDescriptor xmlns:md="urn:oasis:names:tc:SAML:2.0:metadata" entityID="${entityId}"><md:SPSSODescriptor AuthnRequestsSigned="false" WantAssertionsSigned="true" protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol"><md:NameIDFormat>urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress</md:NameIDFormat><md:AssertionConsumerService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST" Location="${acs}" index="0" isDefault="true"/></md:SPSSODescriptor></md:EntityDescriptor>`;
  return c.body(xml, 200, { 'Content-Type': 'application/samlmetadata+xml; charset=utf-8' });
});

ssoRoutes.get('/:company/start', async (c) => {
  await rateLimit(c.env.DB, `sso-start:${clientIp(c)}`, 30, 60_000);
  const conn = await connectionFor(c.env, c.req.param('company'), true);
  if (!conn) throw notFound('Single sign-on');
  const next = c.req.query('next') ?? '/';
  const relay = /^\/(?!\/)[^\s\\]*$/.test(next) ? next.slice(0, 500) : '/';
  const id = `_${newId().replace(/-/g, '')}`;
  const { entityId, acs } = spUrls(c.env, conn.company_id);
  await c.env.DB.prepare('INSERT INTO sso_requests (id, company_id, relay, created_at) VALUES (?, ?, ?, ?)').bind(id, conn.company_id, relay, now()).run();
  const req = `<samlp:AuthnRequest xmlns:samlp="${NS.protocol}" xmlns:saml="${NS.assertion}" ID="${id}" Version="2.0" IssueInstant="${new Date().toISOString()}" Destination="${conn.sso_url}" AssertionConsumerServiceURL="${acs}" ProtocolBinding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST"><saml:Issuer>${entityId}</saml:Issuer><samlp:NameIDPolicy Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress" AllowCreate="true"/></samlp:AuthnRequest>`;
  const encoded = toB64(deflateSync(new TextEncoder().encode(req)));
  const u = new URL(conn.sso_url);
  u.searchParams.set('SAMLRequest', encoded);
  u.searchParams.set('RelayState', id);
  return c.redirect(u.toString(), 302);
});

/** The assertion consumer service: the provider's browser POST (no CSRF token or Origin of ours: the signature is the proof). */
ssoRoutes.post('/:company/acs', async (c) => {
  const db = c.env.DB;
  await rateLimit(db, `sso-acs:${clientIp(c)}`, 30, 60_000);
  const conn = await connectionFor(c.env, c.req.param('company'), true);
  if (!conn) throw notFound('Single sign-on');
  const form = await c.req.parseBody().catch(() => ({}) as Record<string, unknown>);
  const samlResponse = typeof form.SAMLResponse === 'string' ? form.SAMLResponse : '';
  if (!samlResponse || samlResponse.length > 700_000) throw new HttpError(400, 'No SAML response');
  const fail = async (reason: string) => {
    await audit(db, { action: 'auth.sso.refused', metadata: { company: conn.company_id, reason: reason.slice(0, 200) }, ip: clientIp(c) });
    return c.redirect(`/login?sso_error=${encodeURIComponent(reason.slice(0, 200))}`, 302);
  };
  let r: Awaited<ReturnType<typeof checkResponse>>;
  try {
    r = await checkResponse(c.env, conn, samlResponse);
  } catch (e) {
    return fail(e instanceof HttpError ? e.message : 'The answer could not be checked');
  }
  const t = now();
  // the request answered: made for this company, in the last ten minutes, used once
  const used = await db.prepare('UPDATE sso_requests SET used_at = ? WHERE id = ? AND company_id = ? AND used_at IS NULL AND created_at > ?').bind(t, r.inResponseTo, conn.company_id, t - REQUEST_MS).run();
  if (!used.meta.changes) return fail('This sign-in was not started here, was too long ago, or was already used');
  const relay = (await db.prepare('SELECT relay FROM sso_requests WHERE id = ? AND company_id = ?').bind(r.inResponseTo, conn.company_id).first<{ relay: string }>())?.relay || '/';
  try {
    await db.prepare('INSERT INTO sso_assertions_seen (assertion_id, company_id, expires_at) VALUES (?, ?, ?)').bind(r.assertionId.slice(0, 200), conn.company_id, r.expiresAt).run();
  } catch {
    return fail('This answer was already used');
  }
  const domain = r.email.split('@')[1];
  if (!parseJson<string[]>(conn.domains_json, []).includes(domain)) return fail('This email domain is not signed in by the company’s provider');
  const user = await db.prepare('SELECT id, disabled_at FROM users WHERE lower(email) = ?').bind(r.email).first<{ id: string; disabled_at: number | null }>();
  if (!user || user.disabled_at) return fail('There is no active BIZOMAT account for this email: ask the company to invite you');
  const member = await db.prepare("SELECT 1 FROM co_members WHERE company_id = ? AND user_id = ? AND COALESCE(status, 'active') = 'active'").bind(conn.company_id, user.id).first();
  if (!member) return fail('This account is not an active member of the company');
  await createSession(c, user.id, 'saml');
  await audit(db, { actorId: user.id, action: 'auth.login', metadata: { provider: 'saml', company: conn.company_id }, ip: clientIp(c) });
  return c.redirect(relay, 302);
});

// ---- the company's settings (owner and administrators of a registered company)

async function companyAdmin(c: Context<AppEnv>) {
  const user = c.get('user') as { id: string };
  const companyId = (c.req.param('company') ?? '').slice(0, 64);
  const m = await c.env.DB.prepare("SELECT m.role FROM co_members m JOIN co_companies k ON k.id = m.company_id WHERE m.company_id = ? AND m.user_id = ? AND m.role IN ('owner', 'admin') AND COALESCE(m.status, 'active') = 'active' AND k.deleted_at IS NULL").bind(companyId, user.id).first();
  if (!m) throw notFound('Company');
  return { userId: user.id, companyId };
}

ssoRoutes.get('/config/:company', requireAuth, async (c) => {
  const a = await companyAdmin(c);
  const on = await flagOn(c.env.DB, 'sso_saml', { companyId: a.companyId }).catch(() => false);
  const conn = await c.env.DB.prepare('SELECT * FROM sso_connections WHERE company_id = ?').bind(a.companyId).first<Connection>();
  return c.json({
    available: on,
    sp: spUrls(c.env, a.companyId),
    connection: conn ? { idpEntityId: conn.idp_entity_id, ssoUrl: conn.sso_url, certificate: conn.certificate, domains: parseJson<string[]>(conn.domains_json, []), enabled: !!conn.enabled } : null,
  });
});

ssoRoutes.put('/config/:company', requireAuth, async (c) => {
  const a = await companyAdmin(c);
  if (!(await flagOn(c.env.DB, 'sso_saml', { companyId: a.companyId }).catch(() => false))) throw new HttpError(404, 'Single sign-on is not switched on for this company');
  const input = await body(
    c,
    z.object({
      idpEntityId: z.string().trim().min(1).max(500),
      ssoUrl: z.string().trim().url().max(1000).refine((u) => u.startsWith('https://'), 'The sign-in address must be https'),
      certificate: z.string().trim().min(100).max(20000),
      domains: z.array(z.string().trim().toLowerCase().regex(/^[a-z0-9.-]+\.[a-z]{2,}$/, 'Give domains like example.com')).min(1).max(20),
      enabled: z.boolean(),
    }),
  );
  await importKey(input.certificate, 'SHA-256');
  // a domain belongs to one company's provider only
  const others = await c.env.DB.prepare('SELECT company_id, domains_json FROM sso_connections WHERE company_id <> ?').bind(a.companyId).all<{ company_id: string; domains_json: string }>();
  for (const o of others.results) for (const d of parseJson<string[]>(o.domains_json, [])) if (input.domains.includes(d)) throw new HttpError(409, `${d} is already signed in by another company`);
  const t = now();
  await c.env.DB.prepare(
    `INSERT INTO sso_connections (id, company_id, idp_entity_id, sso_url, certificate, domains_json, enabled, allow_password, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(company_id) DO UPDATE SET idp_entity_id = excluded.idp_entity_id, sso_url = excluded.sso_url, certificate = excluded.certificate, domains_json = excluded.domains_json, enabled = excluded.enabled, updated_at = excluded.updated_at`,
  )
    .bind(newId(), a.companyId, input.idpEntityId, input.ssoUrl, input.certificate, JSON.stringify([...new Set(input.domains)]), input.enabled ? 1 : 0, 1, a.userId, t, t)
    .run();
  await audit(c.env.DB, { actorId: a.userId, action: 'company.sso_saved', targetType: 'company', targetId: a.companyId, metadata: { domains: input.domains, enabled: input.enabled }, ip: clientIp(c) });
  return c.json({ ok: true });
});
