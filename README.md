# krama-docs

Public documentation for [Krama](https://github.com/kramahq/krama): guides, concepts, API reference and architecture decision records. The docs site is added during setup.

## Guides

- [Getting started](docs/guides/getting-started.md): install, start the server, load a pack, run it and answer the inbox
- [Command line reference](docs/guides/cli.md): every command, flag, variable and exit code
- [Use Postgres](docs/guides/postgres.md): keep Krama's data in your own database
- [Schedules and triggers](docs/guides/schedules-and-triggers.md): cron, interval, one-off and webhook schedules, sleep and wake, agent-made schedules
- [Agents asking a person](docs/guides/agent-requests.md): permission prompts and questions in the inbox
- [Attaching files to a run](docs/guides/attachments.md): images and documents as input, on a laptop or on shared storage
- [Crash recovery](docs/guides/crash-recovery.md): what happens to runs when the server restarts
- [Agent definitions](docs/guides/agent-definitions.md)
- [Adding a backend](docs/guides/adding-a-backend.md)
- [Manage packs and agents from Git](docs/guides/git-library.md)

## Concepts and reference

- [The Krama guide](docs/concepts/krama-guide.md): what every agent is told
- [Usage and cost](docs/reference/usage-and-cost.md)
- [Backends](docs/reference/backends/index.md)
- [Architecture decision records](adr/README.md)

Licensed under [Apache-2.0](LICENSE).
