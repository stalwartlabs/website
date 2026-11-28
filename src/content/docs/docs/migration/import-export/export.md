---
sidebar_position: 5
title: "Export"
description: "Write a Vandelay archive to a JMAP server: matching rules, type selection, batching, pruning and the session URLs the export follows."
---

The export writes the contents of a local archive to an account on a target JMAP server, such as Stalwart. It is the only way Vandelay writes to a server, and JMAP is its only target protocol. The importers convert every source to the JMAP data model, so the export works the same way whatever the source was.

A migration of an account is therefore an import that fills an archive, followed by an export that writes it.

```sh
vandelay export \
  --url <URL> \
  (--auth-basic <USER> [--auth-password <PASS>] | --auth-bearer [TOKEN]) \
  (--account-id <ID> | --account-name <NAME>) \
  [--objects <list>] [--update-keywords] [--prune [--yes]] \
  <ARCHIVE>
```

## Connection, authentication and account

`--url` names the target, either as a base URL or as the URL of its JMAP session.

One authentication method is required, as described under [Credentials](/docs/migration/import-export/usage#credentials):

- `--auth-basic <USER>`, with the password from `--auth-password`, `VANDELAY_PASSWORD` or a prompt
- `--auth-bearer`, with the token given inline, from `VANDELAY_TOKEN`, or from a prompt

One account selector is also required. `--account-id` names the target account by its JMAP account identifier, which is used as given. `--account-name` names it by name. Vandelay looks for an account of that name in the session and, when the credentials belong to an administrator, through the `urn:ietf:params:jmap:principals` capability. A server without that capability requires `--account-id`.

Combining the two lets an administrator write to another user's account: an administrator's credentials with `--account-name` write to that account. On Stalwart, an administrator login with the `unlimitedRequests` and `unlimitedUploads` [permissions](/docs/ref/permissions) also lifts the concurrency and upload limits described under [Batching and limits](#batching-and-limits).

<!-- include:session-urls -->
The address given to `--url` is only where Vandelay fetches the JMAP session. After fetching it, Vandelay sends its requests to the API, upload and download URLs that the session advertises, as JMAP requires of a client.

Some servers serve their API and their blobs from different hosts, so an advertised URL with an origin (scheme, host and port) other than that of `--url` is not an error. Vandelay prints a warning such as the following, and continues with the advertised URL:

```text
warning: session advertises apiUrl, uploadUrl, downloadUrl on https://mail.example.org (connected to https://mail.example.org:10443); vandelay must use the advertised URL. If this is wrong, fix the server's advertised HTTP URL setting.
```

The usual cause of this warning is a server that is reachable on a port other than 443 but advertises URLs without that port. Requests then reach whatever else listens on port 443, and fail, often with `404 Not Found`. Vandelay stops with exit code 2 at the first data type.

The fix is on the server: its public URL must be the full address that clients use, including the port. On Stalwart, the public URL is set with the [`STALWART_PUBLIC_URL`](/docs/configuration/environment-variables) environment variable.
<!-- /include:session-urls -->

## Matching

Each run reads, for each data type, what the target account holds, matches every archived object with an existing object, and creates the archived objects that match nothing. Matching does not depend on server identifiers. A repeated export therefore gives the same result, and an interrupted export is completed by running it again, without creating duplicates.

The objects are matched as follows:

| Type | Matched by |
| --- | --- |
| Mailbox | Its role (inbox, sent, drafts, junk, trash, archive), else its parent and name |
| Email | Its `Message-ID` header fields, or, without them, its sender, subject, date and recipients |
| Calendar, address book | Name |
| Event, contact | UID |
| Identity | Name and address; else the address alone, when exactly one archived and one target identity have it |
| Sieve script | Name |
| Mail rule | Name |
| File | Its parent folder and name |

Containers (mailboxes, calendars, address books, file folders) are processed before the objects they contain, and the containers matched or created in a run are used to place their contents. Role mailboxes bind to the target's existing folders, and are not created again.

Messages are matched by count. When the archive holds several messages with the same match key, and the target fewer, the export creates only the missing copies; when the target holds at least as many, nothing is created for that key. A message that the archive holds both in the trash or junk folder and in another folder is exported to the other folder only.

### Matched objects

Most matched objects are left as they are on the target. A message that already exists on the target, in any mailbox, counts as matched, so changes in the archive to its folders or keywords are not applied by default. `--update-keywords` changes that: the flags and folders of messages already on the target are brought in line with the archive, while flags and folders that the archive never had are kept.

Identities, Sieve scripts and mail rules are the exception, because they are settings rather than content. On the first export to a target account, and whenever the archived version has changed since the previous export to it, the export updates the matched object on the target to the archived version. A change made only on the target is kept by later exports, until the archived version changes again. The archive records what it last exported for this purpose, per target account.

### Sieve scripts and vacation response

Folder names in archived Sieve scripts are rewritten for the target: `fileinto` and the other commands that name a mailbox are pointed at the exported mailboxes. A script that cannot be parsed is uploaded unchanged, with a warning. A matched script that names a folder not exported in the same run is left as it is on the target, with a warning.

The export also sets the active Sieve script on the target to the script that is active in the archive. When no archived script is active, it deactivates the target's active script, unless that script is Stalwart's reserved `managed` script, which holds the account's mail rules and vacation response, or the `vacation` script of a target that holds a vacation response. An archived script named like the reserved script, in any case, is exported under a new name, and the warning names both.

The vacation response is not matched. When three conditions hold (the archive holds one, the target advertises `urn:ietf:params:jmap:vacationresponse`, and Sieve scripts are selected), every run writes the archived vacation response over the target's. A Sieve script named `vacation` is then not exported, because Stalwart reserves that name for the vacation response. A field of the vacation response that exceeds the target's limits is left out, or replaced by a text body taken from the HTML body, with a warning; when no body fits, the target's vacation response is turned off.

### Mail rules

Mail rules are Stalwart's filter rules. `vandelay migrate` reads them from source systems that keep filters as rules, such as Exchange, Google Workspace and Zimbra; the per-account importers do not read them. An archived rule whose name the target lacks is created whole, with its folders mapped to the exported mailboxes. A rule whose folder is not exported in the same run is reported as failed. On a target without mail rules, such as Stalwart before 1.2, the export skips them with `the target does not support mail rules; skipping them`.

## Type selection

By default, the export processes every data type that has objects in the archive. `--objects` restricts it to a comma-separated list of types (`mailbox`, `email`, `identity`, `sievescript`, `mailrule`, `addressbook`, `contactcard`, `calendar`, `calendarevent`, `filenode`). The option can be repeated, and the lists are merged in order. An unknown token ends the run with `unknown object type: <token>` and exit code 1. A type whose capability the target does not advertise is skipped with a warning such as `the target account does not advertise urn:ietf:params:jmap:sieve; skipping sieve scripts`, and the other types continue.

A selection must keep objects together with their containers, because objects depend on their containers within the same run. An export of `email` alone places no message, because no mailbox is matched in that run. A selection therefore always includes `mailbox` with `email`, `addressbook` with `contactcard`, and `calendar` with `calendarevent`.

Participant identities recorded in the archive are never exported, because Stalwart creates them from the account's addresses. When the archive holds some, the export prints `Participant identities are not exported; the target creates them from the account's addresses`.

## Batching and limits

The export adapts to the limits that the target advertises. Messages are uploaded in parallel, by at most as many workers as `--threads` and the target's `maxConcurrentUpload` allow. They are imported in batches no larger than the target's `maxObjectsInSet` limit. When the target refuses a request as too large, Vandelay splits it and tries again. Against Stalwart, a login with the `unlimitedRequests` permission is bound only by `--threads`, as described under [Common options](/docs/migration/import-export/usage#common-options).

An object larger than the target's upload limit is skipped, with a warning that it exceeds the target server size limit and that re-running will not migrate it. On Stalwart, the limit is the `maxUploadSize` field of [Jmap](/docs/ref/object/jmap), and a login with the `unlimitedUploads` permission is not bound by it. [Stalwart limits](/docs/migration/planning#stalwart-limits) lists the Stalwart settings to raise for a migration.

### Refused objects

Some objects are refused rather than failed: an object over the target's size limit, an identity whose address the target account does not own, a message none of whose mailboxes is in the archive, or a mail rule whose name appears more than once in the archive. A refused object is counted as skipped, not as a failure, so it does not cause exit code 5, and the archive records the refusal per target account. A repeated run skips the object again.

Refusals caused by the archive itself are the exception. A message none of whose mailboxes is in the archive, and a mail rule whose name is duplicated, are retried on every run, so that they are exported once a later import has corrected the archive.

## Pruning

By default, the export deletes nothing: objects on the target that the archive does not describe are kept. `--prune` also deletes those objects of the target, within limits:

- Mailboxes, calendars, address books, contacts, events, Sieve scripts and files that match nothing in the archive are deleted. Role mailboxes and their parents, and the default calendar and address book, are kept.
- Mail rules whose name matches no archived rule are deleted, but only while the archive holds at least one rule. Target rules that share a name are never deleted.
- Messages and identities are never deleted.
- Only the selected types that have objects in the archive and that the target supports are considered, and objects the account may not delete are skipped. A calendar, address book or folder that still contains objects is not deleted.

The prune runs after the additions. When standard input is a terminal and `--yes` is not given, Vandelay prints a `Prune plan` table of the planned deletions per type, with a sample of their identifiers, and asks `Destroy <n> objects on the target? [y/N]`. Any answer other than `y`, `Y` or `yes` ends the run with exit code 6, after the additions have already been made.

Without a terminal, for example under cron, `--prune` requires `--yes`. Without it, the run is refused before anything is exported, with `--prune needs --yes when stdin is not a terminal` and exit code 6. Preview a prune with `--dry-run --prune`, which lists the deletions without asking and needs no `--yes`.

## Examples

A first export of an archive to a Stalwart account, with Basic authentication:

```sh
export VANDELAY_PASSWORD='<password>'
vandelay export \
  --url https://mail.example.org \
  --auth-basic alice@example.org \
  --account-name alice@example.org \
  alice.sqlite
```

An export of mail and calendars only, during a migration staged by data type:

```sh
export VANDELAY_PASSWORD='<password>'
vandelay export \
  --url https://mail.example.org \
  --auth-basic alice@example.org \
  --account-name alice@example.org \
  --objects mailbox,email,calendar,calendarevent \
  alice.sqlite
```

An export that also brings the flags and folders of messages already on the target in line with the archive, for example after the account was used on the source since the previous export:

```sh
export VANDELAY_PASSWORD='<password>'
vandelay export \
  --url https://mail.example.org \
  --auth-basic alice@example.org \
  --account-name alice@example.org \
  --update-keywords \
  alice.sqlite
```

A preview of a prune, followed by the prune without a question:

```sh
export VANDELAY_PASSWORD='<password>'
vandelay export --dry-run --prune \
  --url https://mail.example.org \
  --auth-basic alice@example.org \
  --account-name alice@example.org \
  alice.sqlite

vandelay export --prune --yes \
  --url https://mail.example.org \
  --auth-basic alice@example.org \
  --account-name alice@example.org \
  alice.sqlite
```

Each of these runs can be repeated, to complete an interrupted export or to write an updated archive.
