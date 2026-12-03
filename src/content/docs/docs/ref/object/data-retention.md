---
title: "DataRetention"
description: "Configures data retention policies, expunge schedules, and archival settings."
custom_edit_url: null
---

Configures data retention policies, expunge schedules, and archival settings.

This object can be configured from the [WebUI](/docs/management/webui/) under <span data-target="DataRetention/ArchivingRetention"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5V19A9 3 0 0 0 21 19V5" /><path d="M3 12A9 3 0 0 0 21 12" /></svg> Storage › Data Retention › Archiving</span>, <span data-target="DataRetention/DataBackup"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5V19A9 3 0 0 0 21 19V5" /><path d="M3 12A9 3 0 0 0 21 12" /></svg> Storage › Data Retention › Backup</span>, <span data-target="DataRetention/DataCleanup"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5V19A9 3 0 0 0 21 19V5" /><path d="M3 12A9 3 0 0 0 21 12" /></svg> Storage › Data Retention › Data Cleanup</span>, <span data-target="DataRetention/DataExpunge"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5V19A9 3 0 0 0 21 19V5" /><path d="M3 12A9 3 0 0 0 21 12" /></svg> Storage › Data Retention › Auto-Expunge</span>, <span data-target="DataRetention/TelemetryRetention"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5V19A9 3 0 0 0 21 19V5" /><path d="M3 12A9 3 0 0 0 21 12" /></svg> Storage › Data Retention › Telemetry</span>

## Fields


### `expungeTrashAfter`

> Type: <code>Duration?</code> · default: `2592000000`
>
> How long to keep messages in the Trash and Junk Mail folders before auto-expunging


### `expungeSubmissionsAfter`

> Type: <code>Duration?</code> · default: `259200000`
>
> How long to keep sent e-mail submissions before auto-expunging


### `expungeShareNotifyAfter`

> Type: <code>Duration?</code> · default: `2592000000`
>
> Specifies the duration for which the JMAP share notification history is retained before it is automatically purged.


### `expungeSchedulingInboxAfter`

> Type: <code>Duration?</code> · default: `2592000000`
>
> Sets the duration after which the iTIP inbox will automatically expunge old messages.


### `expungeSchedule`

