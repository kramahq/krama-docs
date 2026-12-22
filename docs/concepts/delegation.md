# Delegation modes

The orchestrator hands work to the other agents of the team. How that call is made is the **delegation mode**. You choose it per run, in **New run**, **More options**, **Delegation**, or the operator sets a default in the [policy file](../admin/policy.md).

| Mode | How | When to use |
|---|---|---|
| **Native** (`native`, the default) | The orchestrator's own wrapper gets its sub-agents as tools, generated from the pack's agent graph, and calls them itself. Krama still receives the sub-agents' events | Most work. It uses the wrapper's proven behaviour |
| **Krama relay** (`krama`) | Krama dispatches each call through its own orchestration tools | When you want Krama in the middle of every call, for example to check the budget before dispatch |

What changes:

- **Budget.** In relay mode Krama checks the budget before it dispatches a call. In native mode usage from workers reaches Krama through the event sink, so a call already in progress may finish after the cap is reached.
- **Questions.** In relay mode an agent's permission prompt becomes a decision for a person. In native mode the orchestrator receives it, and may answer or pass it on. See [Agents asking a person](../guides/agent-requests.md).
- **Across machines.** Agents on different runners can call each other in native mode. The control plane relays the call between their runners. See [Runners and placement](./runners-and-placement.md).

An optional proxy setting (`delegation.proxy` in the policy) routes worker calls through Krama's A2A proxy. It is off by default.

The decision is recorded in [ADR-0008](../../adr/0008-delegation-modes.md).
