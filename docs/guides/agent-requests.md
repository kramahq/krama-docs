# Agents asking a person

An agent can stop to ask for something: permission to run a command, or an answer to a question. The request goes to whoever called the agent. When Krama made the call, the request becomes a decision in your Inbox. You answer it, Krama sends your answer back, and the agent carries on. When the lead of the team made the call, the lead gets the request first. Krama's guide tells the lead to bring you anything that is outside the task, destructive or uncertain. See [When agents call agents](#when-agents-call-agents).

## How it works

These are the steps in `krama` [delegation](../concepts/delegation.md), where Krama makes each call to a teammate.

1. An agent needs permission, for example to run `npm test`, and its task moves to `input-required`.
2. Krama reads the request and creates a decision. The title is the tool or the question. The text shows which agent is asking, the tool and its input, and the risk when the agent gave one.
3. The run waits. You see the decision with `krama inbox` or in the UI.
4. You choose an option with `krama decide <decisionId> <optionId>`. Add `--note` to send text with your answer.
5. Krama sends your choice to the agent on the same task, and the step continues.

```
krama inbox
```

```
ID                              KIND     TITLE     RUN
dec_01M9X1J5Q8R2W6B3N4T7Y0ZCDE  consent  Use Bash  run_01M9WYN32STNCFH90W0CNSEX71
```

```
krama decide dec_01M9X1J5Q8R2W6B3N4T7Y0ZCDE allow
```

The option IDs come from the agent. Run `krama inbox --json` to see them. A permission usually has an allow option and a reject option. A reject option may accept a note, which the agent receives as the reason.

## Turn it on

Whether an agent asks at all is set by the wrapper's `interactions` setting. The default is `auto`, where nobody is asked and the wrapper does what it does natively. Set `mode` to `ask` on the agents whose prompts you want to see.

| `interactions.mode` | What happens |
|---|---|
| `auto` | Nobody is asked. The wrapper keeps its own behaviour. This is the default |
| `ask` | A request that no rule answers goes to whoever called the agent. When Krama made the call, it becomes a decision in your Inbox. When the lead made the call, the lead gets it first |
| `allow-all` | Nothing is ever asked. Permissions are approved and questions are not offered. The wrappers log a warning at start-up. Use it only in a container or virtual machine |

In a pack, set it in the agent's `config`:

```yaml
agents:
  developer:
    role: "developer"
    config:
      interactions:
        mode: "ask"
      claude:
        model: "claude-sonnet-5-5"
```

In an [agent definition](./agent-definitions.md), set it in `config.json`:

```json
{ "interactions": { "mode": "ask" } }
```

The wrapper owns this setting, including how long it waits for an answer (`timeoutMs`, ten minutes by default) and what happens when time runs out.

### Which backends can ask

| Backend | Can ask a person |
|---|---|
| `a2a-claude` | Yes |
| `a2a-copilot` | Yes |
| `a2a-opencode` | Yes |
| `a2a-antigravity` | Yes |
| `a2a-codex` | No. Codex never asks, so `ask` behaves as `auto` and the wrapper logs a warning. Its `approvalPolicy` option accepts only `never` and `on-failure` |

See each [backend page](../reference/backends/index.md) for its own options.

## What becomes a decision

| The agent asks | Decision | Options |
|---|---|---|
| Permission, or a yes or no confirmation | Kind `consent` | The agent's own options. An option that takes feedback accepts your `--note` |
| One question with choices | Kind `input` | The agent's choices. If the agent allows a free answer, or gives no choices, you also get a free-text option: `freeform` |
| One question with no choices | Kind `input` | The free-text option |

For a free-text answer, use the option ID `freeform` and put your answer in `--note`:

```
krama decide dec_01M9X1J5Q8R2W6B3N4T7Y0ZCDE freeform --note "Use the staging database"
```

Some requests are not turned into decisions: forms, sign-ins, several questions at once, and a question whose answer must stay secret. For these the agent's text reaches its caller as a question, as it did before.

## Deadlines and withdrawn requests

When the agent's request has a deadline, Krama expires the decision 30 seconds before it, so that the refusal still reaches the agent before the wrapper gives up.

When a decision expires, or the request is withdrawn, Krama declines on the agent's behalf. It picks the agent's reject option when there is one, and sends the reason "Nobody answered in time." or "The request was withdrawn." The run carries on without being stuck on the unanswered prompt.

If the run ends while an agent waits, Krama cancels the agent's task and the step is `canceled`.

## Limit per step

A step can raise at most 25 requests. On the 26th, Krama cancels the agent's task and fails the step with the message that the agent asked for input more than 25 times, so an agent that asks forever is stopped.

## When agents call agents

Who receives the request depends on the run's [delegation mode](../../adr/0008-delegation-modes.md).

- **`krama` mode.** Krama relays each call, so the request becomes a decision for a person, as above.
- **`native` mode (the default).** The orchestrator's own wrapper calls the agent, so the orchestrator receives the request. The [Krama guide](../concepts/krama-guide.md) tells it to answer a prompt itself when the action is clearly within the task it gave the agent. Anything outside that task, destructive, irreversible or uncertain goes to a person with the `request_decision` tool. It may also pass the same request on.

## Limits

- Only permissions, confirmations and single questions that are not secret become decisions. Other requests end the step as a question to its caller.
- `a2a-codex` cannot ask.
