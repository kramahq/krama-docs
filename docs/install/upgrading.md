# Upgrading

Krama applies changes to its database on its own. You do not run migrations.

## Before you upgrade

1. Read the release notes of every version between yours and the new one.
2. Back up. For the embedded database, stop the server and copy the home folder (`~/.krama`, or what `--home` names). For Postgres, take a database backup. The home folder also holds the access token, the identity key file, installed packs, artifacts and audit blobs, so copy it whichever database you use.
3. Let runs finish, or expect them to be interrupted. A stopped server leaves runs it was driving as `interrupted`. See [Crash recovery](../guides/crash-recovery.md).

## Upgrade

- **`npx`:** start the new version. Pin one with `npx kramahq@<version> serve`.

<!-- NPM-PLACEHOLDER: not published yet; remove this note at first release -->
Not on npm yet. Until the first release, install from a checkout.

- **Checkout:** `git pull`, then `pnpm install && pnpm build`, then start the server again.
- **Container:** pull or build the new image and start a container on the same `/data` volume.
- **Kubernetes:** `helm upgrade` with the new `image.tag` and `provisioner.runnerImage`. With more than one replica the rolling update keeps one replica up. See [Several replicas](../admin/replicas.md).

On start the server checks the database, applies any new changes, recovers interrupted runs and starts its timers.

## Packs and agents

Installed packs stay at the commit you installed. An update is a separate step with its own review. See [Install and update packs](../guides/packs.md). Official packs show "Update available" when the release carries a newer pinned commit.

## Runners on people's machines

Runners update themselves, as the organisation's setting allows. See [Machines and runner updates](../admin/machines.md).

## Moving between databases

Krama does not move data between the embedded database and Postgres. Choose one when you first start a server.

## Changing the identity key

Rotate it with `KRAMA_IDENTITY_KEY_PREVIOUS`. See [Several replicas](../admin/replicas.md#the-identity-key).
