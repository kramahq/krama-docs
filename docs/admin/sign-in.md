# Sign-in with OIDC

Krama signs people in with your organisation's own identity provider. It is an OpenID Connect relying party for any standard provider. Nothing is specific to one vendor.

What it does: Discovery, authorization code with PKCE, `state`, `nonce`, the `iss` response parameter, ID tokens checked against the provider's keys, one exact redirect address, and sign-out at the provider. A browser gets only an `HttpOnly`, `Secure`, `SameSite=Lax` session cookie. Tokens stay on the server. A request that changes something with the cookie also needs the session's CSRF token.

## Before you start

- Set the address people reach the server at: `--public-url https://krama.example.com` (or `KRAMA_PUBLIC_URL`). Sign-in is unavailable without it, and the start-up output says so.
- Register Krama with the provider as a confidential client. The one redirect address to register is:

  ```
  https://krama.example.com/api/v1/auth/callback
  ```

- Serve Krama over HTTPS. The cookie is `Secure`.

## Connect a provider with a file

For a self-hosted install, write `<home>/identity.json` (or point `--identity <file>` or `KRAMA_IDENTITY_FILE` at one). The file names credentials. It never holds a secret itself.

```json
{
  "connections": [
    {
      "id": "idp_main",
      "orgId": "org_local",
      "name": "Example SSO",
      "issuer": "https://login.example.com",
      "clientId": "krama",
      "clientAuth": "client_secret_basic",
      "clientSecretEnv": "KRAMA_OIDC_SECRET",
      "scopes": ["openid", "email", "profile"],
      "allowedDomains": ["example.com"],
      "defaultRole": "requester",
      "roleMapping": { "claim": "groups", "values": { "krama-admins": "admin", "krama-approvers": "approver" } }
    }
  ],
  "session": { "maxAgeMinutes": 720, "idleMinutes": 120 }
}
```

| Field | Meaning |
|---|---|
| `id` | A name like `idp_main` |
| `orgId` | The organisation people join |
| `name` | Shown on the sign-in screen |
| `issuer`, `clientId` | From the provider |
| `clientAuth` | `client_secret_basic` (with `clientSecretEnv`, the name of an environment variable) or `private_key_jwt` (with `privateKeyFile` or `privateKeyEnv`, holding a private JSON Web Key) |
| `scopes` | Default `openid`, `email`, `profile` |
| `allowedDomains` | Email domains allowed to sign in. At least one |
| `defaultRole` | The role a new person gets on first sign-in. Without it only people who are already members, or whose claims map to a role, get in |
| `roleMapping` | A claim (such as `groups`) and which values grant which role |
| `trustUnverifiedEmail` | Accept a provider that does not say whether an address is verified. Default `false`. An address the provider marks unverified is always refused |
| `enabled` | Default `true` |
| `session` | `maxAgeMinutes` (default 720) and `idleMinutes` (default 120) |

A missing credential stops the server at start with a message that names the variable, never its value. The start-up output lists each connection's name and organisation.

## Connect a provider with the API

An organisation administrator can add providers over HTTP with `POST /identity/connections` (and `GET`, `PATCH`, `DELETE` on `/identity/connections/{id}`). A connection from the file is read-only through the API.

## Secrets at rest

What the database must keep secret (provider credentials, sessions, sign-in attempts, the signing keys of the runner authorization server and each organisation's secrets) is sealed with the **identity key**. See [Several replicas](./replicas.md#the-identity-key).

## Private identity providers

Calls to an identity provider go through an address guard. They refuse private, loopback, link-local and cloud-metadata addresses and never follow redirects. If your provider is on a private network, or you need an outbound proxy, set `integrations` in [the policy file](./policy.md#integrations).
