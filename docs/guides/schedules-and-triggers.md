# Schedules and triggers

A schedule starts a run of a pack without a person pressing a button. It can fire on a cron expression, at a fixed interval, once at a set time, or when a signed webhook arrives. Runs can also put themselves to sleep and wake later, and an agent can propose a schedule for a person to confirm.

All schedule operations are in the HTTP API under `/api/v1`. Send the access token as `Authorization: Bearer <token>`. The examples use `localhost:4747` and a `$TOKEN` variable that holds the token.

## Create a schedule

```
curl -X POST http://localhost:4747/api/v1/schedules \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Weekday morning deck",
    "pack": { "id": "pack_deck", "pin": "latest" },
    "trigger": { "type": "cron", "expression": "0 9 * * 1-5", "timezone": "Europe/London" },
    "input": { "text": "Build the daily deck" },
    "policies": { "overlap": "skip", "missedFire": "catch_up", "maxConcurrent": 1 },
    "budget": { "perRun": { "amount": 5, "currency": "USD" } }
  }'
```

The response is the schedule. It is `active`, and a time trigger has a `nextFireAt`.

| Field | Meaning |
|---|---|
| `name` | Shown to people. It is also the title of each run the schedule starts |
| `description` | Optional text |
| `pack` | `{ "id": "pack_deck", "pin": "latest" }` runs the newest installed version. `{ "id": "...", "pin": "sha", "sha": "<hash>" }` runs exactly that version |
| `projectId` | Optional. Runs belong to this project |
| `trigger` | What fires the schedule. See [Triggers](#triggers) |
| `input` | The run's input. `text` becomes the request. Every key, including `text`, is also passed as a run parameter |
| `policies` | `overlap`, `missedFire` and `maxConcurrent`. See [Policies](#policies) |
| `budget` | `perRun`: the cap in US dollars for each run the schedule starts |

Add an `Idempotency-Key` header to make a repeated create safe.

## Triggers

| Type | Fields | Fires |
|---|---|---|
| `cron` | `expression`, `timezone` | On a cron expression with five fields (minute, hour, day, month, weekday) or a nickname such as `@daily`, in an IANA time zone such as `Europe/London`. Seconds are not accepted |
| `interval` | `everySeconds` | Every N seconds, counted from when the schedule was created. Restarting the server does not shift the grid |
| `once` | `at` | Once, at an ISO time. After it fires the schedule becomes `paused` |
| `webhook` | `secretRef`, `url` | When a correctly signed request arrives. See [Webhooks](#webhooks) |

A `cron`, `interval` or `once` trigger that has no future time is refused when you create or change the schedule. A webhook trigger needs a `url` field in the request; Krama replaces it with the real address in every response.

### Preview the times

```
curl -X POST http://localhost:4747/api/v1/schedules/preview \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{ "trigger": { "type": "cron", "expression": "0 9 * * 1-5", "timezone": "Europe/London" }, "count": 3 }'
```

```
{ "fireTimes": ["2026-12-16T09:00:00.000Z", "2026-12-17T09:00:00.000Z", "2026-12-18T09:00:00.000Z"] }
```

`count` is at most 50. Only `cron`, `interval` and `once` triggers can be previewed.

## Policies

| Policy | Values | Meaning |
|---|---|---|
| `overlap` | `skip` | Start nothing while an earlier run of this schedule has not finished |
| | `allow` | Start a new run even if an earlier one is still open |
| `missedFire` | `catch_up` | After downtime, fire once for everything that was missed |
| | `drop` | After downtime, skip a fire that is more than a minute late |
| `maxConcurrent` | a number | Required by the schema. Use `1` |

A run counts as unfinished while it is `planning`, `running`, `paused`, `awaiting_decision`, `waiting`, `blocked` or `interrupted`. A run that is asleep is still unfinished.

### Missed fires

If the server was off when a fire was due, the fire is handled when it starts again. With `catch_up` it starts one run, however many times were missed, and the next fire is worked out from now. With `drop`, a fire that is more than one minute late starts nothing and is recorded as skipped. A `once` schedule that is dropped is still finished.

### Firing is idempotent

Each fire has a fire time, and a run is started once per schedule and fire time. If the same fire is handled twice, for example a job that is picked up again or a webhook that is retried, the second call finds the first run instead of starting another.

## Statuses

| Status | Meaning |
|---|---|
| `active` | Fires when its trigger says |
| `paused` | Does not fire. A `once` schedule is paused after it fires |
| `proposed` | Created by an agent and waiting for a person to confirm it. It never fires until then |
| `error` | The last fire could not start a run, for example because the pack was removed or the input no longer fits. The schedule stops firing until you resume it |

## API operations

| Operation | Request | Notes |
|---|---|---|
| List | `GET /schedules` | Filters: `status` (comma-separated), `q` (name contains). Paged with `limit` and `cursor` |
| Create | `POST /schedules` | Returns 201. Created schedules are never `proposed` |
| Get | `GET /schedules/{id}` | |
| Update | `PATCH /schedules/{id}` | Send only the fields to change. A new `trigger` replaces the old timer. Send `If-Match` with the schedule's `ETag` to refuse the change if someone else changed it first |
| Delete | `DELETE /schedules/{id}` | Cancels its timers. Runs it already started carry on |
| Pause | `POST /schedules/{id}/pause` | |
| Resume | `POST /schedules/{id}/resume` | Back to `active` from `paused` or `error`; the next time is worked out from now |
| Fire now | `POST /schedules/{id}/fire` | Starts a run now and returns it with 201. A paused schedule fires too. Answers 409 if the overlap policy is `skip` and a run is still open, or if the schedule is `proposed` |
| History | `GET /schedules/{id}/runs` | The runs this schedule started, newest first |
| Preview | `POST /schedules/preview` | Next fire times of a trigger |
| Webhook | `POST /triggers/webhooks/{id}` | Public route, signed. See below |

A schedule resource carries `status`, `nextFireAt`, `lastRun` (the run, its status and when it fired) and `owner`. Events `schedule.fired`, `schedule.skipped`, `schedule.failed` and `schedule.paused` appear in the event log.

## Webhooks

A webhook schedule is started by an HTTP request from another system, such as a CI server, a Git host or a script. There is no bearer token on this route. The caller proves it holds a secret by signing the request, and each delivery is accepted once.

### Set up

1. Pick a secret reference, for example `nightly-hook`, and set the secret in the server's environment. The variable is `KRAMA_SECRET_` plus the reference in upper case, with every character that is not a letter or digit replaced by `_`:

   ```
   export KRAMA_SECRET_NIGHTLY_HOOK=<a long random string>
   krama serve
   ```

2. Create a schedule with a `webhook` trigger:

   ```
   curl -X POST http://localhost:4747/api/v1/schedules \
     -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
     -d '{
       "name": "Build report",
       "pack": { "id": "pack_deck", "pin": "latest" },
       "trigger": { "type": "webhook", "url": "", "secretRef": "nightly-hook" },
       "input": { "text": "Summarise the build" },
       "policies": { "overlap": "skip", "missedFire": "catch_up", "maxConcurrent": 1 },
       "budget": { "perRun": { "amount": 5, "currency": "USD" } }
     }'
   ```

3. The response has the address to call in `trigger.url`: `/api/v1/triggers/webhooks/<schedule id>`. The schedule ID (`sch_...`) is the only identifier in the address.

The secret is never stored in the schedule or returned by the API. It is read from the server's environment each time.

### Send a request

Send the request body exactly as you sign it, up to 256 KiB. Any content type is accepted. If the body is a JSON object, the run receives it as `input.params.trigger`. Other JSON, or text, is passed as `{ "body": ... }`.

| Header | Meaning |
|---|---|
| `x-krama-timestamp` | Unix time in seconds when you signed. Must be within 5 minutes of the server's clock, earlier or later |
| `x-krama-signature` | `sha256=` and the lower-case hex HMAC-SHA256 of the timestamp, a dot and the raw body, keyed with the secret |
| `x-krama-delivery` | An ID you choose for this delivery, 1 to 128 printable characters with no spaces. Recommended |

The string to sign is `<timestamp>.<body>`. If you send no `x-krama-delivery`, Krama identifies the delivery by a hash of the timestamp and the body.

#### Sign with bash and openssl

```bash
#!/usr/bin/env bash
set -euo pipefail

SCHEDULE_ID="sch_01M9WYKSVDEYD6ARCN7TX3T24F"
SECRET="$KRAMA_SECRET_NIGHTLY_HOOK"
BODY='{"ref":"main","sha":"abc123"}'

TS=$(date +%s)
SIG=$(printf '%s.%s' "$TS" "$BODY" | openssl dgst -sha256 -hmac "$SECRET" -hex | sed 's/^.* //')

curl -i -X POST "http://localhost:4747/api/v1/triggers/webhooks/$SCHEDULE_ID" \
  -H "Content-Type: application/json" \
  -H "x-krama-timestamp: $TS" \
  -H "x-krama-signature: sha256=$SIG" \
  -H "x-krama-delivery: build-1042" \
  --data-binary "$BODY"
```

```
HTTP/1.1 202 Accepted
content-type: application/json; charset=utf-8

{"outcome":"started","runId":"run_01M9WYM1A8A0DD6G0FCAYMSQGY"}
```

#### Sign with Node

```js
import { createHmac } from 'node:crypto';

const scheduleId = 'sch_01M9WYKSVDEYD6ARCN7TX3T24F';
const secret = process.env.KRAMA_SECRET_NIGHTLY_HOOK;
const body = JSON.stringify({ ref: 'main', sha: 'abc123' });
const timestamp = Math.floor(Date.now() / 1000).toString();
const signature = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');

const res = await fetch(`http://localhost:4747/api/v1/triggers/webhooks/${scheduleId}`, {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    'x-krama-timestamp': timestamp,
    'x-krama-signature': `sha256=${signature}`,
    'x-krama-delivery': 'build-1042',
  },
  body,
});
console.log(res.status, await res.json());
```

Sign the exact bytes you send. Build the body string once and use it for both the signature and the request.

#### GitHub-style senders

A sender that signs the body alone can use the schedule too. Set the schedule's secret as the sender's webhook secret. Krama accepts `x-hub-signature-256: sha256=<hex of HMAC-SHA256(secret, body)>` when `x-krama-signature` is absent. This kind of signature has no timestamp, so the request must name its delivery with `x-github-delivery` or `x-krama-delivery`. GitHub sends `x-github-delivery` on its own.

### Responses

| Status | Body | Meaning |
|---|---|---|
| 202 | `{"outcome":"started","runId":"run_..."}` | A run started |
| 200 | `{"outcome":"duplicate"}` | This delivery ID was already accepted in the last 24 hours. Nothing started |
| 202 | `{"outcome":"skipped","reason":"overlap"}` | An earlier run is still open and the overlap policy is `skip`. The delivery is not used up, so the sender may try again later |
| 202 | `{"outcome":"ignored","status":"paused"}` | The schedule is not `active`. `status` says what it is. The delivery is not used up |
| 202 | `{"outcome":"failed","error":"..."}` | The run could not be created. The schedule moves to `error`. The delivery is not used up |
| 400 | problem | A GitHub-style signature with no delivery ID, or a delivery ID that is not 1 to 128 printable characters |
| 401 | problem | The signature is missing or wrong, the schedule does not exist, is not a webhook schedule or has no secret set, or the timestamp is more than 5 minutes from the server's clock |
| 413 | problem | The body is larger than 256 KiB |

A wrong signature, an unknown schedule and a missing secret all give the same 401, so a caller learns nothing about which schedules exist.

### Replay protection

Two checks stop a captured request from being used again.

- **Timestamp window.** A Krama-signed request must carry a timestamp within 5 minutes of the server's clock. An old capture is refused.
- **Delivery memory.** Krama remembers each delivery ID for 24 hours, far longer than the window. A second request with the same ID is answered `duplicate` and starts nothing. Only a delivery that started a run uses its ID up, so a sender that retries after a `skipped`, `ignored` or `failed` answer gets another turn.

Use a new delivery ID for every distinct event, and the same ID when you retry the same event.

## Sleep and wake

A run can wait for something outside the team, such as a deployment or a publish time, without a process polling. It sleeps.

While asleep, the run's status is `waiting`. The orchestrator calls the `sleep_until` tool, then ends its turn. No agent runs until the run wakes.

| Argument | Meaning |
|---|---|
| `until` | Wake at this ISO time. It must include a time zone, such as `2026-12-20T09:00:00Z` |
| `after` | Wake after this long: a number and a unit, `s`, `m`, `h`, `d` or `w`, for example `45m` or `2d` |
| `note` | Required. What to do on waking. It is all the orchestrator has if the server restarts |

Give exactly one of `until` and `after`. A run can sleep for at most 30 days at a time; after waking it can sleep again. Only a `running` run can sleep.

The run emits `run.waiting` with the wake time, the number of earlier wake-ups and the note. When it wakes it emits `run.woken` with the note, how long it slept and the reason, `timer` or `resumed by a person`. The orchestrator is told it woke, with its note.

- **Wake early.** `krama resume <runId>` wakes a sleeping run now.
- **Pause.** `krama pause <runId>` cancels the wake-up. The note is handed to the orchestrator when you resume.
- **Restart.** A server restart does not disturb a sleeping run. Its wake-up is kept, and the orchestrator is told on waking that the server restarted. See [Crash recovery](./crash-recovery.md).
- **Cap.** A run can be woken 50 times, on a timer or early. After that, `sleep_until` is refused and the orchestrator is told to finish another way or ask a person.

## Schedules made by agents

An orchestrator can set up work that repeats, using three tools.

| Tool | What it does |
|---|---|
| `schedule_create` | Proposes a schedule. Arguments: `name`, `when`, `task`, and optionally `timezone`, `packId` and `budgetUsd` |
| `schedule_list` | Lists the schedules agents created in this run's project, or by this run if it has no project |
| `schedule_cancel` | Deletes one of those schedules by ID. Runs it already started carry on |

`when` is one of `cron <expression>`, `every <duration>` or `at <ISO time with a zone>`. For example `cron 0 9 * * 1-5`, `every 6h` or `at 2026-12-20T09:00:00Z`. An interval cannot be shorter than 5 minutes. `timezone` applies to cron and defaults to UTC. `task` is the request each started run receives.

A schedule an agent creates is always `proposed`. It does nothing until a person confirms it:

1. Krama creates the schedule as `proposed` and puts a decision in the inbox titled "Confirm schedule: `<name>`". It shows the timing, the next three fire times, the budget per run, the pack and the task.
2. The run waits for the answer.
3. `confirm` makes the schedule `active`. `decline` deletes it.

```
krama inbox
krama decide <decisionId> confirm
```

The schedule uses the creating run's pack at the version that run is using, unless `packId` names another pack. Its overlap policy is `skip` and its missed-fire policy is `catch_up`. Its per-run budget is never above the creating run's own cap: if `budgetUsd` is higher, or left out, the cap is used.

## Limits

- `queue` and `cancel_previous` are not available for `overlap`; only `skip` and `allow`.
- A schedule's `maxConcurrent` is stored but not used. Use `overlap` to control concurrent runs.
- Each schedule's budget covers one run. A cap per day, week or month is not applied.
- A webhook schedule's optional `filter` field and the `event` trigger type are not active.
- Schedules are managed through the API. The command line has no schedule commands.
- A run can sleep for 30 days at most at a time, and be woken 50 times.
