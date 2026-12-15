# ADR-0010: One normaliser and one ingest flow for the A2A stream and the HTTP event sink

- Status: accepted
- Date: 2026-10-05
- Tasks: M3.3, M4.8

## Context

Wrappers report thinking, tool calls, status and usage on the A2A stream, and can also POST the same events to an HTTP endpoint. Two code paths would drift and count usage twice.

## Decision

Both channels are mapped by one normaliser into one internal signal shape and go through one `ingest` use case. The sink is a loopback endpoint (`POST /agent-events`) with a per-instance bearer token, a size cap, de-duplication by event id, and attribution by the event's own correlation context first and the token's claims second; an event that cannot be attributed is counted and parked, never guessed. The sink is used only for agents Krama does not call itself, so usage is counted once.

## Consequences

- Downstream code sees one shape whichever channel carried the event.
- Loopback only: remote agents would need an authenticated remote ingest.
- The normaliser currently **clips** long text and raw payloads, which suits the activity feed but not audit (ADR-0013).

## Update (2026-10-07): the full signal is recorded before the shortened one is shown

The normaliser still shortens long text and raw payloads for the activity feed, as intended. The same signal is now also written, in full, to the run's transcript (ADR-0013) **before** the activity event is published, so nothing is shown that is not already on record. Both channels use the sender's own event id to avoid recording a retried delivery twice, and that holds across a restart. The wrapper sends each event on one channel only (the A2A stream or the HTTP endpoint), so an event is not delivered twice. Its A2A copy carries no event id; if the wrapper ever emits on both channels, the id will be needed to recognise them as one.

## Runtime limitation (2026-10-11)

Copilot `1.8.3-canary-20261011154949` delivered real worker file-tool events to the authenticated HTTP sink during native delegation, but did not deliver lifecycle or usage. The same worker reported tokens/calls/credits through terminal A2A `x-usage` on a direct call; currency cost was `null`. Its usage publishing bypasses the selected HTTP event emitter ([wrapper #56](https://github.com/shashikanth-gs/a2a-wrapper/issues/56)). The normaliser cannot account for usage it never receives. Until this is fixed, native Copilot activity can be visible while its usage remains unreported; an empty usage ledger is not evidence of zero usage or cost.

## Revision (2026-12-15): the sink is reached through the runner

The consequence "loopback only: remote agents would need an authenticated remote ingest" is resolved by [ADR-0035](./0035-agents-run-under-runners-that-dial-out.md). An agent still posts to a loopback address, but that address is a stand-in inside its runner, which forwards the events over the runner's authenticated connection (and keeps them in a local spool while the connection is down). One normaliser and one `ingest` flow remain; attribution rules are unchanged, and the runner's identity and organisation ([ADR-0036](./0036-multi-tenant-control-plane.md)) are added to what is checked.
