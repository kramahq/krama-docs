# Install as one container

The standalone image holds the server, the web app and all five agent backends: Claude, Codex, Copilot, OpenCode and Antigravity. Nothing is downloaded when it runs. It is meant for a test instance or a small team.

::: warning Agents share the container
Agents run as child processes inside the same container as the server. There is no isolation between them. For a shared installation, use [sandboxes](./kubernetes.md) instead.
:::

## Get the image

The image is built from `deploy/images/standalone/Dockerfile` in the [krama repository](https://github.com/kramahq/krama). The project's build workflow publishes it to `ghcr.io/kramahq/server` with a tag that starts with `standalone-`. Check the release notes for the tag of the version you want. To build it yourself, from the root of a checkout:

```
docker build -f deploy/images/standalone/Dockerfile -t krama-standalone .
```

## Run it

```
docker run -d --name krama -p 4747:4747 -v krama-data:/data krama-standalone
```

The server listens on `0.0.0.0:4747` inside the container and keeps everything in the volume at `/data`: the database, the access token, installed packs, artifacts and agent files. The container runs as user `10001`.

Read the access token from the volume:

```
docker exec krama cat /data/token
```

Open `http://localhost:4747` and paste the token on the sign-in page. Pass your own token with `-e KRAMA_TOKEN=<at least 16 characters>`.

## Give the agents a login

The image has the agents but not your logins.

- **API key.** Pass the key to the agent through a secret reference. See [Credentials and secrets](../admin/credentials.md) and each [backend page](../reference/backends/index.md).
- **A subscription login.** Do not sign a personal subscription in inside a shared container. A subscription login belongs on the person's own machine. See [Providers and subscriptions](../providers.md).

## Put it behind TLS

The server speaks plain HTTP. Put a reverse proxy in front of it for anything beyond your own machine, and set `--public-url` (or `KRAMA_PUBLIC_URL`) to the address people use. Sign-in with an identity provider and the runner installers need it.

## Next

- [Use Postgres](../guides/postgres.md) instead of the embedded database.
- [Upgrading](./upgrading.md).
