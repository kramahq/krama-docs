# Install and update packs

A pack is a versioned team of agents. You install it from git, at a commit you can see, and you allow what it asks for before anything is installed. This page is for the person who installs, updates or rolls back a pack. The page on [packs and agents from git](./git-library.md) has the same flows in more detail.

## Who can do what

| Role | May |
|---|---|
| Viewer | Browse packs |
| Requester, approver | Also start runs |
| Author, operator | Also **preview** a source |
| Administrator | **Install**, update, roll back, disable and remove |

The server enforces these roles as well as the web app.

## Official packs

Krama ships knowing one source of official packs: the [`krama-packs`](https://github.com/kramahq/krama-packs) repository at a commit the release was built against. Each pack in it is listed under **Packs**, marked **Official**, and installs in the same way as any other pack, with the same preview and consent. An administrator can point Krama at a fork or turn this off. See [The policy file](../admin/policy.md#official-source).

## Install a pack from git

1. Open **Packs** and choose **Add a pack from Git**.
2. Enter the **Repository**, a **Git ref** (a tag, a branch or a full commit) and the **Path** of the pack inside the repository.
3. Choose **Preview**. Krama fetches the source with the server's own git configuration and shows:
   - the **Pinned commit** the ref resolved to,
   - whether the source is trusted, verified or unverified,
   - **Validation** results,
   - the team, **Declared access** (filesystem, network hosts, MCP servers, secret references) and **Capabilities and tools**,
   - **Secret availability**,
   - a **Review expires** time.
4. Allow each permission the pack requests. **Install** stays unavailable until every request is allowed, the preview is valid and compatible, and the review has not expired. A declined request prevents the install.
5. Choose **Install**. The page shows "Pack installed". You can start a run with it now.

If you change the source or the review expires, preview again. Consent applies to the version you reviewed, not to a later one.

<Shot name="consent" w="1452" h="1160" alt="The Review access panel for a pack. It says 2 of 6 permissions are allowed, with an Allow all button, and lists tools such as mcp-atlassian and sonarqube with a checkbox, a risk level and the agent that asked for each." caption="Review access for a pack. Each permission has its own checkbox, a risk level and the agent that asked for it. Sample data." />

Installing a pack does not start any agent. It does not check that the agent's wrapper is installed and signed in. See [Providers and subscriptions](../providers.md).

## Check a pack before you install it

On the command line, `krama pack validate ./my-pack` checks the pack's graph, each agent's configuration, files, secrets and variables against the backends Krama knows. Add `--online` to also fetch the agents the pack takes from git at their pinned commits.

## Update a pack

1. Open the installed pack and choose **Check for updates**.
2. Pick the ref and **Preview** it. Krama compares it with the installed version under **What changes**, and lists any new permissions.
3. Choose **Apply reviewed update**. Permissions that did not change stay allowed. New ones need your consent.

An installed official pack shows **Update available** when the release's pinned commit is newer.

## Roll back

Open the pack's **Version history**. It lists installed revisions, newest first. Choose **Restore** and confirm. The earlier revision and the consent you gave for it come back. A cached revision can be restored even when its repository is unreachable.

## Disable, enable and remove

**Disable pack** stops new runs from using it, and you can enable it again. **Remove** asks you to confirm. Krama can refuse a removal or a change while active runs still use the pack, and says why.

## A pack's sandbox setting

Each pack has a sandbox setting: `auto` (the default), `on` or `off`. An administrator changes it on the pack's page, or with `krama sandbox <pack> off`. `auto` confines agents to their run workspace on a person's machine, on the server itself and in a shared hosted sandbox. It does not confine them in a hosted sandbox made for the run alone, because that sandbox is already the boundary. With the sandbox off, agents can run `git`, `gh` and `npm` with the logins of the machine they run on. A run keeps the setting it was created with. See [Hosted sandboxes and placement](../admin/sandboxes.md).

```
krama sandbox pack_deck
krama sandbox pack_deck off
```

A runner on a person's machine runs agents unsandboxed only if its own policy says `allowUnsandboxed: true`.
