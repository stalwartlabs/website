---
sidebar_position: 2
title: "FoundationDB"
description: "Use a FoundationDB cluster as the data store of a large Stalwart cluster: requirements, cluster, TLS and protocol settings, and upgrade notes."
---

In a large Stalwart cluster, every node reads and writes the same data store, so the data store must grow with the cluster and must stay available when hardware fails. [FoundationDB](https://www.foundationdb.org/) is built for that situation. It is a distributed, transactional key-value database that replicates its data across machines and tolerates the loss of some of them, and it scales horizontally by adding machines. Besides the data store, it can also hold the blob store and the search store.

## Requirements

FoundationDB support is part of the standard Stalwart binary and Docker image. Stalwart connects through its own native client, so no FoundationDB client library has to be installed on the Stalwart nodes and no separate build is needed. A FoundationDB data store has two requirements:

- The FoundationDB servers run a version from 7.1 to 8.0. By default the client negotiates the protocol version with the cluster when it connects, so the same configuration works with any of these versions.
- Every node can locate the cluster. A FoundationDB cluster is identified by its connection string, which names the cluster and lists its coordination servers (coordinators). Clients normally read it from a cluster file, and FoundationDB's [administration guide](https://apple.github.io/foundationdb/administration.html) describes how to distribute that file. Stalwart can also take the coordinators directly from its configuration, without a cluster file.

FoundationDB also places limits on what a single operation may do. Each transaction may last at most five seconds and carry at most 10 MB of data, and each value is limited to 100 KB. Stalwart splits large values and blobs into chunks and writes large blobs over several transactions, so no configuration is needed for large messages.

## Configuration

The backend is selected with the `FoundationDb` variant of the [DataStore](/docs/ref/object/data-store) object (found in the WebUI under <!-- breadcrumb:DataStore --><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5V19A9 3 0 0 0 21 19V5" /><path d="M3 12A9 3 0 0 0 21 12" /></svg> Storage › Data Store<!-- /breadcrumb:DataStore -->). The same fields apply to the `FoundationDb` variants of the [BlobStore](/docs/ref/object/blob-store), [SearchStore](/docs/ref/object/search-store), [TracingStore](/docs/ref/object/tracing-store) and [MetricsStore](/docs/ref/object/metrics-store) objects. Every field has a default, so a data store with only `"@type": "FoundationDb"` connects to the cluster named by the default cluster file, without TLS client certificates, at whichever protocol version the cluster speaks.

Stalwart reads no FoundationDB environment variables (`FDB_CLUSTER_FILE`, `FDB_TLS_*` and the others) and no `fdb.cluster` file in its working directory. Everything the client uses comes from the fields below, and an environment variable is read only where a field explicitly names one.

### Cluster

The [`cluster`](/docs/ref/object/data-store#cluster) field tells the client how to find the cluster, and it takes one of two forms.

The `File` form reads the connection string from a cluster file. Its [`path`](/docs/ref/object/data-store#foundationdbclusterfile) is the location of the file; when the path is left empty, the client uses the platform default, which is `/etc/foundationdb/fdb.cluster` on Linux, `/usr/local/etc/foundationdb/fdb.cluster` on macOS and FreeBSD, and `C:\ProgramData\foundationdb\fdb.cluster` on Windows. When the cluster changes its coordinators, the client follows the change and updates the file, as every FoundationDB client does. The following data store uses a cluster file in a non-default location:

```json
{
  "@type": "FoundationDb",
  "cluster": {
    "@type": "File",
    "path": "/etc/stalwart/fdb.cluster"
  }
}
```

The `Manual` form builds the connection string from three fields, which correspond to the parts of a cluster file line `description:id@coordinators`. [`description`](/docs/ref/object/data-store#foundationdbclustermanual) is the cluster description (letters, digits and underscores), `id` is the cluster ID (letters and digits), and `coordinators` lists the coordinators as `ip:port` or `hostname:port`, with a `:tls` suffix on each coordinator that requires TLS. This form suits container deployments, where distributing a writable cluster file to every node is awkward. Since there is no file to update, a coordinator change made in the cluster is followed only until Stalwart restarts; after changing coordinators, update these settings before the old coordinators are removed. The following data store connects to a cluster with three TLS coordinators:

```json
{
  "@type": "FoundationDb",
  "cluster": {
    "@type": "Manual",
    "description": "stalwart",
    "id": "a1b2c3d4",
    "coordinators": {
      "10.0.0.11:4500:tls": true,
      "10.0.0.12:4500:tls": true,
      "fdb-3.internal:4500:tls": true
    }
  }
}
```

Each connection to a FoundationDB cluster is logged as a [`store.foundationdb-cluster-opened`](/docs/ref/events) event, at startup and whenever a store is reconfigured. The event shows the path of the cluster file that was read (none for `Manual`), the description and ID of the cluster that was reached, and its connection string. A store configured for the same cluster as the data store reuses the data store's connection and adds no event of its own. Checking these events after a configuration change confirms that every store connected to the intended cluster. A connection failure reported by the cluster, such as a refused connection or a rejected TLS certificate, is reported as a configuration error on the store that uses it, and a cluster that does not become ready within ten seconds of being opened as a configuration warning. The data store is the exception: Stalwart cannot start without it, so either problem stops the startup with an error message that names the cause, such as the coordinator address that refused the connection.

### TLS

A FoundationDB cluster uses TLS for every coordinator and server whose address carries the `:tls` suffix. The [`tls`](/docs/ref/object/data-store#tls) field supplies the client certificate, key and verification policy for those connections, and it is consulted only when the cluster has such addresses.

The `Default` form follows FoundationDB's own convention: the client reads `cert.pem` and `key.pem` (or the older combined `fdb.pem`) from the platform configuration directory (`/etc/foundationdb` on Linux), accepts any peer with a valid certificate, and still allows plaintext connections to addresses without `:tls`.

The `Manual` form uses only the values it is given, with no fallback to the default files. Its certificate, private key and CA certificate are PEM values, and each can be given as `Text` (the PEM content inline), `File` (a path) or `EnvironmentVariable` (the name of a variable holding the PEM content). A certificate or key given as a file is reloaded when the file changes, so a rotated certificate takes effect without a restart. The fields are:

- [`certificate`](/docs/ref/object/data-store#certificate): the client certificate chain, leaf certificate first.
- [`privateKey`](/docs/ref/object/data-store#privatekey): the client private key in PKCS#8 format, optionally encrypted. The certificate and the key must be configured together.
- [`privateKeyPassword`](/docs/ref/object/data-store#privatekeypassword): the passphrase of an encrypted private key, given as `Value`, `File` or `EnvironmentVariable`.
- [`caCertificate`](/docs/ref/object/data-store#cacertificate): the CA certificates that sign the servers' certificates. When it is empty, the last certificate of the client chain is the trusted certificate.
- [`verifyPeers`](/docs/ref/object/data-store#verifypeers): peer verification rules in FoundationDB's `tls_verify_peers` syntax, such as `Check.Valid=1,S.CN=fdb-server`. A peer is accepted when any rule matches, and when no rule is given, any peer with a valid certificate is accepted.
- [`disablePlaintextConnection`](/docs/ref/object/data-store#disableplaintextconnection): refuses coordinators and servers without TLS, so a cluster file that lists a plaintext address cannot downgrade the connection.

The following data store reads its certificates from files and the key passphrase from the environment variable `STALWART_FDB_KEY_PASSWORD`, which the service manager or container runtime sets:

```json
{
  "@type": "FoundationDb",
  "cluster": {
    "@type": "File",
    "path": "/etc/stalwart/fdb.cluster"
  },
  "tls": {
    "@type": "Manual",
    "certificate": {
      "@type": "File",
      "filePath": "/etc/stalwart/fdb/cert.pem"
    },
    "privateKey": {
      "@type": "File",
      "filePath": "/etc/stalwart/fdb/key.pem"
    },
    "privateKeyPassword": {
      "@type": "EnvironmentVariable",
      "variableName": "STALWART_FDB_KEY_PASSWORD"
    },
    "caCertificate": {
      "@type": "File",
      "filePath": "/etc/stalwart/fdb/ca.pem"
    },
    "verifyPeers": {
      "Check.Valid=1,S.CN=fdb-server": true
    },
    "disablePlaintextConnection": true
  }
}
```

### Protocol version

The [`protocol`](/docs/ref/object/data-store#protocol) field sets the FoundationDB protocol version the client speaks. The default, `negotiate`, accepts every supported version and uses the one the cluster runs. A fixed version (`v71`, `v72`, `v73`, `v74` or `v80`) makes the client refuse a cluster running any other version, which is useful where an unplanned cluster upgrade has to be noticed rather than followed.

### Transactions and locality

The next settings bound how long the client keeps trying. [`transactionTimeout`](/docs/ref/object/data-store#transactiontimeout) is the time a transaction may take. A transaction that fails with a retryable error is retried by the client, and [`transactionRetryLimit`](/docs/ref/object/data-store#transactionretrylimit) and [`transactionRetryDelay`](/docs/ref/object/data-store#transactionretrydelay) limit how often it is retried and the maximum delay between attempts.

The last two settings matter only in deployments that span several data centres. [`machineId`](/docs/ref/object/data-store#machineid) and [`datacenterId`](/docs/ref/object/data-store#datacenterid) tell FoundationDB on which machine and in which data centre the client runs, and FoundationDB uses this information to route requests in multi-data-centre deployments.

## Memory tuning

Under mixed read and write load, the memory allocator can hold on to freed memory longer than needed. Setting the environment variable `MALLOC_CONF=background_thread:true,dirty_decay_ms:1000` for the Stalwart process makes the allocator return unused memory to the operating system sooner, using a background thread. In benchmarks this lowered peak memory by about 7 to 12% for about 1.7% more server CPU. The setting is optional and suits nodes where memory, rather than CPU, is the constraint.

## libfdb_c client

Stalwart can still be built against the official FoundationDB C client library (`libfdb_c`) instead of the native client. Installations that need it compile Stalwart themselves with the `foundationdb-c` feature, as described in [Compiling Stalwart](/docs/development/compile), and install a matching `libfdb_c` on every node.
