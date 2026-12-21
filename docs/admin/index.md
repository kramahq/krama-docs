# Administrator guides

These pages are for the person who runs a Krama installation: who can sign in, what agents may use, where they run, and what the organisation can spend. For a person who only does work, see the [user guides](../guides/getting-started.md).

Most settings are in one of three places:

- **The web app**, in **Manage** and **Library**. You need the administrator role. See [Organisations and people](./people.md).
- **The server's command line and environment.** See the [command line reference](../guides/cli.md) and [Environment variables](../reference/environment.md).
- **The policy file**, `<home>/policy.json`. See [The policy file](./policy.md).

| I want to | Read |
|---|---|
| Add people and set roles | [Organisations and people](./people.md) |
| Let people sign in with our identity provider | [Sign-in with OIDC](./sign-in.md) |
| Give hosted agents an API key | [Credentials and secrets](./credentials.md) |
| Decide which tools agents may have | [Tool catalogue](./tools.md) |
| Decide which agents are available, keep what people build in git | [Agent catalogue and git home](./agents.md) |
| Let people attach their own computers | [Machines and runner updates](./machines.md) |
| Run agents in isolated sandboxes | [Hosted sandboxes and placement](./sandboxes.md) |
| Limit what an organisation uses | [Quotas](./quotas.md) |
| Export the record and prove it is intact | [Audit export and verify](./audit.md) |
| Reach agents that Krama did not start | [External A2A agents](./external-agents.md) |
| Run more than one server | [Several replicas](./replicas.md) |
| Know what happens when the server stops | [Crash recovery](../guides/crash-recovery.md) |

## Two kinds of administrator

- An **organisation administrator** holds the `admin` role in an organisation. They manage that organisation's people, credentials, tools, packs and machines.
- A **platform administrator** looks after the deployment. The local token is one. Others are named in `platformAdmins` in the policy file, or in `KRAMA_PLATFORM_ADMINS`. Only they can change an organisation's [quotas](./quotas.md) and sandbox classes.
