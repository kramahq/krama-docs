# ADR-0038: Identity follows OpenID Connect and current OAuth standards

- Status: proposed
- Date: 2026-12-16
- Tasks: M13.0e, M13.3b

## Context

Krama is used by organisations that already run an identity provider (Microsoft Entra ID, Okta, Google Workspace, Auth0, Keycloak, Ping, AWS Cognito and others) and by a hosted, multi-tenant service (ADR-0036). People sign in to the web app; runners on users' machines and in sandboxes authenticate for months (ADR-0035); scripts and CI call the API. ADR-0014 deferred sign-in to "OIDC later". Every one of these must work with any standard provider, without provider-specific code, and must follow current security practice.

## Decision

**Standards, not provider integrations.** Krama implements the published standards and nothing provider-specific:

| Need | Standard |
|---|---|
| People sign in | **OpenID Connect Core 1.0** authorization code flow with **PKCE** (RFC 7636), provider metadata from **OpenID Connect Discovery 1.0**, keys from the provider's JWKS |
| OAuth practice | **OAuth 2.1** (current IETF draft) and **RFC 9700**, Best Current Practice for OAuth 2.0 Security: no implicit flow, no password grant, exact redirect URI matching, PKCE everywhere, `iss` checked on responses (RFC 9207) |
| The web app's session | Backend-for-frontend: the server holds the tokens and the browser holds only an `HttpOnly`, `Secure`, `SameSite` session cookie (OAuth for browser-based apps guidance); no tokens in browser storage |
| Runner attach | Authorization code with PKCE over a **loopback redirect** (RFC 8252); **device authorization grant** (RFC 8628) where there is no browser |
| Runner identity | The runner registers its own public key (JWKS) through **dynamic client registration** (RFC 7591), using a one-time initial access token when an admin pre-authorises a machine. It then authenticates with **`private_key_jwt`** (RFC 7523) and receives short-lived access tokens **bound to its key with DPoP** (RFC 9449) |
| Scripts, CI, service accounts | **Client credentials** with `private_key_jwt`, scoped to one organisation |
| Krama's own access tokens | **JWT access tokens** (RFC 9068), short-lived, with audience restriction (RFC 8707 resource indicators where a client names a resource) |
| Logout | OpenID Connect RP-initiated logout; back-channel logout where the provider supports it |
| User provisioning | Just-in-time on first sign-in; **SCIM 2.0** (RFC 7643, 7644) for directory sync as an enterprise feature (ADR-0037) |

**Organisations bring their own provider.** In the hosted service each organisation may connect its own OpenID Connect provider (issuer, client id, client secret or `private_key_jwt`, allowed email domains); sign-in finds the organisation from the email domain or an organisation-specific URL. A self-hosted install configures one or more providers. Krama is always the relying party for people; it never stores passwords. A built-in provider for people without one is out of scope; they can use any standard provider.

**Roles come from Krama, optionally mapped from claims.** The roles of ADR-0014 are granted per organisation in Krama. An organisation may map its provider's group or role claims to Krama roles, evaluated at sign-in.

**Krama is the authorization server for its own clients** (runners, scripts, the CLI), issuing the tokens above, with its signing keys published as a JWKS and rotated.

**Local installs keep the loopback token.** A local install bound to loopback keeps the static token of ADR-0014 for its single local principal; enabling a provider is optional there.

## Consequences

- Any standards-compliant provider works by configuration, including the ones organisations already use.
- No long-lived bearer tokens: people's sessions live on the server, runner and service tokens are short-lived and bound to a key.
- Krama must run a small, standards-correct authorization server (metadata, JWKS, token endpoint, registration, device endpoint, revocation). It must be built on maintained, certified libraries rather than hand-written cryptography, and tested against the OpenID conformance suite where it applies.
- OAuth 2.1 is still a draft; the rules above are already required by RFC 9700, so later changes to the draft should not affect Krama's behaviour.

## Note (2026-12-16): as built for runners (M13.3b)

- **Library:** the authorization server runs on `oidc-provider` (OpenID-certified), with its OpenID Connect surface turned off; `jose` verifies proofs, assertions and tokens. Registration is Krama's own endpoint, because it must be gated: it opens only with a short-lived attach token bound to the runner's key, or a one-time enrolment token, and the request must be signed with the key being registered.
- **Access tokens** for runners are JWTs (RFC 9068) of 15 minutes whose audience is the runner connect endpoint, bound to the runner's key (`cnf.jkt`). Runners renew with `client_credentials` and `private_key_jwt` plus DPoP; refresh tokens are not used. DPoP proofs are checked against the public URL and refused on replay across replicas; DPoP nonces are not used.
- **Who may attach:** `operator` or higher by default; an organisation admin may require `author`, `operator` or `admin`, never lower.
- **Enrolment tokens** are off by default per organisation, single use, valid for an hour, and stored only as a digest.
- **Revocation** closes the runner's live connection at once and refuses its key and tokens afterwards.
