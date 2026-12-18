# ADR-0039: Krama's own tools are MCP over HTTP, and the runner link carries only what belongs to Krama's agents

- Status: proposed
- Date: 2026-12-18
- Tasks: none recorded

## Context

Agents use tools through the MCP support of their own backend (Claude, Codex, Copilot, OpenCode, Antigravity). Krama has to put two different kinds of tool in front of them, and so far the line between them has not been written down.

**Krama's own tools.** The orchestration tools (`delegate_to_agent`, `request_decision`, `store_artifact` and the rest) are an MCP server over Streamable HTTP in `@kramahq/orchestrator-mcp`. A scoped, expiring bearer token (one run, one role, one organisation) opens it; only a hash is kept; it is revoked when the run ends. It listens on loopback and refuses other hosts. Each agent's configuration gets one `mcp` entry for it, written for the shape of that agent's backend (`mcpEntryFor`: OpenCode calls an HTTP server `remote`, Codex needs a tool approval mode because headless Codex fails any MCP call that is not pre-approved). The token reaches the agent in an environment variable the entry refers to, not in a file.

**Everything else.** Tools from the internet or an organisation's own servers: a stdio server started with `npx`, or a remote HTTP server. Today each is a hand-written block inside an agent's configuration, and the blocks differ by backend.

Two more things are coming that make this a decision rather than a habit. The Studio's built-in agent (Studio requirements §7 and the built-in agent requirements) needs to read and change drafts through tools. And a tool catalogue (see the tool catalogue requirements) will describe the third kind of tool in one place.

Agents may run on the server's machine, on a user's own machine, or in a hosted sandbox (ADR-0035). A runner owns the agent processes and connects out; it never accepts an inbound connection. Its link carries typed control messages and allow-listed HTTP streams in both directions, and the agent's configuration keeps naming loopback addresses, with the runner forwarding them. For the orchestrator's MCP the hub adds the bearer on the server side, so the token never reaches a user's machine.

The question that prompted this record: is the loopback-and-relay arrangement more than agents' tools need, and should Krama's tools instead be exposed over the internet and reached directly?

## Decision

**1. Krama's tools are MCP servers over Streamable HTTP, one per purpose, each a named entry in the agent's `mcp` block.** The agent's backend loads them as ordinary tools. There is no stdio shim and no Krama-specific client code in any agent. The existing endpoint is the model:

| Entry | Tools | Who gets it |
|---|---|---|
| `krama` | Orchestration (`delegate_to_agent`, `request_decision`, `set_plan`, artifacts, budget, ...) | The orchestrator of a run; workers get only the attached-file tools |
| `krama-studio` | Reading and changing a Studio draft (below) | Only the agent the Studio's builder runs as |

Separate entries, not one large server, so each agent is given only the tools for its role, the model is not shown a long tool list it cannot use, and the catalogue and consent can name each by purpose.

**2. Krama's tools authenticate by scoped token, and the scope says who is acting.** The token scope is extended from "a run and a role" to include a purpose and, for Studio tools, the **principal** the run acts for. A Studio token is issued when a run of the builder starts, is bound to that run and that person, expires with the run, and is revoked when it ends. The server checks the person's **current** role on every call, not only when the token was issued, so a role taken away stops the agent at the next call.

**3. The Studio tool set is the Studio API, not a copy of it.** The tools are generated from, or call, the same Studio service operations the HTTP API uses, so a capability cannot exist for the agent and not for a person, or the reverse. They cover reading (outline, files, issues, readiness, history, diff, the options the instance has, the tool catalogue) and changing (a change by meaning or by path with its preview, applying an accepted change, trying a draft). They **do not include** publish, go back, push, allow-permission or any other action reserved to an operator or an administrator. Those tools do not exist for the agent; the server's role check would also refuse them.

**4. Every call is on record.** The existing server writes `tool.call` and `tool.result` to the run's transcript before and after each call. The Studio server does the same, and a change made through it carries the `agent` attribution on the Studio's change record, with the person it acted for.

**5. The agent-facing path stays loopback, forwarded by the runner where the agent is elsewhere.** An agent on the server's machine calls the endpoint directly. An agent under a runner on another machine calls its loopback address; the runner forwards the request over its existing outbound link, and the hub adds the bearer on the server side. The token never leaves the server, and the agent's configuration is the same in every placement. Krama's tools are not exposed to the internet for agents' use.

**6. What the runner link carries is fixed and short.** It is for traffic between Krama and **Krama's own agents**:

