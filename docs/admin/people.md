# Organisations and people

An **organisation** is the unit that owns packs, runs, credentials, tools, machines and the audit record. Every request acts in one organisation, and each organisation's data is kept apart by Postgres row-level security.

A local install has one built-in organisation, `org_local`. The static access token is an administrator in it. A shared installation has an organisation per team or customer.

## Roles

There are six roles, in a ladder. Each role can do everything the roles before it can, and one thing more.

| Role | Can |
|---|---|
| Viewer | See runs, results and activity |
| Requester | Start work and steer their own runs |
| Approver | Answer questions in the Inbox |
| Author | Build packs, agents and skills, and preview a source before it is installed |
| Operator | Control anyone's runs, schedules and the running system, and attach machines |
| Administrator | Install packs, change settings, and manage machines, keys and people |

A person holds a role in each organisation they belong to. Send `X-Krama-Org` to act in a particular organisation when you belong to several.

## The People page

Under **Manage**, **People** lists everyone who has signed in to the organisation, with their role. Choose a person to change their role. The dialog says what the person gains or loses before anything changes. The only administrator cannot be made something else. Ids and dates are behind **Details**.

The same is available over HTTP: `GET /members` and `PATCH /members/{userId}`, for administrators.

## How people get in

- **Locally**, with the access token. See [Getting started](../guides/getting-started.md).
- **With your identity provider**, which gives each organisation its own sign-in and a first role. See [Sign-in with OIDC](./sign-in.md). Someone who signs in for the first time becomes a member with the connection's default role, or the role their claims map to.

## Notes

- Runners are principals too. A machine belongs to the organisation and to the person who attached it. See [Machines and runner updates](./machines.md).
- A new role counts at once, with no new sign-in.
- The organisation's audit record names who installed, updated, restored or removed a pack, and the role they held when they did it. See [Audit export and verify](./audit.md).
