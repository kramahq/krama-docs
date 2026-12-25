# FAQ

## What is Krama?

An open-source control plane that runs the coding agents you already have as one team. The team is a versioned pack in git, so everyone who installs the same version runs the same team. Krama adds an Inbox where agents ask people, runners that dial out from your machine or a sandbox, a record of every run that you can verify, reported cost with an enforced cap, schedules, and organisations with roles. It is early alpha.

## Which agents does it run?

Claude Code, Codex, GitHub Copilot, OpenCode and Antigravity, each through its [a2a-wrapper backend](./backends/index.md). You can [add another backend](../guides/adding-a-backend.md).

## Can I add an agent I built myself?

Yes, if it is an A2A server. A pack names the address of its agent card, and the agent needs no Krama library. See [Bring your own agent](../guides/bring-your-own-agent.md), which uses one built with Google ADK.

## Does Krama include models or sell access to them?

No. Agents use the credentials you give them. See [Providers and subscriptions](../providers.md).

## Can I use my Claude subscription?

We recommend an Anthropic API key or a cloud credential. Anthropic's published terms do not permit routing consumer-plan credentials through a third party's application. See [Providers and subscriptions](../providers.md).

## Can I use my Copilot or Codex subscription?

Yes, on your own machine, through a runner. Not in a hosted sandbox. See [Providers and subscriptions](../providers.md) and [Connect your own machine](../guides/connect-your-machine.md).

## Do I need a database?

No. Krama keeps its data in an embedded database under its home folder. You can use [your own Postgres](../guides/postgres.md). You need Postgres for several replicas.

## Does it phone home?

Krama has no usage reporting built in. It fetches packs and agents only from git sources you name, and the official source (`kramahq/krama-packs`) unless you turn it off. Agents call their own model providers.

## Where is my data?

In the home folder (`~/.krama` by default, `/data` in a container) and in your Postgres if you use one. Runs, steps, decisions, the event log and the audit record are in the database. The access token, installed packs, artifacts, audit blobs and agents' working files are files.

## What happens if the server stops mid-run?

The next start settles unfinished steps without sending anything twice, then restarts or leaves interrupted runs. See [Crash recovery](../guides/crash-recovery.md).

## Can an agent spend without limit?

A run has a cap on reported cost, 40 US dollars unless the operator sets another default. At the cap the run stops and asks a person. See [Budgets and the cap](../guides/budgets.md).

## Is the cost exact?

It is the figure the agent's own software reported. Krama adds no estimate of its own. Claude Code works its figure out on your side, so your provider's bill has the last word. A backend that reports no dollar cost leaves it "not reported".

## How do I share my team with colleagues?

Put the pack in a git repository and give each version a tag. Colleagues install it from the web app by address, tag and folder, and get the same commit you have. Each person signs in to the agents and adds the secret values on their own side. See [Share a team with your colleagues](../guides/share-a-team.md).

## Who can do what?

Six roles, in a ladder: viewer, requester, approver, author, operator, administrator. See [Organisations and people](../admin/people.md).

## Does it run on Windows?

The command line, the server and a runner run on Windows, macOS and Linux. The container images are Linux.

## How do I report a problem or contribute?

Open an issue in the [krama repository](https://github.com/kramahq/krama). The [contributing guide](https://github.com/kramahq/.github/blob/main/CONTRIBUTING.md) explains the commit and sign-off rules.
