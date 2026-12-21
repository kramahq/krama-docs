# Cost

Krama records what each agent used. When the provider reports a dollar cost, Krama records that too. **Cost is whatever the provider reported. Krama never estimates a price.**

- **Usage** is a quantity in the provider's unit: tokens, calls or credits.
- **Cost** is money in US dollars, present only when the backend reports it. Otherwise it is "not reported", never zero.

A run's **budget cap** works on reported cost. When a run reaches it, the run stops and asks a person to raise the cap, continue without one, or stop. See [Budgets and the cap](../guides/budgets.md).

Because a backend that reports no dollar cost leaves spend "not reported", a run on such a backend has no dollar figure to compare with its cap. Check the "Cost reporting" row of each [backend](../reference/backends/index.md).

A subscription login is billed by the provider as part of the person's plan, not per call, and what a backend reports for it may be a count of requests (for example GitHub Copilot's premium requests, shown as credits). The details of how readings are counted are in [Usage and cost (data)](../reference/usage-and-cost.md). The decision is recorded in [ADR-0012](../../adr/0012-cost-is-provider-reported.md).
