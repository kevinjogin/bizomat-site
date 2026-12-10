# SAML single sign-on (catalogue module 4)

Built 10 Dec 2026 behind the flag `sso_saml` (risk high, scopes global, stage, company), which ships **off**: never
switch it on without the owner's approval. Code: `apps/work/src/worker/auth/saml.ts`, `apps/work/src/worker/auth/xml.ts`;
settings on the company's Settings page (owner and administrators of a registered company); migration
`0050_partly_built.sql` (`sso_connections`, `sso_requests`, `sso_assertions_seen`); tests
`apps/work/test/sso-saml.test.ts` (a stand-in identity provider made in the test).

BIZOMAT is the service provider. Addresses per company: entity id (audience)
`<app>/api/auth/sso/<company>/metadata` (also the metadata document) and assertion consumer service
`<app>/api/auth/sso/<company>/acs` (HTTP-POST). Sign-in starts at `<app>/api/auth/sso/<company>/start` (HTTP-Redirect,
unsigned request, `RelayState` = the request id); `/api/auth/sso/discover?email=` tells the sign-in page whether a
domain uses it.

Checks before a session is made: XML without a DOCTYPE; exactly one assertion, not encrypted; an enveloped signature on
the assertion or the response, RSA with SHA-256 or SHA-512, exclusive canonicalization, the reference pointing at the
element it is in, ids unique (signature wrapping refused), verified with the company's certificate only; status Success;
Destination and Recipient equal the company's address; InResponseTo a request made for the company within ten minutes,
used once; issuer equal to the company's provider; audience equal to the entity id; time limits with three minutes for
clocks; the assertion id never seen before; the email (NameID or an email attribute) in one of the company's domains, of
an existing, enabled account that is an active member of the company. Nobody is created by single sign-on.

The provider's own sign-in (and its second factor) stands for BIZOMAT's; the session's provider is `saml`. Not built:
encrypted assertions, signed requests, single logout, SCIM provisioning, requiring single sign-on (password sign-in stays
allowed; `allow_password` is stored for that later choice). Tested with a stand-in provider only: never present it as
certified with Microsoft Entra, Okta or any other named provider.
