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

## Which database user to use

Every organisation's data is kept apart by Postgres row-level security: each table holding an organisation's data only shows rows of the organisation a request acts in, and a query that names no organisation sees nothing. How that is enforced depends on the user Krama connects as.

- **Recommended: an ordinary user that owns Krama's tables.** Create the user without `SUPERUSER` or `BYPASSRLS`, make it the owner of the database (or give it `CREATE` on the schema), and connect as it. Krama turns on *forced* row-level security, so the rules apply to the owner too.
- **A superuser or a `BYPASSRLS` user also works**, but such a user skips row-level security. Krama then creates a restricted role, `krama_app`, and runs every organisation's queries as that role. The connecting user must be allowed to create roles (`SUPERUSER` or `CREATEROLE`). `krama_app` belongs to the whole Postgres cluster and is shared by every Krama database in it; its permissions are granted per database.

With the embedded database Krama always uses the second way; nothing needs configuring.

## What stays in the home folder

The database holds runs, steps, decisions, schedules, the event log and the audit ledger. Files stay in `<home>` on the machine that runs Krama, whichever database you use: the access token, installed packs, artifacts, audit blobs and the agents' working files.

## Limits

- The embedded database can be opened by one process at a time. Do not start two servers with the same `--home`.
- Krama does not move data between the embedded database and Postgres. Choose one when you first start a server.
