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
    secrets: { PRICING_TOKEN: "pricing-token" }
```

Check the pack with `krama pack validate <dir>`.

## 3. Allow its host

An address on your own machine needs no setting. Any other host must be on the operator's list first. See [External A2A agents](../admin/external-agents.md).

## What to expect

- An outside agent can be called by the team. It cannot be the lead.
- Krama does not start, stop or sandbox it, and it cannot call other agents through the pack.
- Its caller sees its answer. What it does inside, and what it costs, is known to Krama only if it reports it.

## LangGraph and other frameworks

Any A2A 1.0 or 0.3 server that accepts plain text joins the same way. These were tried through the bridge Krama's agents use, [`a2a-mcp-skillmap`](https://github.com/shashikanth-gs/a2a-mcp-skillmap), with a Claude lead and a Copilot lead:

| Framework | Card address | Bridge version |
|---|---|---|
| Google ADK 2.17 | `https://<host>/.well-known/agent-card.json` | 1.0.0 or newer |
| LangGraph (Agent Server 0.20) | `https://<host>/.well-known/agent-card.json?assistant_id=<id>` | 1.0.1 or newer |

The bridge comes with each agent's wrapper, so a new version reaches Krama with a wrapper update. If a server does not work, [open an issue](https://github.com/kramahq/krama/issues).

To run another coding agent as a member Krama starts itself, see [Adding a backend](./adding-a-backend.md).
