# ADR-0035: Agents run under runners that dial out; hosted agents run in per-organisation sandboxes

- Status: proposed
- Date: 2026-12-15
- Tasks: M13.1–M13.6

## Context

Until now one Krama install has been one process tree on one machine. The server starts every wrapper agent as its own child process (ADR-0003), reaches it on a loopback address, and the agents call back on loopback: the orchestrator's MCP endpoint, the event sink (ADR-0010) and the artifact store. Agents of a run call each other on loopback in `native` delegation (ADR-0008, ADR-0009).

Krama will also be offered as a hosted, multi-tenant service (ADR-0036) with the same features as a local install. That brings two needs a child process on the server cannot meet:

1. **Agents on the user's own machine.** A user signs in to a hosted Krama from any browser, but wants agents to run on their machine, with their own provider CLI logins and subscriptions, their MCP servers and their files. That machine must never accept an inbound connection; it may only connect out.
2. **Agents on the service's infrastructure.** Any agent, the orchestrator included, may instead run hosted with credentials the organisation provides. Many organisations, each with an orchestrator per active run, must be isolated from each other and must scale. Agents run shell commands chosen by a model on content an attacker may control, so a shared server process or a plain container is not an acceptable boundary.

Using a person's consumer subscription (a CLI login to a personal plan) from the service's own servers is not acceptable. A subscription is used only on the user's own machine.

## Decision

**A runner owns agent processes.** A runner is a small program that starts, supervises and stops wrapper agents on one machine, exactly as Krama does today, and connects *out* to the control plane. Krama never starts an agent process except through a runner. There are three placements of the same runner:

| Placement | Runner | Credentials |
|---|---|---|
| Local install | Built into the server process; no network | Whatever the local user has |
| User's machine, hosted control plane | `krama runner`, installed and enrolled by the user, connects out | The user's own CLI logins, subscriptions and local secrets, which never leave the machine |
| Hosted | The same runner in a sandbox the service creates | API keys or cloud/enterprise credentials the organisation gave the service; **never a subscription login** |

**One outbound WebSocket with a typed protocol.** A runner opens a secure WebSocket to the control plane over port 443, through proxies where needed. The connection carries:

- **Typed control messages**, defined as schemas in the shared contract: hello with protocol version and capabilities, spawn from a definition identified by digest, stop, restart, status, workspace browsing, heartbeat. There is no message that runs an arbitrary command, and no message that carries a secret value from the server to a user's machine.
- **Allow-listed HTTP streams in both directions.** The control plane may reach only the A2A endpoints of agents that runner started for the run in question. Agents reach the orchestrator's MCP endpoint and the event sink through loopback stand-ins inside the runner, which forward over the connection. Agent configurations still name loopback addresses.

The connection resumes after a drop from the last acknowledged frame. Agents keep working while it is down; the runner keeps their events and calls in a bounded local spool. Steps wait for the runner instead of failing, and recover with the durable-conversation rules of ADR-0030 (follow or read the task, never send again).

**Trust on the user's machine.** A runner is attached once (see below) and from then on authenticates with its own key and short-lived credentials; revoking it in the UI closes the connection. A pack or agent digest runs on a machine only after the user approved it **on that machine** or pre-approved its source in a local policy file the control plane cannot change. The local policy also limits backends, workspace folders, MCP servers, and whether the runner takes unattended or scheduled runs. Wrappers listen on loopback only.

**Install, attach and start on a user's machine.**

- **One command, no installer download.** The web UI shows one command per operating system (`curl -fsSL https://<host>/install.sh | sh`, or `irm https://<host>/install.ps1 | iex` on Windows). The script downloads the runner for that platform from the release host, verifies its signature and checksum, installs it in the user's own directories without administrator rights, and starts the attach flow. Homebrew and npm are alternative routes to the same program.
- **Attach by signing in.** The runner creates its device key pair, opens the browser at the sign-in page and receives a one-time code on a short-lived loopback redirect (RFC 8252, with PKCE) after the person signs in and approves the machine on a page that says what the runner will do and upload. No secret appears in the command. Where there is no browser, the device authorization flow (RFC 8628) is available. For unattended machines an organisation admin may enable single-use, short-lived enrolment tokens shown in the command. Questions that must be answered on the machine (unattended runs, allowed folders, keeping the machine awake) are asked in the terminal during the same command.
- **Identity.** The private key stays in the operating system's protected store (Keychain, Credential Manager or DPAPI, Secret Service). Each connection proves possession of the key and receives an access token of about fifteen minutes; no long-lived bearer token is stored. Keys rotate automatically; revocation closes the connection.
- **Runs as the user, at login.** The runner must run under the person's own account, because the provider CLI logins it uses live in that account: a LaunchAgent on macOS, a systemd user unit on Linux, a per-user start entry on Windows. None needs administrator rights.
- **Written in TypeScript and shipped as one executable per OS with its own Node runtime**, so the same runner code serves all three placements and the protocol schemas are shared with the server.

