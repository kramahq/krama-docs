# Claude (`a2a-claude`)

> Generated from the backend descriptor. Do not edit by hand; change `runner/agent-runtime/src/backends/a2a-claude.json`.

Anthropic Claude via the Claude Agent SDK.

| | |
|---|---|
| Package | `a2a-claude` (executable `a2a-claude`) |
| Install | `npm i -g a2a-claude@1.3.0` |
| Config section | `claude` |
| Workspace key | `claude.workingDirectory` |
| System prompt key | `claude.systemPromptAppend` |
| Can orchestrate | yes |
| Cost reporting | unknown |
| Sideband events | yes |
| Resumable sessions | yes |
| Suggested models | `claude-opus-5-5`, `claude-sonnet-5-5` |

## Prerequisites

- **node**: Node.js 20 or newer. Install: `https://nodejs.org`
- **wrapper**: a2a-claude is installed. Install: `npm i -g a2a-claude@1.3.0`
- **auth**: ANTHROPIC_API_KEY or a local Claude Code login is available to the agent. Install: `Run `claude` once and sign in, or create a key at console.anthropic.com and bind it as a secret.`

## Authentication

A hosted agent only uses an `apiKey` or `cloudCredential` the organisation gave; `subscriptionLogin` is the person's own login on their own machine and is never used hosted. An agent states its mode with `backend.authMode`.

| Mode | Environment | Confirmed | Description |
|---|---|---|---|
| `subscriptionLogin` (default) |  | yes | The Claude Code login (Pro or Max plan) of the person on the machine where the agent runs. Never used hosted. |
| `apiKey` | `ANTHROPIC_API_KEY` | yes | An Anthropic API key. |
| `cloudCredential` | `CLAUDE_CODE_USE_BEDROCK`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | no | Claude on Amazon Bedrock or Google Vertex AI, with the cloud account's own credentials. Taken from Claude Code's documentation; not yet confirmed through the wrapper. |

## Environment

| Variable | Required | | Description |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | no | secret | Optional Anthropic API key; a local Claude Code login also authenticates the wrapper. |
| `CLAUDE_MODEL` | no |  | Model override (same as options.model). |
| `CLAUDE_EFFORT` | no |  | Reasoning effort override. |

Bind secrets with `backend.secrets` (variable name to secret reference). Values are never written to config files.

## Options

Set these under `backend.options` in an agent definition.

| Option | Type | Description |
|---|---|---|
| `additionalDirectories` | string[] | Additional directories Claude can access. |
| `allowedTools` | string[] | Tools auto-allowed without prompting. |
| `contextFile` | string | Filename for the pre-built domain context file within workingDirectory. Default: `"context.md"`. |
| `contextPrompt` | string | Default prompt used when buildContext() is called without an explicit prompt. |
| `customSystemPrompt` | string | Full system prompt replacement. |
| `dangerouslyAllowBypassPermissions` | boolean | Must be true when permissionMode is "bypassPermissions". **(high risk)** |
| `disallowedTools` | string[] | Tools removed from the model's context entirely. |
| `effort` | `low`, `medium`, `high`, `xhigh`, `max` | Reasoning effort level. |
| `enabledPlugins` | object | Plugins to enable, keyed `"<plugin-id>@<marketplace-id>"`, where the marketplace id must appear in `marketplaces`. |
| `executablePathOverride` | string | Override the path to the Claude executable. |
| `fallbackModel` | string | Fallback model when the primary is overloaded/unavailable. |
| `marketplaces` | object | Plugin marketplaces to register for the session, keyed by marketplace id. |
| `maxBudgetUsd` | number | Max budget in USD per query. |
| `maxTurns` | number | Max conversation turns per query (runaway protection). |
| `model` | string | Model (e.g. |
| `outputFormat` | object | Structured output: a JSON schema the final answer must match. |
| `permissionMode` | `acceptEdits`, `dontAsk`, `plan`, `bypassPermissions`, `default` | Permission mode. **(high risk)** |
| `sandbox` | object | Opaque SDK sandbox settings passthrough (OS-level command sandboxing). |
| `settingSources` | string[] | Filesystem settings sources to load. |
| `systemPromptAppend` | string | Appended to the claude_code preset system prompt (developerInstructions analog). |
| `thinking` | any | Extended thinking behavior. |
| `workingDirectory` | string | Absolute path to the workspace Claude operates on. |
