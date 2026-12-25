# Answer your agents

A run stops when it needs a person. It asks in the **Inbox**. Until you answer, that part of the run waits. Other work that does not depend on it can go on.

## What you can be asked

| Kind | What it is |
|---|---|
| Review | A gate you validate before the run goes on, such as "Approve the outline" |
| Input | A question that needs your words or a choice |
| Approval | A yes or no the run must have |
| Access | An agent asks for a path outside its workspace |
| Consent | An agent's permission prompt, such as "Use Bash" |
| Budget | The run reached its cap. See [Budgets and the cap](./budgets.md) |

The Inbox shows the kind as an icon, the run it belongs to, and whether it **Blocks run**.

## Answer in the web app

1. Open **Inbox**. Questions that need you are on the left; pick one.
2. Read the **Summary**. It says which agent is asking, what it wants to do and why.
3. Choose one of the answers. Some take text: write it in **Your answer**. Some options accept a note that the agent receives with your answer.
4. Confirm. The run carries on at once.

<Shot name="inbox" w="2880" h="1800" alt="The Inbox with eight waiting questions in a list on the left. The open question, Which partner auth flow, offers three answers to choose from and a Choose an answer button." caption="The Inbox. The list of questions is on the left and the open question, with its answers, is on the right. Sample data." />

<Shot name="phone" w="780" h="1688" alt="The same question on a phone. The chosen answer is highlighted, an amber Confirm button sits above the bottom bar, and the bar has Home, Inbox, New run, Runs and Menu." caption="Answering on a phone. Choose an answer, then confirm it with the button above the bottom bar. Sample data." />

Use **Filter by kind** to narrow the list. Someone else may answer first. If so the page says "Someone already resolved this".

### Snooze or hand it on

**Snooze** keeps a question out of your list until a time you choose, up to 30 days ahead and before its deadline. The run keeps waiting, and the question can still be answered. A snoozed question is on a separate list. Under **More options**, **Hand to someone else** gives the question to the people or roles you name. An approver can hand on only a question that is theirs. An operator can hand on any.

## Answer on the command line

```
krama inbox
krama inbox --json
krama decide <decisionId> <optionId> --note "Add a slide on risks"
```

`--json` shows each option's ID. For a free-text answer use the option `freeform` and put the text in `--note`. See [Agents asking a person](./agent-requests.md) for how an agent's permission prompts become questions, and the [command line reference](./cli.md#krama-decide).

## If nobody answers

A question about an agent's permission prompt expires shortly before the agent's own time limit, and Krama declines on the agent's behalf with the reason "Nobody answered in time." The run carries on without it. The agent's limit is ten minutes unless you set another one with `interactions.timeoutMs`. Other questions wait until someone answers, unless the agent that asked put a deadline on the question. If a run's owner is away, a person with the operator role can answer or hand it on.

## Approving on your own machine

If a run wants to start an agent on your computer that you have not approved there, the run waits and says so. See [Connect your own machine](./connect-your-machine.md#approve-what-runs-here).
