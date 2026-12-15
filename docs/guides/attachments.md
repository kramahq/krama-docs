# Attaching files to a run

A run can start with files: images, documents, audio, video, anything. The team's agents read them as part of the request.

## Attach a file

In the web app, open **New run** and drop files on **Attach files**, choose them, or paste an image into the request. Each file uploads at once; start the run when they show **Attached**.

From the command line:

```
krama run <packId> --input "Write a post about this product" --attach ./photo.png --attach ./brand.txt
```

`krama runs show <runId>` lists a run's attachments, and the run page shows them with previews for images.

## How it works

A file is uploaded once and stored as an artifact. The run records only the artifact's id, never the bytes, so the server keeps no state about attachments beyond the artifact store.

Agents get a file in one of two ways. The server setting `--attachments` (or `KRAMA_ATTACHMENTS`) chooses:

| Mode | What happens | Use it when |
| --- | --- | --- |
| `workspace` | Each file is copied into the run's shared workspace under `inputs/`, with `inputs/manifest.json` listing them. The copy is a cache: Krama puts it back if it goes missing and after a restart | Agents run on the same machine as the server. This is the default |
| `reference` | Nothing is copied. Agents read a file through Krama's tools | Agents run elsewhere, or the store is shared object storage |
| `both` | Files are in the workspace and can also be read through the tools | Mixed teams |

Every agent of a run that has attachments gets three tools:

| Tool | What it returns |
| --- | --- |
| `attachments_list` | The files: name, type, size, checksum, and where each one is |
| `attachment_read` | The content itself: an image up to 4 MB as a picture, or text in pages of up to 256 KB |
| `attachment_url` | A link to download one file, valid for five minutes and usable once. For large or binary files. The agent needs a tool it is allowed to download with |

An agent can only reach the files attached to its own run. Agents are told not to change anything under `inputs/`; a change there never changes the stored file.

## Limits

| Flag | Variable | Default |
| --- | --- | --- |
| `--max-upload-mb <n>` | `KRAMA_MAX_UPLOAD_MB` | 100 MB for one file |
| `--max-attachments-mb <n>` | `KRAMA_MAX_ATTACHMENTS_MB` | 500 MB for one run |

A run takes at most 20 files. `--public-url <url>` (`KRAMA_PUBLIC_URL`) sets the address download links use when agents reach the server from another machine.

## Upload from a script

```
curl -X POST "$KRAMA_URL/api/v1/artifacts" \
  -H "Authorization: Bearer $KRAMA_TOKEN" \
  -H "Content-Type: image/png" \
  -H "X-Krama-Filename: photo.png" \
  --data-binary @photo.png
```

The body is the file itself. `X-Krama-Filename` is the name, percent-encoded. `X-Krama-Sha256` is optional and checked when present. The answer is the artifact; pass its `id` in `input.attachments` when you create the run.

## Safety

Krama treats an uploaded file as data. The type you send is only a label. Files are served with headers that stop a browser from running them, and only plain images, audio, video, PDF and text are shown in place; everything else downloads.
