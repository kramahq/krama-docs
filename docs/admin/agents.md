# Agent catalogue and git home

Two things keep your agents organised: a catalogue that helps people find an agent by what it is for, and a git home that keeps what people build in the app in a repository you own.

## The agent catalogue

Open **Library**, **Agents**. Every agent is listed as one of two kinds:

- **Independent.** It has a place of its own, a directory in git or an address someone else serves it at. Any pack can use it by reference.
- **Part of a pack.** It is written inside one pack. It is listed so you can read it, and it is never offered to another pack.

Search in plain words, such as "reviews contracts". The answer is ranked. Each agent says what it needs, what it can change, what it costs to run and whether it can run here. Where Krama cannot tell, it says "unknown". It does not guess.

Four reviewed agents ship with Krama: a web researcher, a library-documentation researcher, a reviewer and a writer. They are kept in the official source (`kramahq/krama-packs`, `agents/`). Agents your organisation installed from git are listed beside them.

### Allow or block

Nothing is allowed by being listed. An administrator allows or blocks an agent, and each decision is on the audit record. A reviewed agent is a candidate until allowed. When a team uses a catalogue agent that is kept in git, the pack names that agent's folder at one exact commit. The pack then runs on another instance with no catalogue, as long as that instance can read the repository. A reviewed agent that you give another model is written into the pack instead.

### Add an agent from git

Choose **Add an agent from Git**. Enter the repository, the folder and an agent ID such as `reviewer/default`. **More options** holds the branch, tag or commit, and secret bindings by name: an environment variable name and a reference. Enter reference names, never values. Choose **Preview**, allow each permission, then **Install**. The flow is the same as for a pack. See [Install and update packs](../guides/packs.md) and [Packs and agents from git](../guides/git-library.md).

Registering an agent does not start a process or check that its backend is installed and signed in.

## The git home

The git home is one or more repositories you name, where what people make in the app is kept. One repository is the default. A repository is shared. It holds many agents (`agents/<name>/<backend>/`) and many packs (`packs/<name>/`).

Open **Manage**, **Git home** (administrators). Add a repository by address. For https, name a **secret** of the organisation that holds the token (add it under **Credentials** first). For ssh, Krama uses the key of the machine it runs on and no secret.

- The address never holds a user name, a token or a query.
- The token needs read and write access to that one repository and nothing more. Krama makes ordinary fast-forward pushes and never forces one. A protected branch that refuses direct pushes refuses Krama too. Use a branch of its own and merge from there.
- A repository never holds a credential. It names the secret.
- Krama never writes to the official source.

The app commits when a person confirms. Then it pushes as a step with a state: `pushed`, `committed_not_pushed` or `push_failed` with the reason. A failed push never loses a commit and can be tried again. A push has one deadline of 45 seconds for all its network steps.

What to store for GitHub, GitLab, Bitbucket, Azure DevOps and self-hosted hosts:

| Host | What to store in the secret |
|---|---|
| GitHub, fine-grained token | `<your-github-username>:<token>`, limited to the one repository with Contents read and write |
| GitHub App installation token | The token alone. It lasts one hour, so refresh it |
| GitLab | A project or personal token with `write_repository`: `oauth2:<token>` or `<username>:<token>` |
| Bitbucket Cloud | A repository access token with `repository:write`: `x-token-auth:<token>` |
| Azure DevOps | A personal access token with Code read and write: `<anything>:<token>`. A Microsoft Entra token: `Bearer <token>` |
| Self-hosted | `<username>:<token>`, or `Bearer <token>` if the server takes one |

For ssh on any host, Krama uses the ssh key and `known_hosts` of the user it runs as and never asks a question. Make a key for Krama only with no passphrase, add its public half to the repository as a deploy key with write access, and put the host's key in `known_hosts`. Without it every push fails with "the ssh host key of the remote is not known". Set `core.sshCommand` in the git configuration of that user, keeping `BatchMode=yes` in it. In a container, mount the key and `known_hosts` read-only and set `GIT_SSH_COMMAND`.

A host with a certificate from a private authority needs that authority in the trust store of the machine Krama runs on. Never turn certificate checks off.

## The official source

The reviewed agents and the official packs come from one repository at one pinned commit, by default `kramahq/krama-packs` at the commit the release was built against. To point at a fork, or turn it off, see [The policy file](./policy.md#official-source).
