# Credentials and secrets

Hosted agents (in a sandbox) cannot use a person's login. They use a key or a cloud credential that your organisation holds. This page is about where those are kept and how agents get them. For which provider accepts what, see [Providers and subscriptions](../providers.md).

## How an agent signs in

Each backend can sign in in more than one way. The ways are called **credential modes**:

| Mode | Meaning |
|---|---|
| `subscriptionLogin` | The login of the person on the machine where the agent runs. Used on a person's own machine only |
| `apiKey` | A provider API key |
| `cloudCredential` | A cloud account's own credentials, such as Application Default Credentials for Google or an AWS account for Bedrock |

An agent states its mode with `authMode`. When it does not, the backend's own default is meant. For `a2a-claude`, `a2a-codex`, `a2a-copilot` and `a2a-opencode` that default is `subscriptionLogin`. For `a2a-antigravity` it is `apiKey`. The [backend pages](../reference/backends/index.md) list each backend's modes and variables.

::: tip Set the mode on every agent you place hosted
Krama refuses to start an agent in a hosted sandbox when its mode is `subscriptionLogin`, stated or by default, or when its backend declares no modes. The message names the agent and what to configure. Set `authMode: apiKey` (or `cloudCredential`) on it.
:::

## Give an agent a key

In the pack, name the mode and bind the variable the backend reads to a secret **reference**:

```yaml
agents:
  lead:
    authMode: "apiKey"
    secrets: { ANTHROPIC_API_KEY: "ANTHROPIC_API_KEY" }
```

The value never goes in a pack, a config file, an environment of a pod or an image. A hosted runner asks the control plane for the value for that one agent process and forgets it afterwards. Values are masked in everything Krama records.

## The secret store

Under **Manage**, **Credentials**, an administrator adds, replaces and removes keys.

- **Add a key.** Choose what it is for. For a coding agent, Krama fills in the variable name. For anything else, such as a tool's token, choose **Something else** and enter the name exactly as the pack has it. Paste the value and save. Krama says "Hosted agents can use it from now on".
- **A key is write-only.** It is stored encrypted and cannot be read back, only replaced. Under **Details**, **Check** says whether a key is held. It does not check that the provider accepts it.
- **Operators** can see the names of keys and when each was last used. Administrators change them.
- **Where keys are kept.** The default is **Krama (encrypted)**: AES-256-GCM under a key derived for your organisation from the deployment's identity key, bound to the organisation and the secret's name. Or choose **Vault**: HashiCorp Vault KV v2, reached over https (**Vault address**, **Token**, **Mount**, **Path**, optional **Namespace**). Keys already stored stay where they are until you replace them.

Every use sets "last used" and is recorded on the audit record by name, never by value.

The same operations are over HTTP: `GET /secrets`, `POST /secrets`, `PUT /secrets/{name}`, `DELETE /secrets/{name}` and `POST /secrets/{name}/test`.

## The built-in organisation and the environment

The built-in organisation also reads secrets from the server's environment first. A variable `KRAMA_SECRET_<NAME>` provides the secret `<name>`. The name is upper-cased with dashes written as underscores. So `KRAMA_SECRET_ANTHROPIC_MAIN` is the secret `anthropic-main`. On Kubernetes, put them in a Secret and pass it with `envFromSecrets`.

## Calls to Vault

Krama's calls to Vault go through the same address guard as identity providers. If Vault is on a private network, add its host to `integrations.privateNetwork.secrets`. See [The policy file](./policy.md#integrations).
