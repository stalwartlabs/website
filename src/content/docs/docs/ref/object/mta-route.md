---
title: "MtaRoute"
description: "Defines a routing rule for outbound message delivery."
custom_edit_url: null
---

Defines a routing rule for outbound message delivery.

This object can be configured from the [WebUI](/docs/management/webui/) under <span data-target="MtaRoute"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><circle cx="6" cy="19" r="3" /><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" /><circle cx="18" cy="5" r="3" /></svg> MTA › Outbound › Routes</span>

## Fields

MtaRoute is a **multi-variant** object: each instance has an `@type` discriminator selecting one of the variants below, and each variant carries its own set of fields.


### `@type: "Mx"`

Remote Delivery (MX)


#### `ipLookupStrategy`

> Type: [<code>MtaIpStrategy</code>](#mtaipstrategy) · default: `"v4ThenV6"`
>
> IP resolution strategy for MX hosts


#### `maxMultihomed`

> Type: <code>UnsignedInt</code> · default: `2` · min: 1
>
> For multi-homed remote servers, it is the maximum number of IP addresses to try on each delivery attempt


#### `maxMxHosts`

> Type: <code>UnsignedInt</code> · default: `5` · min: 1
>
> Maximum number of MX hosts to try on each delivery attempt


#### `name`

> Type: <code>String</code> · read-only
>
> Short identifier for the route


#### `description`

> Type: <code>String?</code>
>
> A short description of the route, which can be used to identify it in the list of routes



### `@type: "Relay"`

Relay Host


#### `host`

> Type: <code>String</code> · required
>
> Hostname or IP address of the remote SMTP server


#### `auth`

> Type: [<code>MtaRelayAuth</code>](#mtarelayauth) · default: `{"@type":"None"}`
>
> How to authenticate with the remote server


#### `port`

> Type: <code>UnsignedInt</code> · default: `25` · max: 65535 · min: 1
>
> The port number of the remote server, which is typically 25 for SMTP and 11200 for LMTP


#### `protocol`

> Type: [<code>MtaProtocol</code>](#mtaprotocol) · default: `"smtp"`
>
> The protocol to use when delivering messages to the remote server, which can be either SMTP or LMTP


#### `allowInvalidCerts`

> Type: <code>Boolean</code> · default: `false`
>
> Whether to allow connections to servers with invalid TLS certificates


#### `implicitTls`

> Type: <code>Boolean</code> · default: `false`
>
> Whether to use TLS encryption for all connections to the remote server


#### `tlsSettings`

> Type: [<code>TlsClientSettings</code>](#tlsclientsettings) · default: `{"@type":"Default"}`
>
> Trusted certificate authorities, revocation lists and client certificate used for TLS connections


#### `name`

> Type: <code>String</code> · read-only
>
> Short identifier for the route


#### `description`

> Type: <code>String?</code>
>
> A short description of the route, which can be used to identify it in the list of routes



### `@type: "Local"`

Local Delivery


#### `name`

> Type: <code>String</code> · read-only
>
> Short identifier for the route


#### `description`

> Type: <code>String?</code>
>
> A short description of the route, which can be used to identify it in the list of routes




## JMAP API

The MtaRoute object is available via the `urn:stalwart:jmap` capability.


### `x:MtaRoute/get`

This is a standard [`Foo/get`](https://www.rfc-editor.org/rfc/rfc8620#section-5.1) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.1), Section 5.1.


This method requires the `sysMtaRouteGet` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:MtaRoute/get",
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



### `x:MtaRoute/set`

This is a standard [`Foo/set`](https://www.rfc-editor.org/rfc/rfc8620#section-5.3) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.3), Section 5.3.

Supports the following operations in a single call: create, update, destroy.



#### Create

This operation requires the `sysMtaRouteCreate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:MtaRoute/set",
          {
            "create": {
              "new1": {
                "@type": "Mx"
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

This operation requires the `sysMtaRouteUpdate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:MtaRoute/set",
          {
            "update": {
              "id1": {
                "description": "updated value"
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

This operation requires the `sysMtaRouteDestroy` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:MtaRoute/set",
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




### `x:MtaRoute/query`

This is a standard [`Foo/query`](https://www.rfc-editor.org/rfc/rfc8620#section-5.5) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.5), Section 5.5.


This method requires the `sysMtaRouteQuery` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:MtaRoute/query",
          {
            "filter": {
              "name": "example"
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




The `x:MtaRoute/query` `filter` argument accepts the following conditions (combinable with `AnyOf` / `AllOf` / `Not` per RFC 8620):

| Condition | Kind |
|---|---|
| `name` | text |

## CLI

`stalwart-cli` wraps the same JMAP calls. See the [CLI reference](/docs/management/cli/) for installation, authentication, and general usage.


### Fetch

```sh
stalwart-cli get MtaRoute id1
```


### Create

```sh
stalwart-cli create MtaRoute/Mx
```


### Query

```sh
stalwart-cli query MtaRoute
stalwart-cli query MtaRoute --where name=example
```


### Update

```sh
stalwart-cli update MtaRoute id1 --field description='updated value'
```


### Delete

```sh
stalwart-cli delete MtaRoute --ids id1
```



## Nested types


### MtaRelayAuth

Authentication used when delivering messages through a relay host.


- **`None`**: No authentication. No additional fields.
- **`Basic`**: Username and password. Carries the fields of [`MtaRelayAuthBasic`](#mtarelayauthbasic).
- **`OAuthToken`**: OAuth 2.0 access token. Carries the fields of [`MtaRelayAuthToken`](#mtarelayauthtoken).
- **`OAuthClient`**: OAuth 2.0 token endpoint. Carries the fields of [`MtaRelayAuthClient`](#mtarelayauthclient).




### MtaRelayAuthBasic

Username and password authentication with a relay host.



#### `username`

> Type: <code>String</code> · required
>
> The username to use when authenticating with the remote server


#### `secret`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> The password to use when authenticating with the remote server





### SecretKey

A secret value provided directly, from an environment variable, or from a file.


- **`Value`**: Secret value. Carries the fields of [`SecretKeyValue`](#secretkeyvalue).
- **`EnvironmentVariable`**: Secret read from environment variable. Carries the fields of [`SecretKeyEnvironmentVariable`](#secretkeyenvironmentvariable).
- **`File`**: Secret read from file. Carries the fields of [`SecretKeyFile`](#secretkeyfile).




### SecretKeyValue

A secret value provided directly.



#### `secret`

> Type: <code>String</code> · required · secret
>
> Password or secret value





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





### MtaRelayAuthToken

Authentication with a relay host using a fixed OAuth 2.0 access token.



#### `username`

> Type: <code>String?</code>
>
> The username sent with XOAUTH2 or OAUTHBEARER, usually the mailbox address


#### `token`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> The OAuth 2.0 access token





### MtaRelayAuthClient

Authentication with a relay host using access tokens obtained from an OAuth 2.0 token endpoint.



#### `username`

> Type: <code>String?</code>
>
> The username sent with XOAUTH2 or OAUTHBEARER, usually the mailbox address


#### `tokenUrl`

> Type: <code>Uri</code> · required
>
> The token endpoint of the authorization server


#### `clientId`

> Type: <code>String</code> · required
>
> The OAuth 2.0 client identifier


#### `clientSecret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> The OAuth 2.0 client secret


#### `refreshToken`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Refresh token used with the refresh_token grant; when none is set, the client_credentials grant is used


#### `scope`

> Type: <code>String?</code>
>
> Space separated scopes to request, for example https://outlook.office365.com/.default





### SecretKeyOptional

An optional secret value, or none.


- **`None`**: No secret. No additional fields.
- **`Value`**: Secret value. Carries the fields of [`SecretKeyValue`](#secretkeyvalue).
- **`EnvironmentVariable`**: Secret read from environment variable. Carries the fields of [`SecretKeyEnvironmentVariable`](#secretkeyenvironmentvariable).
- **`File`**: Secret read from file. Carries the fields of [`SecretKeyFile`](#secretkeyfile).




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





## Enums


### MtaIpStrategy



| Value | Label |
|---|---|
| `v4ThenV6` | IPv4 then IPv6 |
| `v6ThenV4` | IPv6 then IPv4 |
| `v4Only` | IPv4 Only |
| `v6Only` | IPv6 Only |


### MtaProtocol



| Value | Label |
|---|---|
| `smtp` | SMTP |
| `lmtp` | LMTP |


