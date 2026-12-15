# Crash recovery

If the server stops without warning, because of a crash, a power cut or a killed process, Krama picks up where it left off the next time it starts. Runs are saved in the database, so completed work is kept.

## What happens at start-up

In this order, before the server takes new work:

1. **Leftover agent processes are stopped.** See [below](#leftover-agent-processes).
2. **Runs that were being driven are marked `interrupted`.** These are runs that were `running` or `planning` when the server stopped. Their reason reads "Engine restarted; resume to continue".
3. **Their unfinished steps are settled.** Nothing is ever sent to an agent a second time. For each step that was `working` or `queued`:
   - If Krama never confirmed that the message reached the agent, the step is marked failed and the delivery as uncertain. A person can retry it on purpose.
   - If the agent still knows the task and it finished, Krama takes over the answer and artifacts.
   - If the task is still running, Krama cancels it, so it does not keep spending with nobody watching, and fails the step.
   - If the agent does not know the task or cannot be reached, the step is failed.
4. **Orchestrators are restarted or left for you**, depending on `--recovery`.
5. **Timers start.** Schedules and wake-ups that came due while the server was down are handled. See [Missed fires](./schedules-and-triggers.md#missed-fires).

## Runs in other states

| Run status at the crash | What happens |
|---|---|
| `running`, `planning` | Marked `interrupted`, then recovered as described here |
| `waiting` (asleep) | Left alone. Its wake-up is kept. When it wakes, a new orchestrator process is started and told it is a new process, with the note it left. A wake-up that came due during downtime happens as soon as the server is up |
| `awaiting_decision` | Left alone. When you answer the decision, an orchestrator is started and told both that it is a new process and what you decided |
| `paused`, `blocked` | Left alone |
| `completed`, `failed`, `stopped` | Nothing to do |

## Choose a mode

```
krama serve --recovery auto
krama serve --recovery manual
```

You can also set `KRAMA_RECOVERY`. The default is `auto`.

| Mode | Interrupted runs |
|---|---|
| `auto` | Krama restarts each run's orchestrator with this message: the run was interrupted and has been resumed, call `get_run` to see where things stand, and continue without redoing completed work |
| `manual` | Runs stay `interrupted` until a person resumes them with `krama resume <runId>`. Sleeping runs are still watched, so their wake-ups still arrive |

Use `manual` when you want to look at what a crash left behind before any agent works again.

## The three-recoveries hold

A run that crashes the server again and again should not be restarted forever. In `auto` mode, Krama counts automatic recoveries for each run. The count goes back to zero whenever the run finishes a step or a phase between crashes.

When a run has been recovered three times with no step or phase finished in between and the server stops again, Krama does not restart it a fourth time. It sets the run to `blocked` with this reason: the server stopped that many times in a row with this run active and no step or phase finished, so it was not restarted again. Resume it when you are ready:

```
krama runs show <runId>
krama resume <runId>
```

## Leftover agent processes

Krama starts each agent wrapper as a separate process and writes it to a ledger in `<home>/agents-data/agents/ledger.json`: its process ID, port and configuration file. A crash can leave these processes running and holding their ports.

At start-up Krama reads the ledger and stops every leftover that is still alive and still answers on its port with its agent card. It also checks the process that is listening on the recorded port. It stops that process only when it listens on the loopback address and its command line names the same configuration file, so an unrelated program that reused the port is left alone. Then it clears the ledger.

On Windows, Krama starts a wrapper by running Node on the wrapper's script directly, not through its `.cmd` shim. This makes the recorded process ID the wrapper itself, so it can be found and stopped after a crash. If a wrapper does not work that way, set `KRAMA_AGENT_SHIM_LAUNCH=1` in the server's environment to start wrappers through the shim as before.

## Limits

- Recovery applies to a server restart. A single agent that dies while the server is up is handled separately: Krama health-checks agents and restarts them at the same address.
- A step whose message may have reached an agent before the crash is failed, not repeated. A person decides whether to retry it.
- A `blocked` run from the three-recoveries hold stays blocked until you resume it.
