# HTTP API

Everything the web app and the command line do goes through one HTTP API under `/api/v1`. You can call it from your own scripts.

## Authenticate

Send the access token as a bearer token:

```
curl -H "Authorization: Bearer $KRAMA_TOKEN" http://127.0.0.1:4747/api/v1/runs
```

On a server with sign-in, a browser uses a session cookie instead, and a request that changes something also needs the session's CSRF token. Send `X-Krama-Org` to act in one organisation when you belong to several.

## The contract

The server publishes its own description of the API as OpenAPI:

```
curl http://127.0.0.1:4747/api/v1/openapi.json
```

Every route, its role and its request and response shapes are there. `GET /api/v1/capabilities` and `GET /api/v1/health` need no token. `GET /api/v1/me` says who you are, your roles and the organisation you act in.

## Roles

A route needs a role on the ladder viewer, requester, approver, author, operator, administrator. The OpenAPI document names each route's. See [Organisations and people](../admin/people.md).

## Conventions

- A list answers `{ "items": […], "nextCursor": … }`. Pass `cursor` for the next page.
- A refused request answers a problem object with a code such as `validation_failed` or `quota_exceeded`, a plain sentence, and the fields at fault.
- A long operation answers `202` with an operation to follow at `GET /operations/{id}`.
- `POST` with an `Idempotency-Key` header is safe to repeat.
- Live events: ask for a ticket with `POST /events/tickets`, then open `GET /events`.

## A typed client

The command line uses a hand-written TypeScript client, `@kramahq/sdk`, in the krama repository.

## Guides that use the API

- [Schedules and triggers](../guides/schedules-and-triggers.md): creating schedules and signing webhooks
- [Attach files](../guides/attachments.md#upload-from-a-script): uploading a file
- [Audit export and verify](../admin/audit.md)
