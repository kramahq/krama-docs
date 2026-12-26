# Cost

Krama records what each agent used. When the provider reports a dollar cost, Krama records that too. **Cost is whatever the provider reported. Krama never estimates a price.**

- **Usage** is a quantity in the provider's unit: tokens, calls or credits.
- **Cost** is money in US dollars, present only when the backend reports it. Otherwise it is "not reported", never zero.

A run's **budget cap** works on reported cost. When a run reaches it, the run stops and asks a person to raise the cap, continue without one, or stop. See [Budgets and the cap](../guides/budgets.md).

Claude and OpenCode agents report dollars. Codex and Antigravity agents report tokens. Copilot agents report tokens and credits. A run has a dollar figure to compare with its cap once one of its agents reports dollars. See [What each backend reports](../reference/usage-and-cost.md#what-each-backend-reports).

A subscription login is billed by the provider as part of the person's plan, under the provider's own rules. What a backend reports for it may be in the provider's own units, such as the number Copilot gives with each model call, which Krama shows as credits. The details of how readings are counted are in [Usage and cost (data)](../reference/usage-and-cost.md). The decision is recorded in [ADR-0012](../../adr/0012-cost-is-provider-reported.md).
