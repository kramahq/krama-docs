# Share a team with your colleagues

A team of agents that works on one laptop is hard to hand over. You send the files, then explain how to configure every agent. That does not scale past a few people.

A pack solves this by keeping the whole team in one folder in git. Your colleagues install the version you have and run the same team. This page takes a team from your laptop to theirs.

## What the pack carries

| In the pack | Stays with each person or server |
|---|---|
| Who leads, and who may call whom | Sign-ins and subscriptions |
| Each agent's model, options, instructions and skills | The values of secrets |
| The names of the secrets it needs | The budget cap, schedules and the pack's sandbox setting |
| The addresses of MCP servers and outside agents | Those servers and agents themselves |
| The form a person fills in to start a run | |

## 1. Put the team in a repository

One repository can hold many packs, one folder each:

```
packs/
  delivery/
    krama-pack.yaml
    README.md
    agents/
      developer/
        instructions.md
        skills/
          fix-bug/
            SKILL.md
```

Paths in `krama-pack.yaml` are relative to the pack's folder. Each `SKILL.md` starts with front matter that has a `name` and a `description`. Next to it, a skill can have the folders `scripts`, `references` and `assets`. A skill cannot approve tools or run hooks: Krama leaves out `allowed-tools` and `hooks`. This team has Claude Code in the lead and Codex as the developer:

```yaml
name: "delivery"
version: "0.1.0"
description: "A lead and a developer for one change at a time."
engine: ">=0.1.0"
orchestrator: "lead"
agents:
  lead:
    description: "Plans the work and checks the result."
    config:
      agentCard: { name: "lead", description: "Runs the delivery team" }
      claude:
        model: "claude-sonnet-5-5"
        systemPromptAppend: "Plan the work, ask a person to approve the plan, then call the developer."
    subAgents:
      - agent: "developer"
        hint: "Writes the change. Pass the approved plan."
  developer:
    description: "Writes the change and runs the tests."
    secrets: { TRACKER_TOKEN: "TRACKER_TOKEN" }
    config:
      agentCard:
        name: "developer"
        description: "Writes code"
        skills:
          - { id: "implement", name: "Implement", description: "Implement one change" }
      codex:
        model: "gpt-5-codex"
      memory:
        instructions: "./agents/developer/instructions.md"
        skills: ["./agents/developer/skills/fix-bug"]
      mcp:
        tracker:
          type: "http"
          url: "https://tracker.example.com/mcp"
          headers: { Authorization: "Bearer ${TRACKER_TOKEN}" }
```

Three things make a pack easy to share:

- **Addresses that everyone can reach.** `127.0.0.1` means the machine where that agent runs, so on a colleague's laptop it is their laptop. If each person has to start something first, say so in the README.
- **Secret names that match the variable.** Bind `TRACKER_TOKEN` to `TRACKER_TOKEN`. That one name then works in the web app, on the server and on a connected machine.
- **Full commits for agents from other repositories.** Such an agent has `git` in place of `config`, for example `git: "https://github.com/acme/agents.git@<commit>#agents/reviewer"`. A branch there is looked up again at each install, so two people could get different agents. See [Agent definitions](./agent-definitions.md).

## 2. Check it, then give it a tag

```
krama pack validate packs/delivery
```

This checks the team, each agent's configuration, the files and the secrets. It needs no server. Add `--online` when the pack takes agents from other repositories. If you start Krama with `npx`, write `npx kramahq` where this page says `krama`.

Then try it yourself. Start Krama with the folder, open the link it prints, give the secrets their values (step 5) and choose **Start a run** on the pack's page:

```
krama serve --pack ./packs/delivery
```

A server started this way uses the folder. Stop it and start it without `--pack` before you install the same pack from git on it.

When it works, commit it and give the version a tag:

```
git add packs/delivery
git commit -m "delivery 0.1.0"
git tag v0.1.0
git push origin main v0.1.0
```

Send your colleagues the address of the repository, the tag, the folder and the commit. This prints the commit in the short form that Krama shows:

