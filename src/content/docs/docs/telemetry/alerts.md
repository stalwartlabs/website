---
sidebar_position: 6
title: "Alerts"
description: "Notify administrators by email, SMS, WhatsApp, Telegram, Matrix, Slack, webhook, ntfy, Gotify or PagerDuty when a condition on Stalwart's metrics starts to hold: conditions, channels, messaging gateways, delivery and examples."
---

Alerts give a server basic monitoring without an external monitoring system. An alert is a condition on the server's [metrics](/docs/telemetry/metrics/), such as "the outbound queue holds more than 5000 messages", together with the notification to send when the condition starts to hold. The notification goes to one channel: an email, a text or chat message, a webhook, a push notification service or a PagerDuty incident. An alert can also emit an event for the tracers and webhooks.

:::tip[Enterprise feature]
This feature is available in the [Enterprise edition](/docs/server/enterprise) of Stalwart.
:::

## Evaluation schedule

The server evaluates the conditions of all enabled alerts every five minutes, starting five minutes after it starts. Each node evaluates them against its own metrics, so in a cluster each node sends its own notifications. A condition that cannot be evaluated is treated as false.

An alert notifies when its condition becomes true, not at every evaluation in which it holds. It then stays silent until the condition has been false at an evaluation, after which the next time it becomes true notifies again. The server keeps this state in memory, so after a restart an alert whose condition still holds notifies once more.

This behaviour affects the choice of metric, because an alert can fire again only after its condition has become false:

- Counters, such as `store.s3-error`, count from the start of the process and never decrease. A condition such as `metric('store.s3-error') > 100` therefore becomes true once and stays true until the server restarts, so the alert notifies once per process.
- Gauges, such as `queue.count` or `server.memory`, follow the current state, so conditions on them clear when the problem is resolved and fire again if it returns.

`queue.count` needs particular care in a cluster. It is a total for the whole cluster, calculated every five minutes, and only on nodes whose [role](/docs/cluster/configuration/roles) includes `metricsCalculate`. On other nodes it is 0. A queue alert therefore fires only on those nodes, once per node.

## Configuration

Each alert is an [Alert](/docs/ref/object/alert) object (found in the WebUI under <!-- breadcrumb:Alert --><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="m19 9-5 5-4-4-3 3" /></svg> Telemetry › Alerts<!-- /breadcrumb:Alert -->). Configuring one means choosing the condition, the channel that receives the notification and, optionally, an event.

### Condition

