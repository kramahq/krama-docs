# Architecture decision records

An ADR records one decision: the situation that forced it, what we chose, and what follows from it. They are the reasoning behind Krama's design and the source for the user documentation, so each one is written for a reader who was not there.

## How we use them

- **One decision per record.** Number them in order; never reuse a number.
- **Write one when a task makes a real choice** between options, changes an earlier decision, or when a spike produces numbers that justify one. Do it in the same change as the code.
- **Status:** `proposed` (direction agreed, details still open or to be confirmed by the task that builds it), `accepted` (decided and in force for new work; the `Tasks:` line and the plan say whether it is built yet), `superseded by ADR-NNNN`, or `rejected`. Change the status when the work lands.
- **Records are not rewritten.** If a decision changes, add a new ADR that supersedes it and mark the old one. Small corrections (typos, links, a later fact in Consequences) are fine and should be dated.
- **Link the work.** `Tasks:` lists the plan task IDs; the pull request that lands the decision links the ADR.
- **Public text only.** An ADR states what and why in terms a user or contributor can read; it does not copy private planning material.

## Template

```markdown
# ADR-NNNN: Title (a decision, in a sentence)

- Status: proposed | accepted | superseded by ADR-NNNN | rejected
- Date: YYYY-MM-DD
- Tasks: M0.0

## Context

What forces the decision. Facts, constraints, what we tried.

## Decision

What we do, in the active voice.

## Consequences

What gets easier, what gets harder, what we now have to keep true.
```

## Index

