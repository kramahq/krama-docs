# Install from a checkout

This route builds the server, the command line and the web app from source. Use it to change Krama. To only run it, [`npx kramahq`](./npx.md) is shorter.

## What you need

- Node.js 24 or newer.
- pnpm. The repository pins its version in `package.json`; `corepack enable` makes the right one available.
- git.
- The agent wrappers your pack uses, installed and signed in. See the [backend pages](../reference/backends/index.md).

## Build

```
git clone https://github.com/kramahq/krama.git
cd krama
pnpm install
pnpm build
```

`pnpm build` builds every package, including the web app in `apps/ui/dist`. The server finds that folder on its own.

## Run

The command line is `node apps/cli/dist/main.js`. The rest of the docs call it `krama`. Define it once for your shell:

```
alias krama="node $PWD/apps/cli/dist/main.js"
```

In PowerShell, use a function:

```
function krama { node "$PWD\apps\cli\dist\main.js" @args }
```

Start the server with a pack and open the link it prints:

```
krama serve --pack ./my-pack
```

```
Krama is running at http://127.0.0.1:4747
Open http://127.0.0.1:4747/#token=…
Home: ~/.krama
A new access token was written to ~/.krama/token
Press Ctrl-C to stop.
```

The link is printed in full only on a terminal. Without it, open the address and paste the token from `~/.krama/token`.

## Check that it works

```
krama status
```

```
Server:            ok (version 0.1.0)
Active runs:       0
Pending decisions: 0
```

## Run the tests (optional)

`pnpm test` is the quick loop. Slow tests are left out of it. Set `KRAMA_SLOW_TESTS=1` to run them as well.

## Next

- [Getting started](../guides/getting-started.md): load a pack and start a run.
- [Connect your own machine](../guides/connect-your-machine.md), if the server runs somewhere else.
