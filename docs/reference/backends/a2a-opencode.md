# OpenCode (`a2a-opencode`)

> Generated from the backend descriptor. Do not edit by hand; change `runner/agent-runtime/src/backends/a2a-opencode.json`.

OpenCode through its local server API.

| | |
|---|---|
| Package | `a2a-opencode` (executable `a2a-opencode`) |
| Install | `npm i -g a2a-opencode@2.2.3` |
| Config section | `opencode` |
| Workspace key | `opencode.projectDirectory` |
| System prompt key | `opencode.systemPrompt` |
| Can orchestrate | yes |
| Cost reporting | unknown |
| Sideband events | yes |
| Resumable sessions | yes |
| Suggested models | any model the provider accepts |

## Prerequisites

- **node**: Node.js 20 or newer. Install: `https://nodejs.org`
- **wrapper**: a2a-opencode is installed. Install: `npm i -g a2a-opencode@2.2.3`
- **server**: An OpenCode server is running (opencode serve). Install: `Install OpenCode (opencode.ai) and run `opencode serve`. OpenCode 2.x prints a server password at startup; bind it as OPENCODE_SERVER_PASSWORD.`

## Authentication

A hosted agent only uses an `apiKey` or `cloudCredential` the organisation gave; `subscriptionLogin` is the person's own login on their own machine and is never used hosted. An agent states its mode with `backend.authMode`.

| Mode | Environment | Confirmed | Description |
|---|---|---|---|
| `subscriptionLogin` (default) |  | no | Whatever the OpenCode server was signed in with. It may be a plan login, and Krama cannot tell, so this is the default and is never used hosted. |
| `apiKey` |  | no | Provider API keys held by the OpenCode server (its own `opencode auth` store or environment). The wrapper itself only sends the server password. |

## Environment

| Variable | Required | | Description |
|---|---|---|---|
| `OPENCODE_URL` | no |  | URL of the running OpenCode server (default http://localhost:4096). |
| `OPENCODE_SERVER_PASSWORD` | no | secret | Password of an OpenCode 2.x server (HTTP Basic auth). Not needed for 1.x. |
| `OPENCODE_API_VERSION` | no |  | OpenCode server API generation: auto, 1 or 2 (same as options.apiVersion). |
| `OPENCODE_MODEL` | no |  | Model as provider/model. |
| `OPENCODE_AGENT` | no |  | OpenCode agent preset. |

Bind secrets with `backend.secrets` (variable name to secret reference). Values are never written to config files.

## Options

Set these under `backend.options` in an agent definition.

| Option | Type | Description |
|---|---|---|
| `agent` | string | Default agent (e.g. |
| `apiVersion` | `auto`, `1`, `2` | Which OpenCode server API generation to speak. Default: `"auto"`. |
| `baseUrl` | string | OpenCode server base URL (default: "http://localhost:4096") |
| `contextFile` | string | Filename for the pre-built domain context file in the workspace directory. |
| `contextPrompt` | string | Default prompt sent to OpenCode to build the domain context file. |
| `model` | string | Default model (e.g. |
| `password` | string | Server password for OpenCode 2.x (`opencode serve` prints one at startup and requires HTTP Basic auth). **(secret)** |
| `projectDirectory` | string | Target project directory for all OpenCode API calls |
| `systemPrompt` | string | System prompt prepended to the first message of every session. |
| `systemPromptMode` | `append`, `replace` | How the system prompt is applied when injected into the first user message. |
| `username` | string | Basic-auth username sent with the password (default: "opencode"). |
