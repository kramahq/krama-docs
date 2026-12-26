# Runs, steps and decisions

## A run

A **run** is one piece of work done by one pack. The pack is the whole team, defined in git, so a colleague who installs the same commit runs the same team. The run records the pack's version and the commit it was installed from. A person starts it with a request, optional files and the pack's inputs. It has an ID such as `run_01M9WYN32STNCFH90W0CNSEX71`, a mode, a budget cap and a place for each agent to run.

| Status | Meaning |
|---|---|
| `queued` | The organisation is at its limit. The run starts when a slot frees |
| `planning`, `running` | The orchestrator is working |
| `awaiting_decision` | The run waits for a person |
| `waiting` | The run is asleep and wakes by itself |
| `paused` | A person paused it |
| `blocked` | It cannot go on until someone acts, for example after repeated crashes |
| `interrupted` | The server stopped while it was being driven |
| `completed`, `failed`, `stopped` | Over |

The run's **mode** is `review` (a person validates at gates and gives a final approval) or `autopilot` (review gates are approved automatically, approval gates still need a person).

## Phases and steps

The orchestrator plans the run as **phases**, such as research, outline, build and check. It records each phase's outcome. A phase can loop back to an earlier one, up to a limit set by policy. A **step** is one call to one agent: a message sent and what came back. The Activity tab of a run lists them.

A step is never sent to an agent twice. After a crash, a step whose message may have reached the agent is failed, and a person decides whether to retry it. See [Crash recovery](../guides/crash-recovery.md).

## Decisions

A **decision** is a question for a person. Agents and the platform raise them: a gate to review, a free-text question, a final approval, an agent's permission prompt, a budget cap reached. A decision has options. Choosing one is the answer. The run waits for it, and carries on as soon as it is answered. Decisions appear in the Inbox. See [Answer your agents](../guides/answering-agents.md).

## Sleep and wake

A run can put itself to sleep and wake at a set time, or an agent can propose a schedule for a person to confirm. See [Schedules and triggers](../guides/schedules-and-triggers.md#sleep-and-wake).

## Where a run's files go

Each run has a workspace, a folder the agents work in. Files a person attaches are in `inputs/`. Files the agents produce are kept as **artifacts**. See [Attach files](../guides/attachments.md).
