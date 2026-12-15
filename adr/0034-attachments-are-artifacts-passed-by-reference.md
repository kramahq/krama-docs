# ADR-0034: Attachments are artifacts, passed by reference

- Status: accepted
- Date: 2026-12-15
- Tasks: none recorded

## Context

People need to give a run files: a product photo, a brand guide, a log. Krama runs on one laptop with files on disk, and it also runs hosted, with object storage behind the artifact store, several server instances, and agents that may be on other machines. The agent wrappers accept only text in a message, so a file cannot travel inside the request to an agent.

## Decision

An attachment is an artifact. It is uploaded once to the artifact store, and a run names its attachments by artifact id in `input.attachments`. The artifact store is the only record. The server holds no other state about attachments.

Agents reach a file in one of two ways, chosen by a server setting:

- `workspace`: Krama copies the file into the run's shared workspace under `inputs/`. The copy is a cache. Krama checks it when a run starts or recovers and puts back what is missing.
- `reference`: nothing is copied. Agents use Krama's tools: `attachment_read` returns the content in the tool result (an image as a picture, text in pages), and `attachment_url` gives a short-lived link for large or binary files.

`both` does the two together. The default is `workspace`, or `reference` when the store can make its own download links.

The artifact store port gains a streamed write and two optional abilities: making a download link, and placing content at a local path. A store that lacks them still works; Krama falls back to its own single-use links and to reading the bytes.

A tool call is tied to the calling agent's run, so an agent reaches only the files attached to that run.

## Consequences

- The same run works on a laptop and on shared storage without change, and a server instance can be replaced at any time.
- A copy in the workspace is made by copying, not by linking, so an agent that changes it cannot change the stored file. Linking is an option for large files on trusted machines.
- A download link alone is not enough for an agent whose own permissions stop it from downloading. `attachment_read` exists for that reason: a real run failed with links only and passed with it.
- Uploaded files are served as data: no type sniffing, a sandbox policy, and a download for anything that is not a plain image, audio, video, PDF or text.
- Attachments on schedules are left out. They need a rule for how long an uploaded file lives.
- Uploads that no run uses are not cleaned up yet.
