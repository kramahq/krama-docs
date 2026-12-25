# Audit export and verify

Krama keeps two append-only, hash-chained records for each organisation.

- The **transcript** of a run is the full record of what passed through Krama: the request, each message Krama sent an agent and what the agent sent back, the tool calls and results the agents reported, decisions asked and answered, and every delegation. Its first record names the pack, its version and the commit the run used. Records are written before they are shown.
- The **control audit** records who did what: runs started and stopped, decisions, pack installs with the permissions allowed, changes to schedules, tools and quotas, secret use by name, and machines attached and revoked.

Each record carries the hash of the one before and its own hash over a canonical form of every other field, with a position that has no gaps. Triggers in the database refuse `UPDATE`, `DELETE` and `TRUNCATE` on the records. Secrets are masked before hashing, by the values the platform knows and by credential-shaped patterns. Masking is not reversible, and a secret in a form the rules do not know is not caught. A record says that it was masked.

Bodies up to 16 KiB are kept inline. Larger ones are stored by content hash.

## Seal

When a run ends, its transcript is sealed: the final position and hash go on the control chain. A transcript cut short at the end then fails verification with `seal_mismatch`, even if its stored head was moved back too.

## Read the control audit

Administrators read it over HTTP. It is newest first and can be filtered:

```
curl -H "Authorization: Bearer $KRAMA_TOKEN" \
  "http://localhost:4747/api/v1/audit?actor=<id>&action=<kind>&from=2026-12-01T00:00:00Z&to=2026-12-31T00:00:00Z&limit=50"
```

## Export

| What | Route | Role |
|---|---|---|
| One run's transcript | `GET /api/v1/runs/{id}/transcript/export` | Operator |
| The control audit for a time range | `GET /api/v1/audit/export?from=…&to=…` | Administrator |

Each returns a gzipped bundle: `manifest.json`, the records in order as NDJSON, and `blobs/<sha256>`. Save it:

```
curl -H "Authorization: Bearer $KRAMA_TOKEN" -o audit.tar.gz \
  "http://localhost:4747/api/v1/audit/export?from=2026-12-01T00:00:00Z&to=2026-12-31T00:00:00Z"
```

## Verify offline

```
krama audit verify audit.tar.gz
```

```
OK: the control audit is whole (<n> records, <first time> to <last time>).
Checked against itself only; POST /audit/verify also checks it against the server.
```

The command needs no server and no token. It checks every record's hash, the link from each record to the one before, positions with no gaps, every body against its hash, the manifest, and a run's seal. If something is wrong it says where:

```
BROKEN: the transcript of <run id> fails at record <n> (<reason>).
```

Add `--json` for a machine-readable result. Exit codes: 0 when the bundle is whole, 1 when it is not, 2 when the command could not run.

The offline check compares a bundle with itself. It shows that the bundle holds together, not that it came from your server. The server check compares it with the original: the server looks up the bundle's first and last records and, for a run, its seal, and says when the run was sealed at a later record. Use the server check when you have to prove that a bundle is the server's own record. Send the bundle to `POST /api/v1/audit/verify` (operator role, bundles up to 512 MiB). To check a live run's seal, use `GET /api/v1/runs/{id}/transcript/verify`.

## Limits

- The capture records what Krama sees. A gap, such as an agent that was meant to report and did not, is written as a finding when the run closes. A bundle's manifest lists gaps.
- Triggers stop the application and ordinary users from changing records. A person with full control of the database could switch them off, so export bundles regularly and keep them somewhere else. To compare, send an older bundle to `POST /api/v1/audit/verify`, and verify a new export of the same run or time range. Together they show whether the server still holds the records you exported.
- Retention and deletion are not built. A full capture costs storage.