- Control: hello, spawn, stop, restart, status, workspace browsing, heartbeat, and the request for the secret values one spawn needs.
- The A2A streams to and from agents that run on the runner.
- Loopback stand-ins for the endpoints an agent needs from the server: Krama's tool endpoints, the event sink, the artifact store, and the upload of workspace changes.

It does **not** carry:

- A third-party tool. A stdio tool runs on the agent's machine; a remote HTTP tool is called by the agent directly from that machine.
- An agent's calls to its model provider.
- Git traffic or package downloads.

A new kind of traffic goes over the link only if it is Krama's own and the server must authenticate it per run. Everything else uses the machine's own network, within the policy for that placement.

**7. Public exposure for outside MCP clients is a separate, later decision.** People will want their own Claude Desktop or editor to use Krama's tools. The tool servers are built per request from a scope, so the same code can be mounted on the main API behind TLS, but that needs the MCP authorization flow (OAuth 2.1 resource-server behaviour, tokens bound to the audience, protected-resource metadata) because those clients are not Krama's agents. It is not part of this decision and is off by default.

**8. The tool catalogue renders every tool into the entry each backend needs.** The per-backend shaping `mcpEntryFor` does for Krama's own tools becomes one function used for every catalogue entry, so a person or the builder says "use this tool" and does not write backend-specific blocks. A tool's approval requirement (Codex `defaultToolsApprovalMode`, the equivalent for other backends, headless `approvalPolicy: never`) is part of the entry and is set from the tool's declared risk, never defaulted open.

## Consequences

- Nothing is rebuilt: the orchestration endpoint, its tokens, the relay and the hub's credential handling stay as they are. The Studio server is a second MCP server of the same shape.
- An agent on a user's machine never holds a token for Krama. Leaking its configuration or environment gives no access to Krama's tools.
- Krama's tools do not need a public address, so a local install and a hosted sandbox with locked-down egress work the same.
- The builder agent acts as a person and no more, enforced by the server on every call. The one thing it cannot do, by construction, is the thing reserved for people: publishing and allowing.
- Third-party tools are not seen by the relay. Their calls are not on the run's transcript through the MCP server, so what Krama records of them comes from the agent's events (ADR-0010). The catalogue requirements ask for this to be visible and for those tools to be limited by consent.
- The tool servers need a tool-count discipline: each purpose has its own entry and its own small list.
- The catalogue is an authoring aid and not a gateway. An agent's config in git carries each tool's full definition, so a pack runs anywhere with no catalogue present, and third-party tools are called directly by the agent and never through Krama. Only Krama's own tools go through the server. The agent config belongs to a separate project (the a2a-wrapper) and stays independent of Krama, so it holds only variables, such as `${KRAMA_MCP_URL}` and `${KRAMA_MCP_TOKEN}`, which the wrapper already expands from its environment. Krama is the one that fills them in when it starts the agent. The address comes from an instance setting for the MCP base endpoint (it can be a reverse proxy), and the token is made per run and is never in a file. The pack YAML is Krama's own contract, so Krama-specific things live there: which Krama tools an agent gets and, optionally, a base endpoint to use. Because the agent config carries no address, an imported pack needs nothing rewritten, and the importing instance's setting decides. Catalogue provenance (which entry and version a tool was copied from) may be kept as optional metadata and is never needed to run.
- Third-party tools make the agent's machine matter: Node and `npx`, reachable hosts, network policy. That is a property of the catalogue entry and a check per runner, not of this decision.
- If the relay proves hard to operate for MCP specifically, agents on reachable networks can be given a direct HTTPS entry with the token in their environment. That would trade away the property above, so it should be a deliberate choice made per placement.

## Alternatives considered

- **A stdio shim in every agent that routes to Krama.** Rejected: another process to ship and keep alive on every machine, with the same reachability problem it was meant to remove. All five backends already speak HTTP MCP. Skillmap (`a2a-mcp-skillmap`) is already one shim per agent with sub-agents, and a second is not wanted.
- **Expose Krama's MCP on the internet and have agents call it directly.** Rejected for agents: the token would sit on the user's machine, a hosted sandbox would need egress to the server, and a local install would need an address it does not have. Kept as a later option for outside clients (decision 7).
- **Take MCP off the relay and keep it for control and A2A only.** Rejected for now: removing one forwarding entry saves almost nothing, since the link is needed for control and A2A regardless, and it gives up the server-side bearer.
- **One MCP server holding orchestration, Studio and catalogue tools.** Rejected: every agent would see tools it must not use, and permissions would be per tool inside one server.
- **Replace the WebSocket with long polling.** Out of scope. GitHub's runners do use an HTTPS long poll, but the link exists and works.
