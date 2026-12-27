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

1. Open **Packs** and choose **Add pack**.
2. Fill in the form:
   - **Repository**: the https or ssh address, for example `https://github.com/your-team/packs`. Paste the address of the folder as your browser shows it on GitHub, and Krama fills in the folder and the branch for you. Krama uses the git login of the account that runs the server, so a private repository works when that account can already read it. Never put a token in the address.
   - **Folder**: the folder that holds `krama-pack.yaml`. Leave it empty when the file is at the root.
   - **Branch, tag or commit**, under **More options**. Leave it empty for the default branch. Use a tag for a pack you share.
3. Choose **Preview pack**. Krama fetches the source and shows:
   - whether the source is trusted. A repository of your own shows as **Unverified source**, and allowing it is one of the permissions,
   - the team as a picture. Choose an agent to see what it does,
   - any **Validation** messages,
   - **Secret availability**: each secret name the pack uses, and whether this server has a value for it,
   - **Access**: what the pack asks to use, in plain words, with the riskiest first. What several agents ask for is one row. Open a row to see the setting as it is written in the pack, its risk and each agent that asks,
   - **Details**: the **Pinned commit**, and the time the review expires, 30 minutes from now.
4. Tick each row, or read the list and choose **Allow all**. In a row that several agents ask for, open it to tick them one at a time. **Install pack** stays unavailable until every request is allowed, the preview is valid and compatible, and the review has not expired. A pack installs with everything it asks for, or not at all.
5. Choose **Install pack**. The page shows "Pack installed". You can start a run with it now.

If you change the source or the review expires, preview again. Consent applies to the version you reviewed, not to a later one.

<Shot name="consent" w="1528" h="2070" alt="The review of a pack from an unverified source. The team is drawn as three connected agents with what each runs on. Below it, a missing key named JIRA_TOKEN, then the access list with 1 of 3 allowed, an Allow all button and two rows marked High risk." caption="The review of a pack: the team, the keys it needs and what it asks to use. Sample data." />

Installing a pack does not start any agent. It does not check that the agent's wrapper is installed and signed in. See [Providers and subscriptions](../providers.md).

## Check a pack before you install it

On the command line, `krama pack validate ./my-pack` checks the pack's graph, each agent's configuration, files, secrets and variables against the backends Krama knows. Add `--online` to also fetch the agents the pack takes from git at their pinned commits.

## Update a pack

1. Open the installed pack and choose **Check for updates**.
2. Type the **Branch, tag or commit** of the new version and choose **Preview update**. A pack installed from a branch can keep its ref: the preview picks up the branch's newest commit.
3. Read **What changes**. It names the agents that were added, removed or given new settings or callees, and counts the new permission requests. A long list is closed: open it with **Show all**. An edit inside an instruction or skill file is not listed there. To read those, compare the two commits in git. The new one is under **Details** as **Pinned commit**, the installed one is **Commit** on the pack's page.
4. Allow the permissions the new version asks for, then choose **Apply reviewed update**. A run in progress keeps the version it started with.

Give every version a tag of its own. Krama holds a tag to the first commit it saw under that name and refuses one that has moved.

An installed official pack shows **Update available** when the release's pinned commit is newer. For a pack of your own, tell people when there is a new version.

## Roll back

Open the pack's **Version history**. It lists installed revisions, newest first. Choose **Restore** and confirm. The earlier revision and the consent you gave for it come back. A cached revision can be restored even when its repository is unreachable.

## Disable, enable and remove

**Disable pack** stops new runs from using it, and you can enable it again. **Remove pack** takes it out of the library, after a moment in which you can choose **Undo**. Krama refuses the removal while a run still uses the pack, and says how many do. An update or a restore does not touch a run in progress: it keeps the version it started with.

## The sandbox setting

Each pack has a sandbox setting: `auto` (the default), `on` or `off`. An administrator changes it on the pack's page, or with `krama sandbox <pack> off`. `auto` confines agents to their run workspace on a person's machine, on the server itself and in a shared hosted sandbox. It does not confine them in a hosted sandbox made for the run alone, because that sandbox is already the boundary. With the sandbox off, agents can run `git`, `gh` and `npm` with the logins of the machine they run on. A run keeps the setting it was created with. See [Hosted sandboxes and placement](../admin/sandboxes.md).

```
krama sandbox pack_deck
krama sandbox pack_deck off
```

A runner on a person's machine runs agents unsandboxed only if its own policy says `allowUnsandboxed: true`.
