# Use Postgres

By default Krama keeps its data in an embedded Postgres database in the folder `<home>/db`. It needs no setup. Point Krama at your own Postgres server when you want to back up, monitor or host the database yourself.

## Connect

Give the server a connection string:

```
krama serve --database-url postgres://krama:<password>@db.example.com:5432/krama
```

Or set it in the environment, which keeps the password out of the process list:

```
export KRAMA_DATABASE_URL=postgres://krama:<password>@db.example.com:5432/krama
krama serve
```

The URL must start with `postgres://` or `postgresql://`. The flag wins over the variable.

## Prepare the database

1. Create an empty database and a user for Krama.
2. Give the user permission to create tables in it.
3. Start the server.

Krama creates its tables the first time it connects and applies any later changes to them on each start. You do not run migrations yourself.

When the server starts it prints the database host and port, never the connection string:

```
Database: Postgres at db.example.com:5432
```

The connection string holds a password, so Krama does not log it or return it from the API.

## What stays in the home folder

The database holds runs, steps, decisions, schedules, the event log and the audit ledger. Files stay in `<home>` on the machine that runs Krama, whichever database you use: the access token, installed packs, artifacts, audit blobs and the agents' working files.

## Limits

- The embedded database can be opened by one process at a time. Do not start two servers with the same `--home`.
- Krama does not move data between the embedded database and Postgres. Choose one when you first start a server.
