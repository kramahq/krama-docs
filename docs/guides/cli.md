# Command line reference

The `krama` command starts the server and controls it. The package also installs the same command as `kramahq`.

```
krama <command> [flags]
```

Put the command first, then its flags. `krama status --json` works; `krama --json status` does not.

| Command | What it does |
|---|---|
| [`serve`](#krama-serve) | Start the server in this terminal |
| [`status`](#krama-status) | Server health and version, active runs and pending decisions |
| [`packs`](#krama-packs) | List installed packs |
| [`run`](#krama-run) | Start a run of a pack |
| [`runs`](#krama-runs) | List runs, or show one |
| [`stop`, `pause`, `resume`](#krama-stop-krama-pause-krama-resume) | Control a run |
| [`inbox`](#krama-inbox) | Decisions waiting for a person |
| [`decide`](#krama-decide) | Answer a decision |
| [`sandbox`](#krama-sandbox) | Show or choose whether a pack's agents are sandboxed |
| [`runner`](#krama-runner) | Run agents on this computer for a server |
| [`pack validate`](#krama-pack-validate) | Check a pack before you install it |
| [`audit verify`](#krama-audit-verify) | Check an exported audit bundle, without a server |

`krama` with no command, `krama help` and `krama --help` print the list. `krama <command> --help` prints that command's flags.

## Connection flags

Every command except `serve`, `runner`, `pack validate` and `audit verify` talks to a running server. They share these flags.

| Flag | Variable | Default | Meaning |
|---|---|---|---|
| `--url <url>` | `KRAMA_URL` | `http://127.0.0.1:4747` | The server to talk to |
| `--token <token>` | `KRAMA_TOKEN` | the file `<home>/token` | The access token |
| `--home <dir>` | `KRAMA_HOME` | `~/.krama` | The folder that holds the `token` file |
| `--json` | | off | Print the server's response as JSON, for scripts |
| `-h`, `--help` | | | Print the command's usage |

A flag wins over its variable. The token comes from `--token`, then `KRAMA_TOKEN`, then the `token` file in the home folder. If none is found, the command exits with code 1 and says so.

## krama serve

```
krama serve [server flags]
```

Starts the server in this process and keeps it running until you press Ctrl-C or the process receives SIGTERM. Every flag is passed to the server unchanged.

| Flag | Variable | Default | Meaning |
|---|---|---|---|
| `--home <dir>` | `KRAMA_HOME` | `~/.krama` | Where Krama keeps its database, artifacts, agent files, policy and token |
| `--host <host>` | `KRAMA_HOST` | `127.0.0.1` | Address to listen on |
| `--port <n>` | `KRAMA_PORT` | `4747` | Port to listen on, 0 to 65535 |
| `--allow-remote` | `KRAMA_ALLOW_REMOTE=1` | off | Allow a host other than loopback. Without it, any other `--host` is refused |
| `--token <token>` | `KRAMA_TOKEN` | `<home>/token` | Access token, at least 16 characters. If none is given and the file is missing, Krama generates one and writes it to `<home>/token` with owner-only permissions |
| `--policy <file>` | `KRAMA_POLICY` | `<home>/policy.json` | Policy file |
| `--database-url <url>` | `KRAMA_DATABASE_URL` | embedded database | Use Postgres. See [Use Postgres](./postgres.md) |
| `--pack <dir>` | `KRAMA_PACKS` | none | Load the pack in this folder. Repeat the flag for more packs. The variable is a list of folders separated by `;` on Windows and `:` elsewhere |
| `--ui-dir <path>` | `KRAMA_UI_DIR` | the web app that comes with the package, or the built app in a checkout | Folder of the built web app to serve |
| `--no-ui` | `KRAMA_UI=0` | off | Do not serve the web app |
| `--print-link` | none | off | Print the sign-in link even when the output is not a terminal. Never printed when the server listens on another address than this machine |
| `--recovery <mode>` | `KRAMA_RECOVERY` | `auto` | After a crash, `auto` restarts interrupted runs and `manual` leaves them for a person. See [Crash recovery](./crash-recovery.md) |
| `--cors <origin>` | `KRAMA_CORS_ORIGINS` | none | Browser origin allowed by CORS. Repeat the flag, or separate origins with commas in the variable |
| `--allowed-backends <a,b>` | `KRAMA_ALLOWED_BACKENDS` | every installed backend | Backends agents may use |
| `--external-hosts <a,b>` | `KRAMA_EXTERNAL_HOSTS` | none | Hosts external agents and webhooks may point at |
| `--delegation-mode <mode>` | `KRAMA_DELEGATION_MODE` | `native` | `native` or `krama` |
| `--delegation-proxy <on\|off>` | `KRAMA_DELEGATION_PROXY` | `off` | Route worker calls through Krama's A2A proxy |
| `--public-url <url>` | `KRAMA_PUBLIC_URL` | none | The address people and agents reach the server at. Sign-in with a provider and the runner installers need it |
| `--runner-release-url <url>` | `KRAMA_RUNNER_RELEASE_URL` | the project's releases | Where `install.sh` and `install.ps1` download the runner from. `https` only |
| `--identity <file>` | `KRAMA_IDENTITY_FILE` | `<home>/identity.json` if present | The identity providers people sign in with. See [Sign-in with OIDC](../admin/sign-in.md) |
| `--official-source <url\|off>` | `KRAMA_OFFICIAL_SOURCE` | the `kramahq/krama-packs` repository | Where reviewed agents and official packs come from. `off` lists none |
| `--official-source-sha <sha>` | `KRAMA_OFFICIAL_SOURCE_SHA` | the release's commit | The full commit the official source is pinned to |
| `--max-upload-mb <n>`, `--max-attachments-mb <n>` | `KRAMA_MAX_UPLOAD_MB`, `KRAMA_MAX_ATTACHMENTS_MB` | 100, 500 | Attachment limits. See [Attach files](./attachments.md) |
| `--attachments <mode>`, `--attachments-link` | `KRAMA_ATTACHMENTS`, `KRAMA_ATTACHMENTS_LINK=1` | `workspace` | How agents get a run's files |
| `--replicas` | `KRAMA_REPLICAS=1` | off | Several servers share one Postgres database. See [Several replicas](../admin/replicas.md) |
| `--metrics` | `KRAMA_METRICS=1` | off | Prometheus metrics at `/metrics` |
| `--provisioner`, `--runner-image`, `--runner-control-url`, `--docker-host`, `--hosted-packs`, `--hosted-auto`, `--kubeconfig`, `--k8s-mode` | `KRAMA_PROVISIONER` and others | in-process | Hosted sandboxes. See [Hosted sandboxes and placement](../admin/sandboxes.md) |

The full list of variables is in [Environment variables](../reference/environment.md).

On start the server prints where it is listening, its home folder and, for Postgres, the database host. It never prints the connection string.

Exit codes for `serve`: 0 after a normal stop, 2 for a bad flag, variable or policy file, 1 if the server could not start for another reason.

### The policy file

`<home>/policy.json` holds what the operator allows, whatever a pack or a run asks for. Each setting is taken from, in order of increasing priority: the built-in default, the policy file, the `KRAMA_*` variable, the command-line flag. A list set at a higher level replaces the lower list; lists are not merged.

| Key | Meaning |
|---|---|
| `allowedBackends` | List of backend IDs. Empty or absent means every installed backend |
| `delegation` | `{ "mode": "native" or "krama", "proxy": "on" or "off" }` |
| `externalHosts` | Hosts external agents and webhooks may point at |
| `defaultOrchestrator` | `{ "definitionId", "backend", "model" }`, used only when a pack names no orchestrator |
| `defaultBudgetUsd` | Cap for a run that does not set one (also `KRAMA_DEFAULT_BUDGET_USD`). Without a policy value a run's cap is 40 US dollars |
| `defaultMaxLoops` | How many times a phase may loop back (also `KRAMA_DEFAULT_MAX_LOOPS`) |
| `raiseFactor` | Number above 1. When you raise a run's cap without giving a number, the cap is multiplied by this and rounded up. Default 1.5 |

An unknown key or an invalid value makes the server exit with code 2.

### Other server variables

| Variable | Meaning |
|---|---|
| `KRAMA_SECRET_<NAME>` | A secret the server holds, for example a [webhook secret](./schedules-and-triggers.md#webhooks). Krama masks these values before anything is recorded |
| `KRAMA_AGENT_SHIM_LAUNCH=1` | Start agent wrappers through their `.cmd` shim on Windows instead of directly. See [Crash recovery](./crash-recovery.md#leftover-agent-processes) |

## krama status

```
krama status
```

Prints the server's health and version, the number of active runs and the number of pending decisions. A run is active until it is `completed`, `failed`, `stopped` or `interrupted`.

```
Server:            ok (version 0.1.0)
Active runs:       2
Pending decisions: 1
```

## krama packs

```
krama packs
```

Lists installed packs with their ID, name and version. Prints `No packs installed.` when there are none.

## krama run

```
krama run <pack> [--input <text>] [--param k=v ...] [--attach <file> ...] [--project <id>]
          [--budget <usd>] [--mode autopilot|review] [--watch]
```

Starts a run of the pack with the given ID, such as `pack_deck`.

| Flag | Meaning |
|---|---|
| `--input <text>` | The request, as free text |
| `--param k=v` | One input value for the pack. Repeat the flag for more. The value is everything after the first `=` |
| `--attach <file>` | Give the run a file. Repeat the flag for more. Each file is checked, then uploaded, before the run starts. See [Attach files](./attachments.md) |
| `--project <id>` | Run inside this project |
| `--budget <usd>` | Cap for this run in US dollars, a number of at least 0 |
| `--mode <mode>` | `review` (default) or `autopilot`. In `review`, a person validates at gates and gives a final approval. In `autopilot`, review gates are approved automatically and approval gates still need a person |
| `--watch` | Stay open and print each status change |

Without `--watch` the command prints `Run <id> <status>` and exits 0 (or the created run as JSON with `--json`). With `--watch` it polls every two seconds and exits when the run reaches a state that needs attention:

| Run status | What `--watch` does | Exit code |
|---|---|---|
| `completed` | Stops | 0 |
| `failed`, `stopped`, `interrupted` | Prints the reason if there is one, stops | 1 |
| `awaiting_decision` | Prints `Waiting for a decision. See: krama inbox`, stops | 3 |
| `blocked`, `paused` | Prints `Run is <status>; it needs a person.`, stops | 3 |
| `planning`, `running`, `waiting` | Keeps watching | |

A run that is asleep (`waiting`) is not stuck: it wakes on its own. See [Sleep and wake](./schedules-and-triggers.md#sleep-and-wake).

## krama runs

```
krama runs [--status <s>]
krama runs show <id>
```

`krama runs` lists up to 100 runs with their ID, status, pack and title. A run with open decisions shows how many are waiting. `--status` takes one status or several separated by commas, for example `--status running,waiting`.

`krama runs show <id>` prints one run: title, status and reason, pack and version, project, mode, spend against the cap, waiting decisions, times and summary.

The statuses are `planning`, `running`, `paused`, `awaiting_decision`, `waiting`, `blocked`, `completed`, `failed`, `stopped` and `interrupted`.

## krama stop, krama pause, krama resume

```
krama stop <runId>
krama pause <runId>
krama resume <runId>
```

Each prints `Run <id> <status>`.

`resume` works on a run that is `paused`, `interrupted`, `blocked` or `waiting`. On a `waiting` run it wakes the run early. On an `interrupted` or `blocked` run it hands the work back to the orchestrator.

## krama inbox

```
krama inbox
```

Lists up to 100 pending decisions: ID, kind, title and run. Prints `Nothing is waiting for you.` when there are none. Use `--json` to see each decision's options and their IDs.

## krama decide

```
krama decide <decisionId> <optionId> [--note <text>]
```

Answers a pending decision with one of its options. `--note` is sent as the option's input: the text of an answer, the note for the agent on a permission, or the new cap when you raise a budget. Prints `Decision <id> <status>`.

## krama sandbox

```
krama sandbox <pack> [auto|on|off]
```

With only a pack, shows its sandbox setting and what it means for each place an agent can run. With `auto`, `on` or `off`, changes it. The change applies to runs started from now on. Changing it needs the administrator role. See [Install and update packs](./packs.md#a-packs-sandbox-setting).

## krama runner

```
krama runner <command> [options]
```

Runs agents on this computer for a Krama server. It does not need a server token. The commands are `connect`, `status`, `start`, `pending`, `approve`, `deny`, `logout` and `uninstall`, and `--verbose` on any of them. `krama runner <command> --help` prints that command's options. See [Connect your own machine](./connect-your-machine.md).

## krama audit verify

```
krama audit verify <bundle> [--json]
```

Checks a bundle exported from the server, on this computer, with no server. Exit code 0 when it is whole, 1 when it is not, 2 when the command could not run. See [Audit export and verify](../admin/audit.md#verify-offline).

## krama pack validate

```
krama pack validate [dir] [--online] [--allowed-backends a,b] [--json]
```

Checks the pack in `dir` (default: the current directory), or each pack in its folders, against the backends Krama knows: the agent graph, each agent's configuration, files, secrets and variables.

| Flag | Meaning |
|---|---|
| `--online` | Also fetch the agents a pack takes from Git, at their pinned commits, and check them |
| `--allowed-backends a,b` | Check against only these backends |
| `--json` | Print the report as JSON |

This command does not need a server or a token.

## Exit codes

| Code | Meaning |
|---|---|
| 0 | Success. For `pack validate`, every pack is valid. For `run --watch`, the run completed |
| 1 | The command failed: the server could not be reached, the token was rejected, the server refused the request, a pack is invalid, or a watched run failed, stopped or was interrupted |
| 2 | Usage error: an unknown command or flag, a bad value, no `krama-pack.yaml` found, or a server configuration error |
| 3 | `run --watch` only: the run needs a person (`awaiting_decision`, `blocked` or `paused`) |

When the server cannot be reached the message says so and suggests `krama serve`. When it rejects the token the message names `--token`, `KRAMA_TOKEN` and `<home>/token`.
