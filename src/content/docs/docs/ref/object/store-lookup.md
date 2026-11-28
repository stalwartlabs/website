---
title: "StoreLookup"
description: "Defines an external store used for lookups."
custom_edit_url: null
---

Defines an external store used for lookups.

This object can be configured from the [WebUI](/docs/management/webui/) under <span data-target="StoreLookup"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" /></svg> Lookups › Store Lookups</span>

## Fields


### `namespace`

> Type: <code>String</code> · read-only
>
> Unique identifier for this store when used in lookups


### `store`

> Type: [<code>LookupStore</code>](#lookupstore) · required
>
> Store to use for lookups



## JMAP API

The StoreLookup object is available via the `urn:stalwart:jmap` capability.


### `x:StoreLookup/get`

This is a standard [`Foo/get`](https://www.rfc-editor.org/rfc/rfc8620#section-5.1) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.1), Section 5.1.


This method requires the `sysStoreLookupGet` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:StoreLookup/get",
          {
            "ids": [
              "id1"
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



### `x:StoreLookup/set`

This is a standard [`Foo/set`](https://www.rfc-editor.org/rfc/rfc8620#section-5.3) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.3), Section 5.3.

Supports the following operations in a single call: create, update, destroy.



#### Create

This operation requires the `sysStoreLookupCreate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:StoreLookup/set",
          {
            "create": {
              "new1": {
                "store": {
                  "@type": "PostgreSql",
                  "authSecret": {
                    "@type": "None"
                  },
                  "host": "Example",
                  "readReplicas": {}
                }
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


#### Update

This operation requires the `sysStoreLookupUpdate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:StoreLookup/set",
          {
            "update": {
              "id1": {
                "store": {
                  "@type": "PostgreSql",
                  "authSecret": {
                    "@type": "None"
                  },
                  "host": "Example",
                  "readReplicas": {}
                }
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


#### Destroy

This operation requires the `sysStoreLookupDestroy` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:StoreLookup/set",
          {
            "destroy": [
              "id1"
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




### `x:StoreLookup/query`

This is a standard [`Foo/query`](https://www.rfc-editor.org/rfc/rfc8620#section-5.5) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.5), Section 5.5.


This method requires the `sysStoreLookupQuery` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:StoreLookup/query",
          {
            "filter": {}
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
stalwart-cli get StoreLookup id1
```


### Create

```sh
stalwart-cli create StoreLookup \
  --field 'store={"@type":"PostgreSql","authSecret":{"@type":"None"},"host":"Example","readReplicas":{}}'
```


### Query

```sh
stalwart-cli query StoreLookup
```


### Update

```sh
stalwart-cli update StoreLookup id1 --field store='{"@type":"PostgreSql","authSecret":{"@type":"None"},"host":"Example","readReplicas":{}}'
```


### Delete

```sh
stalwart-cli delete StoreLookup --ids id1
```



## Nested types


### LookupStore

Lookup store backends.


- **`PostgreSql`**: PostgreSQL. Carries the fields of [`PostgreSqlStore`](#postgresqlstore).
- **`MySql`**: mySQL. Carries the fields of [`MySqlStore`](#mysqlstore).
- **`Sqlite`**: SQLite. Carries the fields of [`SqliteStore`](#sqlitestore).
- **`Sharded`**: Sharded Lookup Store. Carries the fields of [`ShardedInMemoryStore`](#shardedinmemorystore).
- **`Redis`**: Redis/Valkey. Carries the fields of [`RedisStore`](#redisstore).
- **`RedisCluster`**: Redis Cluster. Carries the fields of [`RedisClusterStore`](#redisclusterstore).
- **`RedisSentinel`**: Redis Sentinel. Carries the fields of [`RedisSentinelStore`](#redissentinelstore).
- **`Keep`**: Stalwart Keep. Carries the fields of [`KeepStore`](#keepstore).




### PostgreSqlStore

PostgreSQL data store.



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





### MySqlStore

MySQL data store.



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





### SqliteStore

SQLite embedded data store.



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





### ShardedInMemoryStore

Sharded in-memory store configuration.



#### `stores`

> Type: <code>List&lt;</code>[<code>InMemoryStoreBase</code>](#inmemorystorebase)<code>&gt;</code> · min items: 2
>
> Stores to use for sharding





### InMemoryStoreBase

In-memory store backends.


- **`Redis`**: Redis/Valkey. Carries the fields of [`RedisStore`](#redisstore).
- **`RedisCluster`**: Redis Cluster. Carries the fields of [`RedisClusterStore`](#redisclusterstore).
- **`RedisSentinel`**: Redis Sentinel. Carries the fields of [`RedisSentinelStore`](#redissentinelstore).




### RedisStore

Redis/Valkey store.



#### `url`

> Type: <code>Uri</code> · default: `"redis://127.0.0.1"`
>
> URL of the Redis server


#### `connectTimeout`

> Type: <code>Duration</code> · default: `10000`
>
> Maximum time to wait for a new connection to the Redis server to be established


#### `allowInvalidCerts`

> Type: <code>Boolean</code> · default: `false`
>
> Allow invalid TLS certificates when connecting to the Redis server


#### `poolMaxConnections`

> Type: <code>UnsignedInt</code> · default: `10` · max: 8192 · min: 1
>
> Maximum number of connections to the store


#### `poolTimeoutCreate`

> Type: <code>Duration?</code> · default: `30000`
>
> Timeout for creating a new connection


#### `poolTimeoutWait`

> Type: <code>Duration?</code> · default: `30000`
>
> Timeout for waiting for a connection from the pool


#### `poolTimeoutRecycle`

> Type: <code>Duration?</code> · default: `30000`
>
> Timeout for recycling a connection





### RedisClusterStore

Redis Cluster store.



#### `urls`

> Type: <code>Set&lt;Uri&gt;</code> · default: `{"redis://127.0.0.1":true}`
>
> URL(s) of the Redis server(s)


#### `connectTimeout`

> Type: <code>Duration</code> · default: `10000`
>
> Maximum time to wait for a new connection to the Redis server to be established


#### `allowInvalidCerts`

> Type: <code>Boolean</code> · default: `false`
>
> Allow invalid TLS certificates when connecting to the Redis server


#### `authUsername`

> Type: <code>String?</code>
>
> Username to connect to the store


#### `authSecret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Password to connect to the store


#### `maxRetryWait`

> Type: <code>Duration?</code> · max: 1024 · min: 1
>
> Maximum time to wait between retries


#### `minRetryWait`

> Type: <code>Duration?</code> · max: 1024 · min: 1
>
> Minimum time to wait between retries


#### `maxRetries`

> Type: <code>UnsignedInt?</code> · max: 1024 · min: 1
>
> Number of retries to connect to the Redis cluster


#### `readFromReplicas`

> Type: <code>Boolean</code> · default: `true`
>
> Whether to read from replicas


#### `protocolVersion`

> Type: [<code>RedisProtocol</code>](#redisprotocol) · default: `"resp2"`
>
> Protocol Version


#### `poolMaxConnections`

> Type: <code>UnsignedInt</code> · default: `10` · max: 8192 · min: 1
>
> Maximum number of connections to the store


#### `poolTimeoutCreate`

> Type: <code>Duration?</code> · default: `30000`
>
> Timeout for creating a new connection


#### `poolTimeoutWait`

> Type: <code>Duration?</code> · default: `30000`
>
> Timeout for waiting for a connection from the pool


#### `poolTimeoutRecycle`

> Type: <code>Duration?</code> · default: `30000`
>
> Timeout for recycling a connection





### RedisSentinelStore

Redis Sentinel store.



#### `urls`

> Type: <code>Set&lt;Uri&gt;</code> · default: `{"redis://127.0.0.1:26379":true}`
>
> Address(es) of the Sentinel node(s)


#### `serviceName`

> Type: <code>String</code> · default: `"mymaster"`
>
> Name of the monitored master (service) to query via the Sentinels


#### `connectTimeout`

> Type: <code>Duration</code> · default: `10000`
>
> Maximum time to wait for a new connection to the Redis server to be established


#### `allowInvalidCerts`

> Type: <code>Boolean</code> · default: `false`
>
> Allow invalid TLS certificates when connecting to the Redis server


#### `authUsername`

> Type: <code>String?</code>
>
> Username to connect to the data nodes


#### `authSecret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Password to connect to the data nodes


#### `sentinelUsername`

> Type: <code>String?</code>
>
> Username to connect to the Sentinel nodes


#### `sentinelSecret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Password to connect to the Sentinel nodes


#### `protocolVersion`

> Type: [<code>RedisProtocol</code>](#redisprotocol) · default: `"resp2"`
>
> Protocol Version


#### `poolMaxConnections`

> Type: <code>UnsignedInt</code> · default: `10` · max: 8192 · min: 1
>
> Maximum number of connections to the store


#### `poolTimeoutCreate`

> Type: <code>Duration?</code> · default: `30000`
>
> Timeout for creating a new connection


#### `poolTimeoutWait`

> Type: <code>Duration?</code> · default: `30000`
>
> Timeout for waiting for a connection from the pool


#### `poolTimeoutRecycle`

> Type: <code>Duration?</code> · default: `30000`
>
> Timeout for recycling a connection





### KeepStore

Stalwart Keep store.



#### `hosts`

> Type: <code>Set&lt;String&gt;</code> · default: `{"127.0.0.1:7000":true}` · min items: 1
>
> Stalwart Keep servers to connect to, as host:port pairs. With cluster discovery these are the seeds from which the members are learned; without it only the first one is used


#### `clusterDiscovery`

> Type: <code>Boolean</code> · default: `false`
>
> Learn the members of a Stalwart Keep cluster from the servers listed and place each key on the member that owns it. Requires the cluster secret


#### `secret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Cluster secret, as 32 hexadecimal digits. Required for cluster discovery and for connections without TLS. When set, each request is sent directly to the shard that owns its key


#### `tls`

> Type: [<code>KeepTls</code>](#keeptls) · default: `{"@type":"Disabled"}`
>
> How connections to Stalwart Keep are protected and authenticated


#### `connections`

> Type: <code>UnsignedInt</code> · default: `16` · min: 1 · max: 1024
>
> Number of connections per server when no cluster secret is set


#### `shardConnections`

> Type: <code>UnsignedInt</code> · default: `2` · min: 1 · max: 8
>
> Number of connections per server shard when the cluster secret is set


#### `streamMode`

> Type: [<code>KeepStreamMode</code>](#keepstreammode) · default: `"everywhere"`
>
> Which servers carry cluster events when this store is the cluster coordinator


#### `connectTimeout`

> Type: <code>Duration</code> · default: `5000`
>
> Maximum time to wait for the servers when the store is opened, and for a connection to be established


#### `attemptTimeout`

> Type: <code>Duration</code> · default: `1000`
>
> Maximum time to wait for the reply to one attempt of a request


#### `deadline`

> Type: <code>Duration</code> · default: `5000`
>
> Maximum time a request may take over all its attempts. Must not be shorter than the attempt timeout





### KeepTls

How connections to Stalwart Keep are protected and authenticated.


- **`Disabled`**: Plaintext, authenticated with the cluster secret. No additional fields.
- **`RawPublicKeys`**: Mutual TLS with raw public keys. Carries the fields of [`KeepTlsRawPublicKeys`](#keeptlsrawpublickeys).
- **`Authority`**: Mutual TLS with certificates from a cluster CA. Carries the fields of [`KeepTlsAuthority`](#keeptlsauthority).




### KeepTlsRawPublicKeys

Mutual TLS 1.3 with raw public keys. Files are read from each node's filesystem when the store is opened, so every node can have its own key at the same path.



#### `keyPath`

> Type: <code>String</code> · required
>
> Path of this node's private key file, in PEM or DER format


#### `serverKeysPath`

> Type: <code>String</code> · required
>
> Path of the PEM file listing the public keys of the Stalwart Keep servers to accept





### KeepTlsAuthority

Mutual TLS 1.3 with certificates from a cluster CA. Files are read from each node's filesystem when the store is opened, so every node can have its own certificate at the same path.



#### `caPath`

> Type: <code>String</code> · required
>
> Path of the cluster CA certificate file


#### `certPath`

> Type: <code>String</code> · required
>
> Path of this node's certificate chain file


#### `keyPath`

> Type: <code>String</code> · required
>
> Path of this node's private key file


#### `serverName`

> Type: <code>String?</code>
>
> Name the server certificates must carry. Leave empty to use the host of each server





## Enums


### PostgreSqlRecyclingMethod



| Value | Label |
|---|---|
| `fast` | Fast recycling method |
| `verified` | Verified recycling method |
| `clean` | Clean recycling method |


### RedisProtocol



| Value | Label |
|---|---|
| `resp2` | RESP2 |
| `resp3` | RESP3 |


### KeepStreamMode



| Value | Label |
|---|---|
| `everywhere` | Subscribe on every server and publish on one |
| `owner` | Subscribe and publish on one server chosen per cluster |


