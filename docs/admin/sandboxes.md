# Hosted sandboxes and placement

A **hosted sandbox** is a container or pod that Krama creates for a run, from the runner image. The run's agents start in it and it goes when the run ends. **Placement** decides where each agent of a run runs: on a person's machine, in a hosted sandbox, or on the server itself.

For installation steps see [Kubernetes and sandboxes](../install/kubernetes.md). For the idea, see [Runners and placement](../concepts/runners-and-placement.md).

## Placement rules

Placement is decided per agent. A run can ask for a place for the whole run, for the orchestrator, or for each agent. A pack can state its own default. Each target is `auto`, `hosted`, a named runner, or runner labels. The run records where each agent runs and why. In the web app, **New run**, **Run on** offers **Automatic** (recommended), **My laptop** and **Hosted**. Administrators can open **Choose per agent**. A run's details show where each agent runs and why, and administrators also see every place that was considered.

The rules Krama applies:

- An agent whose credential mode is `subscriptionLogin` is **never** placed hosted. It runs on its owner's machine. The placement is refused if no such machine is connected, and the message says so. See [Providers and subscriptions](../providers.md).
- A runner that belongs to another person, that lacks the agent's backend (installed and signed in), or that is disconnected is not used.
- `auto` prefers the owner's machine for an agent that uses a subscription login, and a hosted sandbox for an agent that has an organisation credential, only when `--hosted-auto` (`KRAMA_HOSTED_AUTO`) is on.
- Agents that call each other directly stay on one runner. If no runner can take them all, they are placed apart and the placement reasons say which calls are relayed through the control plane. If that is not possible, the run is refused and names the agents.
- A run started by a schedule, webhook or event whose machine is offline is created unplaced, not refused.

## The provisioners

| Setting | Meaning |
|---|---|
| `--provisioner` / `KRAMA_PROVISIONER` | `inprocess` (default: agents run on the server itself), `docker` or `kubernetes` |
| `--runner-image` / `KRAMA_RUNNER_IMAGE` | The runner image. Pin a version or a digest |
| `--runner-control-url` / `KRAMA_RUNNER_CONTROL_URL` | Where a sandbox dials the server. Default: the public URL, or `host.docker.internal:<port>`, with `/api/v1/runners/connect` |
| `--hosted-packs` / `KRAMA_HOSTED_PACKS` | `*` or pack IDs whose agents are all hosted. **Deprecated.** Prefer `placement` in the pack or on the run |
| `--hosted-auto` / `KRAMA_HOSTED_AUTO` | Let automatic placement host an agent that has an organisation credential. Default off |
| `KRAMA_SANDBOX_CPUS`, `_MEMORY_MB`, `_PIDS`, `_LIFETIME_SEC` | Defaults per sandbox: 1 CPU, 2048 MiB, 512 processes, 6 hours. Ceilings: 4, 8192, 2048, 24 hours |

Use `wss://` for the control URL anywhere beyond one trusted machine. The join token works once and is only in the container's environment, in a Secret mounted as a file on Kubernetes.

## Docker

```
docker run -d --name krama -p 4747:4747 -v krama-data:/data \
  -v /var/run/docker.sock:/var/run/docker.sock --group-add "$(stat -c %g /var/run/docker.sock)" \
  -e KRAMA_PROVISIONER=docker \
  -e KRAMA_RUNNER_IMAGE=ghcr.io/kramahq/runner:<version> \
  -e KRAMA_RUNNER_CONTROL_URL=ws://host.docker.internal:4747/api/v1/runners/connect \
  --add-host host.docker.internal:host-gateway \
  ghcr.io/kramahq/server:<version>
```

| Setting | Meaning |
|---|---|
| `--docker-host` / `KRAMA_DOCKER_HOST` (or `DOCKER_HOST`) | `unix:///var/run/docker.sock`, `npipe:////./pipe/docker_engine`, `tcp://host:2375` or a Podman socket |
| `KRAMA_DOCKER_NETWORK`, `KRAMA_DOCKER_OWNER` | The sandbox network (default `krama-sandbox`) and the owner label that keeps two servers on one daemon apart |
| `KRAMA_DOCKER_RUNTIME` | A stronger isolation runtime, `runsc` (gVisor) or `kata` |
| `KRAMA_DOCKER_PULL`, `KRAMA_SANDBOX_WORKSPACE` | `missing` (default), `never` or `always`; `volume` (default) or `tmpfs` |

A sandbox container is not privileged. It drops all capabilities, sets `no-new-privileges`, runs as user `10001` with a read-only root, publishes no ports, mounts nothing from the host, and sits on a private network with traffic between sandboxes switched off. At start the server removes sandboxes an earlier server left behind.

Docker cannot filter a container's outgoing traffic. Sandboxes can reach the internet, the control plane and the host's other services. Close that at the host firewall, and never let sandboxes reach the cloud metadata address. Giving the server the Docker socket gives it root on that host.

