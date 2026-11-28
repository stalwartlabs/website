---
sidebar_position: 0
title: "Overview"
description: "Moving a populated mail system to Stalwart with Vandelay: the two cutover strategies, the three front ends, and the page that applies to each source system."
---

Migrating a mail server that is in use to Stalwart involves two separate tasks. The first is copying the data: every account holds mail, folders, filters, calendars, contacts and files, and all of it must reach Stalwart without loss, together with the domains, aliases, groups, lists, passwords and signing keys around it. The second is moving the users: the copy takes time, users keep sending and receiving mail while it runs, and at some point their clients must stop using the old server and start using Stalwart, without losing what changed in the meantime.

[Vandelay](https://github.com/stalwartlabs/vandelay) handles both. It discovers the accounts of the source, provisions them on Stalwart, copies their data, keeps the copy current until the cutover, switches users over, and verifies the result. It reads the source and never writes to it, so the old server stays intact throughout. Each migration is a project that can be driven from a web interface, a terminal interface or the command line, and the three show the same steps.

## Cutover strategies

The way users move to Stalwart is chosen per project, and it decides how much they notice:

- **[Zero-downtime migration](/docs/migration/proxy-cutover).** Accounts switch one at a time, while the source keeps serving the rest. The [Stalwart proxy](/docs/cluster/proxy/) sits in front of both servers and routes each login to the server that holds the account, so users keep their server name and see one brief disconnection at their switch. This needs a self-hosted source that the proxy can front.
- **[One-shot migration](/docs/migration/domain-cutover).** Every account is copied while users keep working on the source, then each domain moves at once with a change of its MX records and client settings, and a final pass copies what arrived in between. This is the strategy for hosted services such as Microsoft 365 and Google Workspace, and for any source the proxy cannot front.

[Planning](/docs/migration/planning) covers the decisions that come with either strategy, such as passwords, DKIM keys and how users are told.

## Front ends

The web interface (`vandelay serve`) suits an operator who prefers a browser, the terminal interface (`vandelay tui`) works over an SSH session without opening a port, and the command line (`vandelay migrate`) suits scripts and unattended runs. They all edit the same project, so a migration set up in one can be watched or continued in another, and the step-by-step pages show each task in all three. [Installation](/docs/migration/installation) describes how to install Vandelay and start each front end.

## Sources

Vandelay has a connector for each of the following systems. A connector knows where the system keeps its accounts, aliases, groups, password hashes, DKIM keys, filters, calendars and contacts, and which of them cannot be migrated:

| Source | Strategies | Page |
|---|---|---|
| Dovecot and Postfix | Zero-downtime, one-shot | [Dovecot and Postfix](/docs/migration/sources/dovecot) |
| docker-mailserver | Zero-downtime, one-shot | [docker-mailserver](/docs/migration/sources/docker-mailserver) |
| iRedMail | Zero-downtime, one-shot | [iRedMail](/docs/migration/sources/iredmail) |
| mailcow | Zero-downtime, one-shot | [mailcow](/docs/migration/sources/mailcow) |
| Mailu | Zero-downtime, one-shot | [Mailu](/docs/migration/sources/mailu) |
| Mail-in-a-Box | Zero-downtime, one-shot | [Mail-in-a-Box](/docs/migration/sources/mail-in-a-box) |
| Modoboa | Zero-downtime, one-shot | [Modoboa](/docs/migration/sources/modoboa) |
| Zimbra | Zero-downtime, one-shot | [Zimbra](/docs/migration/sources/zimbra) |
| Exchange Server | One-shot | [Exchange Server](/docs/migration/sources/exchange) |
| Microsoft 365 | One-shot | [Microsoft 365](/docs/migration/sources/microsoft-365) |
| Google Workspace | One-shot | [Google Workspace](/docs/migration/sources/google-workspace) |
| Any other IMAP server | Zero-downtime, one-shot | [Other IMAP servers](/docs/migration/sources/imap) |
| Stalwart 0.15 and 0.16 | Zero-downtime | [Stalwart (older versions)](/docs/migration/sources/stalwart/) |

Every source page describes what to prepare on the source, the settings Vandelay needs, and the data that does not carry over. [Sources](/docs/migration/sources/) introduces the settings they share.

A Stalwart 0.16 deployment can also be upgraded as a whole into a new 1.x data store, settings included, with the tool described in [Upgrading from Stalwart 0.16](/docs/install/upgrade/from-0-16/). That upgrade keeps message identifiers and client state, which a migration with Vandelay does not, and it suits a deployment that is moving to a new release rather than to a new server.

## Per-account tools

Under the migration commands, Vandelay has per-account commands that read one account into an archive file and write an archive into one JMAP account. They serve sources without a connector, single mailboxes from files such as a Google Takeout export or a Maildir tree, and backups of individual accounts. [Import and export](/docs/migration/import-export/) describes them.
