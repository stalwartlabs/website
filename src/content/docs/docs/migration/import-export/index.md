---
sidebar_position: 1
title: "Overview"
description: "Vandelay's per-account import and export: when to use them instead of vandelay migrate, what they copy, the local archive, and how repeated runs behave."
---

[Vandelay](https://github.com/stalwartlabs/vandelay) is the migration tool for Stalwart. Its per-account commands, `vandelay import` and `vandelay export`, copy one account at a time from a source system to a JMAP server such as Stalwart, through a local archive file. This section documents those commands.

## Per-account commands and vandelay migrate

The same binary also provides `vandelay migrate`, with the `tui` console and the `serve` web UI as front ends to it. `vandelay migrate` moves a whole server, or a single account, into Stalwart from one project: it discovers the accounts on a supported source system, creates the domains, accounts, aliases, groups and lists in Stalwart, copies each account with the same importers and export, and moves users over through a cutover. It is the tool to use whenever the source is one of the [supported source systems](/docs/migration/) and the target is Stalwart 1.2 or later. The [migration overview](/docs/migration/) describes it, and the [single-account migration](/docs/migration/account) page covers moving one account.

The per-account commands remain the tool for work that `vandelay migrate` does not cover:

- A source without a connector, such as a previous Stalwart server, a hosted JMAP, CalDAV or CardDAV provider, a Google Takeout export or a Maildir tree on disk.
- A target that is not Stalwart 1.2 or later: the per-account commands work with any JMAP server.
- Data that a connector reports as not migrated but a per-account importer can read, such as an Exchange archive mailbox or public folders over EWS.
- Manual, scripted or staged copies of individual accounts, and per-account [backups](/docs/migration/import-export/backup).

## Data types

Vandelay carries the data types that a JMAP account holds: mailboxes and messages, identities, Sieve scripts and the vacation response, address books and contacts, calendars and events, and files. Archives written by `vandelay migrate` can also hold Stalwart mail rules. Participant identities (the addresses under which a user takes part in scheduling) are the exception. They are read into the archive but not exported, because Stalwart creates them from the account's addresses.

Vandelay reads the source over the protocol that the source system offers: JMAP, IMAP, CalDAV, CardDAV, WebDAV or ManageSieve, a local Maildir tree, a Google Takeout export, or Microsoft Exchange over EWS or Microsoft Graph. It writes to the target over JMAP.

## Archive

Vandelay copies an account in two steps, joined by a local SQLite file called the archive. The import reads an account from the source and records its contents in the archive. The export reads the archive and writes its contents to a target JMAP server. The import and the export never communicate with each other, only with the archive.

An archive holds one account. Several importers can fill the same archive, for example IMAP for mail and CalDAV for calendars of the same account.

The archive describes the account on its own, which decouples the two steps. The import and the export need not run at the same time, on the same machine, or with both servers reachable at once. An account can be imported in one network and exported in another, or imported once and exported several times while a target is being prepared.

The archive is also compact. Message bodies, Sieve scripts and file contents are stored in it once, identified by a hash of their content, so duplicated messages and attachments take space only once.

## Repeated runs

The import and the export can be run again against the same archive. This is how an interrupted run is completed, and how later changes are copied. The two commands behave differently when repeated:

- A repeated import compares what the source holds with what the archive holds, reads only what changed, and removes from the archive what it saw deleted on the source. How changes are detected depends on the importer, and the [importer pages](/docs/migration/import-export/import/) describe the exceptions.
- A repeated export compares the archive with what the target holds, matches each archived object with an existing object on the target, and creates only the objects that match nothing. It leaves messages, events, contacts and files that already exist on the target unchanged (`--update-keywords` also updates the flags and folders of messages), brings identities, Sieve scripts and mail rules in line with the archive, and by default deletes nothing. The [export](/docs/migration/import-export/export#matching) page describes the rules.

A manual migration of an active account therefore consists of an initial import and export, followed by a short final import and export that copy what arrived in the meantime. `vandelay migrate` runs the same sequence for every account, and adds the cutover, as described in the [migration overview](/docs/migration/).

## Sources and target

Whatever the source, the data is converted to the JMAP data model as it enters the archive, so the export has a single job.

The target is always a JMAP server. Vandelay uses the standard JMAP mail, contacts, calendars, file storage and Sieve capabilities, so it works with any server that implements them. Mail rules use a Stalwart extension and need Stalwart 1.2 or later. Stalwart is the target it is tested against. The [importer pages](/docs/migration/import-export/import/) describe each source.

## Backups

An archive is a self-contained file that describes one account, so Vandelay can also make per-account backups. A scheduled import refreshes the archive, and an export restores it. The [backup](/docs/migration/import-export/backup) page describes this use.