> Type: [<code>Cron</code>](#cron) · default: `{"@type":"Daily","hour":0,"minute":0}`
>
> Specifies when to run the auto-expunge process


### `dataCleanupSchedule`

> Type: [<code>Cron</code>](#cron) · default: `{"@type":"Daily","hour":2,"minute":0}`
>
> How often to purge the data store. Expects a cron expression.


### `blobCleanupSchedule`

> Type: [<code>Cron</code>](#cron) · default: `{"@type":"Daily","hour":4,"minute":0}`
>
> When to delete blobs that are no longer referenced, such as expired uploads and the contents of deleted messages. Expects a cron expression.


### `maxChangesHistory`

> Type: <code>UnsignedInt?</code> · default: `10000`
>
> How many changes to keep in the history for each account. This is used to determine the changes that have occurred since the last time the client requested changes.


### `archiveDeletedEmailsFor`

> Type: <code>Duration?</code> · [enterprise](/docs/server/enterprise)
>
> How long to keep deleted email messages in the archive before they are permanently deleted. If null, deleted messages will not be archived and will be permanently deleted immediately.


### `archiveDeletedEventsFor`

> Type: <code>Duration?</code> · [enterprise](/docs/server/enterprise)
>
> How long to keep deleted calendar events in the archive before they are permanently deleted. If null, deleted events will not be archived and will be permanently deleted immediately.


### `archiveDeletedContactsFor`

> Type: <code>Duration?</code> · [enterprise](/docs/server/enterprise)
>
> How long to keep deleted contact cards in the archive before they are permanently deleted. If null, deleted contact cards will not be archived and will be permanently deleted immediately.


### `archiveDeletedFilesFor`

> Type: <code>Duration?</code> · [enterprise](/docs/server/enterprise)
>
> How long to keep deleted files in the archive before they are permanently deleted. If null, deleted files will not be archived and will be permanently deleted immediately.


### `archiveDeletedScriptsFor`

> Type: <code>Duration?</code> · [enterprise](/docs/server/enterprise)
>
> How long to keep deleted Sieve scripts in the archive before they are permanently deleted. If null, deleted Sieve scripts will not be archived and will be permanently deleted immediately.


### `archiveDeletedAccountsFor`

> Type: <code>Duration?</code> · [enterprise](/docs/server/enterprise)
>
> How long to keep deleted accounts in the archive before they are permanently deleted. If null, deleted accounts will be permanently deleted immediately.


### `holdMtaReportsFor`

> Type: <code>Duration?</code> · default: `2592000000`
>
> The duration for which MTA reports should be stored before being deleted, or None to disable storage


### `holdTracesFor`

> Type: <code>Duration?</code> · [enterprise](/docs/server/enterprise) · default: `2592000000`
>
> How long to keep message delivery history before it is permanently deleted.


### `holdMetricsFor`

> Type: <code>Duration?</code> · [enterprise](/docs/server/enterprise) · default: `7776000000`
>
> How long to keep metrics history before it is permanently deleted.


### `backupTarget`

> Type: [<code>BackupTarget</code>](#backuptarget) · default: `{"@type":"Disabled"}`
>
> Where data store backups are written. Backups are supported for RocksDB and SQLite data stores only.


### `backupCompression`

> Type: [<code>CompressionAlgo</code>](#compressionalgo) · default: `"zstd"`
>
> Compression applied to backup files


### `backupEncryptionKey`

> Type: <code>Id&lt;</code>[<code>SymmetricKey</code>](/docs/ref/object/symmetric-key)<code>&gt;?</code>
>
> Key used to encrypt backup files. If empty, backups are not encrypted.


### `backupSchedule`

> Type: [<code>Cron</code>](#cron) · default: `{"@type":"Daily","hour":3,"minute":0}`
>
> When to back up the data store. Ignored when backups are disabled.


### `backupVerify`

> Type: [<code>BackupVerifyMode</code>](#backupverifymode) · default: `"size"`
>
> How to verify each backup after it is written. For S3 destinations, the backup is first written and verified in a temporary directory next to the data store.


### `metricsCollectionInterval`

> Type: [<code>Cron</code>](#cron) · [enterprise](/docs/server/enterprise) · default: `{"@type":"Hourly","minute":0}`
>
> Specifies how often to collect metrics history.



## JMAP API

The DataRetention singleton is available via the `urn:stalwart:jmap` capability.


### `x:DataRetention/get`

This is a standard [`Foo/get`](https://www.rfc-editor.org/rfc/rfc8620#section-5.1) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.1), Section 5.1.

For singletons, the `ids` argument should be the literal `singleton` (or `null` to return the single instance).


This method requires the `sysDataRetentionGet` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:DataRetention/get",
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



### `x:DataRetention/set`

This is a standard [`Foo/set`](https://www.rfc-editor.org/rfc/rfc8620#section-5.3) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.3), Section 5.3.

For singletons, only the `update` argument with id `singleton` is accepted; `create` and `destroy` arguments are rejected.


This method requires the `sysDataRetentionUpdate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:DataRetention/set",
          {
            "update": {
              "singleton": {
                "expungeTrashAfter": 2592000000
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
stalwart-cli get DataRetention
```


### Update

```sh
stalwart-cli update DataRetention --field expungeTrashAfter=2592000000
```



## Nested types


### Cron

Defines a recurring schedule.


- **`Daily`**: Every day. Carries the fields of [`CronDaily`](#crondaily).
- **`Weekly`**: Every week. Carries the fields of [`CronWeekly`](#cronweekly).
- **`Hourly`**: Every hour. Carries the fields of [`CronHourly`](#cronhourly).




### CronDaily

A daily recurring schedule at a specific time.



#### `hour`

> Type: <code>UnsignedInt</code> · default: `0` · max: 23
>
> Hour


#### `minute`

> Type: <code>UnsignedInt</code> · default: `0` · max: 59
>
> Minute





### CronWeekly

A weekly recurring schedule on a specific day and time.



#### `day`

> Type: <code>UnsignedInt</code> · default: `0` · max: 6
>
> Day


#### `hour`

> Type: <code>UnsignedInt</code> · default: `0` · max: 23
>
> Hour


#### `minute`

> Type: <code>UnsignedInt</code> · default: `0` · max: 59
>
> Minute





### CronHourly

An hourly recurring schedule at a specific minute.



#### `minute`

> Type: <code>UnsignedInt</code> · default: `0` · max: 59
>
> Minute





### BackupTarget

Destination of data store backups.


- **`Disabled`**: Disabled. No additional fields.
- **`FileSystem`**: Directory. Carries the fields of [`BackupTargetFileSystem`](#backuptargetfilesystem).
- **`S3`**: S3-compatible storage. Carries the fields of [`S3Store`](#s3store).




### BackupTargetFileSystem

Writes backups to a directory on the server.



#### `path`

> Type: <code>String</code> · required
>
> Directory where backups are written; it should be on a different disk from the data store





### S3Store

S3-compatible blob store.



#### `region`

> Type: [<code>S3StoreRegion</code>](#s3storeregion) · default: `{"@type":"UsEast1"}`
>
> The S3 region where the bucket resides


#### `bucket`

> Type: <code>String</code> · required
>
> The S3 bucket where blobs (e-mail messages, Sieve scripts, etc.) will be stored


#### `accessKeyId`

> Type: [<code>PublicStringOptional</code>](#publicstringoptional) · default: `{"@type":"None"}`
>
> Access key ID that identifies the S3 account


#### `secretKey`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> The secret access key for the S3 account


#### `sessionToken`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Session token for temporary credentials, sent as the x-amz-security-token header


#### `profile`

> Type: <code>String?</code>
>
> Used when retrieving credentials from a shared credentials file. If specified, the server will use the access key ID, secret access key, and session token (if available) associated with the given profile


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for S3 operations


#### `maxRetries`

> Type: <code>UnsignedInt</code> · default: `3` · max: 10
>
> The maximum number of times to retry failed requests. Set to 0 to disable retries


#### `keyPrefix`

> Type: <code>String?</code>
>
> A prefix that will be added to the keys of all objects stored in the blob store


#### `allowInvalidCerts`

> Type: <code>Boolean</code> · default: `false`
>
> Allow invalid TLS certificates when connecting to the S3 service


#### `verifyAfterWrite`

> Type: <code>Boolean</code> · default: `true`
>
> After each successful write, verify the object is readable on the backend. Defends against the rare case where an S3-compatible backend returns success but does not actually persist the data. Adds one extra request per write.





### S3StoreRegion

Predefined S3 regions.


- **`UsEast1`**: us-east-1. No additional fields.
- **`UsEast2`**: us-east-2. No additional fields.
- **`UsWest1`**: us-west-1. No additional fields.
- **`UsWest2`**: us-west-2. No additional fields.
- **`CaCentral1`**: ca-central-1. No additional fields.
- **`AfSouth1`**: af-south-1. No additional fields.
- **`ApEast1`**: ap-east-1. No additional fields.
- **`ApSouth1`**: ap-south-1. No additional fields.
- **`ApNortheast1`**: ap-northeast-1. No additional fields.
- **`ApNortheast2`**: ap-northeast-2. No additional fields.
- **`ApNortheast3`**: ap-northeast-3. No additional fields.
- **`ApSoutheast1`**: ap-southeast-1. No additional fields.
- **`ApSoutheast2`**: ap-southeast-2. No additional fields.
- **`CnNorth1`**: cn-north-1. No additional fields.
- **`CnNorthwest1`**: cn-northwest-1. No additional fields.
- **`EuNorth1`**: eu-north-1. No additional fields.
- **`EuCentral1`**: eu-central-1. No additional fields.
- **`EuCentral2`**: eu-central-2. No additional fields.
- **`EuWest1`**: eu-west-1. No additional fields.
- **`EuWest2`**: eu-west-2. No additional fields.
- **`EuWest3`**: eu-west-3. No additional fields.
- **`IlCentral1`**: il-central-1. No additional fields.
- **`MeSouth1`**: me-south-1. No additional fields.
- **`SaEast1`**: sa-east-1. No additional fields.
- **`DoNyc3`**: Digital Ocean nyc3. No additional fields.
- **`DoAms3`**: Digital Ocean ams3. No additional fields.
- **`DoSgp1`**: Digital Ocean sgp1. No additional fields.
- **`DoFra1`**: Digital Ocean fra1. No additional fields.
- **`Yandex`**: Yandex Object Storage. No additional fields.
- **`WaUsEast1`**: Wasabi us-east-1. No additional fields.
- **`WaUsEast2`**: Wasabi us-east-2. No additional fields.
- **`WaUsCentral1`**: Wasabi us-central-1. No additional fields.
- **`WaUsWest1`**: Wasabi us-west-1. No additional fields.
- **`WaCaCentral1`**: Wasabi ca-central-1. No additional fields.
- **`WaEuCentral1`**: Wasabi eu-central-1. No additional fields.
- **`WaEuCentral2`**: Wasabi eu-central-2. No additional fields.
- **`WaEuWest1`**: Wasabi eu-west-1. No additional fields.
- **`WaEuWest2`**: Wasabi eu-west-2. No additional fields.
- **`WaApNortheast1`**: Wasabi ap-northeast-1. No additional fields.
- **`WaApNortheast2`**: Wasabi ap-northeast-2. No additional fields.
- **`WaApSoutheast1`**: Wasabi ap-southeast-1. No additional fields.
- **`WaApSoutheast2`**: Wasabi ap-southeast-2. No additional fields.
- **`Custom`**: Custom. Carries the fields of [`S3StoreCustomRegion`](#s3storecustomregion).




### S3StoreCustomRegion

Custom S3-compatible endpoint.



#### `url`

> Type: <code>Uri</code> · required
>
> Endpoint URL


#### `region`

> Type: <code>String</code> · required
>
> Region name





### PublicStringOptional

An optional public value, or none.


- **`None`**: No value. No additional fields.
- **`Value`**: Value. Carries the fields of [`PublicStringValue`](#publicstringvalue).
- **`EnvironmentVariable`**: Value read from environment variable. Carries the fields of [`SecretKeyEnvironmentVariable`](#secretkeyenvironmentvariable).
- **`File`**: Value read from file. Carries the fields of [`SecretKeyFile`](#secretkeyfile).




### PublicStringValue

A public value provided directly.



#### `value`

> Type: <code>String</code> · required
>
> Value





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





## Enums


### CompressionAlgo



| Value | Label |
|---|---|
| `lz4` | LZ4 |
| `none` | None |
| `zstd` | Zstandard |


### BackupVerifyMode



| Value | Label |
|---|---|
| `none` | Do not verify |
| `size` | Check that every file was written with the expected size |
| `full` | Read every file back and check its contents |


