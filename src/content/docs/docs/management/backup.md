---
title: "Backup and restore"
description: "Back up and restore a Stalwart server: what to copy for each store, the order of data and blob store backups, built-in backups of RocksDB and SQLite, backend-native tools, procedures per deployment type, and how to test a restore."
sidebar_position: 6
---

A backup protects a mail server against the loss of its storage, whether through hardware failure, operator error or a damaged database. A useful backup must capture all of the server's state, consistently, and in a form that can be restored to a working server.

A Stalwart server keeps its state in its stores. The [data store](/docs/storage/data) holds accounts, message metadata and every configuration object. The [blob store](/docs/storage/blob) holds message bodies and attachments. A backup must capture both, and the two copies must be consistent with each other, because the data store refers to blobs in the blob store.

The stores are databases and object stores that are in use while the server runs. A RocksDB or SQLite data store can be backed up by the server itself ([Built-in backups](#built-in-backups)). Every other store is backed up with the tools of its backend. In both cases the order described below applies. Copying the files of a running data store is not a backup.

## Components to back up

Not everything the server keeps needs a backup. Some components hold the server's real state, and others hold data that the server rebuilds or that is short-lived:

| Component | Contents | Back up |
|---|---|---|
| Data store | Accounts, message metadata, mailboxes, calendars and contacts, every configuration object including TLS certificates and DKIM keys, the outbound queue, reports, telemetry, tasks | Yes |
| Blob store | Message bodies, attachments, Sieve scripts and other files; with the `Default` blob store, these are stored in the data store | Yes |
| `config.json` and the environment (`STALWART_*` variables or the environment file) | The data store connection and node settings | Yes, with the system configuration |
| Search index | The full-text index, in the data store or an external search engine | No; rebuilt with a `reindexAccounts` task |
| In-memory store | Rate limits, greylisting state and other short-lived data | No |
| Cache swap files | Cached data on local disk | No; rebuilt |

The Enterprise edition also keeps a deleted-item archive ([Recovering deleted items](/docs/storage/deleted-items)), which holds deleted messages for a time. It protects against users deleting mail by mistake. The archive lives on the same stores, however, so it is lost with them, which means that it is not a backup.

## Order of data and blob backups

The data store and the blob store are backed up separately, so the order of the two backups matters. Two facts about how Stalwart writes and deletes message bodies decide it.

First, message bodies are written to the blob store before the data store refers to them. Second, deleting a message removes only the reference. The bodies that no message refers to any longer are deleted later by the daily blob purge, which runs on the schedule set by [`blobCleanupSchedule`](/docs/ref/object/data-retention#blobcleanupschedule), <!-- default:DataRetention.blobCleanupSchedule -->daily at 04:00<!-- /default --> by default, with no grace period.

Two rules follow from these facts:

- Back up the data store first and the blob store afterwards. A blob store copied later contains every body that the data store backup refers to. It may also contain bodies of newer messages, which are harmless. The reverse order leaves the restored data store referring to bodies that the blob copy does not contain, and these messages cannot be repaired.
- Do not let the blob purge run between the end of the data store backup and the end of the blob store backup. The purge would delete bodies that the data store backup still refers to. Schedule the backup outside the purge time, or move `blobCleanupSchedule`.

Some setups avoid the problem. With a versioned S3 or Azure bucket, the second rule does not apply, because the bucket keeps old versions: restore the objects as they were when the data store backup finished. With the `Default` blob store, data and bodies are in one database, so neither rule applies.

## Backing up a running server

Each backend has its own way to take a consistent copy while it is in use:

- PostgreSQL: `pg_dump` produces a consistent export while the database is in use and suits small installations. For production, use a base backup with WAL archiving, which allows point-in-time recovery. Back up the whole database.
- MySQL and MariaDB: `mysqldump --single-transaction` takes a consistent snapshot of the InnoDB tables. Physical backup tools are the alternative for large databases.
- FoundationDB: `fdbbackup` with continuous backup, restored with `fdbrestore` to a point in time.
- SQLite: the [built-in backup](#built-in-backups), `sqlite3 <database> ".backup <file>"` or `VACUUM INTO` from a second process, or stop the server and copy the files. While the server runs, the `-wal` file is part of the database.
- RocksDB: the [built-in backup](#built-in-backups), or one of the alternatives below.
- S3 and Azure blob stores: enable versioning on the bucket, with a lifecycle rule that expires old versions, and replicate the bucket to another region if required.
- File system blob store: copy or snapshot the directory after the data store backup.

Without the built-in backup, RocksDB needs more care. There are two alternatives. Either stop the server and copy the directory, or take an atomic snapshot of the file system that holds the whole RocksDB directory, including its WAL files, with LVM, ZFS, btrfs or a cloud volume snapshot. Such a snapshot is equivalent to the state after a crash, from which RocksDB recovers when it is opened. The WAL and data files must be in the same snapshot. A file-by-file `cp` or `rsync` of a running RocksDB directory produces an inconsistent copy.

Wherever the backups are taken, store them in a different failure domain from the server, so that one failure cannot destroy both.

## Built-in backups

With a RocksDB or SQLite data store, the server backs up its own data store while it runs, on a schedule or on demand, to a directory or to S3-compatible storage. Each backup is a consistent copy of the whole data store at one point in time, so it needs no file system snapshots and no downtime. PostgreSQL, MySQL and FoundationDB have mature backup tools of their own, with point-in-time recovery, and the server leaves their backups to those tools.

The server first takes a consistent copy of the database. For RocksDB, this copy is a checkpoint made of hard links to the database files, so it takes almost no space. For SQLite, it is a temporary file written with `VACUUM INTO`, which does not block the server's writes. The server then writes the copy to the destination, compressed and optionally encrypted, and deletes the temporary copy. The SQLite copy is written next to the database file, as `<path>.stalwart-backup-snapshot`. The RocksDB checkpoint is written inside the database directory, as `<path>/.stalwart-backup-checkpoint`, which RocksDB ignores; the directory is always writable by the server and on the same file system as the database, so the hard links always work, also when the directory is a mount point such as a container volume.

Every backup goes into its own folder, named after the time it was taken, for example `backup-20261126T030000Z`. The folder holds `manifest.json`, which lists the database files and their checksums, and a `data` folder with the files split into chunks of up to 8 MiB. Each backup is a complete, self-contained copy, so deleting one backup never affects another. The manifest is written last: a folder without `manifest.json` is an interrupted or failed backup and can be deleted.

The server only ever writes backups. It never deletes old ones, and it never reads from an S3 destination. Retention is therefore up to the administrator: a scheduled job that deletes old folders from a backup directory, or a lifecycle rule that expires old objects in the bucket. Because the server only uploads, an S3 destination works with credentials limited to `s3:PutObject`. For the same reason, backups ignore the S3 `verifyAfterWrite` setting, which would read each object's metadata after writing it. A failed or retried upload leaves the chunks it already wrote under a prefix that has no `manifest.json`, and the next attempt starts a new prefix, so the lifecycle rule should cover these incomplete prefixes too.

A built-in backup is a backup of the data store only. With the `Default` blob store and the `Default` search store, that is everything the server keeps. A file system, S3 or Azure blob store needs its own backup, taken after the data store backup as described in [Order of data and blob backups](#order-of-data-and-blob-backups).

### Configuration

The backup settings are part of the [DataRetention](/docs/ref/object/data-retention) singleton, found in the WebUI under <!-- breadcrumb:DataRetention/DataBackup --><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5V19A9 3 0 0 0 21 19V5" /><path d="M3 12A9 3 0 0 0 21 12" /></svg> Storage › Data Retention › Backup<!-- /breadcrumb:DataRetention/DataBackup -->. The destination, [`backupTarget`](/docs/ref/object/data-retention#backuptarget), turns backups on. It is either a directory on the server, which is created if it does not exist and should be on a different disk from the data store (under the systemd unit of the installation script, the directory must also be writable by the service, as described in [Linux: the server cannot write outside its directories](/docs/install/troubleshooting#linux-the-server-cannot-write-outside-its-directories)), or an S3-compatible bucket, configured with the same fields as an [S3 blob store](/docs/storage/backends/s3). A `keyPrefix` keeps the backups of several servers apart in one bucket. The prefix is placed in front of each backup name as it is, so it normally ends in `/`, for example `mail1/`.

The remaining settings decide how backups are stored, when they run and how each one is checked:

- `backupCompression` compresses every chunk, <!-- default:DataRetention.backupCompression -->`zstd`<!-- /default --> by default. SQLite backups gain the most. Most RocksDB files are already compressed with LZ4, so compression saves less there.
- `backupEncryptionKey` names a [SymmetricKey](/docs/ref/object/symmetric-key) that encrypts every chunk ([Keys](/docs/encryption/blob-store#keys)). Without it, backups are not encrypted.
- `backupSchedule` sets when the scheduled backup runs, <!-- default:DataRetention.backupSchedule -->daily at 03:00<!-- /default --> by default. Choose a time outside the blob purge when the blob store is backed up separately.
- `backupVerify` selects the check that runs after each backup is written, <!-- default:DataRetention.backupVerify -->`size`<!-- /default --> by default.

:::caution
A restore of an encrypted backup needs the key, and the server's own copy of the SymmetricKey lives in the data store that the backup restores. Keep a copy of the key material outside the server, for example in a password manager.
:::

The verification modes trade the strength of the check against its cost:

- `none` skips the check.
- `size` checks that every chunk was written with the expected size.
- `full` reads every chunk back, decrypts and decompresses it, and compares its checksum with the manifest. The chunks are read right after they are written, so they usually come from the operating system's cache. The check therefore proves that the backup was encoded correctly, not that the disk stored it.

A directory destination is checked where the backup was written. An S3 destination cannot be read, so with `size` or `full` the server first writes the backup to a temporary staging directory (`<path>/.stalwart-backup-staging` inside a RocksDB database directory, `<path>.stalwart-backup-staging` next to a SQLite file), checks it there, uploads it and deletes it. This needs free space on the disk of the data store equal to the size of the compressed backup. With `none`, chunks are uploaded straight from memory and no temporary copy is written.

The following command stores daily backups in `/var/backups/stalwart`, compressed with Zstandard:

```sh
stalwart-cli update DataRetention \
  --field 'backupTarget={"@type":"FileSystem","path":"/var/backups/stalwart"}' \
  --field backupCompression=zstd
```

Each backup reads the destination, compression, key and verification settings when it starts, so changes to them apply to the next backup. The scheduler reads the schedule when a scheduled backup runs, so a changed `backupSchedule` takes effect after the next scheduled run or a restart of the server.

### Run a backup on demand

A backup can also run at any time as a [`StoreMaintenance`](/docs/management/tasks-actions/tasks#maintenance-tasks) task of type `backup`. It uses the same settings as the scheduled backup, and `backupTarget` must not be `Disabled`. The following command starts a backup immediately:

```sh
stalwart-cli create Task/StoreMaintenance \
  --field maintenanceType=backup \
  --field 'status={"@type":"Pending","due":"2026-10-15T00:00:00Z"}'
```

When the backup completes, the server logs a `store.data-store-backed-up` event with the name of the backup, the size of the data and the number of bytes written. A backup that fails for a temporary reason, such as a full disk or an unreachable bucket, is retried like any other task ([Retries](/docs/management/tasks-actions/tasks#retries)). A backup that starts while another one is still running is also retried later, because only one backup of a store runs at a time. The following failures are not retried, and leave a failed task with the reason:

- `Backups are disabled` or `No backup directory is configured`: the task ran without a usable destination.
- `Backups are only supported for RocksDB and SQLite data stores, use the native backup tools of this database instead`: the data store is PostgreSQL, MySQL or FoundationDB.
- `The backup encryption key is not available`: the SymmetricKey named in `backupEncryptionKey` could not be loaded.
- `Backup failed verification`: the check selected by `backupVerify` found damaged chunks. In a directory destination, the incomplete backup folder is deleted. For S3, nothing is uploaded.

### Restore a built-in backup

A backup is restored with the server stopped, by running the binary with `--restore-backup`. The option takes a local directory: either a folder that holds backup folders, in which case the newest backup is restored, or a single backup folder. `--backup-name` selects a backup by its folder name instead. The backup is restored into the data store named in `config.json`.

The server never reads S3, so a backup in a bucket is downloaded before it is restored, with any S3 tool. The following command copies one backup into the current directory:

```sh
$ aws s3 cp --recursive s3://stalwart-backups/backup-20261126T030000Z ./backup-20261126T030000Z
```

An encrypted backup also needs its key, given as a file holding the base64 key material with `--backup-key-file`. The manifest records the fingerprint of the key, so a wrong key is refused before anything is written.

The restore refuses to replace an existing database, to protect against restoring over the wrong store by mistake. Move the old database away first, or add `--force` to overwrite it. With `--force`, the restore first writes the backup to a staging copy, `<path>/.stalwart-restore` inside a RocksDB database directory or `<path>.stalwart-restore` next to a SQLite file, and checks it: SQLite runs its integrity check, and RocksDB checks that the database manifest is present. Only then does it replace the database, so a restore that fails leaves the existing database as it was. A RocksDB database is replaced inside its directory: the old files move to `<path>/.stalwart-previous`, the restored files move into place and the old files are deleted. The database directory itself is never moved, so a restore also works when it is a mount point. The staging copy needs free space equal to the size of the database on the disk that holds it. The following commands stop the server and restore an encrypted backup over the current database:

```sh
$ systemctl stop stalwart
$ /opt/stalwart/bin/stalwart --config /opt/stalwart/etc/config.json \
    --restore-backup /var/backups/stalwart --backup-name backup-20261126T030000Z \
    --backup-key-file /root/backup.key --force
Restored backup backup-20261126T030000Z (1073741824 bytes).
$ systemctl start stalwart
```

:::caution
A successful restore with `--force` discards the current database, including everything written since the backup was taken.
:::

The restore checks that no server holds the database open, and stops with `Database <path> is in use by a running server; stop the server before restoring` if one does. The other errors a restore reports are the following:

- `Database directory <path> is not empty; stop the server and move it away, or pass --force to overwrite it` (RocksDB) or `Database file <path> already exists; ...` (SQLite): a database exists and `--force` was not given.
- `No backup found in <path>` or `No backup named <name> found in <path>`: the directory holds no complete backup, or none with that name.
- `This backup is encrypted; pass its key with --backup-key-file` and `The backup key does not match the key this backup was encrypted with`: the key is missing or wrong. `This backup is not encrypted, but a key was passed with --backup-key-file` protects against a manifest altered to look unencrypted.
- `Backup <name> is damaged: <chunk> is missing or corrupt`: a chunk is missing, for example from an incomplete download, or does not match its checksum. The existing database is left in place.
- `The restored database is damaged: ...`: the restored copy failed the integrity check, and the existing database is left in place.
- `<path>/.stalwart-previous exists because an earlier restore was interrupted while replacing the files in <path>; ...` (RocksDB): a crash or power loss stopped an earlier restore while it was swapping the files, and the directory holds the database files that were being replaced. Move them back into the database directory, or delete it once the restored database is known to be complete, then restore again.

The restore needs `--config` on the command line. When the `CONFIG_PATH` environment variable is set, the server reads no command-line options and starts normally instead of restoring.

## Procedures

The procedure depends on how the stores are deployed. The three common deployments follow.

### Single node with RocksDB

With RocksDB and the `Default` blob store, the data and the message bodies are in one database, so a single copy captures everything. The preferred backup is the [built-in backup](#built-in-backups), which runs while the server is in use and writes verified, self-contained copies to a directory or to S3. A file system snapshot of the RocksDB directory is the alternative, and without snapshot support, the server can be stopped while the directory is copied.

Alternatively, export the store with the server stopped ([Offline export and import](#offline-export-and-import)). The export produces a dump that can also be imported into another backend.

The restore depends on the kind of backup. A built-in backup is restored with `--restore-backup` ([Restore a built-in backup](#restore-a-built-in-backup)). After restoring a copy of the directory, start the server. After importing a dump, also run a `StoreMaintenance` task of type `reindexAccounts` ([Tasks](/docs/management/tasks-actions/tasks#maintenance-tasks)).

### SQL data store with an object store

With PostgreSQL or MySQL as the data store and S3, Azure or a file system as the blob store, follow the order described above:

1. Back up the database with its native tool.
2. Immediately afterwards, back up the blob store. With bucket versioning enabled permanently, which is preferred, record the time at which step 1 finished. Otherwise, start a copy of the bucket after step 1 and complete it before the next blob purge.

Do not use the built-in export on the running database as the backup, because it is not a consistent snapshot.

### Cluster

In a [cluster](/docs/cluster/), all nodes share the data store and the blob store. These are therefore backed up once for the whole cluster, as in the SQL procedure. Every node's `config.json` points to the same data store.

The nodes hold no state of their own apart from `config.json`, the environment and rebuildable cache files. Stalwart Keep, Redis, Kafka and NATS hold nothing that needs a backup.

To restore a cluster, follow these steps in order:

1. Stop all nodes.
2. Restore the data store and the blob store.
3. Start one node.
4. Run a `reindexAccounts` task if the search index was stored in the data store and was not restored.
5. Start the other nodes.

## Offline export and import

The Stalwart binary can write the contents of the data store, and the message bodies of the blob store, to a set of dump files, and read them back into an empty store. This suits single nodes that can be stopped.

Stop the server first. An export of a running SQL store is not a point-in-time copy, and a running RocksDB store cannot be opened by a second process. The following commands export the store and import it again:

```bash
$ stalwart --config /etc/stalwart/config.json --export /var/backups/stalwart/2026-10-15
$ stalwart --config /etc/stalwart/config.json --import /var/backups/stalwart/2026-10-15
```

For a backup, export every family of data, which is the default when `EXPORT_TYPES` is not set. The `blob` family matters most: without it, the restored store has no links to its message bodies, and the next blob purge deletes them.

The dump leaves out two things. It does not contain the search index, which is rebuilt after the import. It also does not contain `config.json` and the environment, which must be backed up separately. It does contain every configuration object, including passwords, keys, DKIM private keys and certificates, and must be protected accordingly. [Database migration](/docs/storage/migration) describes the data families, the rules the import enforces and the steps after an import.

## Configuration snapshots

`stalwart-cli snapshot` writes configuration objects as a plan that `stalwart-cli apply` can recreate on another server ([snapshot](/docs/management/cli/snapshot)). By default, secrets are left out of the plan. A plan that lacks a required secret, such as an account password or a DKIM private key, cannot be applied until the values are added.

A snapshot alone is therefore not a complete restore source. It complements a backup of the stores, and is useful for reviewing and versioning the configuration.

## Per-account archives

Individual accounts can be exported to and imported from archives with Vandelay. This serves, for example, to keep a copy of one mailbox or to move it to another server ([Backup with Vandelay](/docs/migration/import-export/backup)).

## Testing a restore

A backup that has never been restored is unproven, because only a restore shows that it is complete and usable. Restore regularly into a separate host:

1. Restore the stores.
2. Start the server with the same `config.json`, adjusted to the restored stores.
3. Sign in to an account, and open a mailbox and a few messages with attachments.
4. After a reindex, run a search.
