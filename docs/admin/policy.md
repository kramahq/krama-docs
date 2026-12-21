# The policy file

`<home>/policy.json` holds what the operator allows, whatever a pack or a run asks for. Point at another file with `--policy <file>` or `KRAMA_POLICY`. An unknown key or an invalid value stops the server (exit code 2). A missing default file is fine. A file you named that cannot be read is an error.

Each setting is taken from, in order of increasing priority: the built-in default, the policy file, the `KRAMA_*` variable, the command-line flag. A list set at a higher level replaces the lower list. Lists are not merged. Quotas are the exception: they are set one at a time.

## Keys

| Key | Meaning |
|---|---|
| `allowedBackends` | List of backend IDs. Empty or absent means every installed backend |
| `delegation` | `{ "mode": "native" or "krama", "proxy": "on" or "off" }`. See [Delegation modes](../concepts/delegation.md) |
| `externalHosts` | Hosts external agents and webhooks may point at |
| `defaultOrchestrator` | `{ "definitionId", "backend", "model" }`, used only when a pack names no orchestrator |
| `defaultBudgetUsd` | Cap for a run that does not set one (`KRAMA_DEFAULT_BUDGET_USD`). Without a value a run's cap is 40 US dollars |
| `defaultMaxLoops` | How many times a phase may loop back (`KRAMA_DEFAULT_MAX_LOOPS`) |
| `raiseFactor` | A number above 1. When someone raises a run's cap without a number, the cap is multiplied by this and rounded up. Default 1.5 |
| `quotas` | Default [limits](./quotas.md) for every organisation |
| `hibernation` | When waiting hosted runs give back their sandbox, and per organisation under `orgs`. See [Hosted sandboxes and placement](./sandboxes.md#hibernation) |
| `platformAdmins` | People (their id or email) who may set organisations' limits. The local token always may |
| `officialSource` | Where the reviewed agents and official packs come from. See below |
| `integrations` | How calls to identity providers and secret managers leave the server. See below |
| `externalAgents` | How agents Krama did not start are reached. See [External A2A agents](./external-agents.md) |

A complete small example:

```json
{
  "allowedBackends": ["a2a-claude", "a2a-codex"],
  "defaultBudgetUsd": 10,
  "quotas": { "concurrentRuns": 5 },
  "hibernation": { "enabled": true, "afterMinutes": 30 }
}
```

## Official source

The reviewed agents and the official packs come from one repository at one full commit. The default is `kramahq/krama-packs` at the commit the release was built against.

```json
{ "officialSource": { "url": "https://github.com/your-org/krama-packs.git", "sha": "<full 40-character commit>" } }
```

Either field may be given. What is not given is the release's. `"officialSource": false` lists no official packs and fetches nothing for them. The pin must be a full commit. Equivalents: `--official-source <url|off>` and `--official-source-sha <sha>`, or `KRAMA_OFFICIAL_SOURCE` and `KRAMA_OFFICIAL_SOURCE_SHA`. The start-up output prints `Official source: <url>@<sha>`. Krama never writes to the official source. An official pack installed at another commit shows an update to the pin.

## Integrations

Krama calls two kinds of service on an organisation's behalf: identity providers and secret managers (an organisation's Vault). Both are named by an organisation administrator, so every call goes through an address guard. It refuses private, loopback, link-local, multicast, reserved and cloud-metadata addresses, checks every address a name resolves to when the socket connects, follows no redirects and caps the size of a reply. These two operator settings widen it. Both are off by default, are the operator's alone (never set through the API), and never apply to agents.

**Outbound proxy.** `none` (default), `env` (`HTTPS_PROXY`, `HTTP_PROXY`, `NO_PROXY`) or `{ "url", "noProxy" }`. Environment: `KRAMA_INTEGRATIONS_PROXY` and `KRAMA_INTEGRATIONS_NO_PROXY`. Through a proxy the connect-time check cannot run, so the proxy is the control point.

**Private-network allow-list.** For each integration, the private hosts it may reach:

```json
{
  "integrations": {
    "proxy": { "url": "http://proxy.corp.example:3128", "noProxy": "login.corp.example" },
    "privateNetwork": {
      "secrets": ["vault.corp.example"],
      "identity": ["*.idp.corp.example", "10.20.0.0/16"]
    }
  }
}
```

An entry is a host name, a `*.domain` wildcard (names under the domain, not the domain itself), an address, or a network (`/8` or narrower for IPv4, `/16` or narrower for IPv6). A metadata address is never opened. Environment: `KRAMA_IDENTITY_PRIVATE_HOSTS` and `KRAMA_SECRETS_PRIVATE_HOSTS`, comma-separated. A bad entry stops the server at start.

Prefer host names to networks. A network entry lets any organisation administrator point that integration at any address in it. Vault addresses must still be `https`.

## Where else settings live

Server flags and variables are in the [command line reference](../guides/cli.md) and [Environment variables](../reference/environment.md). Each organisation's own settings (people, credentials, tools, machines, limits) are in the web app.
