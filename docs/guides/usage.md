# Usage and cost

Krama shows what a run used and, when the agent's provider reports it, what that cost. It never estimates a price. This page tells you where to look. [Usage and cost (data)](../reference/usage-and-cost.md) explains how the numbers are read.

## On a run

Open a run and choose **Details**, then **Cost**. You see the run's total, its usage, and a breakdown by phase, agent, backend and tool. The run list shows spend against the cap in **Budget used**. On the command line, `krama runs show <runId>` prints the spend against the cap.

## What the numbers mean

- **Usage** is a quantity in the provider's unit: tokens, calls or credits.
- **Cost** is money in US dollars, shown only when the backend reported a dollar amount. If it did not, the page says "not reported". It does not show zero.
- If some steps report cost and others do not, the total adds up what was reported, so it can be lower than the true spend. Caps work on reported cost.
- GitHub Copilot reports premium requests. Krama shows them as credits, not dollars.

Which backends report a dollar cost is in the "Cost reporting" row of each [backend page](../reference/backends/index.md).

## For an organisation

Administrators open **Usage & limits**. It shows what the organisation uses against its limits: open runs, runs per day, hosted sandbox minutes per month, stored bytes and connected machines. See [Quotas](../admin/quotas.md).
