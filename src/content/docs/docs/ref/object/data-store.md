---
title: "DataStore"
description: "Configures the primary data store backend."
custom_edit_url: null
---

Configures the primary data store backend.

This object can be configured from the [WebUI](/docs/management/webui/) under <span data-target="DataStore"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5V19A9 3 0 0 0 21 19V5" /><path d="M3 12A9 3 0 0 0 21 12" /></svg> Storage › Data Store</span>

## Fields

DataStore is a **multi-variant** object: each instance has an `@type` discriminator selecting one of the variants below, and each variant carries its own set of fields.


### `@type: "RocksDb"`

RocksDB


#### `path`

> Type: <code>String</code> · required
>
> Path to the RocksDB data directory


#### `blobSize`

> Type: <code>Size</code> · default: `4096` · max: 1048576 · min: 1024
>
> Minimum size of a blob to write to a separate RocksDB blob file; smaller blobs are stored inline in the LSM tree. Only applies when RocksDB is also the blob store


#### `bufferSize`

> Type: <code>Size</code> · default: `134217728` · max: 4294967296 · min: 8388608
>
> Total amount of memory shared by the write buffers (memtables) of every column family. Higher values batch more writes in memory before they are flushed to disk


#### `poolWorkers`

> Type: <code>UnsignedInt?</code> · max: 64 · min: 1
>
> Number of worker threads to use for the store, defaults to the number of cores


#### `cacheSize`

> Type: <code>Size?</code> · max: 17179869184 · min: 8388608
>
> Total amount of memory shared by the block caches of every column family, used to cache data blocks, indexes and bloom filters read from disk. When unset, one eighth of the memory available to the server (the lower of physical memory and the container memory limit), between 256 MiB and 8 GiB; on hosts with less than 1 GiB, a quarter of the memory; 256 MiB when the memory cannot be determined



### `@type: "Sqlite"`

SQLite


#### `path`

> Type: <code>String</code> · required
>
> Path to the SQLite database file, created if missing. When a directory is given, the database is stored in it as stalwart.db


#### `poolWorkers`

> Type: <code>UnsignedInt?</code> · max: 64 · min: 1
>
> Number of worker threads to use for the store, defaults to the number of cores


#### `poolMaxConnections`

> Type: <code>UnsignedInt?</code> · max: 8192 · min: 1
>
> Maximum number of connections to the store. When unset, the number of worker threads, between 4 and 16.



### `@type: "FoundationDb"`

FoundationDB


#### `cluster`

