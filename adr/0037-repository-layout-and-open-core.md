# ADR-0037: One monorepo with fenced zones for core, protocol, runner and enterprise code

- Status: proposed
- Date: 2026-12-16
- Tasks: M13.2h, M13.2c

## Context

Krama is growing from a local tool into a hosted service with runners on users' machines and in sandboxes (ADR-0035, ADR-0036). New pieces have different audiences and release rhythms: the runner ships as a signed binary that updates itself, and may one day be rewritten in another language. The project will also offer enterprise-only features. The code stays open, but those features are licensed differently and switched on by a licence. We need a layout that keeps shared changes cheap today and lets parts move or be rewritten later without disturbing the rest.

## Decision

**A package when there is a clear API, a repository only when owners, release rhythm, language or visibility really differ.** Release rhythm alone does not require a repository: packages in one monorepo are versioned and released independently with changesets and their own pipelines.

**`krama` stays one monorepo, organised in fenced zones:**

| Zone | Holds | May import |
|---|---|---|
| `apps/` | server (the composition root), web UI, `kramahq` CLI (the local distribution and client commands), mock API | anything; `apps/server` is the only place that wires the in-process runner and `ee/` |
| `packages/` | core: contract, engine, SDK, testing, adapters (store, artifacts, git, pack, skills, memory, work items, scheduler, builder, orchestrator MCP), the A2A gateway, the runner hub, sandbox provisioners | `packages/contract`, `packages/engine`, `protocol/` |
| `protocol/` | the runner protocol and the runner link (framing, multiplexing, resume) | nothing internal |
| `runner/` | runner core, agent runtime (process manager, wrapper config builder, backend descriptors), runner CLI, launcher and self-update, install scripts | `protocol/` only |
| `ee/` | enterprise features, under their own licence file | `packages/` |
| `deploy/` | container images; the self-host Helm chart moved to [`krama-helm`](https://github.com/kramahq/krama-helm) | — |

The fences are dependency rules checked in CI. Core never imports `ee/` or `runner/`.

**The agent runtime is one package used everywhere.** The code that starts and supervises wrapper agents serves the developer's laptop (in-process runner inside `kramahq`), the runner on a user's machine and the runner in a hosted sandbox. It is a standalone, publishable package with no dependency on server internals. The in-process runner talks to the server through the runner link over an in-memory connection, so local use exercises the same protocol code as remote use.

**The runner stays in the monorepo for now.** It has its own version and release pipeline. It moves to its own repository only on a real trigger (a rewrite in another language, or a separate team), decided after it has been tested in practice. Because the runner imports only `protocol/`, the move is a history-preserving extraction, not a refactor.

**Enterprise features live in `ee/`.** The code is visible; the folder carries a source-available licence different from the Apache-2.0 core. Core defines extension points (ports) with a basic built-in implementation; `ee/` provides advanced implementations that the server registers when an `Entitlements` port allows them. Entitlements are per organisation: from the organisation's plan when hosted, from a signed licence file verified offline when self-hosted. One build serves both; a build without `ee/` is possible for distributions that want Apache-2.0 only. As a rule, what an individual or a team needs to do the work is core; organisation-wide governance, compliance and scale may be enterprise. Organisations, runners, hosted placement and the lossless audit are core.

**Other repositories:** documentation and ADRs (`krama-docs`), packs (`krama-packs`) and the Python client (`krama-python`) stay separate because their audience or toolchain differs. The operations of the hosted service (infrastructure, deployment configuration, billing integration, runbooks) live in a private repository, because they are not product code.

## Consequences

- A change that crosses core, protocol and runner is one commit while the protocol is still settling.
- The fences must be kept honest: a convenient import across a zone breaks the option to extract or rewrite.
- Moving the agent runtime and gateway out of today's agents package into `runner/` and `packages/` is a one-time restructure.
- The licence of `ee/`, and whether contributions to it need an agreement, must be settled before the first enterprise feature lands.
- If the runner is rewritten in another language, the protocol's source of truth may have to become language-neutral (ADR-0035, compatibility).
