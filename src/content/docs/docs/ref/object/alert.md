---
title: "Alert"
description: "Defines an alert rule triggered by metric conditions."
custom_edit_url: null
---

Defines an alert rule triggered by metric conditions.

:::note[Enterprise feature]
This object is only available with an [Enterprise license](/docs/server/enterprise).
:::

This object can be configured from the [WebUI](/docs/management/webui/) under <span data-target="Alert"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="m19 9-5 5-4-4-3 3" /></svg> Telemetry › Alerts</span>

## Fields


### `condition`

> Type: [<code>Expression</code>](#expression) · required
>
> The condition that triggers the alert.


### `channel`

> Type: [<code>AlertChannel</code>](#alertchannel) · default: `{"@type":"Disabled"}`
>
> Where the alert notification is sent. Create several alerts with the same condition to notify more than one channel.


### `eventAlert`

> Type: [<code>AlertEvent</code>](#alertevent) · default: `{"@type":"Disabled"}`
>
> Event notification settings


### `enable`

> Type: <code>Boolean</code> · default: `true`
>
> Enable or disable the alert



## JMAP API

The Alert object is available via the `urn:stalwart:jmap` capability.


### `x:Alert/get`

This is a standard [`Foo/get`](https://www.rfc-editor.org/rfc/rfc8620#section-5.1) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.1), Section 5.1.


This method requires the `sysAlertGet` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Alert/get",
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



### `x:Alert/set`

This is a standard [`Foo/set`](https://www.rfc-editor.org/rfc/rfc8620#section-5.3) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.3), Section 5.3.

Supports the following operations in a single call: create, update, destroy.



#### Create

This operation requires the `sysAlertCreate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Alert/set",
          {
            "create": {
              "new1": {
                "condition": {
                  "else": "Example",
                  "match": {}
                },
                "eventAlert": {
                  "@type": "Disabled"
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

This operation requires the `sysAlertUpdate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Alert/set",
          {
            "update": {
              "id1": {
                "condition": {
                  "else": "Example",
                  "match": {}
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

This operation requires the `sysAlertDestroy` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Alert/set",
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




### `x:Alert/query`

This is a standard [`Foo/query`](https://www.rfc-editor.org/rfc/rfc8620#section-5.5) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.5), Section 5.5.


This method requires the `sysAlertQuery` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Alert/query",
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
stalwart-cli get Alert id1
```


### Create

```sh
stalwart-cli create Alert \
  --field 'condition={"else":"Example","match":{}}' \
  --field 'eventAlert={"@type":"Disabled"}'
```


### Query

```sh
stalwart-cli query Alert
```


### Update

```sh
stalwart-cli update Alert id1 --field condition='{"else":"Example","match":{}}'
```


### Delete

```sh
stalwart-cli delete Alert --ids id1
```



## Nested types


### Expression

A conditional expression with match rules and a default value.



#### `match`

> Type: <code>List&lt;</code>[<code>ExpressionMatch</code>](#expressionmatch)<code>&gt;</code>
>
> List of conditions and their corresponding results


#### `else`

> Type: <code>String</code> · required
>
> Else condition





### ExpressionMatch

A single condition-result pair in an expression.



#### `if`

> Type: <code>String</code> · required
>
> If condition


#### `then`

> Type: <code>String</code> · required
>
> Then clause





### AlertChannel

Defines where an alert notification is sent.


- **`Disabled`**: Disabled. No additional fields.
- **`Email`**: Email. Carries the fields of [`AlertEmailProperties`](#alertemailproperties).
- **`Sms`**: Text message. Carries the fields of [`AlertSmsProperties`](#alertsmsproperties).
- **`Telegram`**: Telegram. Carries the fields of [`AlertTelegramProperties`](#alerttelegramproperties).
- **`Matrix`**: Matrix. Carries the fields of [`AlertMatrixProperties`](#alertmatrixproperties).
- **`Webhook`**: Webhook (Slack, Discord, Teams and others). Carries the fields of [`AlertWebhookProperties`](#alertwebhookproperties).
- **`Ntfy`**: ntfy. Carries the fields of [`AlertNtfyProperties`](#alertntfyproperties).
- **`Gotify`**: Gotify. Carries the fields of [`AlertGotifyProperties`](#alertgotifyproperties).
- **`PagerDuty`**: PagerDuty. Carries the fields of [`AlertPagerDutyProperties`](#alertpagerdutyproperties).
- **`WhatsApp`**: WhatsApp. Carries the fields of [`AlertWhatsAppProperties`](#alertwhatsappproperties).
- **`Slack`**: Slack app. Carries the fields of [`AlertSlackProperties`](#alertslackproperties).




### AlertEmailProperties

Alert email notification settings.



#### `body`

> Type: <code>Text</code> · required
>
> The body of the email


#### `fromAddress`

> Type: <code>EmailAddress</code> · required
>
> The email address of the sender


#### `fromName`

> Type: <code>String?</code>
>
> The name of the sender


#### `subject`

> Type: <code>String</code> · required
>
> The subject of the email


#### `to`

> Type: <code>Set&lt;EmailAddress&gt;</code> · min items: 1
>
> The email address of the recipient(s)





### AlertSmsProperties

Alert text message notification settings.



#### `gatewayId`

> Type: <code>Id&lt;</code>[<code>MessagingGateway</code>](/docs/ref/object/messaging-gateway)<code>&gt;</code> · required
>
> Gateway that sends the message; a Twilio gateway with an SMS sender, or an HTTP SMS gateway


#### `to`

> Type: <code>Set&lt;String&gt;</code> · min items: 1 · max items: 20
>
> Phone numbers in E.164 format


#### `message`

> Type: <code>Text</code> · required · max length: 480
>
> Text of the message





### AlertTelegramProperties

Alert Telegram notification settings.



#### `gatewayId`

> Type: <code>Id&lt;</code>[<code>MessagingGateway</code>](/docs/ref/object/messaging-gateway)<code>&gt;</code> · required
>
> Telegram bot gateway that sends the message


#### `chatIds`

> Type: <code>Set&lt;String&gt;</code> · min items: 1 · max items: 20
>
> Chat IDs, or @username of public channels, the bot posts to


#### `message`

> Type: <code>Text</code> · required · max length: 4096
>
> Text of the message





### AlertMatrixProperties

Alert Matrix notification settings.



#### `gatewayId`

> Type: <code>Id&lt;</code>[<code>MessagingGateway</code>](/docs/ref/object/messaging-gateway)<code>&gt;</code> · required
>
> Matrix gateway that sends the message


#### `roomIds`

> Type: <code>Set&lt;String&gt;</code> · min items: 1 · max items: 20
>
> Room IDs or aliases the account has joined


#### `message`

> Type: <code>Text</code> · required · max length: 4000
>
> Text of the message





### AlertWebhookProperties

Alert webhook notification settings.



#### `url`

> Type: <code>Uri</code> · required
>
> Incoming webhook address


#### `format`

> Type: [<code>AlertWebhookFormat</code>](#alertwebhookformat) · default: `"slack"`
>
> Payload format expected by the receiving service


#### `signatureKey`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Key that signs the request body with HMAC-SHA256 in the X-Signature header. When empty, requests are not signed.


#### `title`

> Type: <code>String?</code> · max length: 200
>
> Title of the notification


#### `message`

> Type: <code>Text</code> · required · max length: 4000
>
> Text of the notification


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





### SecretKey

A secret value provided directly, from an environment variable, or from a file.


- **`Value`**: Secret value. Carries the fields of [`SecretKeyValue`](#secretkeyvalue).
- **`EnvironmentVariable`**: Secret read from environment variable. Carries the fields of [`SecretKeyEnvironmentVariable`](#secretkeyenvironmentvariable).
- **`File`**: Secret read from file. Carries the fields of [`SecretKeyFile`](#secretkeyfile).




### HttpAuthBearer

HTTP Bearer token authentication.



#### `bearerToken`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Bearer token for HTTP Bearer Authentication





### AlertNtfyProperties

Alert ntfy notification settings.



#### `url`

> Type: <code>Uri</code> · default: `"https://ntfy.sh"`
>
> Address of the ntfy server


#### `topic`

> Type: <code>String</code> · required · max length: 64
>
> Topic the notification is published to


#### `severity`

> Type: [<code>AlertSeverity</code>](#alertseverity) · default: `"warning"`
>
> Severity, mapped to the ntfy priority


#### `title`

> Type: <code>String?</code> · max length: 200
>
> Title of the notification


#### `message`

> Type: <code>Text</code> · required · max length: 4096
>
> Text of the notification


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





### AlertGotifyProperties

Alert Gotify notification settings.



#### `url`

> Type: <code>Uri</code> · required
>
> Address of the Gotify server


#### `appToken`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Token of the Gotify application that posts the message


#### `severity`

> Type: [<code>AlertSeverity</code>](#alertseverity) · default: `"warning"`
>
> Severity, mapped to the Gotify priority


#### `title`

> Type: <code>String?</code> · max length: 200
>
> Title of the notification


#### `message`

> Type: <code>Text</code> · required · max length: 4096
>
> Text of the notification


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





### AlertPagerDutyProperties

Alert PagerDuty notification settings. Each alert opens one incident, and repeated triggers of the same alert are grouped into it.



#### `routingKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Integration key of an Events API v2 integration


#### `region`

> Type: [<code>PagerDutyRegion</code>](#pagerdutyregion) · default: `"us"`
>
> Region of the PagerDuty account


#### `severity`

> Type: [<code>AlertSeverity</code>](#alertseverity) · default: `"warning"`
>
> Severity of the incident


#### `message`

> Type: <code>Text</code> · required · max length: 1024
>
> Summary of the incident





### AlertWhatsAppProperties

Alert WhatsApp notification settings. The text is sent as the single parameter of the template approved for the gateway; recipients must have opted in to WhatsApp messages from the sending number, as Meta's policy requires.



#### `gatewayId`

> Type: <code>Id&lt;</code>[<code>MessagingGateway</code>](/docs/ref/object/messaging-gateway)<code>&gt;</code> · required
>
> Gateway that sends the message: a Twilio gateway with WhatsApp enabled, or a WhatsApp Cloud API gateway


#### `to`

> Type: <code>Set&lt;String&gt;</code> · min items: 1 · max items: 20
>
> Phone numbers in E.164 format of recipients who opted in


#### `message`

> Type: <code>Text</code> · required · max length: 1024
>
> Text put into the template parameter. Line breaks, tabs and runs of spaces are replaced by a single space, as WhatsApp rejects them in template parameters.





### AlertSlackProperties

Alert Slack notification settings, posted by a Slack app gateway.



#### `gatewayId`

> Type: <code>Id&lt;</code>[<code>MessagingGateway</code>](/docs/ref/object/messaging-gateway)<code>&gt;</code> · required
>
> Slack app gateway that posts the message


#### `channelIds`

> Type: <code>Set&lt;String&gt;</code> · min items: 1 · max items: 20
>
> IDs of the channels the bot was invited to, such as C0123456789


#### `message`

> Type: <code>Text</code> · required · max length: 4000
>
> Text of the message





### AlertEvent

Defines event notification settings for alerts.


- **`Disabled`**: Disabled. No additional fields.
- **`Enabled`**: Enabled. Carries the fields of [`AlertEventProperties`](#alerteventproperties).




### AlertEventProperties

Alert event notification settings.



#### `eventMessage`

> Type: <code>Text?</code>
>
> The message of the event to trigger





## Enums


### AlertWebhookFormat



| Value | Label |
|---|---|
| `slack` | Slack, Mattermost or Rocket.Chat |
| `discord` | Discord |
| `teams` | Microsoft Teams (Workflows) |
| `googleChat` | Google Chat |
| `json` | Generic JSON |


### AlertSeverity



| Value | Label |
|---|---|
| `info` | Information |
| `warning` | Warning |
| `error` | Error |
| `critical` | Critical |


### PagerDutyRegion



| Value | Label |
|---|---|
| `us` | United States |
| `eu` | European Union |


