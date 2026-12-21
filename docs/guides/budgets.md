# Budgets and the cap

A run can carry a budget cap: a limit, in US dollars, on what the run may spend. Krama checks the cap against **reported** cost. It never estimates a price. See [Usage and cost](./usage.md).

## Set a cap

- In the web app, open **New run**, then **More options**, and set **Budget cap (USD)**. It must be above 0.
- On the command line, pass `--budget 5`.
- For a run that sets none, the organisation's default applies. Without a policy value, a run's cap is 40 US dollars. An administrator can change it. See [The policy file](../admin/policy.md).
- A schedule sets a cap for each run it starts.

## What happens at the cap

When a cost report brings the spend to the cap, the run stops working and opens one **Budget cap reached: raise it?** question in your Inbox. It reads, for example, "Spend is $5.02 against a $5.00 cap." An orchestrator turn that is in progress is ended.

You choose:

| Answer | Result |
|---|---|
| **Raise the cap** | The run continues. You can type a new cap in US dollars. It must be above what was already spent. With no figure, Krama multiplies the cap by the organisation's raise factor (1.5 by default) and rounds up |
| **Continue without a cap** | The run continues and the cap is waived for this run |
| **Stop the run** | The run ends and delivers what exists |

The run does not go on by any other route. Answering another question, pressing **Resume**, a wake-up and a restart of the server all come back to this check, so a run cannot work past its cap until someone decides.

## Limits of the cap

- Only reported cost counts. A backend that reports no dollar cost leaves the spend at "not reported", so a run on such a backend has no dollar figure to compare with its cap. See [Cost](../concepts/cost.md).
- Work that was already in flight when the cap was reached may add to the spend before it stops. The cap is a stop, not a prepayment.
- Limits on an organisation (runs, sandbox minutes, storage) are separate. See [Quotas](../admin/quotas.md).