## Kubernetes

`--provisioner kubernetes` makes one sandbox per hosted run in a namespace per organisation. The settings are in the Helm chart's `values.yaml` (see [Kubernetes and sandboxes](../install/kubernetes.md)). Equivalent flags and variables for a server outside the chart:

| Setting | Meaning |
|---|---|
| `--kubeconfig` / `KRAMA_K8S_KUBECONFIG`, `KRAMA_K8S_CONTEXT` | The cluster. In a pod with none named, the pod's service account is used |
| `--k8s-mode` / `KRAMA_K8S_MODE` | `pod` (default) or `agent-sandbox` |
| `KRAMA_K8S_RUNTIME_CLASS` | `gvisor` (default), `kata` or `none` (a smoke test only) |
| `KRAMA_K8S_CONTROL_CIDRS` | Addresses the sandbox network policy allows for the control link |
| `KRAMA_K8S_EGRESS`, `KRAMA_K8S_EGRESS_HOSTS` | Extra addresses and hosts sandboxes may reach |
| `KRAMA_K8S_EGRESS_INTERNET_PORTS` | Ports open to the public internet. Never the private ranges or `169.254.0.0/16` |
| `KRAMA_K8S_WARM_POOL`, `KRAMA_K8S_DEFAULT_CONCURRENT_RUNS` | Warm sandboxes per organisation (`agent-sandbox` only, default 0); sandboxes an organisation may hold when its quota sets none (default 10) |
| `KRAMA_K8S_NAMESPACE_PREFIX`, `KRAMA_K8S_OWNER` | Namespaces are `<prefix>-<org>-<hash>`; the owner label keeps two servers apart |
| `KRAMA_K8S_NODE_SELECTOR`, `KRAMA_K8S_TOLERATIONS`, `KRAMA_K8S_PULL_SECRETS`, `KRAMA_K8S_IMAGE_PULL_POLICY` | Node pool and image settings |

An organisation's `concurrentRuns` quota sets how many sandboxes its namespace may hold.

### Sandbox classes, warm pools, autoscaling and the dense tier

- A **sandbox class** is a named set of resources (`name:cpus:memoryMb[:workspaceMb]`) that an organisation's sandboxes get when a run asks for nothing. A platform administrator gives an organisation one. Under **Manage**, **Usage & limits**, an administrator can see **Sandbox class**, **Active sandboxes**, **Warm sandboxes** and **Runs waiting for a slot**.
- A **warm pool** keeps sandboxes ready for an organisation so runs start faster. Pools are per organisation and never shared. They need `agent-sandbox` mode. The pool autoscaler sizes each pool from recent starts and the concurrent-runs quota, grows at once, and shrinks only after demand has stayed low. Krama owns no nodes. Sandbox pods carry priority classes, a node selector, tolerations and annotations that the cluster autoscaler or Karpenter read, so nodes scale without Krama.
- The **dense tier** is optional and off by default. An administrator can choose **Start runs faster in a shared sandbox**: the organisation's runs share one long-lived sandbox of its own, as separate processes and workspaces. It trades isolation between the organisation's own runs for start-up time. It never holds another organisation's run. When full, a run gets a sandbox of its own. Choose **Give each run its own sandbox** to go back.
- Metrics at `GET /metrics` (`KRAMA_METRICS=1`) cover queue length, warm, active and pending sandboxes, and time to a sandbox. Beyond loopback, set `KRAMA_METRICS_TOKEN` as the scraper's bearer token.

The runbook in the repository has the autoscaler and Karpenter details.

## Hibernation

Hibernation lets a hosted run that waits (for a decision, a sleep, a pause or a block) give its sandbox back.

By default (`nonResumable: "keep"`) a waiting run keeps its sandbox, so its agents keep their conversation. Set `nonResumable` to `"restart"` to release the sandbox instead. Once a run has waited longer than the threshold, Krama saves its workspaces and releases the sandbox. The run keeps its status, and the run page says "Paused to save resources while it waits for you". When the run carries on, a new sandbox is filled from the snapshot first. The agents start afresh and are told so.

```json
{
  "hibernation": {
    "enabled": true,
    "afterMinutes": 30,
    "nonResumable": "keep",
    "maxSnapshotMb": 2048,
    "orgs": { "org_example": { "afterMinutes": 10 } }
  }
}
```

- Nothing is sent to an agent twice. A run is never hibernated under a turn, an open step or a message whose delivery is unknown.
- The agent wrappers keep the link between a conversation and its session in memory. That is why `keep` holds on to the sandbox, and why the agents start afresh after `restart`.
- Snapshots are kept under the server's home. They are not encrypted by the server, so put the volume on encrypted storage if you need that.

## The pack sandbox setting

Separately from where agents run, each pack has a sandbox setting that confines agents to their workspace. See [Install and update packs](../guides/packs.md#the-sandbox-setting).