| ADR | Decision | Status |
|---|---|---|
| [0001](./0001-ports-and-dependency-rule.md) | Hexagonal layout and an enforced dependency rule | accepted |
| [0002](./0002-cross-platform-and-single-entry-point.md) | Windows, Linux and macOS are first-class; one entry point | accepted |
| [0003](./0003-agents-as-wrapper-processes-over-a2a.md) | Agents are A2A wrapper processes that Krama starts and talks to over A2A | accepted |
| [0004](./0004-persistence-pglite.md) | Embedded Postgres (PGlite) locally, Postgres when hosted | accepted |
| [0005](./0005-replayable-event-log.md) | A durable, cursor-ordered event log with resumable streaming | accepted |
| [0006](./0006-pack-format-orchestrator-and-agent-catalogue.md) | A pack is one YAML: an orchestrator and a catalogue of agents wired by hints | accepted |
| [0007](./0007-agent-is-a-wrapper-config-directory.md) | An agent is a directory holding the wrapper configuration | accepted |
| [0008](./0008-delegation-modes.md) | Delegation is native by default and can run through Krama | accepted |
| [0009](./0009-agent-graph-leaf-first-start.md) | Resolve the agent graph, start leaves first, share one instance per agent per run | accepted |
| [0010](./0010-one-ingest-flow-for-agent-events.md) | One normaliser and one ingest flow for the A2A stream and the HTTP event sink | accepted |
| [0011](./0011-stable-agent-addresses.md) | Keep agent addresses stable; health-check and restart instead of re-addressing | accepted |
| [0012](./0012-cost-is-provider-reported.md) | Cost is what the provider reported, or null | accepted |
| [0013](./0013-audit-and-transcript.md) | A lossless transcript and a hash-chained control audit | proposed |
| [0014](./0014-identity-and-roles.md) | Every command carries a principal; roles are minimal; not multi-tenant | proposed; six roles per organisation (2026-12-16); not-multi-tenant part superseded by ADR-0036 |
| [0015](./0015-git-sources-and-drafts.md) | Git-based sources using the user's own git; local-git drafts; immutable published versions | proposed |
| [0016](./0016-ui-stack-and-hand-written-sdk.md) | React, Vite and Tailwind for the UI, and a small hand-written SDK | accepted |
| [0017](./0017-coordinate-wrapper-agents-do-not-reimplement.md) | Krama coordinates A2A wrapper agents; it does not reimplement them | accepted |
| [0018](./0018-use-case-neutral-platform.md) | Krama is use-case neutral: packs carry the use cases and any agent can take any role | accepted |
| [0019](./0019-agent-catalogue-and-packs-are-two-layers.md) | Agents and packs are two layers: reusable agent definitions, and packs that wire them | accepted |
| [0020](./0020-external-a2a-agents-as-pack-members.md) | Remote third-party A2A agents can be members of a pack | proposed |
| [0021](./0021-self-hosted-and-compliance-oriented.md) | Self-hosted by organisations, compliance-oriented, not a hosted service | accepted; partly superseded by ADR-0035 and ADR-0036 |
| [0022](./0022-studio-authors-agents-and-packs-in-git.md) | The Studio authors agents and packs in the UI and stores them in git | proposed |
| [0023](./0023-spec-driven-development-with-adrs-and-evidence.md) | Spec-driven development: specs, ADRs, a status file and recorded evidence | accepted |
| [0024](./0024-project-basics.md) | TypeScript, pnpm with Turborepo, changesets, Apache-2.0 with DCO, and the names | accepted |
| [0025](./0025-http-layer-fastify-and-zod-contract.md) | Fastify with zod schemas from the shared contract for the HTTP API | proposed |
| [0026](./0026-a2a-client-v0-3-behind-the-gateway.md) | A2A 0.3 client now, behind the gateway port, with 1.0 later | superseded by ADR-0029 |
| [0027](./0027-prefixed-ulid-identifiers.md) | Identifiers are prefixed ULIDs | accepted |
| [0028](./0028-opentelemetry-genai-conventions-for-usage.md) | Usage uses OpenTelemetry generative-AI naming where applicable | proposed |
| [0029](./0029-a2a-v1-native-through-the-official-sdk.md) | Speak A2A v1.0 natively through the official SDK; 0.3 only for older agents | accepted |
| [0030](./0030-durable-a2a-conversation-and-human-in-the-loop.md) | Durable A2A conversations and human-in-the-loop handling | proposed |
| [0031](./0031-triggers-schedules-over-one-job-queue.md) | Triggers: schedules as API objects over one internal job queue; sleeping runs | accepted |
| [0032](./0032-agent-requests-are-decisions.md) | Agent requests are Decisions; a calling agent may answer the agent it called | accepted |
| [0033](./0033-one-krama-guide-for-every-agent.md) | One Krama guide for every agent | accepted |
| [0034](./0034-attachments-are-artifacts-passed-by-reference.md) | Attachments are artifacts, passed by reference | accepted |
| [0035](./0035-agents-run-under-runners-that-dial-out.md) | Agents run under runners that dial out; hosted agents run in per-organisation sandboxes | proposed |
| [0036](./0036-multi-tenant-control-plane.md) | One codebase serves a multi-tenant hosted service and a local install; organisations are isolated | proposed |
| [0037](./0037-repository-layout-and-open-core.md) | One monorepo with fenced zones for core, protocol, runner and enterprise code | proposed |
| [0038](./0038-identity-follows-oidc-and-oauth.md) | Identity follows OpenID Connect and current OAuth standards | proposed |
| [0039](./0039-krama-tools-are-mcp-over-http-and-the-runner-link-is-for-agents.md) | Krama's own tools are MCP over HTTP, and the runner link carries only what belongs to Krama's agents | proposed |
| [0040](./0040-files-live-behind-one-storage-interface-and-may-be-in-object-storage.md) | Files live behind one storage interface and may be in object storage | accepted for files; proposed for shared state and Git repositories |

Runtime notes dated 2026-10-11 in ADR-0008 and ADR-0010 record successful native Codex/Copilot dispatch and polling, plus the remaining governance approval, HTTP usage and worker-session limitations. Their accepted decisions remain in force.

The implementation note dated 2026-10-16 in [ADR-0019](./0019-agent-catalogue-and-packs-are-two-layers.md) records Git-installed agent registration, version history, consent and runtime configuration.

The note dated 2026-12-15 in [ADR-0030](./0030-durable-a2a-conversation-and-human-in-the-loop.md) points to [ADR-0032](./0032-agent-requests-are-decisions.md), which refines it.

Revisions dated 2026-12-15 in ADR-0003, ADR-0010, ADR-0011, ADR-0014 and ADR-0021, and notes in ADR-0004, ADR-0013, ADR-0015, ADR-0027 and ADR-0029, point to [ADR-0035](./0035-agents-run-under-runners-that-dial-out.md) (runners and hosted execution) and [ADR-0036](./0036-multi-tenant-control-plane.md) (multi-tenancy), which change their single-machine and single-tenant assumptions.
