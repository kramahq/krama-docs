# Quotas

Each organisation has limits. A local install and the built-in organisation are unlimited unless a limit is set. A hosted deployment sets defaults for every organisation and can give an organisation its own.

## The limits

| Limit | What it counts | When it is reached |
|---|---|---|
| `concurrentRuns` | Runs open at once (not finished) | A new run is created in the `queued` state and starts, oldest first, when a run ends or the limit is raised |
| `runsPerDay` | Runs created per UTC day | A new run is refused |
| `sandboxMinutesPerMonth` | Hosted sandbox time per UTC month | A new run is refused |
| `storageBytes` | Bytes of artifacts (so far nothing else) | A new run or upload is refused |
| `runners` | Connected machines | A machine's connection is refused |

A run refused over a hard limit gets the `quota_exceeded` problem code and a plain sentence. The web app shows a queued run in plain words, and "Your organisation is at a limit" when you start one.

A limit is a whole number, or `null` for no limit.

## Set the defaults

For every organisation, in [the policy file](./policy.md):

```json
{ "quotas": { "concurrentRuns": 10, "runsPerDay": 200, "sandboxMinutesPerMonth": 6000, "storageBytes": 10737418240, "runners": 20 } }
```

or in the environment: `KRAMA_QUOTA_CONCURRENT_RUNS`, `KRAMA_QUOTA_RUNS_PER_DAY`, `KRAMA_QUOTA_SANDBOX_MINUTES_PER_MONTH`, `KRAMA_QUOTA_STORAGE_BYTES`, `KRAMA_QUOTA_RUNNERS`. The numbers above are an example, not a recommendation.

## Set one organisation's limits

A **platform administrator** can change an organisation's limits: the local token, or people named in `platformAdmins` in the policy file (their id or email) or in `KRAMA_PLATFORM_ADMINS`. In the web app, **Usage & limits**, then **Change limits**. Leave a field empty to follow the default. Over HTTP: `PUT /orgs/{orgId}/quotas`.

An organisation's own administrators see their usage against the limits in **Usage & limits**, with **Details** showing where each limit **Comes from**. A figure shown **At the limit** means it is reached. `GET /orgs/{orgId}/usage` returns the same.

## What the figures cover

Storage counts artifacts only, not the whole disk. The page says what each figure covers. Counters are kept as running totals, so reading them scans nothing.

Sandbox class, warm sandboxes and the dense tier are on the same page. See [Hosted sandboxes and placement](./sandboxes.md).
