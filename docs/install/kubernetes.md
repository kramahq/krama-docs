# Install on Kubernetes, with sandboxed runners

This route runs the Krama server in a cluster and gives every hosted run a sandbox of its own, in a namespace per organisation. Use it for a shared installation.

::: warning Early alpha
The Kubernetes provisioner is new. The repository's [runbook](https://github.com/kramahq/krama/blob/main/deploy/kubernetes/RUNBOOK.md) lists its checks, its limits and the first run on a small cluster. Read it before you rely on this route.
:::

## What you need

- Kubernetes 1.30 or newer. The chart's admission policy uses `ValidatingAdmissionPolicy`.
- Helm 3.
- A sandbox runtime on the nodes that will run sandboxes. The default is gVisor (`runsc`), through a `RuntimeClass` named `gvisor`. `kata` also works. A setting of `none` runs sandboxes with the cluster's default runtime and is for a throwaway test only.
- A Postgres database if you run more than one replica. See [Several replicas](../admin/replicas.md).
- The two images, `ghcr.io/kramahq/server` and `ghcr.io/kramahq/runner`, at a version you pin. Versioned images are not published yet: use a commit-tagged build of the server image, and build the runner image yourself. See [Build the images](#build-the-images).

## How it fits together

- The **server image** holds the control plane and the web app. It holds no agents.
- When the first agent of a hosted run is placed, the server creates the organisation's namespace (once), then one sandbox pod from the **runner image**. The namespace has a resource quota, a limit range and a default-deny network policy that allows DNS, the control plane and what you name. The cloud metadata address is always blocked.
- The runner in the pod dials the server with a one-time join token, runs the run's agents, and goes away when the run ends. The token lives in a Secret that the pod mounts as a file. It is never in a label, an annotation, the pod's environment or a log.
- Pods run as non-root, with a read-only root file system, no service-account token and resource limits.

Only an agent with an API key or a cloud credential can run in a sandbox. A subscription login never does. See [Providers and subscriptions](../providers.md).

## Install the chart

The Helm chart has its own repository, [`kramahq/krama-helm`](https://github.com/kramahq/krama-helm). Its README lists every value and what the chart creates.

```
git clone https://github.com/kramahq/krama-helm
helm install krama krama-helm/charts/krama -n krama-system --create-namespace \
  --set image.repository=ghcr.io/kramahq/server --set image.tag=<version> \
  --set provisioner.runnerImage=ghcr.io/kramahq/runner:<version> \
  --set 'envFromSecrets={krama-keys}'
```

`krama-keys` is a Secret you made. Each key in it becomes an environment variable. For an API key the name is `KRAMA_SECRET_<NAME>`. See [Credentials and secrets](../admin/credentials.md).

Reach the server from your machine:

```
kubectl -n krama-system port-forward svc/krama 4747:4747
```

Then read the access token from the pod and open `http://localhost:4747`.

### The values you will change

The chart's `values.yaml` documents every option. These are the ones most installations set.

| Value | Meaning |
|---|---|
| `provisioner.runnerImage` | The runner image. Required. Pin a version or a digest |
| `provisioner.runtimeClassName` | `gvisor` (default), `kata`, or `none` for a test |
| `provisioner.mode` | `pod` (default, one Pod per run) or `agent-sandbox` (needs the agent-sandbox controller and its CRDs; allows warm pools) |
| `provisioner.egress.internetPorts` | Ports sandboxes may reach on the public internet. Default `443`. Never the private ranges |
| `provisioner.egress.cidrs`, `provisioner.egress.hosts` | Extra addresses and hosts sandboxes may reach |
| `provisioner.nodeSelector`, `provisioner.tolerations` | Put sandboxes on a dedicated node pool |
| `publicUrl` | The address people and sandboxes use to reach the server. Needed for sign-in and the runner installers |
| `persistence.size`, `persistence.storageClass`, `persistence.existingClaim` | The volume for `/data` |
| `databaseUrl.existingSecret` | A Secret with the Postgres connection string. Without it, the embedded database is used |
| `identityKey.existingSecret` | A Secret with the identity key. See [Several replicas](../admin/replicas.md) |
| `replicaCount` | More than one replica needs Postgres, one identity key, one access token, and object storage or a volume every pod can write. See [Several replicas](../admin/replicas.md) |
| `objectStore.type` | `s3` or `azure`: keep files in object storage. Needs a server version that supports it. See [Use object storage](../guides/object-storage.md) |
| `accessToken.existingSecret` | A Secret with the access token, the same for every replica |
| `metrics.enabled` | Prometheus metrics at `/metrics`. Needs a token Secret |
| `rbac.scope` | `perNamespace` (default, least privilege) or `cluster` (simpler, for a throwaway cluster only) |

The settings that each sandbox gets (CPU, memory, processes, lifetime), the warm pools and the autoscaler are in [Hosted sandboxes and placement](../admin/sandboxes.md).

## Check it

Start a run that is placed hosted. Then:

```
kubectl get ns -l krama.dev/managed=true
kubectl -n <that namespace> get resourcequota,limitrange,networkpolicy,pods,secrets
```

You should see one namespace for the organisation, a quota, a limit range, three network policies and one pod. The pod and its Secret go when the run ends. The runbook's table maps each symptom (`ImagePullBackOff`, `Unschedulable`, `exceeded quota`) to what to look at.

## Build the images

You need Docker with buildx, or Podman 4.1 or newer. From a checkout of the krama repository:

```
node deploy/images/scripts/build-images.mjs --image runner --tag <version> --platform linux/amd64 --load
node deploy/images/scripts/build-images.mjs --image server --tag <version> --platform linux/amd64 --load
```

Use `--platform linux/arm64` for an arm64 node. `--dry-run` prints the commands. Nothing is pushed unless you pass `--push`.

The runner image has `a2a-claude` and `a2a-codex`. `a2a-copilot` and `a2a-opencode` can be added with `--extra-wrappers`. `a2a-antigravity` needs Python and is not in the runner image.

## Docker instead of Kubernetes

On one machine you can give each hosted run a container instead of a pod. Start the server with `--provisioner docker`. The server needs access to the Docker socket, which is root on that host. Use rootless Podman, a socket proxy or the Kubernetes provisioner for anything beyond one trusted machine. The settings are in [Hosted sandboxes and placement](../admin/sandboxes.md#docker).
