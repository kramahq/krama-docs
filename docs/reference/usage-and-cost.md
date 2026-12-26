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
| `tokens` (input, output, reasoning) | Usage in `tokens`: the three added together. If none of the parts is given, the `total` is used instead. Cached tokens are added when there are more of them than input tokens, because the provider then counts them separately |
| `costUsd` | Cost in US dollars. If it is absent or `null`, cost stays `null` |

Only readings whose `scope` is `delta` are counted. A `cumulative` reading is a running total, and adding it to what Krama already counted would count the same tokens twice, so it is left out.

Older wrappers report a summary under `x-usage` instead. Krama still reads it: tokens, `calls` and `credits`. When both are present on one stream, Krama prefers the `v1` reading, does not add legacy tokens again, and ignores legacy `credits` when the `v1` reading already gives a dollar cost, so the same money is not counted twice.

## Cost is recorded only when it is reported

A backend that reports a dollar cost shows it. A backend that does not leaves cost `null`, and the run's spend stays "not reported" until something reports. If some steps report cost and others do not, the total adds up the reported part only, so it can be lower than the true spend. Budgets and caps work on reported cost.

## What each backend reports

Every built-in backend reports tokens. They differ in what they say about cost.

| Backend | Cost |
|---|---|
| `a2a-claude` | US dollars. The figure is the Claude Agent SDK's own estimate from its price table. Your provider's invoice is the final figure |
| `a2a-opencode` | US dollars, when OpenCode gives a cost. One exception is under [Limits](#limits) |
| `a2a-copilot` | A number that Krama records as credits. See [Copilot credits are not dollars](#copilot-credits-are-not-dollars) |
| `a2a-codex`, `a2a-antigravity` | None. Cost is shown as "not reported" |

## Copilot credits are not dollars

GitHub has billed Copilot in AI credits since 1 June 2026. Premium requests [remain](https://docs.github.com/en/copilot/reference/copilot-billing/request-based-billing-legacy/what-changed-with-billing) for Copilot Pro and Pro+ subscribers on annual plans who stayed on the older billing.

`a2a-copilot` passes on the number the Copilot SDK gives with each model call. GitHub [describes it](https://docs.github.com/en/copilot/how-tos/copilot-sdk/features/usage-and-billing) as the premium request multiplier of that call. Krama adds these numbers up as usage in `credits` and leaves the dollar cost `null`. A short answer that counts as 1 is therefore not booked as one dollar.

These credits are not GitHub AI credits. Use them to compare Copilot agents and runs with each other. For what you used and what it costs, look at your billing on GitHub. See [GitHub Copilot billing](https://docs.github.com/en/billing/concepts/product-billing/github-copilot-billing).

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
| `credits` | A provider's own units that are not money, such as the number Copilot gives with each model call |

Units are never mixed. Totals are added per unit.

## Limits

- A run whose backends report no cost has no dollar spend to compare with its cap.
- In `native` delegation, the cost of an OpenCode agent that another agent calls is recorded in `credits`, not dollars, and does not count towards the cap. When OpenCode leads the run, or the run uses `krama` delegation, its cost is recorded in dollars.
