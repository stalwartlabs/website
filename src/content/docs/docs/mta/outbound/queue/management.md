---
sidebar_position: 2
title: "Queue management"
description: "Inspecting, rescheduling and cancelling queued messages, and pausing and resuming delivery across the cluster."
---

When a message has not arrived, the outbound queue is where the administrator finds out why. It holds every message that is waiting to be delivered, with the state of each recipient, and it is also where a message is retried once a fault is fixed, or cancelled when it should not be delivered at all.

The server creates queued messages itself as mail flows, and an administrator cannot create them. They are [QueuedMessage](/docs/ref/object/queued-message) objects, managed through the [WebUI](/docs/management/webui/), the [CLI](/docs/management/cli/) or the JMAP API, which allow them to be listed, viewed, updated to reschedule or cancel recipients, and deleted.

## Inspecting messages

Each message in the queue is a QueuedMessage (found in the WebUI under <!-- breadcrumb:QueuedMessage --><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><rect width="20" height="14" x="2" y="3" rx="2" /><line x1="8" x2="16" y1="21" y2="21" /><line x1="12" x2="12" y1="17" y2="21" /></svg> Management › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" /><path d="m21.854 2.147-10.94 10.939" /></svg> Emails › Queued<!-- /breadcrumb:QueuedMessage -->). The object shows the envelope sender of the message, its size and its priority. For each recipient, it also shows the delivery state:

- The virtual queue the recipient is in
- The delivery status and the number of attempts made
- The time of the next attempt, of the next delay notification and of the expiry
- The error returned by the last attempt

Messages can be searched by text, by recipient, by queue, by sender or by due time. The following commands list the queued messages for a recipient and then show one of them:

```sh
stalwart-cli query QueuedMessage --where to=jane@example.net
stalwart-cli get QueuedMessage <id>
```

## Rescheduling delivery

After a problem on the remote server has been fixed, there is no need to wait for the next scheduled attempt: the message can be retried at once. Setting `nextRetry` to a time reschedules every recipient of the message that has not failed permanently. The following command sets the next attempt to a given time, which in this case is the present moment:

```sh
stalwart-cli update QueuedMessage <id> --field nextRetry=2026-10-15T12:00:00Z
```

To reschedule a single recipient instead of the whole message, use the field `recipients/<address>/retryDue` in place of `nextRetry`.

A recipient that has failed permanently is not affected by `nextRetry`. Retrying it takes two steps. First, set its status back to scheduled with `--field 'recipients/<address>/status={"@type":"Scheduled"}'`. Then reschedule it in a separate update.

## Cancelling delivery

Delivery can be cancelled for one recipient or for the whole message. Removing a recipient from the message with `--field 'recipients/<address>=null'` cancels its delivery, and the cancellation is recorded as `Delivery canceled.` Once no recipient is left to deliver, the message itself is removed. To remove the message with all its recipients at once, delete the QueuedMessage:

```sh
stalwart-cli delete QueuedMessage --ids <id>
```

## Pausing the queue

Sometimes deliveries must stop for a while without refusing new mail. The `PauseMtaQueue` and `ResumeMtaQueue` [actions](/docs/management/tasks-actions/actions) stop and restart the delivery of queued messages, and they act on every node of the cluster. While the queue is paused, Stalwart still accepts messages and queues them, but it delivers nothing until the queue is resumed. Pausing is useful during maintenance of a relay or of the network. It is also useful to examine the queue while no delivery is changing it:

```sh
stalwart-cli create Action/PauseMtaQueue
stalwart-cli create Action/ResumeMtaQueue
```

The paused state is kept in the memory of each node and is not stored. A node that starts while the rest of the cluster is paused, whether it was restarted or has just joined, therefore comes up with its queue running and begins delivering the messages that are due, while the other nodes remain paused. After restarting a node during maintenance, send `PauseMtaQueue` again to stop it as well. Deliveries can begin within seconds of startup, so messages that were already due may leave from that node before the action arrives.
