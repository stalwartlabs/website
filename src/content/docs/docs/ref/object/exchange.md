---
title: "Exchange"
description: "Configures the Exchange protocols: Exchange Web Services (EWS), Exchange ActiveSync (EAS), MAPI over HTTP and Exchange Autodiscover."
custom_edit_url: null
---

Configures the Exchange protocols: Exchange Web Services (EWS), Exchange ActiveSync (EAS), MAPI over HTTP and Exchange Autodiscover.

This object can be configured from the [WebUI](/docs/management/webui/) under <span data-target="Exchange"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M17 19a1 1 0 0 1-1-1v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1z" /><path d="M17 21v-2" /><path d="M19 14V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V10" /><path d="M21 21v-2" /><path d="M3 5V3" /><path d="M4 10a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2z" /><path d="M7 5V3" /></svg> Network › Exchange</span>

## Fields


##### `enable`

> Type: <code>Boolean</code> · default: `false`
>
> Whether the Exchange protocol endpoints and Exchange Autodiscover are served


##### `ewsVersion`

> Type: [<code>EwsVersion</code>](#ewsversion) · default: `"exchange2016"`
>
> Exchange Web Services version advertised to clients in the server version information


##### `maxRequestSize`

> Type: <code>Size</code> · default: `52428800`
>
> Maximum size of an Exchange request that the server will accept


##### `maxDevices`

> Type: <code>UnsignedInt</code> · default: `16` · min: 1 · max: 1024
>
> Maximum number of Exchange ActiveSync devices an account may register


##### `maxHeartbeat`

> Type: <code>Duration</code> · default: `3540000` · min: 60000 · max: 3540000
>
> Longest time a client may wait for changes in a single request: the Exchange ActiveSync Ping and Sync heartbeat, the EWS streaming subscription connection and the MAPI over HTTP NotificationWait (which never waits longer than 5 minutes)


##### `maxObjectSize`

> Type: <code>Size</code> · default: `262144` · min: 1024
>
> Maximum size of the Exchange-only properties stored for a single object, such as extended properties set by Outlook



## JMAP API

The Exchange singleton is available via the `urn:stalwart:jmap` capability.


### `x:Exchange/get`

This is a standard [`Foo/get`](https://www.rfc-editor.org/rfc/rfc8620#section-5.1) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.1), Section 5.1.

For singletons, the `ids` argument should be the literal `singleton` (or `null` to return the single instance).


This method requires the `sysExchangeGet` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Exchange/get",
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



### `x:Exchange/set`

This is a standard [`Foo/set`](https://www.rfc-editor.org/rfc/rfc8620#section-5.3) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.3), Section 5.3.

For singletons, only the `update` argument with id `singleton` is accepted; `create` and `destroy` arguments are rejected.


This method requires the `sysExchangeUpdate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Exchange/set",
          {
            "update": {
              "singleton": {
                "enable": false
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
stalwart-cli get Exchange
```


### Update

```sh
stalwart-cli update Exchange --field enable=false
```



## Enums


### EwsVersion



| Value | Label |
|---|---|
| `exchange2010Sp2` | Exchange 2010 SP2 |
| `exchange2013` | Exchange 2013 |
| `exchange2013Sp1` | Exchange 2013 SP1 |
| `exchange2016` | Exchange 2016 |


