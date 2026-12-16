# ADR-0036: One codebase serves a multi-tenant hosted service and a local install; organisations are isolated

- Status: proposed
- Date: 2026-12-15
- Tasks: M13.0

## Context

ADR-0021 said Krama is self-hosted and not a hosted service, and ADR-0014 said there is no tenant boundary. Krama will now also be offered as a public, multi-tenant hosted service. People sign in, and everything their organisation configures and produces (projects, packs, agents, runs, decisions, transcripts, artifacts, secrets, schedules, runners) must be invisible to every other organisation. The local install on a laptop must keep the same features and maturity as the hosted service, so tenancy cannot be a separate product.

## Decision

**Tenancy is part of the one codebase.**

- **Every tenant-owned record carries an organisation id.** A local install has one built-in organisation, so local and hosted run the same code paths and the same tests.
- **Isolation is enforced twice.** The storage adapter hands out only repositories scoped to one organisation, and a command without an organisation cannot get one. Postgres row-level security keyed on the organisation of the current transaction is the backstop. The embedded database used locally (ADR-0004) is Postgres, so the same policies run and are tested on a laptop.
- **Storage outside the database is per organisation too:** artifact and audit blob keys carry the organisation; event streams and live topics are per organisation; the audit hash chains (ADR-0013) are per organisation; git mirrors and checkouts (ADR-0015) are per organisation and never shared, because a shared mirror of a private repository would leak it.
- **Identity.** People sign in with OpenID Connect when hosted. A principal belongs to one or more organisations with the roles of ADR-0014 given per organisation. The static local token maps to a principal in the built-in organisation.
- **Secrets.** Each organisation has its own secret store, encrypted with a key-management service or held in an external secret manager the organisation chooses. It holds the credentials for hosted agents (ADR-0035). Secrets on a user's own machine stay there and are resolved by the runner.
- **Quotas per organisation:** concurrent runs, hosted sandbox time, storage, runners. Usage and cost remain provider-reported (ADR-0012) and are attributed per organisation.
- **Offboarding** deletes an organisation's records, blobs, mirrors and sandbox namespace; audit retention and legal hold rules decide what must be kept and for how long.

## Consequences

- One product to build and test; a self-hosting organisation runs the same software with one organisation or several.
- Every query, blob key, stream and cache key must carry the organisation, and a test suite must prove that one organisation cannot read another's data through each port.
- Adding the organisation id now is cheaper than after more tables exist; it becomes a migration for existing local data, which moves into the built-in organisation.
- Hosting brings work a local install does not have: sign-in, quotas, per-organisation keys, data residency and retention promises.
- Supersedes the "not multi-tenant" decisions of ADR-0014 and ADR-0021, which carry dated notes pointing here.

## Note (2026-12-16): how row-level security is set up

As built in M13.0b:

- Every tenant table has forced row-level security with one policy: rows whose `org_id` equals the transaction's `app.org_id` setting. A transaction that sets no organisation sees no rows.
- **One exception:** the jobs table also accepts `app.all_orgs = 'jobs'`. Only the scheduler's loop sets it, to claim due jobs fairly across organisations in one statement. No other table honours it.
- **Restricted role:** when Krama connects as a user that bypasses row-level security (a superuser, `BYPASSRLS`, or the embedded database), it creates a restricted role `krama_app` and runs each organisation's transactions as that role. Operators are advised to connect as an ordinary owner instead (see the Postgres guide).
- **Sign-in lookups:** sign-in has to look some things up before an organisation is known (a provider connection by email domain, a session by its hash, a person by issuer and subject). These lookups are a deliberate, narrow exception, documented with the identity tables.

## Note (2026-12-16): runs, quotas and platform administrators

As built in M13.0, M13.0c and M13.0f:

- **Runs execute in their own organisation.** The orchestrator, its MCP endpoint, the event collector, recovery at start-up and webhooks resolve the run's organisation and act through its ports. Agents record their organisation.
- **A sweep over every API route** proves no route reads or changes another organisation's data. A new route fails the sweep until it is classified.
- **Quotas per organisation:** concurrent runs, runs per day, hosted sandbox minutes per month, storage and connected runners. A run over the concurrent limit is **queued** (run status `queued`) and starts when a slot frees. A request over a hard limit is refused with the problem code `quota_exceeded`. An organisation's own limit wins over the deployment default; a local install's built-in organisation never takes a default, so it stays unlimited unless a limit is set.
- **Platform administrators** (configured for the deployment) set an organisation's limits; an organisation's admins can read its usage. Platform administration is separate from the per-organisation roles of ADR-0014.

## Note (2026-12-16): secrets per organisation

Each organisation's secrets are kept encrypted (AES-256-GCM) under a key derived from the deployment key, bound to the organisation and the secret's name, behind row-level security; HashiCorp Vault can hold them instead, per organisation. Values are never returned by the API; each use is recorded by name. A local install's built-in organisation keeps reading the environment first.
