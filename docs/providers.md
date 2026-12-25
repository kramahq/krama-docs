# Providers and subscriptions

Krama does not sell or resell access to any model. Each agent signs in with a credential that you hold, and the provider's own terms apply to that credential. This page says how Krama treats each credential, what each provider's published terms say, and what we recommend.

::: warning The provider's terms are the authority
This page is guidance, not legal advice, and it is not a substitute for the provider's terms. Terms change. We read the pages below on **2026-12-22**. Read the current text before you rely on a subscription login with any tool, and ask the provider if you are unsure. If this page and the provider's terms disagree, the provider's terms win.
:::

## The short version

| Provider | A consumer subscription login with Krama | What we recommend |
|---|---|---|
| **GitHub Copilot** | May be used, on your own machine | Your Copilot login, on your own machine |
| **OpenAI Codex** | May be used, on your own machine | Your ChatGPT login on your own machine. Use an API key for automation |
| **Anthropic Claude** | **Do not use.** A consumer subscription through a third-party tool is a problem | An Anthropic API key, or Claude on Amazon Bedrock or Google Vertex AI |
| **Google Antigravity** | **Do not use.** A consumer subscription through a third-party tool is a problem | A Gemini API key, or Google Application Default Credentials |
| **OpenCode** | Depends on the model provider behind it. That provider's terms apply | Check the provider you connect to OpenCode, and follow its row above |

Two things hold for every provider:

- **A subscription login is used only on the person's own machine.** Never in a hosted sandbox. Krama refuses to place an agent that uses one in a hosted sandbox (see [ADR-0035](../adr/0035-agents-run-under-runners-that-dial-out.md)).
- **One person, one login.** Do not share a subscription between people or put it on a shared server.

## How Krama handles credentials

Each backend declares the ways an agent can sign in, called credential modes: `subscriptionLogin`, `apiKey` and `cloudCredential`. An agent states its mode with `authMode`. If it says nothing, the backend's own default applies. See [Credentials and secrets](./admin/credentials.md).

| Backend | Default mode | Other modes |
|---|---|---|
| `a2a-claude` | `subscriptionLogin` | `apiKey` (`ANTHROPIC_API_KEY`), `cloudCredential` (Bedrock or Vertex, not yet confirmed through the wrapper) |
| `a2a-codex` | `subscriptionLogin` | `apiKey` (`OPENAI_API_KEY`) |
| `a2a-copilot` | `subscriptionLogin` | `apiKey` (your own provider key through the `provider` option, not yet confirmed) |
| `a2a-opencode` | `subscriptionLogin` | `apiKey` (held by the OpenCode server, not yet confirmed) |
| `a2a-antigravity` | `apiKey` (`GEMINI_API_KEY`) | `cloudCredential` (`GOOGLE_APPLICATION_CREDENTIALS`) |

::: tip For Claude, set the mode yourself
`a2a-claude` defaults to the person's own Claude login when you say nothing. Given the terms below, set `authMode: apiKey` (or `cloudCredential`) on every Claude agent, and bind `ANTHROPIC_API_KEY` to a secret. The default exists so a local test works. It is not our recommendation.
:::

## GitHub Copilot

