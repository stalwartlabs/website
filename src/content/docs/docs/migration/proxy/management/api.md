---
sidebar_position: 4
title: "Management API"
description: "Reference for the proxy's management API and web interface: configuration, authentication, browser sessions, the root endpoints and the JSON endpoints under /api/v1, including configuration editing."
---

The management API is an HTTP interface for observing and changing a running proxy. It serves statistics, destination health, mapping management, cache control, connection control, configuration reload and, when enabled, configuration editing. The API is available only when the configuration contains an `[admin]` table.

The API has two sets of endpoints. The [root endpoints](#endpoints), such as `/stats` and `/mappings`, take their parameters in the query string and mostly answer in plain text; they suit shell scripts and keep the behavior of earlier versions. The [version 1 endpoints](#version-1-api) under `/api/v1/` take and return JSON, cover everything the root endpoints do and more, and are what the built-in [web interface](#web-interface) uses.

## Configuration

The `[admin]` table configures the API's listener and its authentication:

```toml
[admin]
bind = "127.0.0.1:9443"
tls = "implicit"
bearer_token_file = "/etc/proxy/admin.token"
min_token_len = 32
lockout_threshold = 5
lockout_duration = "5m"
```

| Key | Default | Description |
| --- | --- | --- |
| `bind` | required | Address and port of the API's listener. |
| `tls` | `implicit` | Must be `implicit`. Any other value is rejected with `admin.tls must be implicit (plaintext admin is rejected)`. |
| `bearer_token_file` | unset | File holding the bearer token. Surrounding white space is removed. |
| `bearer_token` | unset | Bearer token given inline in the configuration file. |
| `min_token_len` | `32` | Minimum token length, in bytes. |
| `lockout_threshold` | `5` | Failed authentications from one address after which the address is locked out. |
| `lockout_duration` | `5m` | How long a locked-out address is refused. |
| `max_body_size` | `1048576` | Largest accepted request body, in bytes. |
| `config_write` | `false` | Allows the version 1 API to change the configuration file. |
| `session_idle_timeout` | `30m` | How long a browser session stays valid without a request. |
| `session_lifetime` | `12h` | How long a browser session stays valid at most, however active it is. |

The API is always served over TLS, with the certificates of `[tls.certificate.*]`. A configuration reload replaces them for new connections. A request without Server Name Indication, such as one to an IP address, receives the single configured certificate, or the default one.

The token is taken from the `PROXY_ADMIN_TOKEN` environment variable, then from `bearer_token_file`, then from `bearer_token`. At least one must be present (`admin requires bearer_token_file, bearer_token, or PROXY_ADMIN_TOKEN`), and a token shorter than `min_token_len` stops the proxy from starting. A [configuration reload](#configuration-reload) reads the token again from the same sources, and rejects the reload when none yields a valid token. Only a change of `bind` requires a restart.

The bind address decides who can reach the API. Binding it to the loopback address, as in the example, makes it reachable only from the host. A routable address exposes it to the network, and is appropriate only on a trusted segment.

Failed authentications are counted per client address, with IPv6 addresses grouped by their /64 prefix. When an address reaches `lockout_threshold`, it is refused with `429 Too Many Requests` for `lockout_duration`, on every endpoint, including the health check. A successful authentication resets the count. The lockout table holds up to 16384 addresses; when it is full, the address with the oldest failure is forgotten first.

The API accepts at most 64 connections at a time, and 8 from one client address (or IPv6 /64). Further connections are closed at once. The TLS handshake and the first request must complete within 10 seconds.

## Requests

Every endpoint except the health check and the web interface's files requires the token in an `Authorization: Bearer` header. The scheme name is matched regardless of case. A missing or wrong token receives `401 Unauthorized`, for any path, and counts towards the lockout. The version 1 endpoints also accept a [browser session](#sessions) in place of the token.

Requests must use HTTP/1.1, with exactly one `Host` header. A connection stays open for up to 100 requests and is closed after 30 seconds without one, or after a request with `Connection: close`. A request body must be sent with `Content-Length` and stay within `max_body_size` (1 MiB by default): a chunked body receives `411 Length Required` and a larger one `413 Content Too Large`. Every response carries `Cache-Control: no-store`, except the web interface's files, along with security headers such as `Content-Security-Policy` and `Strict-Transport-Security`. Parameters of the root endpoints are passed in the query string, and are percent-decoded, but a `+` is not decoded as a space. A trailing slash on the path is ignored. An unknown path receives `404 Not Found`, and a known path with the wrong method receives `405 Method Not Allowed`. Responses are plain text, except those described as JSON. Malformed requests and the 411 and 413 errors are answered with a JSON body of the form `{"error": {"code": "...", "message": "..."}}`.

An `identifier` parameter is treated like a login: a master user suffix is removed (see `routing.master_user_separators`) and the rest is normalised as configured in `mapping.normalize`. An identifier that contains control characters, spaces or quotes, or is too long, receives `400 Bad Request` with `invalid identifier`.

The examples use `curl -k`, which skips certificate verification, for an API whose certificate does not match the address used:

```bash
TOKEN=$(cat /etc/proxy/admin.token)
curl -sk -H "Authorization: Bearer $TOKEN" https://127.0.0.1:9443/stats
```

## Endpoints

| Method and path | Parameters | Purpose |
| --- | --- | --- |
| `GET /healthz` | | Liveness check, without authentication |
| `GET /stats` | | Cache and connection counters |
| `GET /destinations` | | Health and addresses of every destination |
| `POST /destinations/reset` | `destination` | Return a destination to service |
| `GET /mappings` | `identifier` | How an identifier resolves |
| `PUT /mappings` | `identifier`, `destination` | Create or replace a mapping |
| `DELETE /mappings` | `identifier` | Remove a mapping |
| `POST /mappings/reload` | | Read the mapping file again |
| `POST /cache/invalidate` | `identifier` (optional) | Clear cached lookups |
| `POST /connections/kick` | `identifier` | Close an account's sessions |
| `POST /connections/delay` | `identifier`, `seconds` | Hold an account's new sessions |
| `POST /config/reload` | | Read the configuration file again |

### Health

`GET /healthz` returns `200 OK` with the body `ok`, without authentication, for liveness checks:

```bash
curl -sk https://127.0.0.1:9443/healthz
```

### Statistics

`GET /stats` returns JSON with the cumulative cache hits and misses, the hit rate as a percentage, the number of cached entries, and the number of active connections:

```json
{
  "cache_hits": 18234,
  "cache_misses": 412,
  "hit_rate_pct": 97.79,
  "cache_entries": 380,
  "active_connections": 27
}
```

The counters start again at zero after a configuration reload.

### Destinations

`GET /destinations` returns JSON with each destination's health and the addresses it is configured with.

The health fields are the count of consecutive failures and whether the circuit breaker has marked the destination down. Two further fields help interpret the count. `failure_sources` is the number of distinct client addresses in the current streak of failures. `host_level_failure` is true when the streak includes a failure to connect to the backend at all. Together, they distinguish a failing backend from a backend that rejects one banned client, as described under [Destinations](/docs/migration/proxy/destinations#health-and-resilience).

The address fields repeat the destination's configuration, so that a management tool can learn which backends sit behind the proxy without reading its configuration file. `host` and `tls_server_name` are the values of the destination's `host` and `tls_server_name` keys, the latter `null` when unset. `protocols` has one entry per `protocol.<name>` table, giving the host, port and TLS mode of the backend leg for that protocol. Every HTTP route that sends requests to the destination uses its `http` entry. Credentials and TLS material, such as client certificates, keys and pinned certificate fingerprints, are never included:

```json
{
  "destinations": [
    {
      "destination": "legacy",
      "consecutive_failures": 12,
      "failure_sources": 1,
      "host_level_failure": false,
      "down": false,
      "host": "192.0.2.10",
      "tls_server_name": "mail.legacy.example.com",
      "protocols": {
        "imap": { "host": "192.0.2.10", "port": 993, "tls": "implicit" },
        "submission": { "host": "192.0.2.10", "port": 587, "tls": "starttls" },
        "http": { "host": "192.0.2.10", "port": 443, "tls": "implicit" }
      }
    }
  ]
}
```

The addresses are those of the configuration currently in effect, so they change after a successful configuration reload.

`POST /destinations/reset?destination=<name>` clears the destination's failure count and down state, and returns `ok`. A missing parameter receives `400 Bad Request`, and an unknown destination receives `404 Not Found`:

```bash
curl -sk -X POST -H "Authorization: Bearer $TOKEN" \
  "https://127.0.0.1:9443/destinations/reset?destination=legacy"
```

### Mappings

`GET /mappings?identifier=<identifier>` returns JSON describing how the identifier resolves: its normalised form, the destination, whether the destination is the default destination, and whether the result was cached before the request.

The request performs a real lookup, so it fills the cache. It does not remove a master user suffix, so pass the account name without it:

```bash
curl -sk -H "Authorization: Bearer $TOKEN" \
  "https://127.0.0.1:9443/mappings?identifier=alice@example.com"
```

```json
{
  "identifier": "alice@example.com",
  "normalized": "alice@example.com",
  "destination": "stalwart",
  "routed_to_default": false,
  "cached": true
}
```

`routed_to_default` is true whenever the destination is the default destination, including when an explicit mapping names it.

`PUT /mappings?identifier=<identifier>&destination=<name>` creates or replaces a mapping, and returns `ok`. It also invalidates the identifier's cache entry, so that the change applies to the next connection. The destination must be declared, or the request receives `400 Bad Request` with `unknown destination`:

```bash
curl -sk -X PUT -H "Authorization: Bearer $TOKEN" \
  "https://127.0.0.1:9443/mappings?identifier=alice@example.com&destination=stalwart"
```

`DELETE /mappings?identifier=<identifier>` removes a mapping and invalidates its cache entry. It returns `removed`, or `absent` when there was no mapping. The account then resolves to the default destination:

```bash
curl -sk -X DELETE -H "Authorization: Bearer $TOKEN" \
  "https://127.0.0.1:9443/mappings?identifier=alice@example.com"
```

Writes require a writable store. The file and Redis stores are writable, while a SQL store is writable only when `upsert_query` and `delete_query` are set. A write to a read-only store receives `501 Not Implemented` with `mapping store is read-only`, and a failed write receives `500 Internal Server Error`.

`POST /mappings/reload` reads the mapping file again, and returns `reloaded`. For the Redis and SQL stores, it reads nothing, and returns the same. In both cases, it ends every login delay set with `POST /connections/delay`. The lookup cache is not cleared:

```bash
curl -sk -X POST -H "Authorization: Bearer $TOKEN" \
  https://127.0.0.1:9443/mappings/reload
```

### Cache

`POST /cache/invalidate?identifier=<identifier>` removes the cached lookup of one identifier. Without the parameter, it clears the whole cache. It returns `ok`. The [cache invalidation](/docs/migration/proxy/management/cache) page describes when to use each form:

```bash
curl -sk -X POST -H "Authorization: Bearer $TOKEN" \
  "https://127.0.0.1:9443/cache/invalidate?identifier=alice@example.com"
```

### Connections

`POST /connections/kick?identifier=<identifier>` closes every session of the account, and returns `kicked <n>`, the number of sessions closed. Closing the sessions makes the account's clients reconnect, and their new connections are routed by the current mapping.

A mail session is registered for its account once the backend accepts its authentication. An HTTP connection is registered once one of its requests identifies the account, which includes JMAP sessions over WebSocket:

```bash
curl -sk -X POST -H "Authorization: Bearer $TOKEN" \
  "https://127.0.0.1:9443/connections/kick?identifier=alice@example.com"
```

`POST /connections/delay?identifier=<identifier>&seconds=<n>` holds the account's new sessions for the given number of seconds, and returns `ok`. Each new session of the account waits until the delay ends, but for at most 120 seconds. It is then routed to the account's destination as it stands at that moment. An HTTP connection is held once one of its requests identifies the account. A client that retries is therefore held for at most 120 seconds per attempt:

```bash
curl -sk -X POST -H "Authorization: Bearer $TOKEN" \
  "https://127.0.0.1:9443/connections/delay?identifier=alice@example.com&seconds=600"
```

Calling the endpoint again for the same identifier sets a new end for the delay. The new end also applies to the sessions already waiting, so `seconds=0` releases them at once. A `seconds` value that is not a whole number, or is too large to represent, receives `400 Bad Request` with `invalid seconds`.

A delay also ends when the account's mapping changes through the API, so that the held sessions go to the new destination at once:

- `PUT /mappings` and `DELETE /mappings` end the delay of their identifier.
- `POST /mappings/reload` ends every delay.
- With a Redis or SQL store, where mappings are changed outside the proxy, `POST /cache/invalidate` ends the delay of the identifier it names, or every delay when it names none.

Ending a delay removes it, so later sessions of the account are not held either. A configuration reload does not end delays.

Both endpoints require `identifier`, and the delay endpoint also requires `seconds`. A request without them receives `400 Bad Request` with `identifier required` or `identifier and seconds required`. Both endpoints strip a master user suffix and normalise the identifier like a lookup. They act only on that exact identifier, so an account that signs in with two login forms, such as a bare name and an address, is kicked once for each.

### Configuration reload

`POST /config/reload` reads and validates the configuration file, and replaces the running configuration only when the file is valid. It returns JSON, `{"reloaded": true, "note": "..."}`. An invalid file receives `400 Bad Request` with `reload failed: <error>`. The [Management](/docs/migration/proxy/management/#configuration-reload) page lists what a reload applies and resets:

```bash
curl -sk -X POST -H "Authorization: Bearer $TOKEN" \
  https://127.0.0.1:9443/config/reload
```

## Version 1 API

The endpoints under `/api/v1/` exchange JSON. They report more than the root endpoints, such as live sessions, listeners, a metrics history and an event log, and they can edit the configuration file. The proxy's web interface is built on them, and scripts can use them as well.

### Conventions

Request bodies are JSON objects, except where an endpoint takes TOML text. Responses are JSON. An error is answered with a status code and a body of the form `{"error": {"code": "...", "message": "..."}}`; the `code` is a stable, machine-readable name, such as `unknown_destination`, `invalid_identifier` or `read_only`, while the message is meant for people. A body that is not the JSON the endpoint expects receives `400 Bad Request` with `bad_request`.

Identifiers and destination names that appear in a path, as in `/api/v1/mappings/<identifier>`, must be percent-encoded. An identifier is normalised like a login, as for the root endpoints: a master user suffix is removed and `mapping.normalize` applies. Times are UTC, in the form `2026-11-19T14:05:00Z`. Durations are whole seconds, in fields whose names end in `_s`.

Lists that can grow large are paginated. They accept `limit` and `cursor` in the query string and return `next_cursor`, which is `null` on the last page. A cursor is opaque: pass it back unchanged to fetch the next page.

### Authentication

A script authenticates with the bearer token, exactly as for the root endpoints, and a failed attempt counts towards the lockout. A browser uses a session instead, so that the token is entered once and never kept by the page.

#### Sessions

`POST /api/v1/session` exchanges the token for a session. The body is `{"token": "..."}`. On success the response sets an `HttpOnly` cookie named `__Host-proxy_session`, restricted to secure connections and to requests from the same site (`SameSite=Strict`), and returns the session's CSRF token:

```json
{
  "csrf": "q6lJ0Gm1x6l8yC4dG9iTt2bPZ0n1u3W5aB7cD9eF1gH",
  "idle_timeout_s": 1800,
  "expires_at": "2026-11-20T02:05:00Z"
}
```

A wrong token receives `401 Unauthorized` and counts towards the lockout, like a wrong bearer token. `GET /api/v1/session` returns the same body for the session the cookie names, which lets a reloaded page recover its CSRF token, and `401 Unauthorized` when there is no valid session. `DELETE /api/v1/session` ends the session and clears the cookie, answering `204 No Content`.

A request that carries the cookie and no `Authorization` header is authenticated by the session. A missing, expired or unknown session receives `401 Unauthorized`, which does not count towards the lockout, since the cookie is not a guess at the token. Every request other than `GET` must also send the CSRF token in an `X-CSRF-Token` header, and, when the browser sends `Sec-Fetch-Site`, that header must be `same-origin`. A request that fails either check receives `403 Forbidden` with `csrf`. Together with the cookie's restrictions, these checks stop another site from making the browser change the proxy on the administrator's behalf.

A session ends after `admin.session_idle_timeout` without a request, or `admin.session_lifetime` after it was created, whichever comes first. Sessions are held in memory. At most 64 exist at a time, and creating another one ends the oldest. All sessions end when the proxy restarts, and when a configuration reload changes the token, so that rotating the token also signs out every browser.

### Overview and metrics

`GET /api/v1/overview` summarises the running proxy: its version, start time and uptime, the configuration in effect, the active sessions per protocol, cumulative counters, the lookup cache, how many destinations are up, degraded or down, and the ten identifiers with the most sessions:

```json
{
  "version": "2.0.0",
  "started_at": "2026-11-19T08:00:00Z",
  "uptime_s": 21900,
  "config": {
    "path": "/etc/proxy/config.toml",
    "revision": "3fa1c09b27de",
    "loaded_at": "2026-11-19T12:30:00Z",
    "writable": false,
    "restart_required": []
  },
  "sessions": { "active": 27, "by_protocol": { "imap": 20, "pop3": 0, "...": 0 } },
  "counters": {
    "accepted": 9120, "rejected_limit": 0, "auth_ok": 8800,
    "auth_rejected": 41, "backend_failures": 3
  },
  "cache": {
    "entries": 380, "max_entries": 100000, "hits": 18234,
    "misses": 412, "hit_rate_pct": 97.79
  },
  "destinations": { "total": 2, "up": 2, "degraded": 0, "down": 0 },
  "top_identifiers": [ { "identifier": "alice@example.com", "sessions": 4 } ]
}
```

`config.revision` identifies the content of the configuration file the running configuration was built from, and `restart_required` lists the settings that changed in the file since startup but take effect only after a restart. `writable` tells whether the [configuration endpoints](#configuration-editing) may change the file.

`GET /api/v1/metrics/series` returns the recent history the proxy samples every 10 seconds, for up to one hour. The optional `window` parameter limits the history to the given number of seconds, and defaults to 3600. To keep the response small it is columnar: `fields` names the values of each point, and `points` holds one array per sample, oldest first, starting at `start`:

```json
{
  "interval_s": 10,
  "start": "2026-11-19T13:05:10Z",
  "fields": ["active", "accepted", "auth_ok", "auth_rejected",
             "backend_failures", "cache_hits", "cache_misses"],
  "points": [[27, 4, 4, 0, 0, 3, 1], [28, 2, 1, 1, 0, 2, 0]]
}
```

`active` is the number of sessions at the time of the sample; the other values count what happened during the sample's interval.

### Destinations and listeners

`GET /api/v1/destinations` lists every destination, and `GET /api/v1/destinations/<name>` returns one, or `404 Not Found` with `unknown_destination`. Each entry describes the destination's configuration, its health, its live sessions and, when the mapping store can count them, how many identifiers are mapped to it:

```json
{
  "id": "legacy",
  "host": "192.0.2.10",
  "tls_server_name": "mail.legacy.example.com",
  "protocols": {
    "imap": { "port": 993, "tls": "implicit", "forwarding": "proxy" },
    "submission": { "port": 587, "tls": "starttls", "forwarding": "xclient" }
  },
  "forwarding": "proxy",
  "forwarded": false,
  "tls_verify": "platform",
  "tls_client_cert": false,
  "source_ips": [],
  "hide_auth_errors": false,
  "allow_plaintext_auth": false,
  "roles": ["default"],
  "health": {
    "state": "degraded",
    "consecutive_failures": 2,
    "failure_sources": 1,
    "host_level_failure": false,
    "down_until": null,
    "last_failure": {
      "at": "2026-11-19T14:01:12Z", "stage": "greeting",
      "class": "session", "error": "backend closed the connection"
    }
  },
  "sessions": 14,
  "mapped_identifiers": 1250
}
```

`tls_verify` is `platform`, `pinned` or `insecure`, following the destination's [certificate verification](/docs/migration/proxy/destinations) settings; certificates, keys and fingerprints themselves are never returned. `roles` contains `default` for the default destination and `passthrough` for the SMTP pass-through destination. The health `state` is `up` without failures, `degraded` while failures accumulate below the threshold, and `down` while the circuit breaker holds the destination out of service, until `down_until`. `last_failure.class` is `connect` for a failure to reach the backend and `session` for a failure after the backend saw the client, the two kinds of evidence described under [health and resilience](/docs/migration/proxy/destinations#health-and-resilience). `mapped_identifiers` is `null` when the store cannot count its mappings.

`POST /api/v1/destinations/<name>/reset` clears the destination's failures and down state, like the root endpoint, and returns the destination's updated entry.

`GET /api/v1/listeners` lists the listeners with their protocol, bind addresses, TLS mode, PROXY protocol settings, connection limit, pre-authentication timeout, authentication attempts and `forwarded` mode, together with their live `sessions` and the cumulative `accepted` and `rejected_limit` counts.

### Connections and delays

`GET /api/v1/connections` lists the live sessions, newest first. Each item gives the session's numeric `id`, the identifier once known, the protocol, listener, client address, destination and backend address, whether each leg uses TLS, the start time and the bytes relayed in each direction (`bytes_up` from the client, `bytes_down` to it). The list can be narrowed with `identifier` (a prefix of the normalised identifier), `protocol`, `destination` and `listener`. It is paginated with `limit` (100 by default, at most 1000) and `cursor`, and `total` gives the number of sessions that match the filters.

`POST /api/v1/connections/kick` closes sessions and returns `{"kicked": <n>}`. The body names either an account, `{"identifier": "alice@example.com"}`, which closes all its sessions like the root endpoint, or up to 1000 sessions by their `id`, `{"ids": [812, 813]}`, which suits closing a selection from the connection list.

`GET /api/v1/delays` lists the login delays in effect, each with the identifier, the time it ends, the seconds remaining and the number of sessions `waiting` on it. `PUT /api/v1/delays/<identifier>` with `{"seconds": 600}` sets or replaces a delay, with the semantics of the [root delay endpoint](#connections), and returns the delay's entry; `"seconds": 0` releases the waiting sessions at once and returns `{"released": true}`. `DELETE /api/v1/delays/<identifier>` ends a delay and returns `{"released": true}`, or `{"released": false}` when there was none.

### Mappings

`GET /api/v1/mappings` lists the stored mappings as `items` of `{"identifier", "destination"}`. The optional `prefix` parameter restricts the list to identifiers that start with it, and the list is paginated with `limit` (50 by default, at most 1000) and `cursor`. The response also describes the store: its `source` (`file`, `redis` or `sql`), whether it is `writable`, whether it is `listable`, and the `total` number of mappings, `null` when the store cannot count them. The file and Redis stores can be listed, and a SQL store only when it has a `list_query`; a store that cannot be listed returns an empty list with `listable` false. A store that fails to answer receives `502 Bad Gateway` with `store_error`.

`GET /api/v1/mappings/lookup?identifier=<identifier>` explains how an identifier resolves, step by step, without filling the cache:

```json
{
  "identifier": "alice@example.com*admin",
  "account": "alice@example.com",
  "key": "alice@example.com",
  "store_value": "stalwart",
  "store_error": false,
  "destination": "stalwart",
  "routed_to_default": false,
  "cache": { "state": "positive", "ttl_remaining_s": 3412 }
}
```

`account` is the identifier with any master user suffix removed, and `key` is its normalised form, the key the store is asked for. `store_value` is what the store holds for that key right now, `null` when it holds nothing, and `store_error` is true when the store could not be asked. `destination` is where a new session would go: the cached route when there is one, otherwise the store's answer. Comparing the two shows whether a cached route is stale. The cache `state` is `miss`, `positive` (a mapped route), `negative` (routed to the default destination) or `transient` (cached after a store error), with the seconds the entry has left.

`PUT /api/v1/mappings/<identifier>` with `{"destination": "stalwart"}` creates or replaces a mapping and returns `{"identifier", "normalized", "destination", "created"}`, where `created` is false when an existing mapping was replaced. `DELETE /api/v1/mappings/<identifier>` removes a mapping and returns `{"existed": true}` or `{"existed": false}`. `POST /api/v1/mappings/import` writes up to 5000 mappings in one call, given as `{"entries": [["alice@example.com", "stalwart"], ...]}`. It writes every valid entry and returns `{"upserted": <n>, "errors": [...]}`, where each error names the `index` of a rejected entry and why it was rejected (`invalid_identifier` or `unknown_destination`); a larger batch receives `413 Content Too Large` with `too_many_entries`.

All three writes invalidate the cached routes of the identifiers they change and end their login delays, like the root endpoints. A read-only store receives `501 Not Implemented` with `read_only`, an undeclared destination `400 Bad Request` with `unknown_destination`, and a failed write `502 Bad Gateway` with `store_error`.

`POST /api/v1/mappings/reload` reads the mapping file again and ends every login delay, like the root endpoint, and returns `{"reloaded": true}`. A file that cannot be read receives `502 Bad Gateway` with `reload_failed`, and the previous mappings stay in effect.

### Cache and events

`GET /api/v1/cache` returns the cache's entries, capacity, hits, misses and hit rate, and the time to live of each kind of entry (`positive_s`, `negative_s` and `transient_s`). `POST /api/v1/cache/invalidate` with `{"identifier": "alice@example.com"}` removes one cached route, and an empty body or `{}` clears the whole cache; the response is `{"invalidated": "one"}` or `{"invalidated": "all"}`. Delays end as with the root endpoint.

`GET /api/v1/events` returns the proxy's recent events: management actions, destination health changes, configuration changes and mapping changes, up to the last 512 since the proxy started. Each event has a sequence number `seq`, a time, a `kind` (`admin`, `health`, `config` or `mapping`), the `actor` and client `ip` of a management action, a message and, when there is one, the identifier or destination it concerns. The actor is `bearer` for a request authenticated with the token, or `session:<tag>` for a browser session, where the tag is a short, stable abbreviation of the session that does not reveal it. The optional `kind` parameter selects one kind, and `after` returns only events newer than the given sequence number, so that a poller can pass the `last_seq` of its previous response and receive only what is new.

### Configuration editing

The configuration endpoints read, validate and, when allowed, change the configuration file. They need to know where the file is, so when the proxy was started without a path they receive `503 Service Unavailable` with `config_unavailable`.

Each version of the file is identified by its revision, a short hash of its content. Every change names the revision it was based on, and the proxy refuses a change based on a revision that is no longer on disk with `409 Conflict`, whose body carries the current revision. Two administrators editing at once, or an edit racing a change made with a text editor, therefore never overwrite each other silently.

Writes are disabled unless `admin.config_write` is true, and then receive `403 Forbidden` with `config_write_disabled`. Reading, validating, reloading and listing the history always work. The `[admin]` table can never be changed through the API, even with writes enabled, because a mistake there could lock every administrator out; a change that touches it receives `422 Unprocessable Content`. Secrets are masked in everything the endpoints return: `admin.bearer_token` appears as `********`, and the password of a Redis or SQL `url` is masked inside the URL.

`GET /api/v1/config` returns the file's `path`, its `revision` on disk, the `running_revision` the running configuration was built from (the two differ when the file was edited and not reloaded), `loaded_at`, `writable`, `restart_required`, the masked TOML `source`, and the running configuration as JSON `values`, with defaults filled in. `GET /api/v1/config/schema` returns a JSON description of every configuration key, with its type, default and constraints, which the web interface uses to build its forms; the response carries an `ETag`, so a client can cache it.

`POST /api/v1/config/validate` takes a TOML document as the body and checks it as startup would, without saving or applying anything. A masked secret left unchanged in the document stands for the value on disk, as for the writes described below, so a document fetched from `GET /api/v1/config` validates as it would be saved. A valid document returns `{"valid": true}`. An invalid one receives `422 Unprocessable Content` with every problem found:

```json
{
  "valid": false,
  "errors": [
    { "path": "listener.imaps.max_connections", "message": "must be between 1 and 1000000", "line": 14 }
  ]
}
```

`PATCH /api/v1/config` changes individual keys. The body names the base revision and a list of operations, each with a `path` given as an array of keys:

```json
{
  "revision": "3fa1c09b27de",
  "ops": [
    { "op": "set", "path": ["destination", "stalwart", "hide_auth_errors"], "value": true },
    { "op": "remove", "path": ["destination", "legacy", "source_ips"] }
  ]
}
```

A `set` creates the key, and any missing tables on its path, or replaces its value; setting `null` removes the key. A path element that addresses an array or an array of tables is an index, and setting the index one past the end appends. The edit keeps the file's comments and formatting. `PUT /api/v1/config/source` replaces the whole file with the TOML document in the body instead, and takes the base revision in an `If-Match` header; a request without one receives `428 Precondition Required`. A masked secret left unchanged in the submitted document keeps the value on disk, so a document fetched from `GET /api/v1/config` can be edited and sent back without retyping secrets.

Both writes validate the result in full and build the complete new runtime before touching the file. An invalid result receives `422 Unprocessable Content` with the same error list as validation, and the file stays as it was. Adding `?dry_run=true` stops there: the response shows the outcome without saving it. Otherwise the proxy saves the previous file to the history, writes the new one atomically and applies it, exactly as a [reload](#configuration-reload) would. In both cases the response is:

```json
{
  "revision": "8c02e1d5a4f7",
  "source": "...",
  "applied": true,
  "restart_required": ["listener.imaps.bind"]
}
```

`restart_required` lists the changed settings that a reload cannot apply, which take effect at the next restart.

`POST /api/v1/config/reload` reads the file again, like the root endpoint, and returns `{"revision", "restart_required"}`; a file that fails validation receives `422 Unprocessable Content` with the error, and the running configuration is kept.

Every write through the API keeps the file it replaces in the history, a directory named after the file with `.history` appended, such as `/etc/proxy/config.toml.history`. The last 10 versions are kept, readable only by the proxy's user. `GET /api/v1/config/history` lists them, newest first, each with an `id` (the time it was replaced, such as `20261119T140500Z`), its revision, size and time. `GET /api/v1/config/history/<id>` returns the masked `source` of one version, and `POST /api/v1/config/history/<id>/restore` with `{"revision": "<current revision>"}` makes it the current file again. A restore is a write like any other: it requires `config_write`, is validated and applied in the same way, and keeps the file it replaces in the history, so it can itself be undone.

## Web interface

The proxy serves a web interface for management on the same address as the API. Opening `https://<admin address>/` in a browser redirects to `/ui/`, where the administrator signs in with the management token. The interface shows the overview and metrics, destinations and their health, listeners, live connections, mappings, the cache, the configuration and the event log, and it performs the same actions as the API, through a [browser session](#sessions). The configuration page edits the file only when `admin.config_write` is true, and shows it read-only otherwise.

The interface is built into the proxy binary and needs no further installation, and its files are served without authentication, since they contain no data. Like the API, it is reachable by whoever can reach the bind address, which should therefore stay on the loopback address or a trusted management network.
