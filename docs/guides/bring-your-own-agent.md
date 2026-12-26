# Bring your own agent

Krama speaks open protocols to its team: **A2A** to every agent and **MCP** for tools. An agent you built with another framework can join a pack if it is an A2A server. It needs no Krama library. Krama does not start it; you run it where you like, and the pack names the address of its agent card.

This page adds an agent built with [Google's Agent Development Kit](https://adk.dev/) (ADK).

## 1. Serve your agent over A2A

ADK can publish an agent as an A2A server. It writes the agent card for you:

```sh
pip install "google-adk[a2a]" uvicorn
```

```python
# pricing_agent.py
from google.adk.agents import Agent
from google.adk.a2a.utils.agent_to_a2a import to_a2a

root_agent = Agent(
    name="pricing",
    model="gemini-flash-latest",
    description="Answers questions about our current prices.",
    instruction="Answer from the price list. Say so when a product is not on it.",
)

a2a_app = to_a2a(root_agent, host="127.0.0.1", port=8001)
```

```sh
uvicorn pricing_agent:a2a_app --host 127.0.0.1 --port 8001
```

Open `http://127.0.0.1:8001/.well-known/agent-card.json` to see the card. The `host`, `port` and `protocol` you pass to `to_a2a` become the address in the card, so when the agent moves to a server, set them to its public address.

## 2. Add it to a pack

List the agent under `agents` with an `external` block, and name it in the `subAgents` of the agent that may call it:

```yaml
agents:
  lead:
    # … the lead's own configuration
    subAgents:
      - agent: "pricing"
        hint: "Ask for current prices before you write a quote."
  pricing:
    description: "Answers questions about our current prices."
    external:
      name: "pricing"
      agentCardUrl: "http://127.0.0.1:8001/.well-known/agent-card.json"
```

If the agent needs a token, bind it to a secret. The pack holds the secret's name, never its value:

```yaml
    external:
      name: "pricing"
      agentCardUrl: "https://pricing.example.com/.well-known/agent-card.json"
      auth: { mode: "bearer", token: "${PRICING_TOKEN}" }
    secrets: { PRICING_TOKEN: "PRICING_TOKEN" }
```

Check the pack with `krama pack validate <dir>`.

## 3. Allow it when you install

When someone installs the pack, the review lists the host of the agent's card under **Sources and external hosts**. The pack installs once an administrator has allowed it. See [External A2A agents](../admin/external-agents.md).

## What to expect

- An outside agent can be called by the team. It cannot be the lead.
- The agent that lists it calls it, from the machine where that agent runs. `127.0.0.1` means that machine, so before you share the pack, give your agent an address that everyone's machine can reach.
- The card and the agent must be at the same origin: the scheme, host and port of `agentCardUrl`.
- It joins in native delegation, which is how a pack's team works. See [Delegation modes](../concepts/delegation.md).
- Krama does not start, stop or sandbox it, and it cannot call other agents through the pack.
- Its caller sees its answer. What it does inside, and what it costs, stays with whoever runs it.

## LangGraph and other frameworks

Any A2A 1.0 or 0.3 server that accepts plain text joins the same way. These work through the bridge that Krama's agents use, [`a2a-mcp-skillmap`](https://github.com/shashikanth-gs/a2a-mcp-skillmap), called by a Claude agent and by a Copilot agent:

| Framework | Card address | Krama version |
|---|---|---|
| Google ADK 2.17 | `https://<host>/.well-known/agent-card.json` | 0.1.0 or newer |
| LangGraph (Agent Server 0.20) | `https://<host>/.well-known/agent-card.json?assistant_id=<id>` | 0.3.0 or newer |

The bridge comes with each agent's wrapper. LangGraph needs `a2a-claude` 1.3.0 or `a2a-copilot` 3.1.3, or newer ones, which Krama 0.3.0 brings. If a server does not work, [open an issue](https://github.com/kramahq/krama/issues).

To run another coding agent as a member Krama starts itself, see [Adding a backend](./adding-a-backend.md).
