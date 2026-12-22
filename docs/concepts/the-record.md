# The record

Krama keeps two records of what happened.

- The **transcript** of a run is lossless. It holds every message of the person, the orchestrator and the agents, each tool request and response, every decision asked and answered, and each delegation. A runner uploads the full transcript by default. It masks the values of secrets that only it knows before anything leaves the machine, and the server masks again.
- The **control audit** records who did what: installs, permissions granted, role changes, secret use by name, machines attached and revoked, exports.

Both are append-only and hash-chained. Each record includes the hash of the one before, so a change anywhere breaks every later hash. When a run ends, its transcript is sealed on the control chain. You can export either record and check it on another computer with `krama audit verify`, without a server.

The activity feed in the web app is a clipped view of this record. It links to the full record.

<Shot name="activity" w="2320" h="1120" alt="The Activity tab of a run. Each row shows a time, the agent that acted and what it did, such as using a tool, saving a file or approving a design. Filter buttons run along the top." caption="The activity feed of a run, a clipped view of the record. Sample data." />

How to export and verify is in [Audit export and verify](../admin/audit.md). The decision is recorded in [ADR-0013](../../adr/0013-audit-and-transcript.md).

## What it is not

It records what Krama sees: the wrapper's stream and events, and Krama's own interfaces. It does not record what an agent does to a computer outside Krama's view. Masking does not catch a secret in a form the rules do not know. Retention and deletion are not built.