[`condition`](/docs/ref/object/alert#condition) is an [expression](/docs/configuration/expressions/). It reads metrics with the `metric` function, which takes the metric's name as listed in the [metrics reference](/docs/ref/metrics): `metric('queue.count') > 5000`. A condition can combine several metrics with `&&` and `||`. A misspelt metric name is rejected with `Invalid metric name`.

### Notification

[`channel`](/docs/ref/object/alert#channel) selects where the notification is sent, and its `@type` decides the kind of channel, described in [Channels](#channels). An alert has one channel. To notify several channels of the same problem, for example a chat room and PagerDuty, create one alert per channel with the same condition.

[`eventAlert`](/docs/ref/object/alert#eventalert) additionally emits a `telemetry.alert-event` event at level `warn` when the alert fires, with its `eventMessage` as the event's details. The event reaches the tracers and any [webhook](/docs/telemetry/webhooks) that selects it.

The texts of a notification can include the current value of a metric, written as `%{<metric name>}%` with the name in its usual dotted form, such as `%{queue.count}%`. A histogram is shown as its average. An unknown name is left in the text unchanged.

[`enable`](/docs/ref/object/alert#enable) turns the alert off without deleting it.

## Channels

The channels differ in where the notification goes and in what they need from the administrator: some only need an address, while others send through an account at a messaging provider, configured once as a messaging gateway.

### Email

The `Email` channel sends an email from `fromAddress`, with the optional display name `fromName`, to the addresses in `to`, with the given `subject` and plain-text `body`. Each email carries an `Auto-Submitted: auto-generated` header. It is handed to the server's own outbound queue, which delivers and retries it like any other message.

### Messaging gateways

Text and chat services require an account at the provider, with credentials that several alerts can share. Such an account is a [MessagingGateway](/docs/ref/object/messaging-gateway) object (found in the WebUI under <!-- breadcrumb:MessagingGateway --><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="m19 9-5 5-4-4-3 3" /></svg> Telemetry › Messaging Gateways<!-- /breadcrumb:MessagingGateway -->), and the channel refers to it by `gatewayId`. Each channel accepts only gateways that can send its kind of message:

| Channel | Gateway |
|---|---|
| `Sms` | `Twilio` with a `sender`, or `Http` |
| `WhatsApp` | `Twilio` with `whatsApp` enabled, or `WhatsApp` (the WhatsApp Cloud API) |
| `Telegram` | `Telegram` (a bot) |
| `Matrix` | `Matrix` (an account on a homeserver) |
| `Slack` | `Slack` (a Slack app) |

The channel lists the recipients: phone numbers in E.164 format for SMS and WhatsApp, chat IDs or `@username` of public channels for Telegram, room IDs or aliases for Matrix, and channel IDs for Slack. Each recipient receives its own copy of the message. The provider must already allow the gateway to reach them: the Telegram bot must be a member of the chat, the Matrix account must have joined the room, and the Slack bot must have been invited to the channel.

The `Http` gateway sends SMS through any provider with an HTTP API. It posts [`bodyTemplate`](/docs/ref/object/messaging-gateway#bodytemplate) to its `url` once per recipient, with `{to}`, `{sender}` and `{message}` replaced by the recipient, the gateway's `sender` and the message. With the `form` encoding each value is URL-encoded. With the `json` encoding each value is escaped as the contents of a JSON string, without quotes, so the template must contain the quotes itself.

WhatsApp accepts messages that a business starts only through a template approved by Meta. Both WhatsApp gateways therefore send every alert through one approved template whose body has a single variable, such as `Stalwart alert: {{1}}`, and the alert's `message` fills that variable. The Twilio gateway names the template by its `contentSid`, and the Cloud API gateway by `templateName` and `templateLanguage`. Because WhatsApp rejects line breaks, tabs and runs of spaces in template variables, the server replaces each run of whitespace in the message with a single space.

A gateway's [`rateLimit`](/docs/ref/object/messaging-gateway#ratelimit) caps the messages it sends within a period, across all the alerts that use it, which protects the provider account from a flood of notifications and their cost. Each recipient counts as one message. A message held back by the limit is not dropped: it stays pending and is sent at a later evaluation, as described in [Delivery and retries](#delivery-and-retries).

A gateway can be disabled with its `enable` field, but it cannot be deleted while an alert refers to it.

### Webhooks

The `Webhook` channel posts the notification to an incoming webhook `url`, in the payload [`format`](/docs/ref/object/alert#format) the receiving service expects: `slack` (also accepted by Mattermost and Rocket.Chat), `discord`, `teams` (a Microsoft Teams Workflows webhook), `googleChat` or `json`. The notification consists of an optional `title` and a `message`.

The `json` format suits receivers written for Stalwart. The following body shows its shape, where `alertId` is the internal numeric id of the alert, not the string id that the JMAP API and the WebUI show, `nodeId` the cluster node that fired it and `hostname` the server's hostname. `title` is omitted when it is not set:

```json
{
  "alertId": 284719203847,
  "nodeId": 1,
  "hostname": "mail.example.com",
  "title": "Queue alert",
  "message": "Outbound queue holds 6120 messages",
  "timestamp": "2026-12-06T10:15:00Z"
}
```

When [`signatureKey`](/docs/ref/object/alert#signaturekey) is set, each request carries an `X-Signature` header with the base64-encoded HMAC-SHA256 of the request body, computed in the same way as for [telemetry webhooks](/docs/telemetry/webhooks#verifying-the-signature).

### ntfy and Gotify

The `Ntfy` channel publishes the notification to a `topic` on an [ntfy](https://ntfy.sh) server, and the `Gotify` channel posts it to a Gotify server with the token of a Gotify application. Both carry a `severity` (`info`, `warning`, `error` or `critical`), which the server maps to the priority of the service: ntfy priorities 2 to 5 and Gotify priorities 2, 5, 8 and 10.

### PagerDuty

The `PagerDuty` channel opens an incident through an Events API v2 integration, identified by its `routingKey`, in the US or EU `region` of the account. Unlike the other channels, PagerDuty also learns when the problem is over: when the condition becomes false, the server resolves the incident. Each node opens its own incident for an alert, and repeated firings of the alert on the same node are grouped into that incident.

## Delivery and retries

A notification that cannot be delivered because of a temporary problem is retried. Temporary problems are network errors, timeouts, HTTP status `408`, `429` and `5xx`, rate limits on the provider's side or on the gateway's, and errors the provider marks as temporary. At each following evaluation in which the condition still holds, the server sends the notification again, to the recipients that have not received it yet. A recipient that the provider refuses for good, with another `4xx` status, is not retried. When the condition becomes false before every recipient has been reached, the pending notifications are dropped.

The server records every delivery as a `telemetry.alert-message` event and every failed attempt as a `telemetry.alert-error` event at level `warn`. The details of the error give the reason, such as `Request failed with code 401: <response>`, `Messaging gateway rate limit reached` or `Slack rejected the message: <error>`, and for gateway channels the event also names the recipient. A tracer or webhook that collects `telemetry.alert-error` therefore reveals a misconfigured channel before it is needed.

Notifications to remote services must complete within four minutes of an evaluation. Those still unsent then fail with `Alert run deadline reached` and are retried at the next evaluation. When the previous evaluation is still delivering at the next five-minute mark, the server skips that evaluation and emits `telemetry.alert-error` with `Skipped alert evaluation: the previous run is still in progress`.

## Errors

The server checks the link between alerts and gateways when either is saved:

- An alert whose gateway cannot send its kind of message, such as an `Sms` channel with a `Telegram` gateway, or a `WhatsApp` channel with a Twilio gateway without WhatsApp, is rejected with `The messaging gateway cannot send this kind of message`.
- A change to a gateway that would stop it sending a kind of message an alert relies on, such as clearing the `sender` of a Twilio gateway used by an SMS alert, is rejected with `Alerts using this messaging gateway need the kind of message it would no longer send`. The error lists the alerts concerned.
- Deleting a gateway that an alert uses fails with the JMAP error `objectIsLinked`, listing the alerts.

Disabling a gateway is not checked in this way, but an alert cannot send through a disabled gateway. While an enabled alert refers to one, reloading the configuration fails with `Unable to build alert channel: its messaging gateway is missing or disabled`, until the gateway is enabled again or the alert is changed or disabled.

## Examples

The following alert sends an email when the outbound queue grows beyond 5000 messages:

```json
{
  "condition": {"else": "metric('queue.count') > 5000"},
  "channel": {
    "@type": "Email",
    "fromAddress": "postmaster@example.com",
    "fromName": "Mail server",
    "to": {"ops@example.com": true},
    "subject": "Outbound queue at %{queue.count}% messages",
    "body": "The outbound queue holds %{queue.count}% messages."
  }
}
```

The following gateway sends Telegram messages through a bot, at most 30 per hour. The token is read from an environment variable:

```json
{
  "@type": "Telegram",
  "description": "Operations bot",
  "botToken": {"@type": "EnvironmentVariable", "variableName": "TELEGRAM_BOT_TOKEN"},
  "rateLimit": {"count": 30, "period": 3600000}
}
```

The following alert uses that gateway, here with the id `b`, to post to an operations group when the server uses more than 6 GiB of memory:

```json
{
  "condition": {"else": "metric('server.memory') > 6442450944"},
  "channel": {
    "@type": "Telegram",
    "gatewayId": "b",
    "chatIds": {"-1001234567890": true},
    "message": "Memory usage at %{server.memory}% bytes"
  }
}
```

The following alert opens a PagerDuty incident when S3 errors occur, and emits an event that a webhook can forward. Because the counter only grows, the incident is resolved only after the server restarts:

```json
{
  "condition": {"else": "metric('store.s3-error') > 0"},
  "channel": {
    "@type": "PagerDuty",
    "routingKey": {"@type": "Value", "secret": "R0123456789ABCDEF0123456789ABCDEF"},
    "severity": "error",
    "message": "%{store.s3-error}% S3 errors since the last restart"
  },
  "eventAlert": {
    "@type": "Enabled",
    "eventMessage": "%{store.s3-error}% S3 errors since the last restart"
  }
}
```