- **What GitHub says.** GitHub's documentation describes the Copilot CLI and SDK as working with a signed-in GitHub account: the SDK needs "the Copilot CLI … installed and authenticated", and it also documents bringing your own keys. GitHub's page on third-party coding agents says Claude and Codex agents "can be powered by your existing Copilot subscription". We did not find a statement in these pages that forbids driving the Copilot CLI with your own seat from your own machine, and also none that explicitly permits a third-party harness to do so. Business and Enterprise seats may need an administrator to enable the CLI.
- **In Krama.** The `a2a-copilot` wrapper uses your `gh` login or a `GITHUB_TOKEN` that carries your Copilot seat. A seat belongs to a person, so it is used on that person's machine only. The work draws on your Copilot plan, and GitHub bills Copilot in AI credits. Copilot Pro and Pro+ annual plans that stayed on the older billing still use premium requests. See GitHub's page on [what changed with billing](https://docs.github.com/en/copilot/reference/copilot-billing/request-based-billing-legacy/what-changed-with-billing) (read on 2026-12-25). Krama records the number Copilot gives with each model call as credits, not dollars. Those credits are not GitHub AI credits. See [Usage and cost (data)](./reference/usage-and-cost.md#copilot-credits-are-not-dollars).
- **Sources.** [Copilot SDK: getting started](https://docs.github.com/en/copilot/how-tos/copilot-sdk/sdk-getting-started) · [About third-party coding agents](https://docs.github.com/en/copilot/concepts/agents/about-third-party-agents) · [GitHub Terms of Service](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service)

## OpenAI Codex

- **What OpenAI says.** Codex can sign in with a ChatGPT account (subscription access) or with an API key (usage-based billing). OpenAI's authentication page says "API keys are still the recommended default for automation" and to use API key authentication "for programmatic Codex CLI workflows, such as CI/CD jobs". It tells you to treat the cached login file `~/.codex/auth.json` "like a password". OpenAI's separate *Sign in with ChatGPT* terms, which bind apps that offer that sign-in, require an app to use a person's plan only for the application they connected, and forbid general-purpose API access for other tools, and pooling, reselling or sharing plan usage.
- **In Krama.** The `a2a-codex` wrapper uses the Codex CLI's own login on the person's machine, or `OPENAI_API_KEY`. Keep the login on that person's machine. Do not share `auth.json`. For scheduled, unattended or shared use, use an API key.
- **Sources.** [Codex authentication](https://learn.chatgpt.com/docs/auth) (also at `developers.openai.com/codex/auth`) · [Sign in with ChatGPT terms](https://openai.com/policies/sign-in-with-chatgpt-terms/) (the version we read took effect 4 November 2026) · [Using Codex with your ChatGPT plan](https://help.openai.com/en/articles/11369540)

## Anthropic Claude

- **What Anthropic says.** Claude Code's *Legal and compliance* page says OAuth authentication "is intended exclusively for purchasers of Claude Free, Pro, Max, Ultra, Team, and Enterprise subscription plans and is designed to support ordinary use of Claude Code and other native Anthropic applications". It says developers "building products or services that interact with Claude's capabilities, including those using the Agent SDK, should use API key authentication through Claude Console or a supported cloud provider". It adds that Anthropic "does not permit third-party developers to offer Claude.ai login into their own applications, or to route requests through Free, Pro, Max, or Ultra plan credentials on behalf of their users", and that Anthropic may enforce this without prior notice. The same page says an end user may sign in to the *unmodified* Claude Code binary with their own subscription.
- **In Krama.** `a2a-claude` is built on the Claude Agent SDK. We therefore treat a consumer Claude subscription as unsuitable behind Krama. Use an Anthropic API key, or Claude on Amazon Bedrock or Google Vertex AI with your cloud account's credentials. Such credentials are also the only ones that can run in a hosted sandbox.
- **Sources.** [Claude Code: Legal and compliance](https://code.claude.com/docs/en/legal-and-compliance) · [Consumer Terms of Service](https://www.anthropic.com/legal/consumer-terms) · [Commercial Terms of Service](https://www.anthropic.com/legal/commercial-terms)

## Google Antigravity

- **What Google says.** The Antigravity terms prohibit "using entitlements or credentials (such as OAuth tokens)" directly in third-party software, tools or services outside the official Antigravity runtime, modifying or bypassing the runtime, using the harness as a raw model proxy, and sharing, pooling or reselling entitlements across users. They permit running the unmodified harness through its supported interfaces, wrapping it with a third-party interface, calling it as a tool or subagent from another harness, and using the Antigravity CLI in headless mode. They say violations "may result in suspension" of access with an appeal path. Where a third-party model is chosen, that model's terms apply. The page we read shows no effective date.
- **In Krama.** The `a2a-antigravity` wrapper uses the Antigravity SDK with a Gemini API key or Application Default Credentials. It has no subscription mode. Do not feed it a consumer subscription. Use `GEMINI_API_KEY`, or a service account or workload identity through `GOOGLE_APPLICATION_CREDENTIALS`.
- **Sources.** [Antigravity terms](https://antigravity.google/terms)

## OpenCode

OpenCode is a tool that connects to other providers. What you may do depends on the provider you connect to it.

- **What OpenCode says.** Its provider documentation lists many ways to connect: provider API keys, a ChatGPT sign-in, GitHub Copilot through device sign-in, Claude through your own Claude Code login, a Google AI Ultra sign-in (labelled a pilot), and cloud providers (Azure, Amazon Bedrock, Google Vertex AI). It notes that ChatGPT-plan usage counts against your plan, and that the Google sign-in follows Google's unpaid-services terms, including logging of prompts and code.
- **In Krama.** Krama cannot tell what an OpenCode server is signed in with, so the descriptor treats it as a subscription login by default and never places it hosted. Check the terms of the provider behind it, using the rows above. If that provider is Anthropic or Google, use an API key or cloud credential. For hosted use, give the OpenCode server provider API keys.
- **Sources.** [OpenCode providers](https://opencode.ai/docs/providers/)

## Practical rules

1. Put a subscription login only on the machine of the person it belongs to, and let that person's runner use it. See [Connect your own machine](./guides/connect-your-machine.md).
2. Use API keys or cloud credentials for anything shared, scheduled to run unattended on a server, or hosted. Store them in the [secret store](./admin/credentials.md).
3. For Claude and Antigravity, use API keys or cloud credentials everywhere.
4. Set `authMode` on every agent so nothing depends on a default.
5. Watch each provider's terms. Krama's `a2a-wrapper` backends do not change what a provider allows.
