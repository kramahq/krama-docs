# Install with npx

You start Krama with one command and no install step. This is the recommended way to try it on your own machine. To change Krama itself, use [From a checkout](./checkout.md).

## What you need

- Node.js 24 or newer.
- The agent wrappers your pack uses, installed and signed in. For example `npm i -g a2a-claude@1.4.0`. Each [backend page](../reference/backends/index.md) gives its command.
- git, if you install packs from a git repository.

## Start the server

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

The package includes the web app, and `npx kramahq serve` serves it. Open the link the server prints. To serve a different build, use `--ui-dir <folder>` (or `KRAMA_UI_DIR`). `--no-ui` turns the web app off. Everything on the command line works with or without it. See the [command line reference](../guides/cli.md).

## Connect another machine's commands

```
export KRAMA_URL=http://krama.example.com:4747
export KRAMA_TOKEN=<token>
```

```
npx kramahq status
```

## Next

- [Getting started](../guides/getting-started.md)
- [Providers and subscriptions](../providers.md)
