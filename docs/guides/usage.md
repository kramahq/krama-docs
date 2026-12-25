# Usage and cost

Krama shows what a run used and, when the agent's provider reports it, what that cost. It never estimates a price. This page tells you where to look. [Usage and cost (data)](../reference/usage-and-cost.md) explains how the numbers are read.

## On a run

Open a run and choose **Details**, then **Cost**. You see the run's total, its usage, and a breakdown by phase, agent, backend and tool. The run list shows spend against the cap in **Budget used**. On the command line, `krama runs show <runId>` prints the spend against the cap.

<Shot name="cost" w="2880" h="1800" alt="The Cost tab of a run. It shows a total of $11.90, which is 30% of a $40 cap, then the cost and token count of each agent, then the cost of each phase." caption="The Cost tab of a run: the total against the cap, then the cost by agent and by phase. Sample data." />

## What the numbers mean

- **Usage** is a quantity in the provider's unit: tokens, calls or credits.
- **Cost** is money in US dollars, shown only when the backend reported a dollar amount. If it did not, the page says "not reported". It does not show zero.
- If some steps report cost and others do not, the total adds up what was reported, so it can be lower than the true spend. Caps work on reported cost.
- GitHub Copilot gives a number with each model call. Krama shows it as credits, not dollars. These are not the AI credits on your GitHub bill.

Claude and OpenCode agents report dollars. Codex and Antigravity agents report tokens. Copilot agents report tokens and credits. The details are in [What each backend reports](../reference/usage-and-cost.md#what-each-backend-reports).

## For an organisation

Administrators open **Usage & limits**. It shows what the organisation uses against its limits: open runs, runs per day, hosted sandbox minutes per month, stored bytes and connected machines. See [Quotas](../admin/quotas.md).
