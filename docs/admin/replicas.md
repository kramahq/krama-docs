# Several replicas

You can run more than one Krama server against one database. This gives you rolling upgrades and survives the loss of a server. One replica is the default and needs nothing here.

## What is shared

Replicas share one Postgres database and nothing else is needed to tell them apart. There is no session affinity and no leader.

- **Runs.** One replica drives a run at a time. It holds a lease on the run (a row in `run_leases`: holder, fencing token, expiry) and renews it every third of `leaseSeconds`. A replica that dies is replaced for its runs when the lease lapses, about `leaseSeconds` (30 by default). A replica that shuts down cleanly hands its runs over at once. The replica that takes a run recovers it as after a crash. See [Crash recovery](../guides/crash-recovery.md). A command for a run another replica drives (pause, resume, stop, a decision) is carried out there.
- **Machines.** A runner may connect to any replica. The others see it, send it control requests and A2A streams through the replica that holds its socket, and receive its events. Revoking a machine ends its link on every replica. Everything between replicas goes through the database's `LISTEN/NOTIFY`.
- **Probes.** `/healthz` (alive) and `/readyz` (the database answers, this replica has joined the others, it is not shutting down).

## What it needs

- A Postgres database. See [Use Postgres](../guides/postgres.md).
- **One identity key** on every replica.
- A data volume every replica can write, because artifacts, packs and git mirrors are still files under `/data`. On Kubernetes that is `persistence.accessMode: ReadWriteMany` or an `existingClaim`.

Turn it on with `--replicas` (or `KRAMA_REPLICAS=1`) together with `--database-url`. Settings: `KRAMA_REPLICA_NAME` (default the host name), `KRAMA_REPLICA_LEASE_SECONDS` (default 30) and `KRAMA_REPLICA_HEARTBEAT_SECONDS` (default 5). With the Helm chart, set `replicaCount` above 1 together with `databaseUrl`, `identityKey` and the volume. The chart refuses to render without them, adds a PodDisruptionBudget and rolls updates with no unavailable pod.

## Not shared yet

- In-memory operations (`GET /operations/{id}`) and idempotency keys belong to the replica that took the request. If clients poll an operation, set `service.sessionAffinity: ClientIP`.
- A runner that reconnects to another replica starts a new session. Its in-flight work is reconciled, as after any reset.

## The identity key

The identity key seals what the database must keep secret: provider credentials, sessions, sign-in attempts, the signing keys of the runner authorization server, and, through keys derived per organisation, each organisation's secrets and Vault token. Set it with `KRAMA_IDENTITY_KEY` (32 bytes as base64), or it is read from `<home>/identity.key`. Make one with `openssl rand -base64 32`.

On start Krama checks the key against a record in the database. A server with a different key is refused (exit code 2) with a message that names both fingerprints and never shows a key. This stops a replica with its own key file from starting and then being unable to read what the others sealed.

### Rotate it

1. Make a new key.
2. Start every server with `KRAMA_IDENTITY_KEY=<new>` and `KRAMA_IDENTITY_KEY_PREVIOUS=<old>` (a comma-separated list is allowed).
3. The first server to start opens every sealed value with the old key, seals it again with the new one, and prints `Identity key: rotated from <old> to <new>`. While the previous key is set, each start also moves any value still under an old key.
4. When every replica runs the new key, remove `KRAMA_IDENTITY_KEY_PREVIOUS` and restart.

During a rolling restart, replicas still on the old key cannot read values the new ones seal. Restart them promptly. Short-lived values derived from the key (runner sign-in cookies, join tokens) are not stored, so an unfinished runner sign-in or an unused join token has to be started again.
