# Usage and cost

Krama records what each agent used and, when the backend reports it, what that cost. Numbers match what the provider reported. Krama never estimates a price.

## Usage and cost are separate

- **Usage** is a quantity in a unit the provider uses: `tokens`, `calls` or `credits`.
- **Cost** is money in US dollars, recorded only when the backend reports a dollar amount. When it does not, cost is `null` and is shown as "not reported", never as zero.

Both are kept for each step and added up for each phase, run and project. The `cost.updated` event carries the run's spend so far, the percentage of the cap used, the usage just added and which agent reported it. `GET /api/v1/runs/{id}/cost` returns the run's total, its usage, and breakdowns by phase, agent, backend and tool.

## Where the numbers come from

Agent wrappers report usage in the metadata of a task status, under `urn:a2a-wrapper:usage:v1`. Krama reads each reading like this:

| Field | Recorded as |
|---|---|
| `tokens` (input, output, reasoning) | Usage in `tokens`: the three added together. If none of the parts is given, the `total` is used instead |
| `costUsd` | Cost in US dollars. If it is absent or `null`, cost stays `null` |

Only readings whose `scope` is `delta` are counted. A `cumulative` reading is a running total, and adding it to what Krama already counted would count the same tokens twice, so it is left out.

Older wrappers report a summary under `x-usage` instead. Krama still reads it: tokens, `calls` and `credits`. When both are present on one stream, Krama prefers the `v1` reading, does not add legacy tokens again, and ignores legacy `credits` when the `v1` reading already gives a dollar cost, so the same money is not counted twice.

## Cost is recorded only when it is reported

A backend that reports a dollar cost shows it. A backend that does not leaves cost `null`, and the run's spend stays "not reported" until something reports. If some steps report cost and others do not, the total adds up the reported part only, so it can be lower than the true spend. Budgets and caps work on reported cost.

The generated [backend pages](./backends/index.md) list each backend's "Cost reporting".

## Premium requests are credits, not dollars

`a2a-copilot` reports GitHub's premium-request count in its cost field. For an ordinary reply that number is 1. Krama records it as usage in `credits` and leaves the dollar cost `null`. A single short answer is therefore not booked as one dollar.

Every other built-in backend reports its cost, when it reports one, in US dollars.

## Failures carry a code

When an agent's task fails, Krama reads two fields from the failed status and carries them on the state event:

| Field | Meaning |
|---|---|
| `code` | The agent's own reason, such as `auth`, `backend` or `rate_limit`, when it gave one |
| `retryable` | Whether the agent says the same request may succeed if sent again. Absent when the agent did not say |

## Units

| Unit | Used for |
|---|---|
| `tokens` | Input, output and reasoning tokens added together |
| `calls` | Model calls, from the legacy summary |
| `credits` | A plan's quota units, such as a premium-request count |

Units are never mixed. Totals are added per unit.

## Limits

- A run whose backends report no cost has no dollar spend to compare with its cap.
- The `Cost reporting` column of a backend page says what the wrapper reports. For `a2a-copilot` it says `reported`, and the number is recorded as credits as described above.