**Updates are pushed by the server and verified by the runner.** A small launcher that rarely changes starts the current runner version; versions are kept side by side. The server announces the minimum and recommended version on connect and may announce an update at any time; the runner downloads it from the fixed release host (the server names only a version, never a location), verifies a signature made by a release key the control plane does not hold, drains active runs, and restarts into it. If the new version does not reconnect healthily, the launcher returns to the previous one. Downgrades are refused except that rollback. Organisations choose automatic, approved or pinned updates; a runner below the minimum version may connect only to update. The runner also installs and updates pinned versions of the wrappers in its own directory; provider CLIs remain the user's.

**Compatibility across versions.** Runners on users' machines will sometimes be older than the server, so the server never requires runners to change in lockstep with it. The in-process runner ships with the server, and hosted sandbox images are rolled with it; only runners on users' machines drift.

- The runner offers the protocol versions it supports and the server chooses one, plus named features.
- An additive change goes behind a feature and needs no new version.
- A breaking change is a new protocol version, and the server keeps the previous one for a stated window.
- Releases go server first (speaking old and new), then runners through self-update, then the minimum version is raised; a runner below it may connect only to update.
- For each protocol version a JSON Schema and a conformance kit of scripted exchanges are published, so a runner in any language can be checked against it.
- The server's tests run the kit against the current and recent runner releases.
- The protocol's schemas are written in the shared TypeScript contract today and exported as JSON Schema. If a runner in another language is built, the source of truth moves to a language-neutral form.

**Data.** By default a runner uploads everything the server needs for a lossless record (ADR-0013): the transcript, tool calls and results, usage, and the workspace changes of each agent turn. The user is told at enrolment what is uploaded and what never is (secret values, CLI logins, files outside the allowed folders). Every frame leaves through one function in the runner, so redaction rules, and masking of the values of local secrets that only the runner knows, apply to every backend in one place.

**Placement is per agent.** Each agent of a run, the orchestrator included, is placed hosted or on a runner. Agents placed together share a runner and loopback. When a caller and the agent it calls are on different runners, the caller's runner gives it a loopback stand-in for that agent and the control plane relays the A2A stream; the relayed call is recorded like any other. Placement is a pure engine function and refuses hosted placement of a backend that has only a subscription login, a runner that lacks the backend or its sign-in, a runner that belongs to another person unless shared, and anything over the organisation's quota.

**Unattended runs on a user's machine** are allowed when the runner's local policy says so, including long and scheduled runs. Only pre-approved digests run unattended; questions and approvals go to the Inbox. The runner may keep the machine awake while a run is active. A schedule that fires while the runner is offline waits, skips, or (only if the organisation allows it) falls back to a hosted sandbox.

**Hosted sandboxes.** A provisioner port creates runners on demand, with adapters for in-process (local), Docker or Podman (a single server), Kubernetes, and managed sandbox services. On Kubernetes:

- **The organisation is the hard boundary.** Sandboxes of one organisation live in its own namespace, with a resource quota and network policy; two organisations never share a pod, a volume or a process.
- **One sandbox pod per run** by default, holding all of that run's hosted agents on loopback. A dense tier with one long-lived pod per organisation running several runs as processes may be added later.
- **Sandbox controller:** the Kubernetes SIG Apps agent-sandbox project (templates, warm pools, claims, suspend and resume) is adopted behind the provisioner port, first as a pilot, with a plain pod adapter as fallback; warm sandboxes are kept per organisation, never shared between organisations.
- **Sandboxed runtime class** (gVisor or Kata), non-root, read-only root file system, no service-account token, resource limits, an ephemeral workspace, and egress limited to the control plane, the model endpoints and the git hosts and registries the project allows; the cloud metadata address is always blocked.
- **Credentials are fetched, not mounted.** The runner asks the control plane for the values one spawn needs, scoped to the organisation, run and agent, and gives them only to that agent process. They are never placed in pod specifications.
- **Scale** comes from a pool of pre-started sandboxes claimed per run, node autoscaling, queuing runs that cannot be placed (ADR-0031), and releasing the sandbox of a run that waits a long time for a person: the workspace and the wrappers' session files are saved to object storage and restored when the run continues.

## Consequences

- The engine does not change shape: it still sees `AgentRuntime` and `AgentGateway`. The server gains a runner hub and remote implementations of both ports; the agents package splits into a runner core that both placements use.
- A local install keeps working as today, through the in-process runner, and has the same features as the hosted service.
- Users can use their own subscriptions with a hosted control plane, without opening their network.
- A runner on a user's machine is a powerful target. The protocol has no generic execution, consent is local and by digest, and the local policy is out of the control plane's reach; these must stay true as the protocol grows.
- Disconnects, sleep and network changes become normal states that the UI and the engine must show and handle, not errors.
- Agents in different places add a relay hop and a new failure mode (one runner offline while another is busy).
- Installing by piping a script into a shell is convenient but asks for trust: the script stays short and readable, is served only over HTTPS from Krama's own host, and signatures and checksums are published; organisations can download and inspect it first.
- The release signing key becomes one of the most sensitive secrets of the project and lives only in the release pipeline.
- Hosted execution adds operational work: images with pinned wrapper and CLI versions, a sandbox runtime that the provider CLIs must be shown to work under, quotas, and snapshot and restore of waiting runs.
- Supersedes the single-machine assumptions of ADR-0003, ADR-0010, ADR-0011 and ADR-0021, which carry dated notes pointing here.

