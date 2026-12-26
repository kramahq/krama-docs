# Getting started

This page takes you from nothing to a first run: install the command line, start the server, load a pack, start a run and answer the questions it asks you.

## What you need

- Node.js 24 or newer. A checkout also needs pnpm.
- A pack. A pack is a folder with a `krama-pack.yaml` that names an orchestrator and the agents it can call. You can also install an official pack from the web app, as [Install and update packs](./packs.md) describes.
- The agent wrapper each of the pack's agents uses, installed on the same machine. Each [backend page](../reference/backends/index.md) lists its install command and sign-in steps. Read [Providers and subscriptions](../providers.md) before you choose how an agent signs in.

You do not need a database. Krama keeps its data in an embedded database under its home folder. To use your own Postgres instead, see [Use Postgres](./postgres.md).

## Install

There are four ways to install Krama. See [Install Krama](../install/index.md). The shortest one for a first try is `npx`, which needs no install step:

```
npx kramahq serve --pack ./my-pack
```

The package provides the commands `kramahq` and `krama`. The rest of the docs write the command as `krama`. With `npx`, write `npx kramahq` in its place.

To work on Krama itself, install from a checkout instead:

```
git clone https://github.com/kramahq/krama.git
cd krama
pnpm install && pnpm build
```

The command line from a checkout is `node apps/cli/dist/main.js`. Define `krama` once for your shell, for example `alias krama="node $PWD/apps/cli/dist/main.js"`.

## Check a pack

Before you load a pack, check it:

```
krama pack validate ./my-pack
```

It checks the agent graph, each agent's configuration, files, secrets and variables against the backends Krama knows. It exits 0 when every pack in the folder is valid. See the [command line reference](./cli.md#krama-pack-validate).

## Start the server

```
krama serve --pack ./my-pack
```

```
Krama is running at http://127.0.0.1:4747
Open http://127.0.0.1:4747/#token=…
Home: ~/.krama
A new access token was written to ~/.krama/token
Press Ctrl-C to stop.
```

Keep this terminal open. Krama listens on `127.0.0.1` port 4747, keeps its data in `~/.krama`, and writes an access token to `~/.krama/token` the first time it starts. `--pack` can be repeated to load more than one pack. A pack that does not load is reported on the terminal and left out; the server still starts.

Packs you installed earlier from Git are loaded from the home folder each time. See [Manage packs and agents from Git](./git-library.md).

## Open the web app

Open the link the server printed. It signs you in and removes the token from the address bar. The link is printed in full only on a terminal and only when the server listens on this machine; otherwise open the address and paste the token from `~/.krama/token` on the sign-in page.

The web app is toured in [The web app](./web-app.md). In short: a run opens in the **Live** view: each agent of the team is on a stage, the one that is working pulses, a line lights up when one agent talks to another, and a sentence under the stage says what is happening. When the team needs you, the question appears under the stage with its answer buttons. **Replay** plays the run back from the start, and **Details** shows the full activity, artifacts, workspace and cost.

The server serves the web app that comes with the package. `--ui-dir <path>` points to another build and `--no-ui` turns it off.

## Use the command line

Open a second terminal. On the same machine, the commands find the server at `http://127.0.0.1:4747` and read the token from `~/.krama/token` on their own.

```
krama status
```

```
Server:            ok (version 0.1.0)
Active runs:       0
Pending decisions: 0
```

List the packs the server can run:

```
krama packs
```

```
ID         NAME  VERSION
pack_deck  deck  0.1.0
```

A pack's ID is `pack_` followed by its name.

## Start a run

```
krama run pack_deck --input "Make a five slide deck about our Q3 results" --param audience=board --watch
```

`--input` is the request. Each `--param` is a name and value from the pack's inputs. `--watch` keeps the command open and prints each change of status:

```
Run run_01M9WYN32STNCFH90W0CNSEX71 planning
Run run_01M9WYN32STNCFH90W0CNSEX71 running
```

Without `--watch`, the command prints the run's ID and status and returns.

By default a run is in `review` mode, where a person validates at gates. Pass `--mode autopilot` to auto-approve review gates; approval gates still need a person. Pass `--budget 5` to cap the run's reported spend at 5 US dollars. Pass `--attach ./file` to give the run a file. See [Attach files](./attachments.md).

See all runs, or one run:

```
krama runs
krama runs show run_01M9WYN32STNCFH90W0CNSEX71
```

Stop, pause or resume a run with `krama stop <runId>`, `krama pause <runId>` and `krama resume <runId>`.

## Answer the inbox

When a run needs a person it creates a decision. The orchestrator may ask you to approve a plan. An agent may ask permission to run a command. `krama run --watch` ends with exit code 3 and tells you to look in the inbox.

```
krama inbox
```

```
ID                              KIND      TITLE                 RUN
dec_01M9X0C1R5E2T8H4K6P3Q7S9VA  approval  Approve the outline   run_01M9WYN32STNCFH90W0CNSEX71
```

Each decision has options. Print them as JSON to see their IDs:

```
krama inbox --json
```

Answer with the decision ID and the ID of the option you choose. `--note` adds text the agent receives with your answer:

```
krama decide dec_01M9X0C1R5E2T8H4K6P3Q7S9VA approve --note "Add a slide on risks"
```

The run continues as soon as you answer. [Agents asking a person](./agent-requests.md) explains how an agent's permission prompts reach the inbox.

## Use the server from another machine

By default the server only accepts connections on the loopback address. To listen on another address, pass `--allow-remote`:

```
krama serve --host 0.0.0.0 --allow-remote --pack ./my-pack
```

The server speaks plain HTTP. Put a reverse proxy with TLS in front of it, and set `--public-url` to the address people use.

Then point the other machine's commands at it with `--url` and `--token`, or the `KRAMA_URL` and `KRAMA_TOKEN` variables:

```
export KRAMA_URL=https://krama.example.com
export KRAMA_TOKEN=<token>
krama status
```

The token is the content of the server's `~/.krama/token` file. Whoever holds it is an administrator, so treat it like a password. When several people share a server, give each their own sign-in and role: see [Sign-in with OIDC](../admin/sign-in.md).

To let agents run on your own computer while the server runs elsewhere, see [Connect your own machine](./connect-your-machine.md).

## Next steps

- [Command line reference](./cli.md): every command, flag, variable and exit code.
- [Schedules and triggers](./schedules-and-triggers.md): start runs on a timer or from a webhook.
- [Agents asking a person](./agent-requests.md): route permission prompts and questions to the inbox.
- [Crash recovery](./crash-recovery.md): what happens to runs when the server restarts.
- [Use Postgres](./postgres.md): keep Krama's data in your own database.
- [The web app](./web-app.md): a tour of every screen.
- [Budgets and the cap](./budgets.md): what happens when a run reaches its limit.
