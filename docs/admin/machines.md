# Machines and runner updates

A **machine** is a computer that a person has attached to your organisation so that agents can run on it. The software on it is the **runner**. A runner dials out to the server. Nothing reaches into the machine. How a person attaches one is in [Connect your own machine](../guides/connect-your-machine.md). This page is for the administrator.

Open **Manage**, **Machines**. Administrators see every machine in the organisation. Everyone else sees their own.

## What you can do

- **See** each machine: name, owner, operating system, whether it is connected, its version and update state, and the backends it found with the version of each provider tool. The page warns when a tool is too old for a pack.
- **Rename** a machine.
- **Revoke** a machine. This closes its link at once, on every replica. The machine can no longer attach. Revoked machines are listed under **Revoked machines**.
- **Choose who may attach.** Under **Who can connect machines**, set the lowest role that may approve a machine. The default is operator.

Attach, token failures, key rotation and revocation are on the organisation's audit record.

## Machines with no browser

Under **Unattended machines**, choose **Allow enrolment tokens**. Then **A machine with no browser** makes a one-time token that lasts one hour. The page shows the enrolment command to run on the machine. Revoke a token that was not used.

## How a machine proves who it is

Krama is the OAuth authorization server for its runners. A runner generates its own key, kept on its computer, and registers the public half only after an approved sign-in or with an enrolment token. It then gets 15-minute access tokens bound to that key. The runner's key never leaves the machine. Runners are principals of the organisation, owned by the person who attached them.

The server needs `--public-url` for this to work and a stable identity key. See [Sign-in with OIDC](./sign-in.md) and [Several replicas](./replicas.md#the-identity-key).

## Updates

Under **Updates and rollout**:

| Setting | Meaning |
|---|---|
| How machines update | **By themselves**, **After an administrator approves**, or **Keep on one version** (**Version to keep**) |
| Channel | **Stable** or beta |

Platform administrators also set the **Minimum version**, the **Recommended** versions, and the percentage of machines that get the recommended version now (a staged rollout). They can **Stop rollout** and **Resume rollout**. A machine below the minimum gets no work until it updates. A machine never moves to an older version.

How a runner updates itself:

- The server tells it which version to use. The runner builds the release address itself from a fixed host.
- It checks the signature of the release manifest against a key built into the program, and the SHA-256 of the file.
- It stops taking new runs, lets active runs finish for up to ten minutes, and restarts.
- A small launcher starts the current version. If the new one does not connect and pass its health check within two minutes, the launcher goes back to the previous version.

The runner installers come from your own server (`GET /install.sh`, `GET /install.ps1`). They need `--public-url`. They download the runner from `--runner-release-url` (https only), which defaults to the project's releases. Point it at your own mirror if people cannot reach the project's.

## When a machine is away

A runner that goes away is a normal state. Steps on it show as waiting and carry on when it is back. Each organisation has a **grace period**: 15 minutes by default, and 2 hours for a machine that takes unattended runs. After it, the run is paused with the reason, the owner is told, and a person resumes it once the machine is back.

If a network blocks WebSockets, a runner falls back to polling over HTTPS. The machines list shows "reaching Krama through the fallback" with the reason.

## Limits

An organisation's [quota](./quotas.md) `runners` sets how many machines may be connected. A machine over it is turned away.
