By default, every folder is imported. Two mutually exclusive forms narrow the selection. Both are compared with the folder's canonical name:

- `--include <REGEX>` and `--exclude <REGEX>`, each repeatable, select folders by regular expression. With `--include`, only matching folders are kept, and `--exclude` then drops matching folders from those.
- `--folder <NAME>`, repeatable, names folders exactly. It cannot be combined with `--include` or `--exclude`.

A folder that is excluded but has a selected subfolder is still created, without messages, so that the subfolder keeps its place in the tree.

With a selection, a repeated run removes from the archive only the folders that the selection includes and that disappeared from the source. Narrowing the selection between runs therefore keeps the folders already imported; a new archive is the way to drop them.

Folders with a special purpose (inbox, sent, drafts, trash, junk, archive) receive the matching JMAP role, so that the export binds them to the target's existing folders. The inbox always has the `inbox` role. For other folders, the role is taken from the folder's special-use attribute where the source has one. Otherwise, it is guessed from the folder's whole name, compared without regard to case with common names such as `Sent Items`, `Deleted Messages`, `Junk E-mail` or `[Gmail]/Sent Mail`. The guess therefore applies only to folders at the top level of the personal namespace, and `Projects/Trash` is an ordinary folder. On a server that lists every folder under `INBOX` and its delimiter, the top level is below that prefix, so `INBOX.Sent` is the sent folder.

A role that a special-use attribute assigns is not guessed for any other folder. When several folders are named like the same role, the one with the plain name (`Sent`, `Drafts`, `Trash`, `Junk` or `Archive`) receives it if it is the only such folder. Otherwise none of them does, and the import warns `several folders are named like the <role> folder; none of them is given that role`. `--noautomap` turns off the guessing, so that only special-use attributes assign roles.

Messages marked for deletion (with the IMAP `\Deleted` flag or the Maildir `T` flag) are skipped by default. With `--include-deleted`, they are imported with the `$deleted` keyword.
