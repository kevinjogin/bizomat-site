// SAML single sign-on (src/worker/auth/saml.ts, xml.ts; flag sso_saml, off): tested with a stand-in identity provider
// made here (an RSA key and a certificate holding it). The signed content and SignedInfo are written in canonical form
// by hand, so the digest and signature are made without BIZOMAT's own canonicalization; the answer itself declares its
// namespaces on the response, so BIZOMAT's canonicalization must add them back to match.
import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { raw, signup, uniqueEmail, type Client } from './helpers';
import { spkiOf } from '../src/worker/auth/saml';
import { abnValid } from '../src/worker/company/verify';

const P = 'urn:oasis:names:tc:SAML:2.0:protocol';
const A = 'urn:oasis:names:tc:SAML:2.0:assertion';
const DS = 'http://www.w3.org/2000/09/xmldsig#';

// ---- a minimal DER writer for a stand-in certificate (its own signature is never checked: only its key is used)
const len = (n: number) => (n < 128 ? [n] : n < 256 ? [0x81, n] : [0x82, n >> 8, n & 255]);
const tlv = (tag: number, body: Uint8Array) => new Uint8Array([tag, ...len(body.length), ...body]);
const cat = (...parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let i = 0;
  for (const p of parts) {
    out.set(p, i);
    i += p.length;
  }
  return out;
};
const seq = (...p: Uint8Array[]) => tlv(0x30, cat(...p));
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));

async function provider() {
  const keys = (await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify'])) as CryptoKeyPair;
  const spki = new Uint8Array((await crypto.subtle.exportKey('spki', keys.publicKey)) as ArrayBuffer);
  const alg = seq(tlv(0x06, new Uint8Array([0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x0b])), new Uint8Array([0x05, 0x00]));
  const name = seq();
  const validity = seq(tlv(0x17, new TextEncoder().encode('260101000000Z')), tlv(0x17, new TextEncoder().encode('360101000000Z')));
  const tbs = seq(tlv(0xa0, tlv(0x02, new Uint8Array([2]))), tlv(0x02, new Uint8Array([1])), alg, name, validity, name, spki);
  const cert = seq(tbs, alg, tlv(0x03, new Uint8Array([0, 1, 2, 3])));
  return { keys, spki, pem: `-----BEGIN CERTIFICATE-----\n${b64(cert)}\n-----END CERTIFICATE-----` };
}

async function sha256(s: string) {
  return b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));
}

