---
title: "MessagingGateway"
description: "Defines an account that sends text and chat messages, used by alert channels."
custom_edit_url: null
---

Defines an account that sends text and chat messages, used by alert channels.

:::note[Enterprise feature]
This object is only available with an [Enterprise license](/docs/server/enterprise).
:::

This object can be configured from the [WebUI](/docs/management/webui/) under <span data-target="MessagingGateway"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="m19 9-5 5-4-4-3 3" /></svg> Telemetry › Messaging Gateways</span>

## Fields

MessagingGateway is a **multi-variant** object: each instance has an `@type` discriminator selecting one of the variants below, and each variant carries its own set of fields.


### `@type: "Twilio"`

Twilio (SMS and WhatsApp)


#### `accountSid`

> Type: <code>String</code> · required
>
> Account SID


#### `authToken`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Auth token


#### `sender`

> Type: <code>String?</code>
>
> SMS sender: a phone number in E.164 format or a messaging service SID. When empty, the gateway does not send SMS.


#### `whatsApp`

> Type: [<code>TwilioWhatsApp</code>](#twiliowhatsapp) · default: `{"@type":"Disabled"}`
>
> WhatsApp sending through Twilio


#### `description`

> Type: <code>String</code> · required
>
> Short description of the gateway


#### `enable`

> Type: <code>Boolean</code> · default: `true`
>
> Whether the gateway sends messages


#### `rateLimit`

> Type: [<code>Rate</code>](#rate)<code>?</code>
>
> Maximum messages sent through the gateway within the rate period



### `@type: "Http"`

SMS over HTTP API


#### `url`

> Type: <code>Uri</code> · required
>
> Endpoint that sends a message


#### `encoding`

> Type: [<code>HttpSmsEncoding</code>](#httpsmsencoding) · default: `"form"`
>
> Encoding of the request body, which sets the Content-Type header and how the values are escaped


#### `bodyTemplate`

> Type: <code>Text</code> · default: `"to={to}&from={sender}&text={message}"`
>
> Request body sent for each message


#### `sender`

> Type: <code>String?</code>
>
> Sender name or number passed as {sender}


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Timeout for HTTP requests


#### `allowInvalidCerts`

> Type: <code>Boolean</code> · default: `false`
>
> Whether to allow invalid SSL certificates


#### `httpAuth`

> Type: [<code>HttpAuth</code>](#httpauth) · default: `{"@type":"Unauthenticated"}`
>
> The type of HTTP authentication to use


#### `httpHeaders`

> Type: <code>Map&lt;String, String&gt;</code>
>
> Additional headers to include in HTTP requests


#### `description`

> Type: <code>String</code> · required
>
> Short description of the gateway


#### `enable`

> Type: <code>Boolean</code> · default: `true`
>
> Whether the gateway sends messages


#### `rateLimit`

> Type: [<code>Rate</code>](#rate)<code>?</code>
>
> Maximum messages sent through the gateway within the rate period



### `@type: "Telegram"`

Telegram bot


#### `botToken`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Bot token issued by @BotFather


#### `apiUrl`

> Type: <code>Uri</code> · default: `"https://api.telegram.org"`
>
> Address of the Bot API server


#### `description`

> Type: <code>String</code> · required
>
> Short description of the gateway


#### `enable`

> Type: <code>Boolean</code> · default: `true`
>
> Whether the gateway sends messages


#### `rateLimit`

> Type: [<code>Rate</code>](#rate)<code>?</code>
>
> Maximum messages sent through the gateway within the rate period



### `@type: "Matrix"`

Matrix account


#### `homeserverUrl`

> Type: <code>Uri</code> · required
>
> Address of the account's homeserver


#### `accessToken`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Access token of the account. It must not expire: use a personal or compatibility token, as homeservers with an OAuth (MAS) login issue short-lived tokens.


#### `description`

> Type: <code>String</code> · required
>
> Short description of the gateway


#### `enable`

> Type: <code>Boolean</code> · default: `true`
>
> Whether the gateway sends messages


#### `rateLimit`

> Type: [<code>Rate</code>](#rate)<code>?</code>
>
> Maximum messages sent through the gateway within the rate period



### `@type: "WhatsApp"`

WhatsApp Cloud API


#### `phoneNumberId`

> Type: <code>String</code> · required
>
> Phone number ID from the WhatsApp Manager


#### `accessToken`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Permanent access token of a system user with the whatsapp_business_messaging permission


#### `templateName`

> Type: <code>String</code> · required · max length: 512
>
> Name of an approved template, such as stalwart_alert, whose body has one positional parameter, such as "Stalwart alert: {{1}}". Use the utility category: Meta may recategorize or pause templates that read as promotional.


#### `templateLanguage`

> Type: <code>String</code> · default: `"en_US"` · max length: 16
>
> Language code the template is approved in, such as en_US or pt_PT


#### `apiUrl`

> Type: <code>Uri</code> · default: `"https://graph.facebook.com"`
>
> Address of the Graph API, without a version; the server adds the Graph API version it was built for


#### `description`

> Type: <code>String</code> · required
>
> Short description of the gateway


#### `enable`

> Type: <code>Boolean</code> · default: `true`
>
> Whether the gateway sends messages


#### `rateLimit`

> Type: [<code>Rate</code>](#rate)<code>?</code>
>
> Maximum messages sent through the gateway within the rate period



### `@type: "Slack"`

Slack app


#### `botToken`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Bot user OAuth token (xoxb-) of the app


#### `apiUrl`

> Type: <code>Uri</code> · default: `"https://slack.com/api"`
>
> Address of the Slack Web API


#### `description`

> Type: <code>String</code> · required
>
> Short description of the gateway


#### `enable`

> Type: <code>Boolean</code> · default: `true`
>
> Whether the gateway sends messages


#### `rateLimit`

> Type: [<code>Rate</code>](#rate)<code>?</code>
>
> Maximum messages sent through the gateway within the rate period




## JMAP API

The MessagingGateway object is available via the `urn:stalwart:jmap` capability.


### `x:MessagingGateway/get`

This is a standard [`Foo/get`](https://www.rfc-editor.org/rfc/rfc8620#section-5.1) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.1), Section 5.1.


This method requires the `sysMessagingGatewayGet` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:MessagingGateway/get",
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



### `x:MessagingGateway/set`

This is a standard [`Foo/set`](https://www.rfc-editor.org/rfc/rfc8620#section-5.3) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.3), Section 5.3.

Supports the following operations in a single call: create, update, destroy.



#### Create

This operation requires the `sysMessagingGatewayCreate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:MessagingGateway/set",
          {
            "create": {
              "new1": {
                "@type": "Twilio",
                "accountSid": "Example",
                "authToken": {
                  "@type": "Value",
                  "secret": "Example"
                },
                "description": "Example"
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

This operation requires the `sysMessagingGatewayUpdate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:MessagingGateway/set",
          {
            "update": {
              "id1": {
                "accountSid": "updated value"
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

This operation requires the `sysMessagingGatewayDestroy` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:MessagingGateway/set",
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




### `x:MessagingGateway/query`

This is a standard [`Foo/query`](https://www.rfc-editor.org/rfc/rfc8620#section-5.5) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.5), Section 5.5.


This method requires the `sysMessagingGatewayQuery` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:MessagingGateway/query",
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
stalwart-cli get MessagingGateway id1
```


### Create

```sh
stalwart-cli create MessagingGateway/Twilio \
  --field accountSid=Example \
  --field 'authToken={"@type":"Value","secret":"Example"}' \
  --field description=Example
```


### Query

```sh
stalwart-cli query MessagingGateway
```


### Update

```sh
stalwart-cli update MessagingGateway id1 --field accountSid='updated value'
```


### Delete

```sh
stalwart-cli delete MessagingGateway --ids id1
```



## Nested types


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





### TwilioWhatsApp

Whether a Twilio gateway sends WhatsApp messages.


- **`Disabled`**: Disabled. No additional fields.
- **`Enabled`**: Enabled. Carries the fields of [`TwilioWhatsAppProperties`](#twiliowhatsappproperties).




### TwilioWhatsAppProperties

WhatsApp sender and approved template of a Twilio gateway. WhatsApp only accepts business-initiated messages outside the 24-hour customer service window through a template approved by Meta, so every alert is sent through this template with the alert text as its single variable. Recipients must have opted in to receive these messages, as Meta's policy requires.



#### `sender`

> Type: <code>String</code> · required
>
> WhatsApp sender: a WhatsApp-enabled phone number in E.164 format


#### `contentSid`

> Type: <code>String</code> · required · max length: 34
>
> Content SID (HX followed by 32 characters) of an approved WhatsApp template with one variable, such as "Stalwart alert: {{1}}". Use the utility category: Meta may recategorize or pause templates that read as promotional.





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





### HttpAuth

Defines the HTTP authentication method to use for HTTP requests.


- **`Unauthenticated`**: Anonymous. No additional fields.
- **`Basic`**: Basic Authentication. Carries the fields of [`HttpAuthBasic`](#httpauthbasic).
- **`Bearer`**: Bearer Token. Carries the fields of [`HttpAuthBearer`](#httpauthbearer).




### HttpAuthBasic

HTTP Basic authentication credentials.



#### `username`

> Type: <code>String</code> · required
>
> Username for HTTP Basic Authentication


#### `secret`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Password for HTTP Basic Authentication





### HttpAuthBearer

HTTP Bearer token authentication.



#### `bearerToken`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Bearer token for HTTP Bearer Authentication





## Enums


### HttpSmsEncoding



| Value | Label |
|---|---|
| `form` | Form (application/x-www-form-urlencoded) |
| `json` | JSON (application/json) |


