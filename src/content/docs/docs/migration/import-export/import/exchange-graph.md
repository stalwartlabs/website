---
sidebar_position: 11
title: "Microsoft Exchange (Graph)"
description: "Import a Microsoft 365 mailbox and OneDrive over Microsoft Graph: authentication, mailbox and surface selection, what is carried, change detection and examples."
---

The Graph importer reads a Microsoft 365 (Exchange Online) mailbox into an archive, over the Microsoft Graph v1.0 REST API. It is the importer to use for Exchange Online, because Graph is the interface that Microsoft develops further, and EWS is being retired there. Exchange Server installed on premises offers no Graph, and is read with the [EWS importer](/docs/migration/import-export/import/exchange-ews) instead.

A single run produces mail, calendars, contacts and OneDrive files. Vandelay lists folders and items through Graph, reads messages as MIME, and converts events and contacts to JSCalendar and JSContact.

## Authentication

Graph is always accessed with a Microsoft Entra OAuth token. One of `--client-id` and `--access-token` is required, and they lead to three ways of obtaining the token:

- `--access-token` supplies a token obtained by other tooling, inline, from `VANDELAY_GRAPH_TOKEN`, or from a prompt. Such a token is not renewed during the run.
- `--client-id` alone runs the interactive device code flow, a delegated sign-in. It also accepts `--tenant`, by default the multi-tenant `common` authority. Vandelay prints a URL and a code to complete in a browser, and renews the token during the run.
- `--client-id` with `--client-secret` or `--client-certificate` is an application-only login, which reads any mailbox of the tenant without a user's sign-in, and suits unattended runs.

The device code flow requests the delegated permissions `User.Read`, `Mail.Read`, `MailboxSettings.Read`, `Calendars.Read`, `Contacts.Read` and `Files.Read`, with `offline_access`. It does not request access to other users' mailboxes, so importing another mailbox requires a token that may read it, supplied with `--access-token`, or an application-only login.

### Application-only login

An application-only login signs in as the Entra application itself, with one of two credentials:

- `--client-secret` takes the secret inline, from `VANDELAY_GRAPH_CLIENT_SECRET`, or from a prompt. It takes an optional value, so another option must follow it when the secret comes from the environment.
- `--client-certificate <PEM>` names a certificate file registered with the application. Its private key is read from the same file, or from `--client-key <PEM>`; the key must be an unencrypted PKCS#8 or PKCS#1 PEM file.

An application has no mailbox, so `--user` is required, and the tenant must be named by its identifier or domain: with `common`, `organizations` or `consumers`, the run stops with `an app-only login needs --tenant set to the tenant id or domain, not <tenant>` and exit code 1. The application needs the Graph application permissions `Mail.Read`, `Calendars.Read`, `Contacts.Read` and `Files.Read.All` for the surfaces it imports, and `User.Read.All` to resolve `--user`, with admin consent. The [Microsoft 365](/docs/migration/sources/microsoft-365) page describes the application registration.

The archive identifies the tenant by the identifier in the token, so naming the same tenant once by domain and once by identifier counts as the same source.

## Mailbox and surfaces

By default, the importer reads the mailbox of the signed-in identity. `--user` names another mailbox that the token may read, by user principal name or object identifier. Guest names such as `guest_example.com#EXT#@contoso.onmicrosoft.com` are accepted as written; a name that is already percent-encoded is encoded again and no longer matches. An unknown user ends the run with `user '<name>' not found` and exit code 3.

Graph reaches only the primary mailbox, the default of `--mailbox-kind`. The Exchange Online archive mailbox and public folders are not reachable through Graph, and are imported with the [EWS importer](/docs/migration/import-export/import/exchange-ews). `--mailbox-kind archive` and `--mailbox-kind public-folders` are refused before any sign-in, with exit code 1 and a message that names the EWS importer.

`--objects` restricts the import to a comma-separated list of surfaces:

| Surface | Contents |
| --- | --- |
| `mail` | Mail folders and messages |
| `calendar` | Calendars and events |
| `contacts` | Contact folders and contacts |
| `files` | OneDrive files and folders |

All four are imported by default. Surfaces are imported whole, and JMAP type names such as `mailbox` or `contactcard` are rejected, with a message that lists the valid surfaces.

When the account has no OneDrive, the `files` surface is skipped with `no OneDrive drive for this account; files skipped`, and the run can still end with exit code 0. When the drive lookup itself fails after the retries, the import prints `OneDrive lookup failed: <error>`, counts a failure and ends with exit code 5.

## Carried data

The importer carries the following data:

| Carried | Notes |
| --- | --- |
| Messages | As MIME, with their read state, flag and categories. The received date is the server's `receivedDateTime`, else the `Date` header, else 1970-01-01, with a warning |
| Events | Converted to JSCalendar. Modified occurrences of recurring events are found within a window of `--exception-window-years` years before and after the day of the import, 5 by default and at most 5. Event attachments are included unless `--skip-event-attachments` is given; an attachment that cannot be read is left out and reported. A participant whose address has a domain label starting or ending with `_` is kept without an email address. |
| Contacts | Converted to JSContact, with categories and instant messaging addresses. Photos are included unless `--skip-contact-photos` is given, which saves one request per contact. |
| Files | OneDrive files and folders |

`--event-body-format` selects the body format requested for events: `text` (the default) or `html`.

## Change detection

Vandelay requests immutable identifiers in every Graph call. An item therefore keeps its identifier when it moves between folders, and a moved message is not recorded as deleted and new.

A repeated run reads the items that are new since the previous run, and removes from the archive the items that disappeared. When a folder of a surface cannot be listed, nothing of that surface is removed.

Repeated runs have one limit. Items already in the archive are not read again, so later changes to them, such as a message marked as read or an edited event, are not copied by a repeated run.

The archive records the tenant's session and the mailbox, with the store, so a run against another mailbox is refused, as described under [Source-change protection](/docs/migration/import-export/import/#source-change-protection).

## Throughput

Items are read over several connections, set by `--graph-connections`: 4 by default, from 1 to 16, and at most `--threads`. `--top` sets the page size of each listing request: 100 by default, from 1 to 1000. Larger pages need fewer requests, while smaller pages ease the load on a tenant that Microsoft throttles. `--dry-run` lists the folders, calendars and address books that would be read, without reading items.

## Examples

The following command imports a mailbox interactively, with the device code flow:

```sh
vandelay import exchange-graph \
  --client-id 11111111-2222-3333-4444-555555555555 \
  --tenant contoso.onmicrosoft.com \
  alice.sqlite
```

The next command imports mail and calendars only, with a token obtained by other tooling. `--access-token` takes an optional value, so another option follows it, and the archive is not read as the token:

```sh
export VANDELAY_GRAPH_TOKEN='<access token>'
vandelay import exchange-graph \
  --access-token \
  --objects mail,calendar \
  alice.sqlite
```

The last command imports another user's mailbox unattended, with an application-only login and the client secret in the environment:

```sh
export VANDELAY_GRAPH_CLIENT_SECRET='<client secret>'
vandelay import exchange-graph \
  --client-id 11111111-2222-3333-4444-555555555555 \
  --tenant contoso.onmicrosoft.com \
  --client-secret \
  --user alice@contoso.com \
  alice.sqlite
```

The archive mailbox of the same user is imported with `vandelay import exchange-ews --mailbox-kind archive`, as long as the tenant allows EWS.
