# Install Krama

Krama is early alpha. There are four ways to run it. Pick the one that fits what you are doing, then follow its page.

<!-- NPM-PLACEHOLDER: not published yet; remove this note at first release -->
Not on npm yet. Until the first release, install from a checkout.

| Route | Use it when | Needs |
|---|---|---|
| [`npx kramahq`](./npx.md) | You want to try Krama on your own machine | Node.js 24 or newer; the agent tools your pack uses |
| [From a checkout](./checkout.md) | You want the web app today, or you want to change Krama | Node.js 24 or newer, pnpm, git |
| [One container](./container.md) | A test instance or a small team; everything in one image | Docker or Podman |
| [Kubernetes](./kubernetes.md) | A shared installation where every run gets its own sandbox | A Kubernetes 1.30+ cluster, Helm, a sandbox runtime such as gVisor |

All four keep Krama's data in an embedded database by default. To use your own Postgres, see [Use Postgres](../guides/postgres.md). When a new version comes out, see [Upgrading](./upgrading.md).

## What you need on every route

- **A pack.** A pack is a folder with a `krama-pack.yaml` that names an orchestrator and the agents it can call. Official packs are listed in the web app under **Packs**. See [Packs and agents](../concepts/packs-and-agents.md).
- **The coding agents your pack uses**, installed and signed in on the machine where they will run. Each [backend page](../reference/backends/index.md) lists its install command. Read [Providers and subscriptions](../providers.md) before you decide how each agent signs in.

## Requirements by route

| | `npx` | Checkout | Container | Kubernetes |
|---|---|---|---|---|
| Node.js 24 or newer | yes | yes | no (in the image) | no (in the images) |
| pnpm | no | yes | no | no |
| git | yes, for packs from git | yes | no (in the image) | no (in the images) |
| Agent wrappers (`a2a-claude` and others) | install the ones you use | install the ones you use | all five in the image | `a2a-claude` and `a2a-codex` in the runner image |
| Docker or Podman | no | no | yes | no |
| Kubernetes and Helm | no | no | no | yes |

Windows, macOS and Linux are supported for the command line and for a runner on a person's machine. The container images are Linux (amd64 and arm64).