/** A signed SAML response; `tamper` changes the email after signing. */
async function response(idp: Awaited<ReturnType<typeof provider>>, o: { company: string; email: string; inResponseTo: string; issuer?: string; audience?: string; tamper?: boolean; notOnOrAfter?: string; id?: string }) {
  const base = 'http://example.com';
  const acs = `${base}/api/auth/sso/${o.company}/acs`;
  const aud = o.audience ?? `${base}/api/auth/sso/${o.company}/metadata`;
  const until = o.notOnOrAfter ?? new Date(Date.now() + 5 * 60_000).toISOString();
  const issued = new Date().toISOString();
  // worked out once: the canonical form and the answer as sent must hold the same instant
  const notBefore = new Date(Date.now() - 60_000).toISOString();
  const id = o.id ?? `_a${crypto.randomUUID().replace(/-/g, '')}`;
  const inner = (email: string) =>
    `<saml:Issuer>${o.issuer ?? 'https://idp.example.test'}</saml:Issuer>SIG<saml:Subject><saml:NameID Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress">${email}</saml:NameID><saml:SubjectConfirmation Method="urn:oasis:names:tc:SAML:2.0:cm:bearer"><saml:SubjectConfirmationData InResponseTo="${o.inResponseTo}" NotOnOrAfter="${until}" Recipient="${acs}"></saml:SubjectConfirmationData></saml:SubjectConfirmation></saml:Subject><saml:Conditions NotBefore="${notBefore}" NotOnOrAfter="${until}"><saml:AudienceRestriction><saml:Audience>${aud}</saml:Audience></saml:AudienceRestriction></saml:Conditions>`;
  // canonical form of the assertion without its signature: the saml namespace on the apex, attributes sorted
  const canonical = `<saml:Assertion xmlns:saml="${A}" ID="${id}" IssueInstant="${issued}" Version="2.0">${inner(o.email).replace('SIG', '')}</saml:Assertion>`;
  const signedInfoBody = `<ds:CanonicalizationMethod Algorithm="http://www.w3.org/2001/10/xml-exc-c14n#"></ds:CanonicalizationMethod><ds:SignatureMethod Algorithm="http://www.w3.org/2001/04/xmldsig-more#rsa-sha256"></ds:SignatureMethod><ds:Reference URI="#${id}"><ds:Transforms><ds:Transform Algorithm="http://www.w3.org/2000/09/xmldsig#enveloped-signature"></ds:Transform><ds:Transform Algorithm="http://www.w3.org/2001/10/xml-exc-c14n#"></ds:Transform></ds:Transforms><ds:DigestMethod Algorithm="http://www.w3.org/2001/04/xmlenc#sha256"></ds:DigestMethod><ds:DigestValue>${await sha256(canonical)}</ds:DigestValue></ds:Reference>`;
  const signedInfoCanonical = `<ds:SignedInfo xmlns:ds="${DS}">${signedInfoBody}</ds:SignedInfo>`;
  const sigValue = b64(new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', idp.keys.privateKey, new TextEncoder().encode(signedInfoCanonical))));
  const signature = `<ds:Signature xmlns:ds="${DS}"><ds:SignedInfo>${signedInfoBody.replace(/><\/ds:(CanonicalizationMethod|SignatureMethod|Transform|DigestMethod)>/g, '/>')}</ds:SignedInfo><ds:SignatureValue>${sigValue}</ds:SignatureValue></ds:Signature>`;
  // as sent: namespaces declared on the response, short empty elements, attributes in another order
  const assertion = `<saml:Assertion Version="2.0" ID="${id}" IssueInstant="${issued}">${inner(o.tamper ? 'intruder@example.com' : o.email).replace('SIG', signature)}</saml:Assertion>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<samlp:Response xmlns:samlp="${P}" xmlns:saml="${A}" ID="_r${crypto.randomUUID().replace(/-/g, '')}" Version="2.0" IssueInstant="${issued}" Destination="${acs}" InResponseTo="${o.inResponseTo}"><saml:Issuer>${o.issuer ?? 'https://idp.example.test'}</saml:Issuer><samlp:Status><samlp:StatusCode Value="urn:oasis:names:tc:SAML:2.0:status:Success"/></samlp:Status>${assertion}</samlp:Response>`;
  return btoa(xml);
}

function newAbn(): string {
  for (;;) {
    const n = String(10 + Math.floor(Math.random() * 89)) + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');
    if (abnValid(n)) return n;
  }
}

/** Single sign-on is for registered companies, whose members are in co_members. */
async function registered(c: Client) {
  const res = await c.req('POST', '/api/company/companies', { kind: 'business', name: 'Sso Industries', legalName: '', abn: newAbn(), acn: '', email: uniqueEmail('accounts'), phone: '(02) 9876 5432', addressLine1: '12 Example Street', addressLine2: '', suburb: 'Sydney', state: 'NSW', postcode: '2000', website: '' });
  const data = (await res.json()) as any;
  if (res.status !== 201) throw new Error(`create company ${res.status}: ${JSON.stringify(data)}`);
  return data.company.id as string;
}

async function startSso(company: string) {
  const res = await raw('GET', `/api/auth/sso/${company}/start?next=/erp/`);
  expect(res.status).toBe(302);
  const loc = new URL(res.headers.get('Location')!);
  return loc.searchParams.get('RelayState')!;
}

async function post(company: string, samlResponse: string) {
  const form = new FormData();
  form.set('SAMLResponse', samlResponse);
  // the identity provider's page posts the form: its own origin, never BIZOMAT's
  return raw('POST', `/api/auth/sso/${company}/acs`, { body: form, headers: { Origin: 'https://idp.example.test' } });
}

describe('SAML single sign-on', () => {
  it('reads the public key of a certificate', async () => {
    const idp = await provider();
    const der = Uint8Array.from(atob(idp.pem.split('\n')[1]), (c) => c.charCodeAt(0));
    expect(b64(spkiOf(der))).toBe(b64(idp.spki));
  });

  it('is closed until switched on, then signs in a member with a valid signed answer, once', async () => {
    const ownerEmail = uniqueEmail('sso-owner');
    const owner = await signup('Sso Owner', ownerEmail);
    const co = await registered(owner);
    const idp = await provider();
    expect((await owner.req('GET', `/api/auth/sso/config/${co}`)).status).toBe(200);
    expect((await owner.json('GET', `/api/auth/sso/config/${co}`)).available).toBe(false);
    expect((await owner.req('PUT', `/api/auth/sso/config/${co}`, { idpEntityId: 'https://idp.example.test', ssoUrl: 'https://idp.example.test/sso', certificate: idp.pem, domains: ['example.com'], enabled: true })).status).toBe(404);
    expect((await raw('GET', `/api/auth/sso/${co}/start`)).status).toBe(404);
    await env.DB.prepare("INSERT OR REPLACE INTO feature_flags (key, scope, scope_id, value, reason, updated_by, updated_at) VALUES ('sso_saml', 'company', ?, 'on', 'test', 'test', ?)").bind(co, Date.now()).run();
    expect((await owner.req('PUT', `/api/auth/sso/config/${co}`, { idpEntityId: 'https://idp.example.test', ssoUrl: 'http://idp.example.test/sso', certificate: idp.pem, domains: ['example.com'], enabled: true })).status).toBe(400);
    await owner.json('PUT', `/api/auth/sso/config/${co}`, { idpEntityId: 'https://idp.example.test', ssoUrl: 'https://idp.example.test/sso', certificate: idp.pem, domains: ['example.com'], enabled: true });
    expect(await (await raw('GET', `/api/auth/sso/discover?email=someone@example.com`)).json()).toMatchObject({ sso: true });
    expect((await (await raw('GET', `/api/auth/sso/${co}/metadata`)).text())).toContain('AssertionConsumerService');

    // a good answer to a request started here: a session, then the same answer is refused
    let req = await startSso(co);
    const good = await response(idp, { company: co, email: ownerEmail, inResponseTo: req });
    const ok = await post(co, good);
    expect(ok.status).toBe(302);
    expect(ok.headers.get('Location')).toBe('/erp/');
    expect(ok.headers.get('Set-Cookie') ?? '').toContain('workos_sid=');
    const again = await post(co, good);
    expect(again.headers.get('Location')).toContain('sso_error');

    // changed after signing: refused
    req = await startSso(co);
    const bad = await post(co, await response(idp, { company: co, email: ownerEmail, inResponseTo: req, tamper: true }));
    expect(decodeURIComponent(bad.headers.get('Location') ?? '')).toContain('changed');
    // another provider's key: refused
    req = await startSso(co);
    const other = await provider();
    const forged = await post(co, await response(other, { company: co, email: ownerEmail, inResponseTo: req }));
    expect(decodeURIComponent(forged.headers.get('Location') ?? '')).toContain('does not verify');
    // for another service, from another issuer, out of time, not started here: refused
    req = await startSso(co);
    expect(decodeURIComponent((await post(co, await response(idp, { company: co, email: ownerEmail, inResponseTo: req, audience: 'https://other.example' }))).headers.get('Location') ?? '')).toContain('another service');
    req = await startSso(co);
    expect(decodeURIComponent((await post(co, await response(idp, { company: co, email: ownerEmail, inResponseTo: req, issuer: 'https://evil.example' }))).headers.get('Location') ?? '')).toContain('another identity provider');
    req = await startSso(co);
    expect(decodeURIComponent((await post(co, await response(idp, { company: co, email: ownerEmail, inResponseTo: req, notOnOrAfter: new Date(Date.now() - 10 * 60_000).toISOString() }))).headers.get('Location') ?? '')).toContain('time limits');
    expect(decodeURIComponent((await post(co, await response(idp, { company: co, email: ownerEmail, inResponseTo: '_never-started' }))).headers.get('Location') ?? '')).toContain('not started here');
    // a person who is not a member of the company
    const strangerEmail = uniqueEmail('sso-stranger');
    await signup('Not A Member', strangerEmail);
    req = await startSso(co);
    expect(decodeURIComponent((await post(co, await response(idp, { company: co, email: strangerEmail, inResponseTo: req }))).headers.get('Location') ?? '')).toContain('not an active member');
    // a DOCTYPE is refused before anything else
    req = await startSso(co);
    expect(decodeURIComponent((await post(co, btoa('<!DOCTYPE x [<!ENTITY a "b">]><x>&a;</x>'))).headers.get('Location') ?? '')).toContain('not acceptable XML');
  });
});