## Note (2026-12-16)

The attach and identity flows above are standard OAuth, as [ADR-0038](./0038-identity-follows-oidc-and-oauth.md) records:
- attaching uses the authorization code flow with PKCE over a loopback redirect (RFC 8252), or the device authorization grant (RFC 8628);
- the runner registers its key by dynamic client registration (RFC 7591), with a one-time initial access token for pre-authorised machines;
- it authenticates with `private_key_jwt` (RFC 7523) and uses short-lived access tokens bound to its key with DPoP (RFC 9449).

## Note (2026-12-16): an absent runner (M13.3d)

- A step whose runner has dropped is **waiting on its runner** (a step state), not failed, and nothing is sent again; when the runner returns, its calls are recovered by following or reading the task (ADR-0030).
- **Grace period:** 15 minutes by default, 2 hours for runners that accept unattended runs, set per organisation. Past it, the run is paused with a plain reason and the owner is notified; it resumes once the runner is back (optionally by itself). Moving a run to another runner is a later decision point.
- **Leases** last as long as the runner's grace period, are held by the runner the run was placed on, and are released only when the run ends or is placed elsewhere. Link sessions are kept at least as long, so a runner that is back in time resumes where it stopped.

## Note (2026-12-16): on the user's machine and in hosted sandboxes, as built

- **Local policy and consent** (M13.3c): a `runner.yaml` the control plane cannot read or change, safe defaults, and consent by bundle digest given on the machine (`krama runner approve <code>`). Unattended runs only if the policy accepts them, and then only pre-approved bundles.
- **Install and attach** (M13.3e): `install.sh` / `install.ps1` served by the server, one executable per OS with a pinned Node, keys in the operating system's protected store, start at login as the user.
- **Hosted sandboxes** (M13.4a, M13.4b): a provisioner port with Docker and Kubernetes adapters; one sandbox per run; on Kubernetes a namespace per organisation with restricted pod security, default-deny network policies, gVisor by default, and **warm pools per organisation, never shared between organisations**. The agent-sandbox project is supported as a mode, with plain pods as the default. A sandbox joins with a one-time token scoped to its run until hosted runners carry the full runner identity.
- **Placement per agent** (M13.5a): each agent is placed hosted, on its owner's machine, or automatically; agents that call each other directly stay on one runner until runner-to-runner relay exists.

## Note (2026-12-16): unattended runs, relay, updates, workspace changes and hibernation, as built

- **Unattended and scheduled runs** (M13.3h): only when the machine's own policy accepts them, and only for pre-approved bundles. The runner keeps the machine awake while a run is active (Windows `SetThreadExecutionState`, macOS `caffeinate`, Linux `systemd-inhibit`). A schedule whose runner is offline waits, is skipped, or falls back to hosted, by organisation policy.
- **Calls across runners** (M13.5b): when no one runner can take all the agents that call each other, the caller's runner gives it a loopback stand-in and the control plane relays the stream (feature `relay.agent`). The control plane authorises each call from its own records: same run, same organisation, a peer the caller's spawn declared. A `never` request is never opened again on either link; a reset is reported to the caller as uncertain. Only the caller's runner needs the feature. Relayed calls are recorded once in the transcript.
- **Updates** (M13.3i): the installed command is a launcher that runs one of several side-by-side versions, switches only to a newer one, keeps it on probation and rolls back automatically. Releases are signed with minisign (Ed25519); the public key is built into the runner and the private key is never held by the control plane. The control plane only names a version (`update.available`, a request the runner answers); the runner builds the download address itself from a fixed release host and checks the signature, version, channel, hash and size. Organisations choose `auto`, `approve` or `pinned`; the service sets a minimum, a recommended version per channel and a staged rollout. A runner below the minimum stays connected but gets no new work.
- **Workspace changes** (M13.3f): after each agent turn the runner uploads what changed, through the same `publish()` hook as the rest of the transcript: a diff and the changed files up to limits the machine's policy can only lower, larger or binary files by hash. One notice says what is uploaded and what never is; the attach page and `krama runner connect` show it.
- **Hibernation** (M13.6a): a hosted run that has waited past the organisation's threshold can have its workspaces and its agents' session files saved and its sandbox released; it is put back before its orchestrator or agents are spoken to again. It is a record beside the run's status, not a new status, and it never sends or cancels anything. Only hosted runners offer it (feature `run.snapshot`), and the control plane names agents, never paths. A backend is hibernated only if it declares restorable session files; otherwise the run keeps its sandbox unless the organisation chose to restart such agents.

