# The web app

The web app is how most people use Krama. Open the address the server printed, for example `http://127.0.0.1:4747`. On a server with sign-in set up, choose your organisation's provider on the sign-in page. See [Getting started](./getting-started.md) for the first sign-in.

The menu on the left has three groups: **Work**, **Library** and **Manage**. On a phone the most used screens sit on a bar along the bottom and the rest are in the menu. What you see depends on your role. Administrators see more, and the detail that only they need is behind **Details**, **More options** or **Advanced**.

## Home

**Home** shows what needs you first. **Needs you** lists the questions waiting for an answer. **Working now** lists the runs in progress. **Start from a pack** lists the packs you can run. If no packs are installed it says so and points you to **Packs**.

## Inbox

The **Inbox** lists every question a run is waiting on. Pick one to read it and answer. See [Answer your agents](./answering-agents.md).

## Runs

**Runs** lists your runs with their status, progress, spend and last update. Search by title or ticket, filter by status, and open a run to follow it.

### A run

A run page has two views.

<Shot name="live" w="2320" h="2032" alt="The Live view of a run called Partner onboarding API. The lead agent is asking the person a question, with the other agents shown around it, a spend of $11.90 against a $40 cap, and a timeline under the stage." caption="The Live view of a run. The lead agent is asking a question and the team is arranged around it. Sample data." />

- **Live** shows the team on a stage. The agent that is working pulses. A line lights up when one agent talks to another. A sentence under the stage says what is happening. When the team needs you, the question appears under the stage with its answer buttons. **Replay** plays the run back from the start, and you can change its speed.
- **Details** shows the run in full, in tabs:

| Tab | What it holds |
|---|---|
| Overview | The deliverables, what the orchestrator says, the conversation, the phases, the request, approvals, attached files and the team |
| Activity | Every event of the run, as it happened |
| Changes | What the agents changed in their workspaces |
| Artifacts | The files the run produced |
| Workspace | The files in the run's workspace, with a diff |
| Cost | Usage and cost by phase, agent and tool. See [Usage and cost](./usage.md) |

The header has **Pause**, **Resume** and **Stop**. A run can wait on a person, on a machine that is offline, or for a time you or an agent set. The page says which, in a sentence.

### New run

Choose **New run**. Pick a pack, then describe the work under **What should the team do?** in your own words. Attach files if the work needs them. See [Attach files](./attachments.md).

**More options** holds:

| Option | Meaning |
|---|---|
| Mode | **Review** pauses at the pack's required reviews and gives you a final approval. **Autopilot** skips optional reviews. Required decisions still pause the run |
| Budget cap (USD) | A limit on reported spend. See [Budgets and the cap](./budgets.md) |
| Project | Groups runs |
| Delegation | How the agents call each other. A pack's team uses **Native agent calls**, and the page says so. See [Delegation modes](../concepts/delegation.md) |
| Run on | **Automatic** (recommended), **My laptop** or **Hosted**. See [Connect your own machine](./connect-your-machine.md) and [Runners and placement](../concepts/runners-and-placement.md). Administrators can also choose per agent |

If your organisation is at a limit, the page says so and the run is queued until a slot frees.

## Schedules

**Schedules** start runs on a timer, once, or from a signed webhook. Create one, preview its next times, pause and resume it. See [Schedules and triggers](./schedules-and-triggers.md).

## Library

- **Packs**: the teams you can run. Install, update and roll back. See [Install and update packs](./packs.md).
- **Agents**: the reusable agents. Administrators and authors add agents from git. See [Agent catalogue and git home](../admin/agents.md).
- **Tools**: the tools (MCP servers) agents may be given. See [Tool catalogue](../admin/tools.md).
- **Studio**: build and change packs in the app. This guide does not cover it yet.

## Manage

- **Machines**: the computers your agents can run on. People with the operator role or higher can connect their own, unless an administrator chose another role. See [Connect your own machine](./connect-your-machine.md).
- **Usage & limits** (administrators): what the organisation uses against its [quotas](../admin/quotas.md).
- **Credentials** (administrators): the keys that hosted agents use. See [Credentials and secrets](../admin/credentials.md).
- **People** (administrators): who is in the organisation and their roles. See [Organisations and people](../admin/people.md).
- **Git home** (administrators): where what you build in the app is kept. See [Agent catalogue and git home](../admin/agents.md).
