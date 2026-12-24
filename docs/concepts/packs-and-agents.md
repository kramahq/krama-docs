# Packs and agents

## An agent

An agent in Krama is one of the coding agents you already have: Claude Code, Codex, GitHub Copilot, OpenCode or Antigravity. Krama does not reimplement them. Each is started as a separate process through an **a2a-wrapper**, a small program that speaks the A2A protocol, and Krama talks to the wrapper. A **backend** is the descriptor that tells Krama how to start and configure one kind of wrapper. See [Backends](../reference/backends/index.md).

A team can also include an agent Krama does not start: any A2A server, named by the address of its agent card. See [Bring your own agent](../guides/bring-your-own-agent.md).

An agent is described by a configuration folder, kept in git: which backend, its model and options, its instructions, and the tools and secrets it uses. See [Agent definitions](../guides/agent-definitions.md).

## A pack

A **pack** is a versioned team. It is a folder with a `krama-pack.yaml`. The file names one **orchestrator**, the agents it can call and which agent may call which. A shortened example:

```yaml
name: "deck"
version: "0.1.0"
engine: ">=0.1.0"
orchestrator: "lead"
agents:
  lead:
    role: "orchestrator"
    description: "Runs the making of one presentation."
    subAgents:
      - agent: "researcher"
        hint: "First. Reads the sources and writes the briefing."
      - agent: "writer"
        hint: "Writes the outline, then the slides."
  researcher: { role: "researcher", description: "…" }
  writer: { role: "writer", description: "…" }
```

How the team works is written in the orchestrator's instructions. That includes its phases and the points where a person decides. Nothing about phases or gates is built into Krama. The pack's `inputsSchema` describes the inputs a person fills in when they start a run.

A pack is installed from git at a ref, and so pinned to one commit. Krama shows what the pack asks for (network hosts, MCP servers, secrets, scripts) and installs only what you allow. See [Install and update packs](../guides/packs.md). To try a pack from a folder without installing it, start the server with `--pack <dir>`.

## Two layers

The agent catalogue and packs are two layers. A pack is self-contained: it can run on another instance with no catalogue. An agent can be used by reference from many packs, or be written inside one pack. See [Agent catalogue and git home](../admin/agents.md).

## The team's starting order

Agents start leaf first. The agents that others call start before the ones that call them, and each has a stable address that others use. The orchestrator starts last.
