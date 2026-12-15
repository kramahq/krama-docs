# The Krama guide

Every agent Krama starts receives the same short guide. It tells the agent what Krama is, how to hand work back, when to ask a person, and which Krama tools it has. Packs do not need to teach agents these things, and an agent's persona stays about its job.

## What it is

The guide is plain Markdown, written by Krama, with a version in its first line:

```
# Krama guide v1
```

It is one piece of text in one place in the code. To teach every agent something new, Krama adds a section to it. A pack's own text never has to repeat it.

## Where it sits in the prompt

Krama builds an agent's system prompt in this order:

1. The agent's persona: the contents of its `prompt.md`. If the agent's configuration brings its own prompt, the persona part is empty and the guide is added after that prompt.
2. The Krama guide.
3. For an orchestrator, the text for this run: the request, the inputs, the pack's methodology and the agents it can call.

An agent in a pack's roster that has no Krama tools still gets the guide after its persona.

## Sections

The guide is built from sections. Each one appears only when it applies to the agent.

| Section | Who gets it | What it says |
|---|---|---|
| What Krama is to you | Every agent | You are one agent in a team Krama runs for a person, who sees your work. Krama, not you, enforces budgets, approvals and which agents may be called. If it refuses something, adapt; do not repeat the call |
| Workspace | Agents that share the run's workspace (all of them today) | Files are shared with teammates. Write results to files and give their paths. Do not touch other agents' private folders. Leave nothing secret in files |
| Handing work back | Workers | Answer with a short result, the paths you wrote, and what you could not do and why. Never claim a check you did not run |
| When you need a person or permission | Everyone, with different text for workers and orchestrators | A worker asks plainly and stops. An orchestrator may answer a teammate's prompt when the action is clearly within the task it gave, and otherwise calls `request_decision` |
| Running the work | Orchestrators, in the wording for the run's [delegation mode](../../adr/0008-delegation-modes.md) | The loop: `get_run`, delegate one phase at a time, read the result, `record_phase_outcome`, repeat. In `native` mode the orchestrator calls specialist agents through their own tools, so `delegate_to_agent` is not mentioned. A closing line says what the run's mode means for gates |
| Waiting and repeating | Orchestrators that have `sleep_until` or `schedule_create` | Never pass time by polling. Use `sleep_until` to wait, and `schedule_create` for work that repeats |
| After an interruption | Orchestrators | Call `get_run` and continue. Do not repeat completed work, and if you were asleep, do what your note says |
| Tools | Agents that have Krama tools | One line for each tool the agent really has |
| Agents you can call | Agents that can call others | Each callee with its role and the pack's hint for when to use it |

The "When you need a person" text and the "Waiting and repeating" text depend on the agent. A worker whose own permission prompts are routed to a caller or a person is told to say what it wants to do and why. See [Agents asking a person](../guides/agent-requests.md).

## The tool list is generated

The Tools section is not typed by hand. Krama builds it from the tools it actually serves: each line is the name of a tool and the first sentence of its own description. A new tool appears in the guide when it is added, and the guide cannot describe a tool the agent does not have. The list for an agent is limited to the tools that agent was given. Tools that exist only when Krama relays delegation (`query_agents` and `delegate_to_agent`) are left out in `native` mode.

The tools an orchestrator can have:

| Tool | What it does |
|---|---|
| `get_run` | Current state of the run |
| `query_agents` | Which agents you can delegate to (`krama` mode) |
| `delegate_to_agent` | Give a task to the agent for a role and wait for the result (`krama` mode) |
| `record_phase_outcome` | Record the verdict on an active phase |
| `set_plan` | Declare the phases of the run |
| `request_decision` | Ask a person a question the run needs answered |
| `store_artifact` | Save a deliverable or working document |
| `get_artifact` | Read an artifact of the run |
| `get_budget` | Spend against the run's cap |
| `sleep_until` | Put the run to sleep until a time. See [Sleep and wake](../guides/schedules-and-triggers.md#sleep-and-wake) |
| `schedule_create` | Propose a schedule that starts runs again and again |
| `schedule_list` | List the schedules agents created |
| `schedule_cancel` | Delete one of those schedules |

## Example: the guide a worker receives

This is the text a worker agent in a roster receives for a run in `krama` delegation mode. It has no Krama tools and no callees, so it has four sections.

```markdown
# Krama guide v1

## What Krama is to you
You are one agent in a team Krama runs for a person; your work is one run, and the person sees what you do. Krama, not you, enforces budgets, approvals and which agents may be called. If it refuses something, adapt; do not repeat the call.

## Workspace
Files are shared with your teammates in this run. Write results to files and give their paths instead of pasting them. Do not touch `.a2a` or other agents’ private folders. Leave nothing secret in files.

## Handing work back
Answer with a short result, the paths you wrote, and what you could not do and why. Never claim a check you did not run.

## When you need a person or permission
If you need information, a decision or permission, ask plainly and stop. Your caller or a person answers; never assume an approval you were not given. Your own permission prompts go to your caller or a person, so say what you want to do and why.
```

An orchestrator's guide adds the sections "Running the work", "Waiting and repeating", "After an interruption" and "Tools", and its "When you need a person or permission" section is the orchestrator's version.

## Versions

The version in the header, `v1` today, changes when the guide changes in a way an agent should notice. The guide contains nothing specific to one run, such as IDs or times, so the same agent in the same situation always receives the same text.
