---
title: "CalendarSettings"
description: "Calendar preferences of an account, such as the working hours published in free/busy answers and as the CalDAV calendar availability."
custom_edit_url: null
---

Calendar preferences of an account, such as the working hours published in free/busy answers and as the CalDAV calendar availability.

This object can be configured from the [WebUI](/docs/management/webui/) under <span data-target="CalendarSettings"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><circle cx="12" cy="12" r="10" /><circle cx="12" cy="10" r="3" /><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" /></svg> Account › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M8 2v4" /><path d="M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" /></svg> Calendars › Settings</span>

## Fields


### `workingHours`

> Type: [<code>WorkingHours</code>](#workinghours) · default: `{}`
>
> Weekly working hours; time outside them is shown as unavailable in free/busy answers



## JMAP API

The CalendarSettings singleton is available via the `urn:stalwart:jmap` capability.


### `x:CalendarSettings/get`

This is a standard [`Foo/get`](https://www.rfc-editor.org/rfc/rfc8620#section-5.1) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.1), Section 5.1.

For singletons, the `ids` argument should be the literal `singleton` (or `null` to return the single instance).


This method requires the `sysCalendarSettingsGet` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:CalendarSettings/get",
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



### `x:CalendarSettings/set`

This is a standard [`Foo/set`](https://www.rfc-editor.org/rfc/rfc8620#section-5.3) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.3), Section 5.3.

For singletons, only the `update` argument with id `singleton` is accepted; `create` and `destroy` arguments are rejected.


This method requires the `sysCalendarSettingsUpdate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:CalendarSettings/set",
          {
            "update": {
              "singleton": {
                "workingHours": {}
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
stalwart-cli get CalendarSettings
```


### Update

```sh
stalwart-cli update CalendarSettings --field workingHours='{}'
```



## Nested types


### WorkingHours

Weekly working hours of an account, published in free/busy answers and as the CalDAV calendar availability.



#### `enable`

> Type: <code>Boolean</code> · default: `false`
>
> Whether the time outside the working hours is shown as unavailable


#### `timeZone`

> Type: [<code>TimeZone</code>](/docs/ref/enum/time-zone)<code>?</code>
>
> Time zone of the hours below. When empty, the account time zone is used.


#### `slots`

> Type: <code>List&lt;</code>[<code>WorkingHoursSlot</code>](#workinghoursslot)<code>&gt;</code> · max items: 14
>
> Recurring weekly working intervals; split days are two entries





### WorkingHoursSlot

A working interval on one or more days of the week.



#### `days`

> Type: <code>Set&lt;</code>[<code>Weekday</code>](#weekday)<code>&gt;</code> · min items: 1 · max items: 7
>
> Days of the week the interval applies to


#### `start`

> Type: <code>LocalTime</code> · default: `"09:00"`
>
> Start of the interval


#### `end`

> Type: <code>LocalTime</code> · default: `"17:00"`
>
> End of the interval; 24:00 is the end of the day





## Enums


### Weekday



| Value | Label |
|---|---|
| `monday` | Monday |
| `tuesday` | Tuesday |
| `wednesday` | Wednesday |
| `thursday` | Thursday |
| `friday` | Friday |
| `saturday` | Saturday |
| `sunday` | Sunday |


