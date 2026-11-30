---
title: "Imap"
description: "Configures IMAP protocol settings including authentication, timeouts, and rate limits."
custom_edit_url: null
---

Configures IMAP protocol settings including authentication, timeouts, and rate limits.

This object can be configured from the [WebUI](/docs/management/webui/) under <span data-target="Imap"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M17 19a1 1 0 0 1-1-1v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1z" /><path d="M17 21v-2" /><path d="M19 14V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V10" /><path d="M21 21v-2" /><path d="M3 5V3" /><path d="M4 10a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2z" /><path d="M7 5V3" /></svg> Network › IMAP</span>

## Fields


### `allowPlainTextAuth`

> Type: <code>Boolean</code> · default: `false`
>
> Whether to allow plain text authentication on unencrypted connections


### `maxAuthFailures`

> Type: <code>UnsignedInt</code> · default: `3` · min: 1
>
> Number of authentication attempts a user can make before being disconnected by the server


### `maxConcurrentConnections`

> Type: <code>UnsignedInt?</code> · default: `16` · min: 1
>
> Maximum number of concurrent authenticated IMAP connections per account


### `rateLimit`

> Type: [<code>Rate</code>](#rate)<code>?</code> · default: `{"count":2000,"period":60000}`
>
> Maximum number of requests an account may issue within the rate period (applies to IMAP, POP3 and ManageSieve)


### `maxRequestSize`

> Type: <code>Size</code> · default: `52428800`
>
> Maximum size of an IMAP request that the server will accept


### `anonymousTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> Time an unauthenticated session can stay inactive before being ended by the server


### `authenticatedTimeout`

> Type: <code>Duration</code> · default: `1800000`
>
> Time an authenticated session can remain idle before the server terminates it


### `idleTimeout`

> Type: <code>Duration</code> · default: `1800000`
>
> Time a connection can stay idle in the IMAP IDLE state before the server breaks the connection


### `maxMessagesPerCommand`

> Type: <code>UnsignedInt</code> · default: `1000000` · min: 1000
>
> Maximum number of messages processed by a single FETCH, SEARCH, STORE, MOVE or UID EXPUNGE command, announced to clients through the MESSAGELIMIT capability. Lowering this truncates results for clients that do not implement RFC 9738


### `minUidBatchSize`

> Type: <code>UnsignedInt</code> · default: `500` · min: 1 · max: 500
>
> Smallest batch size a client may ask for in a UIDBATCHES command; smaller requests are rejected with a TOOFEW response code. Cannot exceed 500, which is the batch size every server is required to support


### `maxUidBatches`

> Type: <code>UnsignedInt</code> · default: `10000` · min: 1
>
> Maximum number of UID ranges returned by a single UIDBATCHES command; wider requests are rejected with a TOOMANY response code


### `enableCompression`

> Type: <code>Boolean</code> · default: `true`
>
> Whether to offer the COMPRESS=DEFLATE extension (RFC 4978) to authenticated clients. Each compressed session holds about 450 KB of compression state


### `compressionLevel`

> Type: <code>UnsignedInt</code> · default: `6` · min: 1 · max: 9
>
> DEFLATE compression level used for server responses on compressed sessions, from 1 (fastest) to 9 (smallest)


### `maxMessagesPerSave`

> Type: <code>UnsignedInt</code> · default: `1000000` · min: 1000
>
> Maximum number of messages accepted by a single COPY or APPEND command, announced to clients through the SAVELIMIT capability. These commands are atomic, so exceeding the limit stores nothing; keep it at or above the MESSAGELIMIT value



## JMAP API

The Imap singleton is available via the `urn:stalwart:jmap` capability.


### `x:Imap/get`

This is a standard [`Foo/get`](https://www.rfc-editor.org/rfc/rfc8620#section-5.1) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.1), Section 5.1.

For singletons, the `ids` argument should be the literal `singleton` (or `null` to return the single instance).


This method requires the `sysImapGet` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Imap/get",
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



### `x:Imap/set`

This is a standard [`Foo/set`](https://www.rfc-editor.org/rfc/rfc8620#section-5.3) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.3), Section 5.3.

For singletons, only the `update` argument with id `singleton` is accepted; `create` and `destroy` arguments are rejected.


This method requires the `sysImapUpdate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Imap/set",
          {
            "update": {
              "singleton": {
                "allowPlainTextAuth": false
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
stalwart-cli get Imap
```


### Update

```sh
stalwart-cli update Imap --field allowPlainTextAuth=false
```



## Nested types


### Rate

Defines a rate limit as a count over a time period.



#### `count`

> Type: <code>UnsignedInt</code> · default: `0` · min: 1 · max: 1000000
>
> Count


#### `period`

> Type: <code>Duration</code> · default: `0` · min: 1
>
> Period





