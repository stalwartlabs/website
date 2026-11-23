---
sidebar_position: 1
title: "Overview"
description: "What the cluster coordinator carries between nodes, how nodes behave when it is unavailable, and the available coordination services."
---

The nodes of a cluster share their stores, but each node also keeps part of the shared state in its own memory. It holds caches of account data and configuration, and the list of blocked IP addresses. It also holds the open IMAP IDLE sessions, event streams and push subscriptions of the clients connected to it. When something changes on one node, the other nodes must learn about it, or they keep working from outdated information.

The coordinator is the messaging service that carries these notifications. Every node publishes its own changes to the coordinator, and receives the changes published by the others.

An example shows how this works. A node that receives SMTP delivers a message to a mailbox, while the user's IMAP IDLE session is open on a different node. The delivering node publishes a state change for the account. The other node receives it, and sends the IDLE response to the client.

The following diagram shows this sequence:

```mermaid
sequenceDiagram
    participant S as SMTP sender
    participant A as Node A
    participant C as Coordinator
    participant B as Node B
    participant I as IMAP client
    I->>B: IDLE
    S->>A: Message for the account
    Note over A: Delivers the message to the mailbox
    A->>C: State change for the account
    C->>B: State change for the account
    B->>I: IDLE response
```

## Notifications

The coordinator carries the following kinds of notification:

- State changes of accounts, which drive IMAP IDLE responses, JMAP event streams and push notifications, and calendar alerts.
- Cache invalidations, sent when an account, a domain, a role, a DKIM key or another cached object changes, so that every node discards its stale copy.
- Configuration changes, including the reload requested by the `ReloadSettings` action, newly blocked IP addresses, renewed ACME certificates and retrained spam classifier models.
- Signals that wake the other nodes when new work is queued: outbound messages, tasks and items to index.
- Pause and resume of the outbound mail queue.

All messages are published under the topic `stwt.agora`, whatever the coordinator. The topic name is fixed, so other applications that share the coordinator must not use it.

## Coordinator outages

An unreachable coordinator does not stop the cluster: the nodes continue to serve clients. Notifications that cannot be published are kept in memory, and they are sent when the coordinator is reachable again.

The buffer is kept small while it waits. Repeated changes to the same object are merged. When many cache invalidations accumulate, they are replaced by a single instruction to discard all caches. When the buffer exceeds 65,536 notifications or 8 MiB, the pending state changes and other notifications are dropped, and the other nodes are told to discard all their caches instead, so that no node keeps serving stale data.

A node may also have missed notifications from the others during the outage. When it reconnects to the coordinator, or learns from Keep that it may have missed events, it therefore discards its own caches and checks its outbound mail queue and its task and index queues. It also reloads from the database its settings, TLS certificates, lookup stores, blocked IP addresses, applications and spam classifier model. The reload is local: the other nodes are not asked to reload.

A few changes are not recovered this way. Pausing or resuming the outbound queue is held only in memory, so a node that missed the action keeps its previous queue state until the action is repeated. A change to an account's push subscriptions made on another node during the outage takes effect on this node the next time that account's subscriptions change, or when the node restarts. Clients connected to the node through IMAP IDLE, JMAP push or EventSource are not notified of changes made on other nodes during the outage; they see them at their next synchronisation.

The cost of an outage is therefore limited. For a while, IDLE sessions and push subscribers on other nodes are not notified, and afterwards the caches are rebuilt, but no data is lost. The buffer is held in memory, so the notifications pending on a node that restarts are lost, with the same effect.

## Coordination services

[Coordination mechanism](/docs/cluster/coordination/configuration) describes how to configure the coordinator. It includes a comparison of the options, and the requirement for a shared in-memory store. The following services are available:

- [Stalwart Keep](/docs/cluster/coordination/keep), the recommended choice, which also serves as the in-memory store, either through the in-memory store's connection or through a separate one.
- [Redis](/docs/cluster/coordination/redis), including Valkey, Redis Cluster and Redis Sentinel, either through the in-memory store's connection or through a separate one.
- [NATS](/docs/cluster/coordination/nats), a lightweight publish and subscribe messaging system.
- [Apache Kafka or Redpanda](/docs/cluster/coordination/kafka), event streaming platforms, available in custom builds.
- [Eclipse Zenoh](/docs/cluster/coordination/peer-to-peer), a peer-to-peer protocol in which nodes connect to each other directly, available in custom builds.

The coordinator carries only notifications, which are small and short-lived, so the choice rarely depends on throughput. A cluster that runs Keep or Redis for its in-memory store needs no other service.
