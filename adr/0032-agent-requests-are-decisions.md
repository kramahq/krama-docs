# ADR-0032: Agent requests are Decisions; a calling agent may answer the agent it called

- Status: accepted
- Date: 2026-12-15
- Tasks: none recorded

Refines [ADR-0030](./0030-durable-a2a-conversation-and-human-in-the-loop.md), which describes how an agent's request for input is kept apart from authorisation. This record covers how the requests an agent makes to a person during a step are routed.

## Context

An agent Krama calls can stop to ask for permission or to ask a question. If nothing answers, the agent waits until it times out or, depending on the wrapper, acts without asking. A person must be able to answer from one place, and the answer must reach the same task the agent is waiting on. When one agent calls another through its own tools, the calling agent is closer to the work than a person is.

## Decision

**A request is a Decision.** A permission, a confirmation or a single non-secret question that an agent raises becomes a Decision in the inbox, with the agent's own options. The answer is sent back on the same task and the step continues. Whether an agent asks at all is the wrapper's setting `interactions.mode`: `auto` (nobody is asked, the default), `ask`, or `allow-all`.

**Bounds.** The Decision expires 30 seconds before the wrapper's own deadline, and expiry declines on the agent's behalf. A step may raise at most 25 requests. Forms, sign-ins, several questions at once and secret answers are not turned into Decisions.

**A calling agent may answer.** When Krama relays delegation, the request goes to a person. In native delegation the calling agent receives the request. The Krama guide (ADR-0033) tells it to answer when the action is clearly within the task it gave, and to pass anything else to a person with `request_decision`.

## Consequences

- One inbox for every question, whatever agent or backend raised it.
- A person is not asked about each routine step of a trusted task in native delegation.
- The authority to approve something still ends with a person for anything outside the task, destructive or uncertain.
- Backends that never ask (`a2a-codex`) raise nothing; `ask` behaves as `auto` there.
- The Decision does not carry the immutable proposed action and revision that ADR-0030 describes for approvals.

## Alternatives considered

- **Let the wrapper decide alone.** Rejected: unattended agents would either block until they time out or approve everything.
- **Always send every request to a person.** Rejected: in native delegation it interrupts a person for work the calling agent can judge.
- **Always let the calling agent answer.** Rejected: an agent should not approve actions beyond the task it set.
- **Answer by text on the wrapper's own channel.** Rejected: the answer would not be recorded as a Decision with an audit trail.
