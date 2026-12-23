# Use object storage

By default Krama keeps files in its data folder: the artifacts agents produce, the files people attach, long transcript entries, and the saved state of runs that wait for a person. You can keep them in object storage instead: Amazon S3, a store that speaks the S3 API such as Cloudflare R2 or SeaweedFS, or Azure Blob Storage.

Use it when the server runs on Kubernetes, when the files outgrow one disk, or when you want your storage provider's backups and encryption.

::: info Not in a release yet
Object storage comes with the next release of `kramahq`. Version 0.1.0 does not have it.
:::

## What moves

| Kept in object storage | Stays where it was |
|---|---|
| Artifacts and attachments | Runs, people, settings and the audit record: the database |
| Long transcript and audit entries | Agent workspaces: the machine or sandbox that runs the agent |
| Saved state of waiting runs | The access token, identity key and settings files: the data folder |

Each organisation's files are under a prefix of its own, `orgs/<organisation>/`.

## Amazon S3

Create a bucket, then start the server with:

```
export KRAMA_OBJECT_STORE=s3
export KRAMA_S3_BUCKET=acme-krama
export KRAMA_S3_REGION=eu-west-1
krama serve
```

Credentials come from the usual AWS places: `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`, a workload identity on Kubernetes, or the role of the instance. Prefer an identity over a key.

The server needs `s3:ListBucket` on the bucket, and `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject` and `s3:AbortMultipartUpload` on what is in it.

## Cloudflare R2

Create a bucket and an R2 API token with permission to read and write objects in it.

```
export KRAMA_OBJECT_STORE=s3
export KRAMA_S3_BUCKET=acme-krama
export KRAMA_S3_REGION=auto
export KRAMA_S3_ENDPOINT=https://<account id>.r2.cloudflarestorage.com
export AWS_ACCESS_KEY_ID=<access key id>
export AWS_SECRET_ACCESS_KEY=<secret access key>
```

## SeaweedFS, inside your own cluster

[SeaweedFS](https://github.com/seaweedfs/seaweedfs) is an open-source store you run yourself. Its S3 gateway listens on port 8333.

```
export KRAMA_OBJECT_STORE=s3
export KRAMA_S3_BUCKET=krama
export KRAMA_S3_ENDPOINT=http://seaweedfs-s3:8333
export KRAMA_S3_FORCE_PATH_STYLE=true
export AWS_ACCESS_KEY_ID=<access key>
export AWS_SECRET_ACCESS_KEY=<secret key>
```

Without an identity configuration the gateway lets anyone who can reach it read and write. Configure one, and create the bucket before you start Krama. Copies of the data and its backup are then yours to look after.

## Azure Blob Storage

```
export KRAMA_OBJECT_STORE=azure
export KRAMA_AZURE_CONTAINER=krama
export KRAMA_AZURE_ACCOUNT_URL=https://<account>.blob.core.windows.net
```

The server signs in with workload identity or a managed identity. Give it the role Storage Blob Data Contributor on the container. To use an account key instead, set `KRAMA_AZURE_CONNECTION_STRING` in place of the account URL.

## Share a bucket

Set `KRAMA_OBJECT_STORE_PREFIX`, such as `krama/production`, to keep Krama's files under a prefix. Two installations must never use the same bucket and prefix.

## Check it

At start the server writes, reads, lists and deletes a small object. If one of these fails it does not start, and says why. When it works it prints where files go:

```
Files: s3://acme-krama/
```

## Move an existing installation

1. Stop the server and back up the data folder and the database.
2. Set the variables and start it.

The first start copies the files to object storage. This can take a while. If it is interrupted, the next start continues. The files in the data folder are left as they are, and you can remove them when you are satisfied: `artifacts`, `audit-blobs` and `snapshots` under `<home>/orgs/<organisation>/`.

Going back is a copy the other way. Object names are the same as the paths under `<home>`, so copy `orgs/` from the bucket into the data folder, remove the variables and start the server.

## Good to know

- An upload passes through a temporary file in the data folder, so leave room there for the largest upload.
- `--attachments-link` cannot be used with object storage.
- Back up the database and the bucket together. A record in the database without its file cannot be opened.
- Do not set an expiry rule on the bucket, except one that removes unfinished multipart uploads.
