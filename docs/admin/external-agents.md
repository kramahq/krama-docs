# External A2A agents

A pack can list an agent that Krama does not start: one that you or someone else runs and serves at an address, through the A2A protocol. This page is for the person who runs the server. To add such an agent to a team, see [Bring your own agent](../guides/bring-your-own-agent.md).

## How it is reached

The agent that lists it under `subAgents` calls it, from the machine where that agent runs. That is the server for a local install, a person's computer, or a hosted sandbox. The address must be reachable from there.

- The pack names the address of the agent card, `agentCardUrl`. The card and the agent answer at the same origin: the same scheme, host and port.
- The call is made in native delegation, which is how a pack's team works. See [Delegation modes](../concepts/delegation.md).

## What you review at install

The install review lists the host of each outside agent's card under **Sources and external hosts**, with the agent it belongs to. An address with plain `http` is marked **High risk**. The pack installs once an administrator has allowed every entry.

To limit which hosts agents can reach from a machine, use that machine's network: its firewall, its proxy, or the network policy of a [hosted sandbox](./sandboxes.md#kubernetes).

## How the call signs in

The pack sets it, under `external.auth`:

| `mode` | What is sent |
|---|---|
| `none` | Nothing. This is the default |
| `bearer` | `token`, as a bearer token |
| `api_key` | `token`, in a header. `headerName` names the header, `X-API-Key` if you leave it out |

`token` is always a `${VAR}` reference, bound to the name of a secret under the agent's `secrets`. `krama pack validate` refuses a token written into the pack. Each installation holds its own value. See [Credentials and secrets](./credentials.md).

## Limits

- An outside agent cannot be the orchestrator, and it cannot call other agents through the pack.
- Krama does not start, stop or sandbox it.
