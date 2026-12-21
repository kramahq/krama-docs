# Tool catalogue

The tool catalogue is one place where an organisation describes the tools (MCP servers) its agents may be given. You describe a tool once. Krama writes the entry each backend reads, and shows what the tool needs.

Open **Library**, **Tools**.

## Nothing is allowed by being listed

A tool in the catalogue is a **candidate** until an administrator **allows** it. Allowing pins the description as it is at that moment: its version, the hosts it reaches and the secrets it reads. What is written into an agent is always the pinned description. A newer description shows as an **update**, with the hosts and secrets it newly asks for and whether its risk went up. It is used only after someone allows it again. An administrator can also **block** a tool.

## Three kinds of tool

| Origin | What it is |
|---|---|
| Krama's own | Krama's tools for agents (the plan, decisions, attachments). Required and always in use. They cannot be blocked or removed |
| Reviewed | Ship with Krama and are the same for everyone. They are candidates in each organisation until an administrator allows them. A reviewed tool is blocked, not removed |
| Your own | Added by an administrator |

## Add a tool

Choose **Add a tool**. Give either:

- a **package** at an exact version, such as `some-mcp-server@1.2.3`. Ranges and `latest` are refused. Krama adds `npx` and the registry host to what the tool needs.
- a **server at an address**. Krama reads the host from the address and refuses an address that holds a user name, a password or a query.

A secret is named as a variable (`${NAME}`), never written as a value. The result is a candidate. Review its needs, then allow it.

## What a tool declares

| Field | Meaning |
|---|---|
| Purpose, description | What people read and search by |
| Runs | `server` (Krama serves it), `agent` (starts on the agent's machine), `remote` (someone else's host) |
| Needs | The secrets it reads, the hosts it reaches, files, Node version and programs, operating systems |
| Risk | `read` (only reads), `write` (can change things) or `send` (can send data to a place the organisation does not choose) |

## Approval is derived from risk

A `read` tool may run without asking. A `write` or `send` tool asks a person. You can make a reading tool ask as well. You cannot make a changing tool run unattended: the stricter setting wins. Only the Codex backend has an approval setting for each tool. On the other backends the tool's page says so in its notes.

## Can it run here?

The tool's page answers **yes**, **no** or **unknown** for where an agent runs: this server, a person's machine, or a hosted sandbox. A package tool is **no** in a hosted sandbox unless it is baked into the sandbox image. No reviewed tool is today. A server at an address is **unknown**, and the page names the hosts the sandbox must be allowed to reach.

## Use a tool in an agent

Choosing a tool for an agent writes the whole entry into the agent's own configuration. Nothing reads the catalogue when an agent runs, and the server never starts, calls or relays a third-party tool. A blocked tool shows as an issue on each agent that has it. The tool's page lists the agents under **Used by**.

For a Windows machine, choose the Windows option on the tool's page so a command like `npx` is written as `cmd /c npx`.

## Audit

Adding, allowing, blocking, changing the approval, updating and removing a tool are recorded on the organisation's audit record, against the person, with hosts and secret names and never a value.

Over HTTP: `GET /tools`, `GET /tools/{id}`, `POST /tools`, `PATCH /tools/{id}`, `DELETE /tools/{id}` and `POST /tools/{id}/render`. Reading is open to every role. Changing a tool needs the administrator role.
