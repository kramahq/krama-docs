# ADR-0033: One Krama guide for every agent

- Status: accepted
- Date: 2026-12-15
- Tasks: none recorded

## Context

Agents need to know how to work inside Krama: that files are shared, how to hand work back, when to ask a person, how to wait without polling, and which Krama tools exist. This knowledge was spread across orchestrator prompts and pack text, so it drifted from the tools and was repeated in every pack.

## Decision

Krama writes one guide and gives it to every agent it starts, after the agent's persona and before the run's own text. It is plain Markdown built from sections, each shown only when it applies to the agent's role, delegation mode and tools. The Tools section is generated from the tools Krama actually serves, so it cannot name a tool the agent lacks. The guide has a version number in its header and contains nothing specific to a run, so the same situation gives the same text.

## Consequences

- Teaching every agent something new is one more section in one place.
- Packs describe the work, not Krama.
- The guide and the tools cannot disagree about what exists.
- The text can be written out as a skill file later without changing its content.
- Every agent's prompt grows by the guide, kept short.

## Alternatives considered

- **Each pack carries its own Krama instructions.** Rejected: they drift and repeat.
- **A different guide per backend.** Rejected: the behaviour Krama expects is the same for every backend.
- **A hand-written list of tools in the guide.** Rejected: it goes stale when a tool is added.
