# External A2A agents

Krama can call an agent that it did not start, one that someone else runs and serves at an address, through the A2A protocol. A pack lists it as a member of the team. This page is about the operator settings that control how Krama reaches such an agent. Agents Krama starts itself are always reached directly, and none of these settings applies to them.

## Allow the host

An external agent or a webhook may point only at hosts you allow. Set `externalHosts` in the policy file, or `--external-hosts a,b` or `KRAMA_EXTERNAL_HOSTS`. With none, only loopback is reachable.

## Authenticate, present certificates, use a proxy

The `externalAgents` section of the policy file holds the rest. It is read at start, so a changed secret needs a restart.

```json
{
  "externalAgents": {
    "proxy": { "url": "http://proxy.corp.example:3128", "noProxy": "internal.example" },
    "cards": {
      "requireSigned": true,
      "keys": { "signer-2026": { "kty": "EC", "crv": "P-256", "x": "…", "y": "…" } }
    },
    "origins": {
      "https://agent.example.com": {
        "auth": { "type": "bearer", "secret": "PARTNER_AGENT_TOKEN" }
      },
      "https://agent.corp.example:8443": {
        "auth": {
          "type": "oauth2_client_credentials",
          "tokenUrl": "https://login.corp.example/oauth2/token",
          "clientId": "krama",
          "secret": "CORP_AGENT_CLIENT_SECRET",
          "scope": "a2a"
        },
        "tls": { "cert": "CORP_CLIENT_CERT", "key": "CORP_CLIENT_KEY", "ca": "CORP_CA" }
      }
    }
  }
}
```

| Setting | Meaning |
|---|---|
| `origins` | Keyed by the agent's origin (`https://host[:port]`, no path). `auth` and its token endpoint apply to that origin only. `tls` items are PEM text |
| `auth` | `bearer` (a fixed token) or `oauth2_client_credentials`. No other OAuth grant is supported |
| `tls` | A client certificate for mutual TLS (`cert`, `key`, `passphrase`) and a private authority to trust (`ca`) |
| `proxy` | `env` (the default: `HTTPS_PROXY`, `HTTP_PROXY`, `NO_PROXY`), `none`, or `{ url, noProxy }`. Through a proxy the connect-time address check cannot run, so the proxy is the control point |
| `cards` | `keys` (public keys by `kid` that may sign a card), `requireSigned` (refuse an unsigned or unverifiable card) and `allowJku` (also accept a key fetched from the signature's `jku`; off by default) |

**Credentials are names, never values.** Each `secret`, `cert`, `key`, `passphrase` and `ca` names a secret. The server resolves it once at start: first `KRAMA_SECRET_<NAME>` from the environment, then the built-in organisation's secret store. A named secret that is not set stops the start (exit code 2), so an agent is never called without the credential it was meant to get. Resolved values are masked in the transcript and the audit record and removed from error text. The start-up output says which origins have which kind of credential, never the values.

## Limits

- Signed cards are checked on the v1 card only.
- These settings are deployment-wide, for the operator. They are not set per organisation or through the API.
- The roster does not yet show each agent's card signature status.
