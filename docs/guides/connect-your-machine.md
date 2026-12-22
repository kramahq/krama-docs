# Connect your own machine

A runner lets Krama's agents work on your own computer, with your files and your logins, while the Krama server runs somewhere else. The runner dials out to the server. Nothing needs to reach into your machine.

Use this when you want a **subscription login** (for example GitHub Copilot or OpenAI Codex) to be used on your own machine, or when the work needs your local files. See [Providers and subscriptions](../providers.md).

## What you need

- A Krama server that your computer can reach, with its public address set (`--public-url`) so it can hand out the installer.
- Permission to attach a machine. By default that is the **operator** role or higher. An administrator can change it under **Machines**, **Who can connect machines**.
- The agent tools your packs use, installed and signed in on this computer. The runner does not ask you to sign in to them.

## Install the runner and attach

Open **Machines** and choose **Connect a machine**. The page shows one command for your system. Run it in a terminal on the machine.

<Shot name="machines" w="1668" h="1040" alt="The Machines page. It lists three machines with their status, operating system and version, and has an amber Connect a machine button at the top right." caption="The Machines page, with the Connect a machine button at the top right. Sample data." />

macOS and Linux:

```
curl -fsSL https://your-krama-server/install.sh | sh
```

Windows (PowerShell):

```
irm https://your-krama-server/install.ps1 | iex
```

The script is served by your own server. It does four things:

1. Works out your system (Linux or macOS on x64 or arm64, or Windows).
2. Downloads one file, the runner, and checks its SHA-256 against the published list and the list's signature against the Krama release key.
3. Puts it in your own folder, with no administrator rights: `~/.krama/bin` on macOS and Linux, `%LOCALAPPDATA%\Krama\bin` on Windows. On Windows it adds that folder to your user `PATH`.
4. Runs `krama runner connect`.

You can read the script first. It is the file at `/install.sh` or `/install.ps1` on your server.

## Sign in

`krama runner connect` asks you to sign in with your browser. Nothing secret is typed or shown in the terminal. The browser asks "Attach this computer to this organisation?" Confirm. Krama gives the computer its own key, kept on the computer, and the computer shows up under **Machines**.

If the computer has no browser, use a code on another device:

```
krama runner connect --server https://your-krama-server --device
```

An administrator can also make a one-time **enrolment token** for an unattended machine (under **Machines**, **A machine with no browser**, after allowing enrolment tokens):

```
krama runner connect --server https://your-krama-server --enroll <token>
```

Set `KRAMA_ENROLL` instead of passing the token, so it stays out of the process list.

### Questions it asks

Connect asks three questions about this computer. Only you can answer them. Add `--yes` to take the defaults, or answer them with flags.

| Question | Flag | Default |
|---|---|---|
| Run agents here when nobody is at the computer (scheduled runs)? | `--allow-unattended` or `--no-allow-unattended` | No |
| Which folders may agents work in? | `--folder <path>` (repeat for several) | Your home folder |
| Keep this computer awake while a run is in progress? | `--keep-awake` or `--no-keep-awake` | Yes |

Run connect again later to change the answers. Other flags: `--name` names the computer, `--org` picks an organisation if you belong to several, `--no-start` attaches without starting the runner, and `--force` attaches again.

### Behind a company proxy

```
krama runner connect --server https://your-krama-server --proxy http://proxy.corp.example:3128 --ca-file ./company-ca.pem
```

`HTTPS_PROXY` in the environment works too. If your network blocks WebSockets, the runner falls back to polling over HTTPS and `krama runner status` says so.

## Start, stop and check

The runner starts when you sign in to your computer. Control it with:

| Command | What it does |
|---|---|
| `krama runner status` | Says whether the computer is attached and the runner is running. Add `--verbose` for the details an administrator needs |
| `krama runner start` | Runs the runner in this terminal and restarts it if it stops |
| `krama runner pending` | Shows what waits for your approval |
| `krama runner approve <code>` | Allows something to run here |
| `krama runner deny <code>` | Refuses it |
| `krama runner logout` | Detaches this computer: stops the runner, forgets its key |
| `krama runner uninstall` | Removes the runner, its settings, policy and logs |

`logout` and `uninstall` do not remove the computer from your organisation. Remove it under **Machines** as well.

If your computer sleeps or goes offline, the runs on it wait instead of failing and carry on when it is back. A run is paused if the computer stays away longer than the organisation's grace period (15 minutes by default, 2 hours for a computer that takes unattended runs).

## Approve what runs here

Your computer decides what may run on it. The Krama server cannot change that decision. The policy lives in a file on your computer, `runner.yaml`, in the runner's folder (`~/.krama/runner` on macOS and Linux, `%LOCALAPPDATA%\Krama\runner` on Windows).

The first time a pack's agent wants to start on your computer, the runner holds it and the run page says "Waiting for your approval on `<machine>`" with a command such as `krama runner approve 7KQ-2PD`. To see what it asks for, and then decide:

```
krama runner pending
krama runner pending --verbose
krama runner approve 7KQ-2PD
```

`--verbose` shows the digest, the source and everything the agent asks for. Approval is for that exact bundle. A changed agent needs approval again. You can trust a source in the policy to skip the question for what comes from it.

`runner.yaml` is created with comments for every setting. All are optional.

| Setting | Meaning |
|---|---|
| `backends` | Which agent backends this machine may start |
| `workspaceRoots` | Folders agents may work in |
| `mcpServers` | MCP servers agents may use |
| `acceptUnattended` | Take runs nobody started at this computer (scheduled and webhook runs). Default `false`. Even when `true`, only agents you approved run unattended |
| `allowUnsandboxed` | Allow an agent to run without the sandbox when a pack asks for that. Default `false` |
| `trustedSources` | Sources whose agents run without asking |
| `uploads.maxFileBytes` | Larger files are never sent whole, only their name and hash. Default 1 MiB |
| `keepAwake` | `while-running` (default), `always` or `never` |
| `keepAwakeOnlyOnMains` | Keep awake only on mains power. Default `false` |

The runner reads changes without a restart. A mistake in the file stops agents from starting until you fix it. It never silently allows more.

## Unattended runs

A scheduled run or a webhook can start work when you are not at the computer. By default your computer refuses it. To accept, answer yes to the first question when you connect, or set `acceptUnattended: true`. Even then, only agents you already approved run, and the computer must be on. A schedule can choose what to do when the computer is offline. See [Schedules and triggers](./schedules-and-triggers.md).

## Updates

The runner updates itself when your organisation's setting allows. It checks the signature of each release and goes back to the previous version if the new one does not connect and pass a health check within two minutes. A run in progress is allowed to finish, up to ten minutes, before the runner restarts. See [Machines and runner updates](../admin/machines.md).
