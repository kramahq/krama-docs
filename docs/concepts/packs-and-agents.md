# Packs and agents

## An agent

An agent in Krama is one of the coding agents you already have: Claude Code, Codex, GitHub Copilot, OpenCode or Antigravity. Krama does not reimplement them. Each is started as a separate process through an **a2a-wrapper**, a small program that speaks the A2A protocol, and Krama talks to the wrapper. A **backend** is the descriptor that tells Krama how to start and configure one kind of wrapper. See [Backends](../reference/backends/index.md).

A team can also include an agent Krama does not start: any A2A server, named by the address of its agent card. See [Bring your own agent](../guides/bring-your-own-agent.md).

An agent is described by a configuration folder, kept in git: which backend, its model and options, its instructions, and the tools and secrets it uses. See [Agent definitions](../guides/agent-definitions.md).

## A pack

A **pack** is a versioned team. It is a folder with a `krama-pack.yaml`. The file names one **orchestrator**, the agents it can call and which agent may call which. This is a small team of two, with Claude Code in the lead and Codex writing the change:

```yaml
name: "small-team"
version: "0.1.0"
description: "A lead and one developer."
engine: ">=0.1.0"
orchestrator: "lead"
agents:
  lead:
    description: "Plans the work and checks the result."
    config:
      agentCard: { name: "lead", description: "Runs a small team" }
      claude:
        model: "claude-sonnet-5-5"
        systemPromptAppend: "Plan the work, ask a person to approve the plan, then call the developer."
    subAgents:
      - agent: "developer"
        hint: "Writes the change. Pass the approved plan."
  developer:
    description: "Writes the change and runs the tests."
    config:
      agentCard:
        name: "developer"
        description: "Writes code"
        skills:
          - { id: "implement", name: "Implement", description: "Implement one change" }
      codex:
        model: "gpt-5-codex"
```

Each agent has one source: `config` (written here), `git` (a folder in a repository) or `external` (an agent that Krama does not start). An agent that others call lists at least one skill on its card. Claude Code, Codex, OpenCode and Antigravity can lead a team. GitHub Copilot joins as a member.

How the team works is written in the orchestrator's instructions. That includes its phases and the points where a person decides. Nothing about phases or gates is built into Krama. The pack's `inputsSchema` describes the inputs a person fills in when they start a run.

A pack is installed from git at a ref, and pinned to the commit that ref names. Krama shows what the pack asks for (network hosts, MCP servers, secrets, scripts). It installs once every request is allowed. See [Install and update packs](../guides/packs.md). To try a pack from a folder without installing it, start the server with `--pack <dir>`.

## Why a pack

A team that works on one laptop is hard to hand over. You send the files, then explain how to configure every agent. That does not scale past a few people.

A pack keeps the whole team in one folder in git: who leads, who may call whom, and each agent's model, instructions, skills and tools. A colleague installs the version you have and runs the same team. The control plane is what runs it.

A pack names the secrets it needs and never holds their values. Each person signs in to the agents on their own computer, and each installation holds its own secrets. A pack is not tied to one vendor either: one team can mix the five coding agents with agents you built yourself.

See [Share a team with your colleagues](../guides/share-a-team.md).

## Two layers

The agent catalogue and packs are two layers. A pack is self-contained: it can run on another instance with no catalogue. An agent can be used by reference from many packs, or be written inside one pack. See [Agent catalogue and git home](../admin/agents.md).

## The team's starting order

Agents start leaf first. The agents that others call start before the ones that call them, and each has a stable address that others use. The orchestrator starts last.
