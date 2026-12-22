# Runners and placement

Krama never starts an agent process itself. A **runner** does, and the runner connects **out** to the server over one secure WebSocket. A computer that runs agents never needs to accept an inbound connection.

A runner starts, supervises and stops agent processes, stands between them and the control plane (it gives each agent a local address for Krama's tools, the event sink and artifacts, and forwards them), and keeps events if the server is briefly unreachable.

## Three places

| Place | Runner | Credentials the agents use |
|---|---|---|
| This server (a local install) | Built into the server process | Whatever the person who runs the server has |
| A person's machine | `krama runner`, installed and attached by the person | The person's own logins, subscriptions and local secrets. They never leave the machine |
| A hosted sandbox | The same runner in a container or pod that Krama creates for the run | An API key or cloud credential that the organisation gave. Never a subscription login |

## Placement

**Placement** decides, for each agent of a run, which place it runs in. You can leave it on **Automatic**, choose **My laptop** or **Hosted**, or, as an administrator, choose per agent. The run records where each agent runs and why.

Krama refuses a placement that would break a rule: a subscription login is never used hosted, a runner of another person is never used, and a runner without the backend installed and signed in is not used. See [Hosted sandboxes and placement](../admin/sandboxes.md#placement-rules).

## The machine decides what runs on it

A runner on a person's machine has a local policy file that the server cannot read into a different value or change. It runs a bundle only after its digest was approved on the machine, or its source is trusted in the policy. A run that nobody started at the machine, such as a scheduled run, is refused unless the policy accepts it. See [Connect your own machine](../guides/connect-your-machine.md#approve-what-runs-here).

## A runner that goes away

A disconnected runner is a normal state. Steps wait and carry on when it is back. Past a grace period the run is paused and its owner told.

## Hibernation

A hosted run that waits long for a person can give its sandbox back. See [Hosted sandboxes and placement](../admin/sandboxes.md#hibernation).

The decision is recorded in [ADR-0035](../../adr/0035-agents-run-under-runners-that-dial-out.md).
