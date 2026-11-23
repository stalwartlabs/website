---
sidebar_position: 1
title: "Default folders"
description: "The special-use folders Stalwart creates for new accounts, their names, subscriptions and aliases, and the virtual folder under which IMAP clients see shared mailboxes."
---

Mail clients look for certain folders by purpose rather than by name: where to put sent mail, where deleted messages go, where spam lands. These are special-use folders, and the server tells clients which folder serves which purpose. IMAP clients learn it from the special-use attributes in `LIST` responses ([RFC 6154](https://www.rfc-editor.org/rfc/rfc6154)), JMAP clients from the `role` property of each mailbox. A client that finds a Sent folder this way files sent mail there instead of creating a folder of its own.

When an account is created, Stalwart creates the special-use folders listed in [`defaultFolders`](/docs/ref/object/email#defaultfolders) on the [Email](/docs/ref/object/email) singleton. The folders are created by the server, not by the first client to connect, so every client of the account sees the same set from the start. The setting is found in the WebUI under <!-- breadcrumb:Email/EmailDefaults --><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" /></svg> Email › Defaults<!-- /breadcrumb:Email/EmailDefaults -->.

## Folder definitions

The field is a map keyed by special-use type: `inbox`, `trash`, `junk`, `drafts`, `archive`, `sent`, `shared`, `important`, `memos`, `scheduled` and `snoozed`. Each entry has the following fields:

| Field | Default | Meaning |
|---|---|---|
| `name` | required | Display name of the folder. |
| `create` | <!-- default:Email.EmailFolder.create -->`true`<!-- /default --> | Whether the folder is created for new accounts. The inbox, the trash and the junk folder are always created. |
| `subscribe` | <!-- default:Email.EmailFolder.subscribe -->`true`<!-- /default --> | Whether new accounts are subscribed to the folder. |
| `aliases` | none | Other names by which IMAP clients can refer to the folder. |

Five folders are created even without an entry. When the map has no entry for the inbox, the trash, the junk folder, drafts or sent mail, that folder is created as `Inbox`, `Deleted Items`, `Junk Mail`, `Drafts` or `Sent Items`. The following object body renames the Sent and Junk folders, and leaves the Junk folder unsubscribed:

```json
{
  "defaultFolders": {
    "sent": {"name": "Sent", "subscribe": true},
    "junk": {"name": "Spam", "subscribe": false},
    "shared": {"name": "Shared Folders"}
  }
}
```

The setting applies when an account is created. Accounts that already exist keep their folders, and users may rename them later like any other folder.

## Aliases

Not every IMAP client honours special-use attributes. Some look for a folder by a fixed name, such as `Sent Messages`, and mail then ends up split between that folder and the one other clients use. Aliases join the two. When an account has a folder whose name matches an alias, IMAP clients see that name as the special-use folder itself: the entry carries the special-use attribute in `LIST`, and selecting it, appending to it or copying into it reaches the special-use folder. An alias resolves only through a folder of that name: an alias for which the account has no folder is neither listed nor accepted.

The following object body makes `Sent Messages` and `Sent Mail` refer to the Sent folder:

```json
{
  "defaultFolders": {
    "sent": {"name": "Sent Items", "aliases": ["Sent Messages", "Sent Mail"]}
  }
}
```

## Shared folder

The `shared` entry is different from the others. It does not create a folder: it names the virtual folder under which IMAP clients see the mailboxes that other accounts share with the user, as described in [Shared mailboxes](/docs/email/mailboxes/sharing#imap-folder-names). JMAP clients do not use it, since JMAP presents each shared account separately.
