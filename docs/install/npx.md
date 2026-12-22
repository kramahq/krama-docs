# Install with npx

After the first release you will start Krama with one command and no install step. This page describes that route.

<!-- NPM-PLACEHOLDER: not published yet; remove this note at first release -->
Not on npm yet. Until the first release, install from a checkout. See [From a checkout](./checkout.md).

## What you need

- Node.js 24 or newer.
- The agent wrappers your pack uses, installed and signed in. For example `npm i -g a2a-claude@1.2.0`. Each [backend page](../reference/backends/index.md) gives its command.
- git, if you install packs from a git repository.

## Start the server

<!-- NPM-PLACEHOLDER: not published yet; remove this note at first release -->
Not on npm yet. Until the first release, install from a checkout.

```
npx kramahq serve --pack ./my-pack
```

The package provides the commands `kramahq` and `krama`. Every other page in these docs writes the command as `krama`. With `npx`, write `npx kramahq` in its place.

```
Krama is running at http://127.0.0.1:4747
Home: ~/.krama
A new access token was written to ~/.krama/token
Press Ctrl-C to stop.
```

The server listens on `127.0.0.1` port 4747, keeps its data in `~/.krama` and writes an access token to `~/.krama/token` the first time it starts. See [Getting started](../guides/getting-started.md) for the first run.

## The web app

<!-- NPM-PLACEHOLDER: not published yet; remove this note at first release -->
Not on npm yet. Until the first release, install from a checkout.

The command line finds the web app only inside a checkout, where `pnpm build` makes it. A package installed from npm does not carry it. To use the web app with `npx kramahq`, point the server at a build with `--ui-dir <folder>` (or `KRAMA_UI_DIR`). If the release notes say that the package now includes the web app, follow them.

<!-- NPM-PLACEHOLDER: not published yet; remove this note at first release -->
Not on npm yet. Until the first release, install from a checkout.

```
npx kramahq serve --ui-dir ./krama-ui
```

Without a web app, everything on the command line works. See the [command line reference](../guides/cli.md).

## Connect another machine's commands

```
export KRAMA_URL=http://krama.example.com:4747
export KRAMA_TOKEN=<token>
```

<!-- NPM-PLACEHOLDER: not published yet; remove this note at first release -->
Not on npm yet. Until the first release, install from a checkout.

```
npx kramahq status
```

## Next

- [Getting started](../guides/getting-started.md)
- [Providers and subscriptions](../providers.md)
