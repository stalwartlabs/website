---
sidebar_position: 20
title: "Composite stores"
description: "Distribute the in-memory store or the blob store across several backends, and send database reads to replicas."
---

A single backend has limits: one Redis server can hold only so many keys, one database primary can answer only so many reads, and one storage provider can fail. Composite stores combine several backends of the same kind into one store, so that the load or the capacity can be spread beyond what a single backend provides, or so that the data survives the loss of one backend. Four composites are available:

| Composite | Combines | Configured on |
|---|---|---|
| [Sharded in-memory store](#sharded-in-memory-store) | Several Redis, Redis Cluster or Redis Sentinel deployments | InMemoryStore, `Sharded` variant |
| [Sharded blob store](#sharded-blob-store) | Several blob stores | BlobStore, `Sharded` variant |
| [Mirrored blob store](#mirrored-blob-store) | Two blob stores holding the same blobs | BlobStore, `Mirrored` variant |
| [SQL read replicas](#sql-read-replicas) | A PostgreSQL or MySQL primary and its replicas | The `readReplicas` field of the SQL store |

:::tip[Enterprise feature]
Composite stores are available in the [Enterprise edition](/docs/server/enterprise) of Stalwart.
:::

## Sharding

Sharding splits the data among several members, each holding a part. In the sharded stores, each key is assigned to one member, computed from the key and the number of members. Every key therefore lives on exactly one member, and every node computes the same member for the same key. The members do not replicate data between them, and the store never rebalances data among them.

This design has two consequences. The first is that the list of members cannot change once data has been written. Adding, removing or reordering a member changes the member computed for most keys, and the data written before the change can then no longer be found. To change the members of a sharded blob store in use, migrate the data as described in [Database migration](/docs/storage/migration). A sharded in-memory store is less sensitive, because it holds only short-lived data. Changing its members loses the rate-limit counters, greylisting entries and locks, as a restart of the local in-memory store would.

The second consequence concerns failures. When a member is unavailable, the operations on the keys it holds fail, while the operations on the other members continue. The failure is not redirected to another member. Each member should therefore be highly available in its own right, for example a replicated Redis deployment or a replicated object store.

## Sharded in-memory store

The `Sharded` variant of the [InMemoryStore](/docs/ref/object/in-memory-store) object (found in the WebUI under <!-- breadcrumb:InMemoryStore --><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5V19A9 3 0 0 0 21 19V5" /><path d="M3 12A9 3 0 0 0 21 12" /></svg> Storage › In-Memory Store<!-- /breadcrumb:InMemoryStore -->) lists two or more members in [`stores`](/docs/ref/object/in-memory-store#stores). Each member is a `Redis`, `RedisCluster` or `RedisSentinel` in-memory store, configured as described in [Redis](/docs/storage/backends/redis).

A sharded in-memory store satisfies the requirement of a [cluster](/docs/cluster/) for a shared in-memory store. Its members are Redis deployments: [Stalwart Keep](/docs/storage/backends/keep) distributes keys among its own members, and cannot be a member of a sharded store. It can also hold [cache swap](/docs/storage/cache-swap) snapshots, because all its members are Redis.

The cluster coordinator's `Default` variant reuses the in-memory store's Redis connection, and with a sharded store it sends its messages through the first member listed in `stores`. Every node therefore uses the same Redis deployment for coordination.

The following in-memory store distributes its keys across two Redis servers:

```json
{
  "@type": "Sharded",
  "stores": [
    {"@type": "Redis", "url": "redis://10.0.0.21"},
    {"@type": "Redis", "url": "redis://10.0.0.22"}
  ]
}
```

## Sharded blob store

The `Sharded` variant of the [BlobStore](/docs/ref/object/blob-store) object (found in the WebUI under <!-- breadcrumb:BlobStore --><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5V19A9 3 0 0 0 21 19V5" /><path d="M3 12A9 3 0 0 0 21 12" /></svg> Storage › Blob Store<!-- /breadcrumb:BlobStore -->) lists two or more members in [`stores`](/docs/ref/object/blob-store#stores). Each member is an S3, Azure, FileSystem, FoundationDB, PostgreSQL or MySQL blob store, configured as on its own backend page. Blobs are assigned to members by their identifier, so the contents of a message are always read from the member that stored them.

## Mirrored blob store

A blob store backend is a single point of failure: while an S3 provider is unreachable, the messages stored there cannot be read, and new messages cannot be accepted. A mirrored blob store removes that dependency by keeping every blob in two blob stores at once. Typical pairs are two S3 providers, two regions of the same provider, or an S3 bucket and a local directory. When one of them fails, mail keeps flowing through the other, and the blobs it missed are copied to it once it is back.

The two stores hold the same blobs, so a mirror doubles the storage used. It is also not a backup: a blob deleted from the mirror, for example after the last message that used it is expunged, is deleted from both stores. [Backup and restore](/docs/management/backup) describes how to keep copies that survive a deletion.

### Configuration

The `Mirrored` variant of the BlobStore object takes two stores, [`primary`](/docs/ref/object/blob-store#primary) and [`secondary`](/docs/ref/object/blob-store#secondary). Each is an S3, Azure, FileSystem, FoundationDB, PostgreSQL or MySQL blob store, configured as on its own backend page. A mirror cannot contain the `Default` variant, a sharded store or another mirror. The two stores must differ, otherwise the server refuses the configuration with `The primary and secondary stores of a mirrored blob store must differ`.

The following blob store keeps every blob in a bucket at one S3 provider and in a second bucket at another:

```json
{
  "@type": "Mirrored",
  "primary": {
    "@type": "S3",
    "bucket": "stalwart",
    "region": {"@type": "Custom", "url": "https://s3.eu-central.example.com", "region": "eu-central"},
    "accessKeyId": {"@type": "Value", "value": "stalwart"},
    "secretKey": {"@type": "EnvironmentVariable", "variableName": "S3_PRIMARY_SECRET"}
  },
  "secondary": {
    "@type": "S3",
    "bucket": "stalwart-mirror",
    "region": {"@type": "Custom", "url": "https://s3.example.net", "region": "us-east-1"},
    "accessKeyId": {"@type": "Value", "value": "stalwart"},
    "secretKey": {"@type": "EnvironmentVariable", "variableName": "S3_SECONDARY_SECRET"}
  }
}
```

The primary is the store that serves reads while it is healthy, so it should be the faster or closer of the two. Like any store change, the mirror takes effect after a restart.

A new mirror does not copy the blobs already stored. When the primary of a new mirror is the store the server used until then, the existing messages are still read from it, but the secondary never receives them, and they cannot be read while the primary is unavailable. To mirror a blob store that already holds data, migrate the data as described in [Backend migration](/docs/storage/migration), with the mirrored store configured at import time: the import then writes every blob to both stores.

### Writes and reads

Every write and every deletion goes to both stores in parallel, and succeeds when at least one of them succeeds. When one store fails or does not answer in time, the server records the blob in the data store for repair and reports success, so the message is accepted while one store is down. Only when both stores fail does the operation fail, with the same consequences as a failure of a single blob store. The time allowed for a write is [`writeTimeout`](/docs/ref/object/blob-store#writetimeout), <!-- default:BlobStore.Mirrored.writeTimeout -->10 seconds<!-- /default --> by default, plus one second for every megabyte written, so that a large message is not cut off on a slow link.

A read goes to the primary first. When the primary does not have the blob, returns an error or does not deliver it within [`readTimeout`](/docs/ref/object/blob-store#readtimeout), the server reads the blob from the secondary instead. The timeout covers the whole transfer, so it has to be longer than the time the slower store needs to return the largest message. A blob that only the secondary had is recorded for repair, so that the primary receives it at the next repair run.

### Unavailable store

A store that keeps failing would slow down every request, because each read would first wait for it to fail. The mirror therefore counts the consecutive failures of each store, timeouts included. After [`failureThreshold`](/docs/ref/object/blob-store#failurethreshold) failures in a row, the store is considered down and skipped for [`downDuration`](/docs/ref/object/blob-store#downduration): reads go straight to the other store, and writes are recorded for repair without being attempted. Once the duration has passed, the next operation tries the store again, and one success brings it back. When both stores are down, both are still tried, because skipping them would only turn a possible success into a certain failure.

The changes of state are logged as events, which can be forwarded to an alerting system:

- `store.blob-mirror-down`, when a store reaches the failure threshold.
- `store.blob-mirror-up`, when a store that was down answers again.
- `store.blob-mirror-timeout`, for every operation that did not complete in time.

The [events reference](/docs/ref/events) describes each event, and the down, timeout and lost events also have counters in the [metrics reference](/docs/ref/metrics).

### Repair

The blobs recorded for repair are brought back in line by the `repairBlobMirror` maintenance task. The server schedules it every [`repairInterval`](/docs/ref/object/blob-store#repairinterval), <!-- default:BlobStore.Mirrored.repairInterval -->5 minutes<!-- /default --> by default, and only one node of a cluster runs it at a time. A run can also be started at any time by creating a `StoreMaintenance` [task](/docs/management/tasks-actions/tasks#maintenance-tasks) with `maintenanceType` set to `repairBlobMirror`.

The task does not replay the failed operations. For each recorded blob, it asks the data store whether the blob is still in use, and acts on the answer:

- A blob still in use is copied from the store that has it to the store that missed it.
- A blob no longer in use is deleted from the store that missed it, once a grace period of one day has passed since it was recorded. This removes the copies of messages that were deleted while one store was down, and of blobs that were written but never became part of a message, for example because the server stopped during delivery.
- A blob still in use that neither store has is reported with the `store.blob-mirror-lost` event, once a second run confirms that it is still missing. The message that uses it can no longer be read, and the blob has to be restored from a backup.

The task works only while both stores are up: a run stops as soon as either store is down, and the recorded blobs wait for the next run. A run that repaired blobs reports their number with the `store.blob-mirror-repair` event.

The task repairs one blob at a time. Each blob costs one data store lookup and, when it has to be copied, one read from one store and one write to the other. A long outage can therefore leave a backlog that takes hours to repair: at 50 milliseconds per copy, a common figure between two providers over the internet, a million blobs take about 14 hours. Until a blob is repaired, it exists in one store only.

### Limitations

A few behaviours of the mirror are worth planning around:

- While a store hangs instead of failing, each read that tries it waits up to `readTimeout` before it falls back to the other store, until the store reaches the failure threshold and is skipped.
- A failed or cancelled write to a FileSystem store, including a repair copy, can leave a temporary file named `<blob>.<random>.tmp` beside the blob. These files are never read and are safe to delete.
- FoundationDB is not recommended as one of the stores. It writes blobs larger than about 3 MB in several transactions, and an interrupted write can leave a partial blob readable on that store.
- A [blob re-encoding](/docs/encryption/blob-store#re-encode-stored-blobs) that runs while the same blob is being repaired can leave the previous encoding on the repaired store. The blob stays readable, but it is not converted on that store.

## SQL read replicas

Replicas of a database can take over part of its reading load. A PostgreSQL or MySQL data store, blob store or search store can send its read queries to such replicas, while all writes go to the primary. Replicas are not a separate variant. They are listed in the `readReplicas` field of the SQL store, as described in [PostgreSQL read replicas](/docs/storage/backends/postgresql#read-replicas) and [MySQL read replicas](/docs/storage/backends/mysql#read-replicas).

Stalwart sends reads to the replicas in turn, and a read that fails on a replica is retried on the primary. Not every read goes to a replica, though. Writes, the reads made while writing, and all search queries go to the primary.

Replicas also bring a consistency question. Stalwart does not track replication lag, so a read issued right after a write can reach a replica that has not yet received the write, and return the previous state. Replicas should therefore use synchronous or low-lag replication.
