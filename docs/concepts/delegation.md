# Delegation modes

The orchestrator hands work to the other agents of the team. How that call is made is the **delegation mode**. A pack's team works in native mode, and **New run**, **More options** says so. A run started over the HTTP API can ask for relay, with `"delegation": "krama"` under `orchestrator`. The operator can also make relay the default for runs that do not say which they want, in the [policy file](../admin/policy.md).

| Mode | How | When to use |
|---|---|---|
| **Native** (`native`, the default) | The orchestrator's own wrapper gets its sub-agents as tools, generated from the pack's agent graph, and calls them itself. Krama still receives the sub-agents' events | Most work. It uses the wrapper's proven behaviour |
| **Krama relay** (`krama`) | Krama dispatches each call through its own orchestration tools | When you want Krama in the middle of every call, for example to check the budget before dispatch |

What changes:

- **Budget.** In relay mode Krama checks the budget before it dispatches a call. In native mode usage from workers reaches Krama through the event sink, so a call already in progress may finish after the cap is reached.
- **Questions.** In relay mode an agent's permission prompt becomes a decision for a person. In native mode the orchestrator receives it, and may answer or pass it on. See [Agents asking a person](../guides/agent-requests.md).
- **Across machines.** Agents on different runners can call each other in native mode. The control plane relays the call between their runners. See [Runners and placement](./runners-and-placement.md).

Relay reaches the orchestrator's direct agents. An agent further down the team needs native mode, and so does an [outside agent](../guides/bring-your-own-agent.md).

The decision is recorded in [ADR-0008](../../adr/0008-delegation-modes.md).
