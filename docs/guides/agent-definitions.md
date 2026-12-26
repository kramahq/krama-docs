# Agent definitions

An **agent definition** describes one kind of agent: which [backend](../reference/backends/index.md) runs it, its model and options, its instructions, its skills and its tools. It is a folder in git, so many packs can use the same agent, each at the commit it names.

## Folder layout

```
agents/
  reviewer/
    config.json           # the wrapper's own configuration
    instructions.md       # optional, named in config.json
    skills/
      review-pr/
        SKILL.md          # optional, named in config.json
```

## `config.json`

```json
{
  "agentCard": {
    "name": "reviewer",
    "description": "Reviews a change and says what to fix.",
    "skills": [{ "id": "review", "name": "Review", "description": "Review one change" }]
  },
  "claude": { "model": "claude-sonnet-5-5" },
  "memory": {
    "instructions": "./instructions.md",
    "skills": ["./skills/review-pr"]
  }
}
```

The file has one provider section, and that section says which backend runs the agent: `claude`, `codex`, `copilot`, `opencode` or `antigravity`. The [backend pages](../reference/backends/index.md) list what each one accepts. Paths are relative to the folder. A credential is a `${VAR}` reference, never a value.

## Use it in a pack

Name the repository, a commit and the folder. The role, the secrets and who the agent may call belong to the pack:

```yaml
agents:
  reviewer:
    description: "Reviews the change."
    git: "https://github.com/acme/agents.git@<commit>#agents/reviewer"
```

Pin a full commit, so everyone who installs the pack gets the same agent. `krama pack validate <dir> --online` fetches the agent and checks it too.

## Install a wrapper configuration from Git

You can also register the agent on its own, so people find it under **Agents**. Krama detects and validates its backend, keeps the source at an exact commit, and starts a derived copy only when a run needs it.

First request a preview:

```http
POST /api/v1/agent-definitions/preview
Authorization: Bearer <token>
Content-Type: application/json

{
  "id": "reviewer/default",
  "source": {
    "url": "https://github.com/acme/agents.git",
    "ref": "main",
    "path": "reviewer"
  },
  "secrets": { "SERVICE_TOKEN": "service-token" }
}
```

The id has two segments, `role/variant`, using lowercase letters, digits and hyphens. The path can also name `reviewer/config.json`. Referenced files must remain inside the pinned repository checkout. Secret bindings name references resolved by the server; never send credential values here.

Preview responds with `202` and an operation. Poll its `links.self` until it succeeds. Its `result` is the preview: `previewId`, `manifestDigest`, `sha`, the projected `definition`, `issues`, `permissions`, `secretsToBind`, `declaredSubAgents` and `expiresAt`. A failed validation has issues and no definition and cannot be installed. Preview fetches a cache but registers nothing and pins nothing.

An author can preview. An admin installs by posting to `/api/v1/agent-definitions` with an `Idempotency-Key` header:

```json
{
  "previewId": "<previewId>",
  "manifestDigest": "<manifestDigest>",
  "consent": {
    "granted": ["<every permission id from the preview>"],
    "declined": []
  }
}
```

Missing, unknown or declined permissions refuse the install. A source outside the configured trusted list adds a source permission. A changed source or expired preview requires a fresh preview. Installing returns `201` with the definition, which appears immediately in listing and capability matching. An existing local or installed id cannot be overwritten.

### Update, rollback and remove

Encode the id as one URL segment, for example `reviewer%2Fdefault`.

| Method | Path under `/api/v1`                     | Body or result                                                                                                      |
| ------ | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| POST   | `/agent-definitions/{id}/update/preview` | Optional `{ "ref": "v2", "secrets": { "SERVICE_TOKEN": "new-reference" } }`; operation whose result includes a diff |
| POST   | `/agent-definitions/{id}/update`         | The reviewed preview id, digest and consent                                                                         |
| GET    | `/agent-definitions/{id}/versions`       | Installed history, newest first, including the current version                                                      |
| POST   | `/agent-definitions/{id}/rollback`       | `{ "sha": "<full previously installed commit SHA>", "digest": "<optional exact version digest>" }`                  |
| DELETE | `/agent-definitions/{id}`                | Unregisters the agent; cached commits remain                                                                        |

An update preview can replace the secret-reference bindings when the newer config needs different variables. Updates retain unchanged permissions and ask again for added or changed requests. Rollback restores the selected version and its consent; it works from the cache when the remote is unavailable. A run that may still use an agent blocks update, rollback and removal until it finishes or is stopped. These lifecycle actions require an admin and record the actor in the control audit.

The generated SDK exposes these as `client.api.previewAgentDefinition`, `installAgentDefinition`, `previewAgentDefinitionUpdate`, `updateAgentDefinition`, `listAgentDefinitionVersions`, `rollbackAgentDefinition`, and `uninstallAgentDefinition`. Read the completed operation's result with the contract's `agentPreview` schema.

Downloaded peer lists are shown in preview; a run's graph determines the peers that are actually configured. Installed wrapper configs keep their detected backend. The consent recorded here does not yet implement per-tool permission enforcement or revocation during a run. The [Git library UI](./git-library.md) supports preview, consent, install, updates, version history, rollback and removal.
