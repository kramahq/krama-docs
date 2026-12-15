# ADR-0031: Triggers: schedules as API objects over one internal job queue; sleeping runs

- Status: accepted
- Date: 2026-12-15
- Tasks: none recorded

## Context

Runs must start without a person (a timer, a webhook) and must be able to wait for something outside the team without an agent polling and spending money. Several kinds of timing exist: repeating, one-off, a wake-up time for a sleeping run, a record that a webhook delivery was seen. Agents can also ask for repeating work, and a schedule starts runs and spends money with nobody watching.

## Decision

**Schedule is the API object; Job is the single internal timer row.** People create, change, pause and fire schedules through the API. Every time-based effect (the next fire of a schedule, a run's wake-up, a decision's expiry, the memory of a webhook delivery) is one row in one job queue that one loop works through. There is no second timer mechanism.

**Sleeping runs.** A run has a status `waiting`. An orchestrator calls `sleep_until` with a time up to 30 days ahead and a note, and ends its turn. A job wakes the run, or a person resumes it early. The note is what the orchestrator is given on waking, also after a restart. Wake-ups per run are capped.

**Catch-up is one coalesced fire.** If the server was down when fires were due, the policy `catch_up` starts one run and works out the next fire from now. The policy `drop` skips a fire that is more than a minute late.

**Agent-proposed schedules need a person.** A schedule an agent creates is `proposed` and never fires until a person confirms the decision that comes with it. Its per-run budget cannot exceed the creating run's cap.

**Firing is idempotent per fire time.** A run is started once for a schedule and a fire time. A job handled twice, or a webhook retried, returns the existing run. A webhook is signed, accepted within a short time window, and each delivery ID is remembered for 24 hours.

## Consequences

- One queue to make durable, to recover after a crash, and to test.
- A restart does not lose timers, sleeping runs or webhook memory, and missed fires collapse into one.
- Schedules need a person's confirmation when an agent asks, which slows agent-made automation by design.
- A sleeping run holds no agent process, so waiting costs nothing.
- `queue` and `cancel_previous` overlap policies are not built; only `skip` and `allow`.

## Alternatives considered

- **Operating-system timers or an external scheduler.** Rejected: it ties Krama to one platform (ADR-0002) and splits state between two systems.
- **Separate timer mechanisms per feature.** Rejected: each would need its own recovery and its own tests.
- **A sleeping orchestrator that polls or holds its process.** Rejected: it spends money while it waits, and it does not survive a restart.
- **Fire once per missed time.** Rejected: after a long outage it would start a burst of identical runs.
- **Let agent-made schedules start active.** Rejected: a schedule starts runs and spends money unattended, so a person decides first.
