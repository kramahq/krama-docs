# Troubleshooting

Each entry gives what you see, why, and what to do. The messages are the ones Krama prints.

## The command line

**"No access token. Pass --token, set KRAMA_TOKEN, or run this where the server wrote `<home>`/token."**
The command found no token. Run it on the machine that runs the server, or pass the token. See [Getting started](../guides/getting-started.md).

**"The server rejected the access token (HTTP 401)."**
The token is wrong or from another server. Check `--token`, `KRAMA_TOKEN` and `<home>/token`.

**"…Is it running? Start it with: krama serve"**
Nothing answers at the address. Check `--url` or `KRAMA_URL`, and that the server is running.

**Exit code 2 from `krama serve`.**
A bad flag, variable, policy file or identity file, or a different identity key than the database holds. The message names the problem and never a secret value.

## Starting the server

**"Refusing to listen on `<host>`: the server binds to loopback unless --allow-remote is given."**
Add `--allow-remote` if you mean to listen on another address. Put TLS in front of it.

**The web app does not load, or the server says it is not serving the web app.**
The package includes the web app. In a checkout, the server finds it only after `pnpm build` ran, or at `--ui-dir`. Check that the server was not started with `--no-ui` or `KRAMA_UI=0`. See [Install with npx](../install/npx.md).

**The server refuses to start and names two key fingerprints.**
This server's `KRAMA_IDENTITY_KEY` is not the one the database was sealed with. Start it with the right key, or rotate. See [Several replicas](../admin/replicas.md#the-identity-key).

**The database is locked, or two servers fight.**
The embedded database opens in one process at a time. Do not start two servers with the same `--home`.

## Packs and agents

**A pack does not load.** `krama serve` reports it and leaves it out. Run `krama pack validate <dir>` for the reason.

**An agent cannot start.** Its wrapper may not be installed or signed in. The [backend page](./backends/index.md) lists the install command and the sign-in step.

**"credential_not_allowed" or a refusal to place an agent hosted.**
The agent's credential mode is `subscriptionLogin`, stated or by default. A hosted sandbox never uses a subscription login. Set `authMode: apiKey` (or `cloudCredential`) and bind a secret. See [Credentials and secrets](../admin/credentials.md).

**Install stays disabled in the preview.**
Every requested permission must be allowed, the preview must be valid and compatible, and the review must not have expired. Preview again.

**An agent asks and nobody answers.** See the deadlines in [Agents asking a person](../guides/agent-requests.md#deadlines-and-withdrawn-requests).

## Runs

**A run is `queued`.** Your organisation is at its concurrent-runs limit. It starts when a run ends or the limit is raised. See [Quotas](../admin/quotas.md).

**A run stopped and asks "Budget cap reached: raise it?"** See [Budgets and the cap](../guides/budgets.md).

**A run is `interrupted` or `blocked`.** The server stopped while it was being driven, or it stopped three times in a row with no step finished. Read [Crash recovery](../guides/crash-recovery.md), then `krama resume <runId>`.

**A run says "Waiting for your approval on `<machine>`".** The machine holds an agent you have not approved. Run `krama runner pending`, then `krama runner approve <code>` on that machine.

**A run says your computer is offline.** The run waits and carries on when the machine is back. After the grace period it pauses. Start the runner (`krama runner start`) and resume the run.

**A run's cost says "not reported".** The backend did not report a dollar amount. See [Cost](../concepts/cost.md).

## Machines

**`/install.sh` answers "not found".** The server does not know its public address. Set `--public-url`.

**The runner cannot connect through a company network.** Pass `--proxy` and `--ca-file`. If WebSockets are blocked, `krama runner status` reports the fallback and its reason (`ws_refused`, `ws_timeout`, `ws_closed`, `tls_failed` or `proxy_error`).

**"Not approving without a terminal: add --yes to go ahead."** `krama runner approve` and `uninstall` ask first. Add `--yes` in a script.

**A machine below the minimum version gets no work.** Update it on that machine with `npm i -g @kramahq/runner-cli@latest`. See [Machines and runner updates](../admin/machines.md).

## Sign-in

**Sign-in is unavailable.** Set `--public-url`, register the one redirect address `<public url>/api/v1/auth/callback` with the provider, and serve over HTTPS. See [Sign-in with OIDC](../admin/sign-in.md).

**A person is refused.** Their email domain may not be in `allowedDomains`, their address may be unverified at the provider (refused unless `trustUnverifiedEmail`), or the connection has no `defaultRole` and no role mapping matches.

## Git

**"the ssh host key of the remote is not known".** Put the host's key in `known_hosts` of the user Krama runs as. See [Agent catalogue and git home](../admin/agents.md#the-git-home).

**A push fails with a protected branch.** Krama never forces a push. Use a branch of its own and merge from there.

## Windows

**Agent processes remain after a crash.** Krama stops leftovers at the next start. If a wrapper does not work when started directly, set `KRAMA_AGENT_SHIM_LAUNCH=1`. See [Crash recovery](../guides/crash-recovery.md#leftover-agent-processes).