```
git rev-parse --short=12 "v0.1.0^{commit}"
```

## 3. What a colleague needs first

- Node.js 24 or newer, and git.
- Krama: `npx kramahq serve`. It prints a link to the web app.
- The wrapper of each agent in the team. A wrapper is the small program through which Krama starts a coding agent. The [backend pages](../reference/backends/index.md) give each install command, for example `npm i -g a2a-claude@1.2.0`. From Krama 0.3.0 you skip this step, because Krama fetches the wrappers itself.
- A sign-in for each agent. Codex and GitHub Copilot can use the colleague's own plan on their own machine. For Claude Code, use an API key: set `ANTHROPIC_API_KEY` in the terminal before you start Krama. [Providers and subscriptions](../providers.md) says what each provider allows.
- Read access to the repository. Krama uses the git login that is already saved on the machine and never asks for one. To check a private repository, run `git ls-remote <address>`. If it answers without a question, Krama can read it too.

On your own `npx kramahq serve` you are the administrator, so you can install packs. On a shared server an administrator does it.

## 4. The colleague installs it

1. Open **Packs** and choose **Add pack**.
2. **Repository URL**: `https://github.com/your-team/packs.git`
3. **Git ref**: `v0.1.0`. Type it over the `HEAD` in the field.
4. **Path in repository**: `packs/delivery`
5. Choose **Preview pack** and compare the **Pinned commit** with the one you were sent. The same commit is the same team.
6. Read what the pack asks for, allow it, and choose **Install pack**.

A repository of your own shows as **Unverified source**, and allowing it is one of the permissions. [Install and update packs](./packs.md) explains the whole review.

## 5. Give the secrets their values

The review lists each secret the pack uses under **Secret availability**. A missing value does not stop the install, so add it before the first run. There are two ways:

- In the web app: **Manage**, **Credentials**, **Add a key**. Choose **Something else**, and enter the name exactly as the pack has it.
- On the server: start it with `KRAMA_SECRET_TRACKER_TOKEN` in the environment.

Now open the pack and choose **Start a run**. When an agent needs an answer, the question is in the **Inbox**. [Getting started](./getting-started.md#start-a-run) shows a first run.

## Ship a new version

1. Change the pack and raise `version` in `krama-pack.yaml`. The version history shows that number.
2. Validate it, commit it and give it a new tag. Never move a tag: Krama refuses a tag that points to another commit than before.
3. Tell your colleagues the new tag. They open the pack, choose **Check for updates**, type the tag and choose **Preview update**.

The review names the agents whose settings changed. An edit inside an instruction or skill file is not listed there. To see everything, compare the two versions in git:

```
git diff v0.1.0 v0.2.0 -- packs/delivery
```

A pull request for each change to the pack does the same job earlier: someone reads every new instruction before it gets a tag.

If the new version is worse, open **Version history** and choose **Restore**. That changes one server. Each colleague restores on their own.

## Share one server instead

With one server, an administrator installs and updates the pack once, and everybody runs the same version.

- Give the server an https address and set up [sign-in](../admin/sign-in.md), so each person has a [role](../admin/people.md) of their own. Without sign-in, everyone who holds the access token is an administrator.
- A subscription sign-in is used on its owner's machine. People [connect their own machine](./connect-your-machine.md), or your organisation gives the agents [a key](../admin/credentials.md).
- The first time a pack wants to run on a person's machine, that person approves it there.
- An agent on a person's machine reads secrets from that machine. Set `TRACKER_TOKEN` itself, without a prefix, in the environment the runner starts in.
- Instruction files and skills travel with an agent to a person's machine or a sandbox from Krama 0.3.0. Update the server and the runners together. With an older version, write the instructions in the agent's `config`: `systemPromptAppend` for Claude Code, `developerInstructions` for Codex.

## Next

- [Install and update packs](./packs.md)
- [Bring your own agent](./bring-your-own-agent.md)
- [Packs and agents](../concepts/packs-and-agents.md)
