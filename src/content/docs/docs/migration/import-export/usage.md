---
sidebar_position: 3
title: "Usage"
description: "Vandelay's per-account commands, the archive file, credentials, common options, run summaries, dry runs, interruption, archive inspection and exit codes."
---

[Vandelay](https://github.com/stalwartlabs/vandelay) has three per-account commands:

- `import` reads an account from a source into a local archive.
- `export` writes an archive to a target JMAP server.
- `inspect` shows the contents of an archive, without network access.

The same binary also provides `migrate`, `tui` and `serve`, which drive a whole-server or single-account migration into Stalwart from one project. They are described in the [migration overview](/docs/migration/); this page covers the per-account commands.

The archive is a single SQLite file, and it is the last positional argument of every command:

```sh
vandelay import <source> [options...] <ARCHIVE>
vandelay export [options...] <ARCHIVE>
vandelay inspect <ARCHIVE> [TYPE] [--limit <N>] [--offset <N>]
```

## Archive file

`import` and `export` create the archive when it does not exist, so a mistyped path produces a new, empty archive. `inspect` never creates one: it opens the archive read-only, and a path that does not exist ends with exit code 7, while an existing empty file is refused with `archive is empty: nothing has been imported into it`. A read-only open can leave SQLite's `-wal` and `-shm` files beside the archive, and the next import or export removes them.

A running import or export holds the archive exclusively, so a second run on the same file fails with exit code 7. An archive that belongs to a `vandelay migrate` project and is held by its runner is refused by `inspect` with ``archive in use by the project runner; use `vandelay migrate inspect` ``.

Each archive records the version of its format. `import` and `export` upgrade an archive in an older, compatible format in place when they open it. Two cases are refused with exit code 7:

- An archive written by Vandelay 1.x is refused with `archive was written by an incompatible vandelay version (schema <n>, expected <m>); import into a new archive`. Its account must be imported again into a new archive.
- An archive written by a newer Vandelay is refused with `archive was written by a newer vandelay version (schema <n>, this version reads up to <m>); upgrade vandelay`.

## Repeating a run

There is no separate command to resume, update or synchronise. Running the same import or export again against the same archive completes an interrupted run, and a later run copies what changed since the previous one. Repeating the command is therefore the response to almost any interruption. The [overview](/docs/migration/import-export/#repeated-runs) describes what a repeated import and a repeated export do.

## Credentials

Vandelay authenticates once per run, with the credentials given on the command line.

When the target or the source is a JMAP server, the credentials may belong to an administrator. The account to read or write is then selected with `--account-name` or `--account-id`, and Vandelay acts on that account through the administrator's session, so the users' own passwords are never needed. Whether an administrator may act on another account is decided by the server. On Stalwart, it requires the `impersonate` [permission](/docs/ref/permissions).

For an IMAP or ManageSieve source, the equivalent is a master user or administrator login, in one of two forms:

- A master login string, such as Dovecot's `user%master`, passed as the `--auth-basic` user name. The server parses the string, so any form the server accepts works.
- `--auth-as <USER>` together with `--auth-basic`. Vandelay then authenticates with SASL `PLAIN`, sending the `--auth-basic` credentials and `USER` as the authorization identity, which is how a Dovecot master user, a Zimbra administrator or a Cyrus administrator acts on another account. The server must offer `PLAIN`, because `LOGIN` cannot carry an authorization identity, and it must honour that identity: a server that ignores it signs in the `--auth-basic` user, and Vandelay then archives that user's mail under the other account's name. Stalwart currently ignores the authorization identity, so a Stalwart source is read with the [JMAP importer](/docs/migration/import-export/import/jmap) instead.

Secrets are taken from a flag, an environment variable or a prompt, in that order:

| Secret | Flag | Environment variable |
| --- | --- | --- |
| Password for `--auth-basic` | `--auth-password <PASS>` | `VANDELAY_PASSWORD` |
| Token for `--auth-bearer` | `--auth-bearer <TOKEN>` | `VANDELAY_TOKEN` |
| Microsoft Graph token | `--access-token <TOKEN>` | `VANDELAY_GRAPH_TOKEN` |
| Microsoft Graph client secret | `--client-secret <SECRET>` | `VANDELAY_GRAPH_CLIENT_SECRET` |
| Exchange EWS client secret | `--ews-client-secret <SECRET>` | `VANDELAY_EWS_CLIENT_SECRET` |

When neither the flag nor the variable is set, Vandelay prompts for the secret without echoing it, provided standard input is a terminal. Otherwise, it stops with a usage error, for example `no password provided: pass the flag, set $VANDELAY_PASSWORD, or run on a TTY for an interactive prompt`. The Exchange EWS client secret is the exception. Vandelay never prompts for it, and without it uses the next authentication method described in [Exchange EWS](/docs/migration/import-export/import/exchange-ews#authentication).

Some credentials are files rather than secret values, and are given as paths: a Google service account key for the [IMAP importer](/docs/migration/import-export/import/imap#authentication) (`--auth-service-account`), and a certificate and private key for the [Graph importer](/docs/migration/import-export/import/exchange-graph#authentication) (`--client-certificate`, `--client-key`).

A secret given as a flag value is visible in the process list and the shell history, so the environment variable or the prompt is preferred. Credentials are never written to the archive.

`--auth-bearer`, `--access-token` and `--client-secret` need care on the command line. Each takes an optional value, so a positional argument that directly follows it is read as the secret. When the secret comes from the environment, place another option between the flag and the archive, or put the flag before other options.

## Common options

`import` and `export` accept the following options. Of these, `inspect` accepts only `--color`:

| Option | Default | Meaning |
| --- | --- | --- |
| `-j, --threads <N>` | number of logical CPUs | Size of the worker pool. |
| `--dry-run` | off | Read and compare, and report what would change, without writing. |
| `-v, --verbose` | off | More output; repeatable up to `-vvv`. Cannot be combined with `--quiet`. |
| `-q, --quiet` | off | Only warnings and errors. |
| `--max-retries <N>` | `5` | Maximum attempts per request after transient failures. |
| `--allow-invalid-certs` | off | Accept self-signed and otherwise invalid TLS certificates. |
| `--color <WHEN>` | `auto` | Colour output: `auto` (on a terminal only, honouring `NO_COLOR`), `always` or `never`. |

`--threads` is an upper bound rather than an exact count. For JMAP imports and exports, the worker pool is also limited by the concurrency that the server advertises. Against Stalwart, a login that holds the `unlimitedRequests` [permission](/docs/ref/permissions), such as an administrator acting on another account through `--account-name`, is exempt: Vandelay then runs as many requests in parallel as `--threads` allows, and with `unlimitedUploads` it also uploads blobs larger than the advertised upload limit. Vandelay reads these permissions once per run from Stalwart's `/api/account` endpoint, and falls back to the advertised limits when that request fails. A master user login keeps the limits of the user it signs in as.

The DAV, EWS and Graph importers have their own connection options, which `--threads` also caps. The ManageSieve, Maildir and Takeout importers run with one worker. `--allow-invalid-certs` is intended for test servers.

A certificate that fails verification, or a TLS handshake that the server refuses, ends the run at once with exit code 2, without retries, for every network source and for the target.

At the default verbosity, Vandelay writes progress lines per data type to standard error. Each `-v` adds more:

- `-v` adds progress per batch, account resolution and retry notices.
- `-vv` adds a line for every protocol call.
- `-vvv` adds request and response bodies, truncated to 8 KiB each, and backoff delays. Bodies include message content, but authentication headers are not printed, and IMAP login commands are masked.

## Run summary

At the end of a run, Vandelay prints a table of counts per data type to standard output, even with `-q`. An import that read mailboxes and messages, for example, ends with a summary of this form:

```text
Imported into alice.sqlite

  Type       Created  Fetched  Updated  Deleted  Skipped  Failed
  Mailboxes        3        3        0        0        0       0
  Emails        1250     1250        0        0        3       0
  Total         1253     1253        0        0        3       0
```

The import columns count the same way for every source: objects new in the archive, objects downloaded in this run, objects that changed, objects removed because they are gone from the source, objects skipped, and objects that failed. Unchanged objects are not counted. The `Total` row appears when more than one type was processed.

An export ends with `Exported from <ARCHIVE>` and the columns `Created`, `Matched`, `Updated`, `Destroyed` and `Failed`. When the target refused objects, a `Refused` column follows `Matched`, a "Not copied" section lists each refusal with what to change, and the run ends with `<n> objects were refused by the target; see "Not copied" for what to change before a re-run` and exit code 5. A dry run uses the titles `Dry run: import into <ARCHIVE>` and `Dry run: export from <ARCHIVE>`.

When requests were retried, the summary adds a line such as `Retries: 4 (1 honoured Retry-After)`. It counts only retries that were actually sent. A server's `Retry-After` is honoured up to 10 minutes.

## Dry runs

`--dry-run` connects and reads, but writes nothing: neither to the archive on import, nor to the target on export. What it reports depends on the command:

- A JMAP, IMAP or Maildir import reports, per data type, the objects that are new on the source, the objects that disappeared from it, and the objects already in the archive.
- A CalDAV, CardDAV or WebDAV import has nothing to compare with and counts everything on the source as new.
- An EWS or Graph import lists the folders, calendars and address books it would read.
- A Takeout import counts the matching files.
- An export prints `Export plan (dry run, nothing written)` with, per data type, the archived objects that would be created and those already on the target. With `--prune`, it adds a `Destroy` column, followed by a `Prune plan` table of the target objects that match nothing in the archive, with a sample of their identifiers.

A dry run does not apply source-change protection, so it does not reveal an import that would be refused with exit code 4.

Before any export with `--prune`, a dry run of the same export is the recommended preview, because it lists the deletions without making them. `--dry-run --prune` needs no `--yes`.

## Interruption

Ctrl-C stops an import or an export in stages, so that the archive stays consistent:

1. The first Ctrl-C (or `SIGTERM` on Unix) prints `interrupt: finishing in-flight work; press Ctrl-C again to discard uncommitted work`. Requests already sent finish, results are saved, and no further request is sent. An export stops before the next request of every data type.
2. The second Ctrl-C prints `interrupt: stopping and discarding uncommitted work; press Ctrl-C again to exit immediately`. Results not yet saved are discarded, and the run stops as soon as the requests in flight return.
3. The third Ctrl-C exits immediately, without further output.

Waits for a retry or for a server's `Retry-After` end as soon as Ctrl-C is pressed. An interrupted run still prints its summary, ends with `error: interrupted` and exit code 8, and a repeated run resumes where it stopped. For an IMAP source, the first Ctrl-C keeps the messages of the current folder that have already arrived, and the second discards those received since the last completed fetch batch. Ctrl-C at the `--prune` confirmation prompt ends the run at once.

## Inspecting an archive

`inspect` shows the contents of an archive without network access:

```sh
vandelay inspect <ARCHIVE> [TYPE] [--limit <N>] [--offset <N>]
```

Without a type, it prints the archive's path, its recorded sources and account, and the number of objects of each type, with statistics about the stored content. With a type, it lists the objects of that type, which is one of `mailbox`, `email`, `identity`, `sievescript`, `mailrule`, `addressbook`, `contactcard`, `calendar`, `calendarevent`, `participantidentity` and `filenode`.

Mail rules (`mailrule`) are filled only by `vandelay migrate`. The per-account importers do not read them, so their count is zero in an archive written by `vandelay import`.

Mailboxes and files are shown as a tree, and ignore `--limit` and `--offset`. The other types are listed in pages, selected with `--limit` and `--offset`; `--limit 0` is a usage error.

## Exit codes

| Code | Meaning |
| --- | --- |
| 0 | Success. Every selected type was processed; warnings may have been printed. |
| 1 | Usage error, such as an unknown option, a missing argument or an option value that the importer refuses. |
| 2 | Connection, TLS, authentication, HTTP or session discovery failure. |
| 3 | The account was not found or was ambiguous. |
| 4 | Source-change protection refused the run (see the [importers](/docs/migration/import-export/import/#source-change-protection)). |
| 5 | Partial failure: some objects or types failed. The archive is consistent and the run can be repeated. |
| 6 | A `--prune` export was not confirmed: the operator declined the prompt, or standard input is not a terminal and `--yes` is missing. |
| 7 | The archive could not be opened, created, read or written, or its format is incompatible. |
| 8 | The run was interrupted with Ctrl-C or `SIGTERM`. |

The codes fall into two groups. Code 5 is reserved for failures that concern one object or one type: a message that could not be converted, a type the server does not implement, or a request the server refused for one object. Such failures are counted and reported, and the run continues, ending with `error: <n> objects failed; the archive is consistent and a re-run resumes`. Repeating the run is always safe.

Every other failure stops the run where it occurs, because no further type could succeed. A refused connection, a failed certificate check, rejected credentials, and an HTTP error from the URLs that the session advertises end with code 2. An unknown account ends with code 3. Code 7 indicates a local problem, such as a wrong path, a lock held by another run, an archive format this version cannot open or a full disk, never a problem on the server.

## Preparing a Stalwart target

An export to Stalwart makes many requests in a short time, from one host, as one account. The rate limit for authenticated requests, the automatic ban of addresses with failed sign-ins, and the JMAP size and concurrency limits all apply to it. An administrator login with the `unlimitedRequests` and `unlimitedUploads` permissions avoids the concurrency and upload limits, as described under [Common options](#common-options). [Stalwart limits](/docs/migration/planning#stalwart-limits) lists the Stalwart settings to adjust for a bulk import.

The per-account commands copy an account's data, not its account properties. Aliases, quotas, access rights granted to other accounts and app passwords are recreated separately. For the source systems it supports, `vandelay migrate` creates the accounts, domains, aliases, groups and mailing lists in Stalwart before it copies the data, as described in the [migration overview](/docs/migration/).
