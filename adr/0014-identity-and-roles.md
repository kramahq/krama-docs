# ADR-0014: Every command carries a principal; roles are minimal; not multi-tenant

- Status: proposed; the "not multi-tenant" part is superseded by ADR-0036 (2026-12-15)
- Date: 2026-10-07
- Tasks: M5.5

## Context

Audit has to say who acted, and approvals and installs need to be limited to the right people. Krama is run by an organisation itself, so multi-tenant hosting is not a goal.

## Decision

Every command carries a principal (id, display name, roles). Roles are `admin`, `operator`, `approver`, `viewer`. Locally the static token maps to one local principal; OIDC is added later behind the same shape.

## Consequences

- Audit records and approval checks have an actor from the start.
- No tenant boundary to design or test.
- Role granularity may need to grow (for example, transcript access as its own permission).

## Revision (2026-12-15): organisations

"Not multi-tenant" and "no tenant boundary" are superseded by [ADR-0036](./0036-multi-tenant-control-plane.md). A principal now belongs to one or more organisations, and the roles `admin`, `operator`, `approver` and `viewer` are given per organisation. OpenID Connect is the sign-in when hosted; the static local token maps to a principal in a local install's built-in organisation. Runners ([ADR-0035](./0035-agents-run-under-runners-that-dial-out.md)) are principals of their own, belonging to an organisation and to the person who enrolled them. Every command carries an organisation as well as a principal.
