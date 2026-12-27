# Manage packs and agents from Git

This page has the flows in detail. For a shorter, task-first version for packs, see [Install and update packs](./packs.md).

Open **Packs** or **Agents** in the library to browse, search and inspect the definitions available on your server. The **Installed** pack filter and **From Git** agent filter help find entries you manage. A server-provided entry may be read-only; its detail page explains when Git management is unavailable.

## Preview and install

1. Choose **Add pack** or **Add agent**. Enter the repository and the folder inside it. The branch, tag or commit is under **More options**, and an empty field means the default branch. Krama fetches with the server's own Git configuration and credentials.
2. For an agent, enter a `role/variant` ID such as `reviewer/default`. Optional secret bindings, under **More options**, map environment variable names to references configured on the server. Enter reference names, never credential values.
3. Choose **Preview**. Review the trust status, the team or the detected agent backend, validation results, secret availability and the access it asks for. **Details** holds the pinned commit, the source and the review digest.
4. Allow each requested permission, or read the list and choose **Allow all**. Install stays unavailable until every request is allowed and the preview is valid, compatible and unexpired.
5. Choose **Install**. The detail page shows the installed source and version history. Registering an agent does not start a process or verify that its backend is installed and signed in.

Authors, operators and administrators can preview sources. Administrators can install and manage them. Other roles can browse. The API enforces these roles as well as the UI controls.

A changed source or expired review requires a new preview. The UI clears consent when you edit or refresh a review, so it applies to the version you actually reviewed.

## Updates and version history

Choose **Check for updates** on an installed entry, type the ref and preview it. Review the changes and allow the permissions before you apply the update. [Update a pack](./packs.md#update-a-pack) says what the review lists and how to read the rest. Agent updates can also change secret-reference bindings.

**Version history** lists installed revisions newest first. Choose **Restore** and confirm to restore a recorded revision and its consent. Agent restores include the configuration digest, so two configurations at the same commit can be distinguished. Cached revisions can be restored while their remote is unavailable.

Packs can be disabled to prevent new runs and enabled again later. **Remove pack** takes effect after a moment in which you can choose **Undo**. **Remove agent** asks you to confirm. The server refuses to remove a pack while a run still uses it. A run keeps the version of the pack it started with, so a pack can be updated or restored at any time. An agent installed on its own cannot be updated, restored or removed while a run may still use it.

## Current limits

Install consent is checked and recorded. Per-tool enforcement and revocation during a run remain separate work. Only access reported by the preview is shown; a backend that the server has not resolved is labelled accordingly. Missing secret references must be configured on the server before running the agent.

See [agent definitions](./agent-definitions.md) for the HTTP lifecycle and source format.
