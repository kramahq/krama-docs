# Environment variables

Every server setting that has a command-line flag also has a variable. A flag wins over its variable. A variable wins over the policy file. See [The policy file](../admin/policy.md) for the order.

## Server

| Variable | Flag | Meaning |
|---|---|---|
| `KRAMA_HOME` | `--home` | Where Krama keeps its data. Default `~/.krama` |
| `KRAMA_HOST` | `--host` | Address to listen on. Default `127.0.0.1` |
| `KRAMA_PORT` | `--port` | Port. Default 4747 |
| `KRAMA_ALLOW_REMOTE=1` | `--allow-remote` | Allow a host other than loopback |
| `KRAMA_TOKEN` | `--token` | Access token, at least 16 characters. Else `<home>/token`, generated if missing |
| `KRAMA_POLICY` | `--policy` | Policy file |
| `KRAMA_DATABASE_URL` | `--database-url` | Use Postgres |
| `KRAMA_PACKS` | `--pack` | Pack folders to load, separated by `;` on Windows and `:` elsewhere |
| `KRAMA_UI_DIR`, `KRAMA_UI=0` | `--ui-dir`, `--no-ui` | The web app to serve, or off |
| `KRAMA_RECOVERY` | `--recovery` | `auto` or `manual` |
| `KRAMA_CORS_ORIGINS` | `--cors` | Browser origins allowed by CORS, comma-separated |
| `KRAMA_PUBLIC_URL` | `--public-url` | The address people and agents reach the server at |
| `KRAMA_RUNNER_RELEASE_URL` | `--runner-release-url` | Where the runner installers download from. `https` only |
| `KRAMA_IDENTITY_FILE` | `--identity` | The identity provider file. Default `<home>/identity.json` if present |
| `KRAMA_IDENTITY_KEY` | | 32 bytes as base64. Seals secrets in the database. Else `<home>/identity.key` |
| `KRAMA_IDENTITY_KEY_PREVIOUS` | | Keys the identity key replaces, comma-separated. For [rotation](../admin/replicas.md#the-identity-key) |
| `KRAMA_OFFICIAL_SOURCE`, `KRAMA_OFFICIAL_SOURCE_SHA` | `--official-source`, `--official-source-sha` | The official source and its pinned commit. `off` turns it off |
| `KRAMA_MAX_UPLOAD_MB` | `--max-upload-mb` | Largest single upload. Default 100 |
| `KRAMA_MAX_ATTACHMENTS_MB` | `--max-attachments-mb` | Most bytes on one run. Default 500 |
| `KRAMA_ATTACHMENTS` | `--attachments` | `workspace`, `reference` or `both` |
| `KRAMA_ATTACHMENTS_LINK=1` | `--attachments-link` | Hard-link attachments into workspaces instead of copying |
| `KRAMA_METRICS=1`, `KRAMA_METRICS_TOKEN` | `--metrics` | Prometheus metrics at `/metrics`. A token is required beyond loopback |
| `KRAMA_SECRET_<NAME>` | | A secret the server holds. See [Credentials and secrets](../admin/credentials.md) |
| `KRAMA_AGENT_SHIM_LAUNCH=1` | | Start wrappers through their `.cmd` shim on Windows |

## Object storage

See [Use object storage](../guides/object-storage.md).

| Variable | Meaning |
|---|---|
| `KRAMA_OBJECT_STORE` | `s3` or `azure`. Unset: files stay in the data folder |
| `KRAMA_OBJECT_STORE_PREFIX` | Put in front of every object name |
| `KRAMA_S3_BUCKET`, `KRAMA_S3_REGION` | The bucket and its region. `AWS_REGION` also sets the region |
| `KRAMA_S3_ENDPOINT`, `KRAMA_S3_FORCE_PATH_STYLE` | The address of an S3-compatible store, and `true` if it has no host name per bucket |
| `KRAMA_AZURE_CONTAINER`, `KRAMA_AZURE_ACCOUNT_URL` | The container and its account |
| `KRAMA_AZURE_CONNECTION_STRING` | Used instead of the account URL. It holds a key |

## Policy

| Variable | Policy key |
|---|---|
| `KRAMA_ALLOWED_BACKENDS` | `allowedBackends` |
| `KRAMA_EXTERNAL_HOSTS` | `externalHosts` |
| `KRAMA_DELEGATION_MODE`, `KRAMA_DELEGATION_PROXY` | `delegation.mode`, `delegation.proxy` |
| `KRAMA_DEFAULT_BUDGET_USD` | `defaultBudgetUsd` |
| `KRAMA_DEFAULT_MAX_LOOPS` | `defaultMaxLoops` |
| `KRAMA_PLATFORM_ADMINS` | `platformAdmins` |
| `KRAMA_QUOTA_CONCURRENT_RUNS`, `KRAMA_QUOTA_RUNS_PER_DAY`, `KRAMA_QUOTA_SANDBOX_MINUTES_PER_MONTH`, `KRAMA_QUOTA_STORAGE_BYTES`, `KRAMA_QUOTA_RUNNERS` | `quotas.*` |
| `KRAMA_INTEGRATIONS_PROXY`, `KRAMA_INTEGRATIONS_NO_PROXY` | `integrations.proxy` |
| `KRAMA_IDENTITY_PRIVATE_HOSTS`, `KRAMA_SECRETS_PRIVATE_HOSTS` | `integrations.privateNetwork` |

## Several replicas

`KRAMA_REPLICAS=1` (`--replicas`), `KRAMA_REPLICA_NAME`, `KRAMA_REPLICA_LEASE_SECONDS`, `KRAMA_REPLICA_HEARTBEAT_SECONDS`. See [Several replicas](../admin/replicas.md).

## Hosted sandboxes

| Variable | Meaning |
|---|---|
| `KRAMA_PROVISIONER` | `inprocess`, `docker` or `kubernetes` |
| `KRAMA_RUNNER_IMAGE`, `KRAMA_RUNNER_CONTROL_URL` | The runner image and where sandboxes dial the server |
| `KRAMA_HOSTED_PACKS`, `KRAMA_HOSTED_AUTO` | Which packs are hosted (deprecated), and automatic hosting for agents with an organisation credential |
| `KRAMA_DOCKER_HOST`, `KRAMA_DOCKER_NETWORK`, `KRAMA_DOCKER_OWNER`, `KRAMA_DOCKER_RUNTIME`, `KRAMA_DOCKER_PULL`, `KRAMA_SANDBOX_WORKSPACE` | Docker provisioner |
| `KRAMA_SANDBOX_CPUS`, `KRAMA_SANDBOX_MEMORY_MB`, `KRAMA_SANDBOX_PIDS`, `KRAMA_SANDBOX_LIFETIME_SEC` | Default size of a sandbox |
| `KRAMA_K8S_*` | Kubernetes provisioner: kubeconfig, mode, runtime class, namespaces, egress, pools, classes, dense tier, tolerations, priority classes |
| `KRAMA_POOL_AUTOSCALE`, `KRAMA_POOL_WINDOW_MIN`, `KRAMA_POOL_LEAD_MIN`, `KRAMA_POOL_CAP`, `KRAMA_POOL_SCALE_DOWN_MIN`, `KRAMA_POOL_INTERVAL_SEC` | Warm-pool autoscaler |

All are described in [Hosted sandboxes and placement](../admin/sandboxes.md).

## Command line client

| Variable | Meaning |
|---|---|
| `KRAMA_URL` | The server to talk to. Default `http://127.0.0.1:4747` |
| `KRAMA_TOKEN` | The access token |
| `KRAMA_HOME` | Where the `token` file is |

## Runner on a person's machine

| Variable | Meaning |
|---|---|
| `KRAMA_SERVER` | The server `krama runner connect` attaches to when `--server` is not given |
| `KRAMA_ENROLL` | A one-time enrolment token, instead of `--enroll` |
| `KRAMA_HOME` | The runner's folder (default `~/.krama`, or `%LOCALAPPDATA%\Krama` on Windows) |
| `HTTPS_PROXY`, `HTTP_PROXY`, `NO_PROXY`, `NODE_EXTRA_CA_CERTS` | Proxy and extra certificate authorities |

## Installer scripts

`KRAMA_RELEASE_BASE` and `KRAMA_VERSION` override where `install.sh` and `install.ps1` download from and which version they install. `KRAMA_SIGNATURE_VERIFIER` names a program that checks the release signature.

## Runner container (hosted sandbox)

`KRAMA_CONTROL_URL`, `KRAMA_JOIN_TOKEN` (or `KRAMA_JOIN_TOKEN_FILE`), `KRAMA_RUNNER_ID`, and optionally `KRAMA_ORG_ID`, `KRAMA_RUN_ID`, `KRAMA_MAX_AGENTS`, `KRAMA_BACKENDS`, `KRAMA_LINK_LOST_EXIT_MS`. The provisioner sets these. You do not.
