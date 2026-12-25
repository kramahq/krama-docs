# The record

Krama keeps two records of what happened.

- The **transcript** of a run is the full record of what passed through Krama: the person's request, each message Krama sends an agent and what the agent sends back, the tool calls and results the agents report, every decision asked and answered, and each delegation. Its first record names the pack, its version and the commit the run used, so you can see which team did the work. A runner sends the server what its agents report. It masks the values of secrets that only it knows before anything leaves the machine, and the server masks again.
- The **control audit** records who did what: runs started and stopped, decisions, installs and the permissions allowed with them, secret use by name, and machines attached and revoked.

Both are append-only and hash-chained. Each record includes the hash of the one before, so a change anywhere breaks every later hash. When a run ends, its transcript is sealed on the control chain. You can export either record and check it on another computer with `krama audit verify`, without a server.

The activity feed in the web app is a clipped view of this record. It links to the full record.

<Shot name="activity" w="2320" h="1120" alt="The Activity tab of a run. Each row shows a time, the agent that acted and what it did, such as using a tool, saving a file or approving a design. Filter buttons run along the top." caption="The activity feed of a run, a clipped view of the record. Sample data." />

How to export and verify is in [Audit export and verify](../admin/audit.md). The decision is recorded in [ADR-0013](../../adr/0013-audit-and-transcript.md).

## What it is not

It records what Krama sees: the wrapper's stream and events, and Krama's own interfaces. It does not record what an agent does to a computer outside Krama's view. A wrapper may shorten long tool output before it sends it, and marks where it did. In [`native` delegation](./delegation.md) agents on one machine call each other directly, so the record holds those calls as the agents report them. In `krama` delegation each call goes through Krama, and the record holds the whole message. Masking does not catch a secret in a form the rules do not know. Retention and deletion are not built.
