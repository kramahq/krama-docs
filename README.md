# krama-docs

Public documentation for [Krama](https://github.com/kramahq/krama): installation, guides for people who do the work, guides for administrators, concepts, provider notes, reference and architecture decision records. Krama is in early alpha and licensed under [Apache-2.0](LICENSE).

## Read it as a site

The Markdown builds to a [VitePress](https://vitepress.dev) site. You need Node.js 24 or newer.

```
corepack pnpm install
corepack pnpm docs:dev       # a local site with reload
corepack pnpm docs:build     # builds the site and fails on a dead link
```

The build is written to `.vitepress/dist`. There is no deploy workflow in this repository yet.

## Installation

<!-- NPM-PLACEHOLDER: not published yet; remove this note at first release -->
Not on npm yet. Until the first release, install from a checkout.

- [Choose a route](docs/install/index.md)
- [`npx kramahq`](docs/install/npx.md)
- [From a checkout](docs/install/checkout.md)
- [One container](docs/install/container.md)
- [Kubernetes and sandboxed runners](docs/install/kubernetes.md)
- [Use Postgres](docs/guides/postgres.md)
- [Upgrading](docs/install/upgrading.md)

## User guides

- [Getting started](docs/guides/getting-started.md): install, start the server, load a pack, run it and answer the inbox
- [The web app](docs/guides/web-app.md): a tour of every screen
- [Answer your agents](docs/guides/answering-agents.md): the Inbox, snoozing and handing on
- [Attach files](docs/guides/attachments.md): images and documents as input
- [Budgets and the cap](docs/guides/budgets.md): what happens at the cap
- [Install and update packs](docs/guides/packs.md): consent, updates, roll back
- [Connect your own machine](docs/guides/connect-your-machine.md): the runner, local policy, approvals, unattended runs
- [Usage and cost](docs/guides/usage.md)
- [Schedules and triggers](docs/guides/schedules-and-triggers.md): cron, interval, one-off and webhook schedules, sleep and wake

## Administrator guides

- [Overview](docs/admin/index.md)
- [Organisations and people](docs/admin/people.md)
- [Sign-in with OIDC](docs/admin/sign-in.md)
- [Credentials and secrets](docs/admin/credentials.md)
- [Tool catalogue](docs/admin/tools.md)
- [Agent catalogue and git home](docs/admin/agents.md)
- [Machines and runner updates](docs/admin/machines.md)
- [Hosted sandboxes and placement](docs/admin/sandboxes.md)
- [Quotas](docs/admin/quotas.md)
- [Audit export and verify](docs/admin/audit.md)
- [External A2A agents](docs/admin/external-agents.md)
- [The policy file](docs/admin/policy.md)
- [Crash recovery](docs/guides/crash-recovery.md)
- [Several replicas](docs/admin/replicas.md)
- [Agent definitions](docs/guides/agent-definitions.md) and [packs and agents from git](docs/guides/git-library.md)

## Concepts

- [Packs and agents](docs/concepts/packs-and-agents.md)
- [Runs, steps and decisions](docs/concepts/runs.md)
- [Delegation modes](docs/concepts/delegation.md)
- [Runners and placement](docs/concepts/runners-and-placement.md)
- [The record](docs/concepts/the-record.md)
- [Cost](docs/concepts/cost.md)
- [The Krama guide](docs/concepts/krama-guide.md): what every agent is told

## Providers and subscriptions

- [Providers and subscriptions](docs/providers.md): what each provider's terms say, and what we recommend

## Reference

- [Command line](docs/guides/cli.md): every command, flag, variable and exit code
- [Environment variables](docs/reference/environment.md)
- [Backends](docs/reference/backends/index.md)
- [Agents asking a person](docs/guides/agent-requests.md)
- [Usage and cost (data)](docs/reference/usage-and-cost.md)
- [Adding a backend](docs/guides/adding-a-backend.md)
- [HTTP API](docs/reference/http-api.md)
- [Troubleshooting](docs/reference/troubleshooting.md), [FAQ](docs/reference/faq.md), [Glossary](docs/reference/glossary.md)
- [Architecture decision records](adr/README.md)

Licensed under [Apache-2.0](LICENSE).
