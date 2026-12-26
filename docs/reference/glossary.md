# Glossary

**A2A.** The Agent2Agent protocol. Krama talks to every agent through an A2A wrapper.

**Administrator.** The highest role in an organisation.

**Agent.** One of the coding agents Krama runs, started through a wrapper.

**Artifact.** A file a run produced or a person attached. Stored once and referred to by ID.

**Audit.** See *control audit* and *transcript*. Both are hash-chained and append-only.

**Backend.** The descriptor that tells Krama how to start and configure one kind of wrapper.

**Budget cap.** A limit on a run's reported spend, in US dollars.

**Catalogue.** A list that helps people find agents or tools. Nothing is allowed by being listed.

**Control audit.** The record of who did what.

**Credential mode.** How an agent signs in: `subscriptionLogin`, `apiKey` or `cloudCredential`.

**Decision.** A question for a person. It appears in the Inbox and the run waits for the answer.

**Delegation mode.** How the orchestrator calls its team: `native` or `krama`.

**Git home.** The repository where what is built in the app is kept.

**Hibernation.** A waiting hosted run gives its sandbox back and gets a new one when it carries on.

**Hosted.** Running in a sandbox that Krama creates for a run.

**Identity key.** The key that seals secrets in the database.

**Inbox.** Where decisions wait for a person.

**Orchestrator.** The agent of a pack that plans the work and calls the others.

**Organisation.** The unit that owns packs, runs, credentials, machines and the audit record.

**Pack.** A versioned team of agents, installed from git.

**Phase.** A stage of a run that the orchestrator plans and records.

**Placement.** The decision of where each agent of a run runs.

**Policy file.** `policy.json`, what the operator allows.

**Replica.** One of several servers that share a database.

**Run.** One piece of work done by one pack.

**Runner.** The program that starts agents on one computer and connects out to the server.

**Seal.** The final position and hash of a transcript, written on the control chain when a run ends.

**Secret reference.** A name that stands for a secret. Packs and agents hold the name, never the value.

**Step.** One call to one agent.

**Subscription login.** A person's own login to a provider's plan. Used on their own machine only.

**Transcript.** The full, hash-chained record of what passed through Krama in a run.

**Wrapper.** The program that exposes a coding agent over A2A.