> Type: [<code>FoundationDbCluster</code>](#foundationdbcluster) · default: `{"@type":"File"}`
>
> How the FoundationDB cluster is located: from a cluster file or from coordinators entered manually


#### `tls`

> Type: [<code>FoundationDbTls</code>](#foundationdbtls) · default: `{"@type":"Default"}`
>
> TLS certificates and policy used for coordinators and servers with a ':tls' address


#### `protocol`

> Type: [<code>FoundationDbProtocol</code>](#foundationdbprotocol) · default: `"negotiate"`
>
> FoundationDB protocol version to speak. Negotiate accepts every supported version; a fixed version refuses clusters running any other


#### `datacenterId`

> Type: <code>String?</code>
>
> Data center ID (optional)


#### `machineId`

> Type: <code>String?</code>
>
> Machine ID in the FoundationDB cluster (optional)


#### `transactionRetryDelay`

> Type: <code>Duration?</code>
>
> Transaction maximum retry delay


#### `transactionRetryLimit`

> Type: <code>UnsignedInt?</code> · max: 1000 · min: 1
>
> Transaction retry limit


#### `transactionTimeout`

> Type: <code>Duration?</code>
>
> Transaction timeout



### `@type: "PostgreSql"`

PostgreSQL


#### `connectTimeout`

> Type: <code>Duration?</code> · default: `15000`
>
> Maximum time to wait for a connection to the database server to be established


#### `responseTimeout`

> Type: <code>Duration?</code> · default: `120000`
>
> Maximum time to wait for the database server to start answering a request before the connection is closed and the request fails. When unset, requests wait indefinitely.


#### `useTls`

> Type: <code>Boolean</code> · default: `false`
>
> Use TLS to connect to the store


#### `allowInvalidCerts`

> Type: <code>Boolean</code> · default: `false`
>
> Allow invalid TLS certificates when connecting to the store


#### `tlsSettings`

> Type: [<code>TlsClientSettings</code>](#tlsclientsettings) · default: `{"@type":"Default"}`
>
> Trusted certificate authorities, revocation lists and client certificate used when TLS is enabled


#### `poolMaxConnections`

> Type: <code>UnsignedInt?</code> · max: 8192 · min: 1
>
> Maximum number of connections to the store. When unset, 4 per CPU core, between 16 and 32.


#### `poolRecyclingMethod`

> Type: [<code>PostgreSqlRecyclingMethod</code>](#postgresqlrecyclingmethod) · default: `"fast"`
>
> Method to use when recycling connections in the pool


#### `readReplicas`

> Type: <code>List&lt;</code>[<code>PostgreSqlSettings</code>](#postgresqlsettings)<code>&gt;</code> · [enterprise](/docs/server/enterprise)
>
> List of read replicas for the store


#### `host`

> Type: <code>String</code> · required
>
> Hostname of the database server


#### `port`

> Type: <code>UnsignedInt</code> · default: `5432` · max: 65535 · min: 1
>
> Port of the database server


#### `database`

> Type: <code>String</code> · default: `"stalwart"`
>
> Name of the database


#### `authUsername`

> Type: <code>String?</code> · default: `"stalwart"`
>
> Username to connect to the store


#### `authSecret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Password to connect to the store


#### `options`

> Type: <code>String?</code>
>
> Additional connection options



### `@type: "MySql"`

mySQL


#### `idleTimeout`

> Type: <code>Duration?</code> · default: `15000`
>
> Time an idle connection may stay open before the server closes it (sets the MySQL wait_timeout session variable)


#### `useTls`

> Type: <code>Boolean</code> · default: `false`
>
> Use TLS to connect to the store


#### `allowInvalidCerts`

> Type: <code>Boolean</code> · default: `false`
>
> Allow invalid TLS certificates when connecting to the store


#### `tlsSettings`

> Type: [<code>TlsClientSettings</code>](#tlsclientsettings) · default: `{"@type":"Default"}`
>
> Trusted certificate authorities, revocation lists and client certificate used when TLS is enabled


#### `maxAllowedPacket`

> Type: <code>UnsignedInt?</code> · max: 1073741824 · min: 1024
>
> Maximum size of a packet in bytes


#### `poolMaxConnections`

> Type: <code>UnsignedInt?</code> · max: 8192 · min: 1
>
> Maximum number of connections to the store. When unset, 4 per CPU core, between 16 and 32.


#### `poolMinConnections`

> Type: <code>UnsignedInt?</code> · default: `5` · max: 8192 · min: 1
>
> Minimum number of connections to the store


#### `readReplicas`

> Type: <code>List&lt;</code>[<code>MySqlSettings</code>](#mysqlsettings)<code>&gt;</code> · [enterprise](/docs/server/enterprise)
>
> List of read replicas for the store


#### `host`

> Type: <code>String</code> · required
>
> Hostname of the database server


#### `port`

> Type: <code>UnsignedInt</code> · default: `3306` · max: 65535 · min: 1
>
> Port of the database server


#### `database`

> Type: <code>String</code> · default: `"stalwart"`
>
> Name of the database


#### `authUsername`

> Type: <code>String?</code> · default: `"stalwart"`
>
> Username to connect to the store


#### `authSecret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Password to connect to the store




## JMAP API

The DataStore singleton is available via the `urn:stalwart:jmap` capability.


### `x:DataStore/get`

This is a standard [`Foo/get`](https://www.rfc-editor.org/rfc/rfc8620#section-5.1) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.1), Section 5.1.

For singletons, the `ids` argument should be the literal `singleton` (or `null` to return the single instance).


This method requires the `sysDataStoreGet` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:DataStore/get",
          {
            "ids": [
              "singleton"
            ]
          },
          "c1"
        ]
      ],
      "using": [
        "urn:ietf:params:jmap:core",
        "urn:stalwart:jmap"
      ]
    }'
```



### `x:DataStore/set`

This is a standard [`Foo/set`](https://www.rfc-editor.org/rfc/rfc8620#section-5.3) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.3), Section 5.3.

For singletons, only the `update` argument with id `singleton` is accepted; `create` and `destroy` arguments are rejected.


This method requires the `sysDataStoreUpdate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:DataStore/set",
          {
            "update": {
              "singleton": {
                "path": "updated value"
              }
            }
          },
          "c1"
        ]
      ],
      "using": [
        "urn:ietf:params:jmap:core",
        "urn:stalwart:jmap"
      ]
    }'
```




## CLI

`stalwart-cli` wraps the same JMAP calls. See the [CLI reference](/docs/management/cli/) for installation, authentication, and general usage.


### Fetch

```sh
stalwart-cli get DataStore
```


### Update

```sh
stalwart-cli update DataStore --field path='updated value'
```



## Nested types


### FoundationDbCluster

How the FoundationDB cluster is located.


- **`File`**: Cluster file. Carries the fields of [`FoundationDbClusterFile`](#foundationdbclusterfile).
- **`Manual`**: Manual. Carries the fields of [`FoundationDbClusterManual`](#foundationdbclustermanual).




### FoundationDbClusterFile

Locates the cluster from a FoundationDB cluster file. FoundationDB environment variables such as FDB_CLUSTER_FILE are not read.



#### `path`

> Type: <code>String?</code>
>
> Path to the cluster file. When empty, the platform default (/etc/foundationdb/fdb.cluster on Linux, /usr/local/etc/foundationdb/fdb.cluster on macOS and FreeBSD, C:\ProgramData\foundationdb\fdb.cluster on Windows)





### FoundationDbClusterManual

Locates the cluster from coordinators entered manually, without a cluster file. Coordinator changes made in the cluster are followed until restart only, so update these settings after changing coordinators.



#### `description`

> Type: <code>String</code> · required
>
> Cluster description, the part of the connection string before ':' (letters, digits and underscores)


#### `id`

> Type: <code>String</code> · required
>
> Cluster ID, the part of the connection string between ':' and '@' (letters and digits)


#### `coordinators`

> Type: <code>Set&lt;String&gt;</code> · min items: 1 · max items: 64
>
> Coordinators as ip:port or hostname:port, with a ':tls' suffix for coordinators that require TLS





### FoundationDbTls

TLS settings for connections to FoundationDB.


- **`Default`**: FoundationDB default files. No additional fields.
- **`Manual`**: Manual. Carries the fields of [`FoundationDbTlsManual`](#foundationdbtlsmanual).




### FoundationDbTlsManual

TLS settings entered manually. Only the values given here are used: no default files and no FoundationDB environment variables (FDB_TLS_*) are read.



#### `certificate`

> Type: [<code>PublicTextOptional</code>](#publictextoptional) · default: `{"@type":"None"}`
>
> Client certificate chain in PEM format, leaf certificate first. Certificates read from a file are reloaded when the file changes


#### `privateKey`

> Type: [<code>SecretTextOptional</code>](#secrettextoptional) · default: `{"@type":"None"}`
>
> Client private key in PEM format (PKCS#8, optionally encrypted). Keys read from a file are reloaded when the file changes


#### `privateKeyPassword`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Passphrase of an encrypted private key


#### `caCertificate`

> Type: [<code>PublicTextOptional</code>](#publictextoptional) · default: `{"@type":"None"}`
>
> Trusted CA certificates in PEM format. When empty, the last certificate of the client chain is the trusted certificate


#### `verifyPeers`

> Type: <code>Set&lt;String&gt;</code> · max items: 16
>
> Peer verification rules in FoundationDB tls_verify_peers syntax; a peer is accepted when any rule matches. When empty, Check.Valid=1


#### `disablePlaintextConnection`

> Type: <code>Boolean</code> · default: `false`
>
> Refuse coordinators and servers that do not use TLS





### PublicTextOptional

An optional text value provided directly, from an environment variable, or from a file, or none.


- **`None`**: No value. No additional fields.
- **`Text`**: Text value. Carries the fields of [`PublicTextValue`](#publictextvalue).
- **`EnvironmentVariable`**: Text value read from environment variable. Carries the fields of [`SecretKeyEnvironmentVariable`](#secretkeyenvironmentvariable).
- **`File`**: Text value read from file. Carries the fields of [`SecretKeyFile`](#secretkeyfile).




### PublicTextValue

A text value provided directly.



#### `value`

> Type: <code>Text</code> · required
>
> Text value





### SecretKeyEnvironmentVariable

A secret value read from an environment variable.



#### `variableName`

> Type: <code>String</code> · required
>
> Environment variable name to read the secret from





### SecretKeyFile

A secret value read from a file.



#### `filePath`

> Type: <code>String</code> · required
>
> File path to read the secret from





### SecretTextOptional

An optional secret text value, or none.


- **`None`**: No secret. No additional fields.
- **`Text`**: Secret value. Carries the fields of [`SecretTextValue`](#secrettextvalue).
- **`EnvironmentVariable`**: Secret read from environment variable. Carries the fields of [`SecretKeyEnvironmentVariable`](#secretkeyenvironmentvariable).
- **`File`**: Secret read from file. Carries the fields of [`SecretKeyFile`](#secretkeyfile).




### SecretTextValue

A secret text value provided directly.



#### `secret`

> Type: <code>Text</code> · required · secret
>
> Password or secret value





### SecretKeyOptional

An optional secret value, or none.


- **`None`**: No secret. No additional fields.
- **`Value`**: Secret value. Carries the fields of [`SecretKeyValue`](#secretkeyvalue).
- **`EnvironmentVariable`**: Secret read from environment variable. Carries the fields of [`SecretKeyEnvironmentVariable`](#secretkeyenvironmentvariable).
- **`File`**: Secret read from file. Carries the fields of [`SecretKeyFile`](#secretkeyfile).




### SecretKeyValue

A secret value provided directly.



#### `secret`

> Type: <code>String</code> · required · secret
>
> Password or secret value





### TlsClientSettings

TLS settings for outgoing connections.


- **`Default`**: Default trust store, no client certificate. No additional fields.
- **`Custom`**: Custom. Carries the fields of [`TlsClientSettingsCustom`](#tlsclientsettingscustom).




### TlsClientSettingsCustom

Trusted certificate authorities and client certificate for outgoing TLS connections.



#### `caCertificates`

> Type: [<code>PublicTextOptional</code>](#publictextoptional) · default: `{"@type":"None"}`
>
> Trusted certificate authorities in PEM format. When set, they replace the system trust store


#### `revocationLists`

> Type: [<code>PublicTextOptional</code>](#publictextoptional) · default: `{"@type":"None"}`
>
> Certificate revocation lists in PEM format, checked against the trusted certificate authorities. Certificates issued by an authority without a matching list are accepted


#### `verifyHostname`

> Type: <code>Boolean</code> · default: `true`
>
> Whether the server certificate must be valid for the hostname. When disabled, the certificate only needs to chain to a trusted certificate authority


#### `certificate`

> Type: [<code>PublicTextOptional</code>](#publictextoptional) · default: `{"@type":"None"}`
>
> Client certificate chain in PEM format, leaf certificate first, presented to the remote server


#### `privateKey`

> Type: [<code>SecretTextOptional</code>](#secrettextoptional) · default: `{"@type":"None"}`
>
> Private key of the client certificate in PEM format





### PostgreSqlSettings

PostgreSQL connection settings.



#### `host`

> Type: <code>String</code> · required
>
> Hostname of the database server


#### `port`

> Type: <code>UnsignedInt</code> · default: `5432` · max: 65535 · min: 1
>
> Port of the database server


#### `database`

> Type: <code>String</code> · default: `"stalwart"`
>
> Name of the database


#### `authUsername`

> Type: <code>String?</code> · default: `"stalwart"`
>
> Username to connect to the store


#### `authSecret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Password to connect to the store


#### `options`

> Type: <code>String?</code>
>
> Additional connection options





### MySqlSettings

MySQL connection settings.



#### `host`

> Type: <code>String</code> · required
>
> Hostname of the database server


#### `port`

> Type: <code>UnsignedInt</code> · default: `3306` · max: 65535 · min: 1
>
> Port of the database server


#### `database`

> Type: <code>String</code> · default: `"stalwart"`
>
> Name of the database


#### `authUsername`

> Type: <code>String?</code> · default: `"stalwart"`
>
> Username to connect to the store


#### `authSecret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Password to connect to the store





## Enums


### FoundationDbProtocol



| Value | Label |
|---|---|
| `negotiate` | Negotiate with the cluster |
| `v71` | FoundationDB 7.1 |
| `v72` | FoundationDB 7.2 |
| `v73` | FoundationDB 7.3 |
| `v74` | FoundationDB 7.4 |
| `v80` | FoundationDB 8.0 |


### PostgreSqlRecyclingMethod



| Value | Label |
|---|---|
| `fast` | Fast recycling method |
| `verified` | Verified recycling method |
| `clean` | Clean recycling method |


