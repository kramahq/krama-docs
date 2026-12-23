# ADR-0040: Files live behind one storage interface and may be in object storage

- Status: accepted for files; proposed for shared state and Git repositories
- Date: 2026-12-23
- Tasks: none recorded

## Context

Several servers can share one database, but they also need a disk that all of them can write, because artifacts, installed packs and Git repositories are files. Most cloud block storage can be attached to one machine at a time, so this rules out the ordinary disk of most clusters. Shared file systems exist, but they are slow with Git, and their locks are not dependable.

People run Krama on a laptop, on AWS, on Azure, on Cloudflare and on their own hardware. A laptop must keep working with no service beside it.

What is on disk is of three kinds, and they need different things:

- **Bytes that never change**: artifacts, transcript bodies, snapshots. Named by their hash.
- **Small documents that change**: which packs and agents are installed, which commit a source is pinned to. A server reads them once and keeps them in memory, so even with a shared disk one server does not see what another changed.
- **Git repositories** that Krama writes: packs made in the Studio, and clones that may hold commits not pushed yet.

## Decision

**Bytes go to object storage, through one small interface.** It has seven operations: put, get, stream, size, list, folders and remove. There are two drivers: S3, which also serves Cloudflare R2, SeaweedFS and other stores that speak its API, and Azure Blob Storage, which has its own API. Files on disk stay the default.

- An object's name is the path the file has on disk. Moving an installation, in either direction, is a copy.
- The server does the reading and writing. It does not hand out presigned links, since a store inside a cluster is often not reachable by the person or agent that would follow one.
- The server checks the store before it opens anything else and does not start if it cannot use it.
- Krama does not include a store. SeaweedFS is the one we document and test for people who run their own.

**Small documents go to the database** when servers share one. Each has a version, and a write that is based on an old version is refused.

**Git repositories keep their lasting copy in object storage.** The local disk is a cache of it. A repository is changed under a lock held in the database, and a new version is uploaded before the database points to it.

## Consequences

- With all three in place, servers need no shared disk, and a server can start on an empty one.
- Until the last two are built, several replicas still need a volume that every one can write.
- Each upload is written to a temporary file first, because an object is named by its hash and the hash is known only at the end.
- Backups have two parts, the database and the bucket, and must be taken together.
- Two client libraries are added to the package. Each is loaded only when its store is used.
- A store that is unreachable does not take the server out of service: runs continue, and what needs a file fails.
