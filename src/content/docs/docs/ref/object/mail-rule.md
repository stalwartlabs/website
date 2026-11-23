---
title: "MailRule"
description: "A rule applied to mail delivered to the account: when a message matches its conditions, the rule's actions run."
custom_edit_url: null
---

A rule applied to mail delivered to the account: when a message matches its conditions, the rule's actions run.

This object can be configured from the [WebUI](/docs/management/webui/) under <span data-target="MailRule"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><circle cx="12" cy="12" r="10" /><circle cx="12" cy="10" r="3" /><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" /></svg> Account › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M13 5h8" /><path d="M13 12h8" /><path d="M13 19h8" /><path d="m3 17 2 2 4-4" /><path d="m3 7 2 2 4-4" /></svg> Filters & Auto-Replies › Mail Rules</span>

## Fields


### `name`

> Type: <code>String</code> · required · max length: 255
>
> Name of the rule


### `isEnabled`

> Type: <code>Boolean</code> · default: `true`
>
> Whether the rule runs when mail is delivered


### `position`

> Type: <code>UnsignedInt</code> · default: `0`
>
> Order in which the rule runs; lower runs first


### `conditions`

> Type: [<code>MailRuleConditions</code>](#mailruleconditions) · required
>
> Which messages the rule applies to; a rule without conditions applies to every message


### `actions`

> Type: [<code>MailRuleActions</code>](#mailruleactions) · required
>
> What happens to a matching message; at least one action is required. The order is fixed: keywords are cleared, removed and added, the importance is set, then the message is redirected, replied to, copied, moved, discarded or rejected, and processing stops last.



## JMAP API

The MailRule object is available via the `urn:stalwart:jmap` capability.


### `x:MailRule/get`

This is a standard [`Foo/get`](https://www.rfc-editor.org/rfc/rfc8620#section-5.1) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.1), Section 5.1.


This method requires the `sysMailRuleGet` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:MailRule/get",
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



### `x:MailRule/set`

This is a standard [`Foo/set`](https://www.rfc-editor.org/rfc/rfc8620#section-5.3) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.3), Section 5.3.

Supports the following operations in a single call: create, update, destroy.



#### Create

This operation requires the `sysMailRuleCreate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:MailRule/set",
          {
            "create": {
              "new1": {
                "actions": {
                  "addKeywords": {},
                  "copyTo": {},
                  "moveTo": {},
                  "removeKeywords": {}
                },
                "conditions": {
                  "matchAll": {},
                  "matchAny": {},
                  "matchNone": {}
                },
                "name": "Example"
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

This operation requires the `sysMailRuleUpdate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:MailRule/set",
          {
            "update": {
              "id1": {
                "name": "updated value"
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

This operation requires the `sysMailRuleDestroy` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:MailRule/set",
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




### `x:MailRule/query`

This is a standard [`Foo/query`](https://www.rfc-editor.org/rfc/rfc8620#section-5.5) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.5), Section 5.5.


This method requires the `sysMailRuleQuery` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:MailRule/query",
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
stalwart-cli get MailRule id1
```


### Create

```sh
stalwart-cli create MailRule \
  --field name=Example \
  --field 'conditions={"matchAll":{},"matchAny":{},"matchNone":{}}' \
  --field 'actions={"addKeywords":{},"copyTo":{},"moveTo":{},"removeKeywords":{}}'
```


### Query

```sh
stalwart-cli query MailRule
```


### Update

```sh
stalwart-cli update MailRule id1 --field name='updated value'
```


### Delete

```sh
stalwart-cli delete MailRule --ids id1
```



## Nested types


### MailRuleConditions

The tests of a rule: all of matchAll, at least one of matchAny unless it is empty, and none of matchNone



#### `matchAll`

> Type: <code>List&lt;</code>[<code>MailRuleCondition</code>](#mailrulecondition)<code>&gt;</code> · max items: 32
>
> Tests that must all match


#### `matchAny`

> Type: <code>List&lt;</code>[<code>MailRuleCondition</code>](#mailrulecondition)<code>&gt;</code> · max items: 32
>
> Tests of which at least one must match; ignored when empty


#### `matchNone`

> Type: <code>List&lt;</code>[<code>MailRuleCondition</code>](#mailrulecondition)<code>&gt;</code> · max items: 32
>
> Tests of which none may match





### MailRuleCondition

A test applied to a delivered message


- **`From`**: Sender address (From). Carries the fields of [`MailRuleAddressTest`](#mailruleaddresstest).
- **`To`**: To address. Carries the fields of [`MailRuleAddressTest`](#mailruleaddresstest).
- **`Cc`**: Cc address. Carries the fields of [`MailRuleAddressTest`](#mailruleaddresstest).
- **`ToOrCc`**: To or Cc address. Carries the fields of [`MailRuleAddressTest`](#mailruleaddresstest).
- **`SentToMe`**: Addressed to the account itself. Carries the fields of [`MailRuleSentToMe`](#mailrulesenttome).
- **`Subject`**: Subject. Carries the fields of [`MailRuleTextTest`](#mailruletexttest).
- **`Body`**: Body text. Carries the fields of [`MailRuleTextTest`](#mailruletexttest).
- **`Header`**: Any header. Carries the fields of [`MailRuleHeaderTest`](#mailruleheadertest).
- **`SizeOver`**: Larger than a size. Carries the fields of [`MailRuleSize`](#mailrulesize).
- **`SizeUnder`**: Smaller than a size. Carries the fields of [`MailRuleSize`](#mailrulesize).
- **`HasAttachment`**: Has attachments. No additional fields.
- **`Importance`**: Importance. Carries the fields of [`MailRuleImportance`](#mailruleimportance).
- **`Sensitivity`**: Sensitivity. Carries the fields of [`MailRuleSensitivity`](#mailrulesensitivity).
- **`MessageType`**: Message type. Carries the fields of [`MailRuleMessageType`](#mailrulemessagetype).
- **`HeaderExists`**: Header is present. Carries the fields of [`MailRuleHeaderName`](#mailruleheadername).
- **`AttachmentName`**: Attachment file name. Carries the fields of [`MailRuleTextTest`](#mailruletexttest).
- **`AttachmentType`**: Attachment media type. Carries the fields of [`MailRuleTextTest`](#mailruletexttest).
- **`MailingList`**: Sent by a mailing list. No additional fields.
- **`RecipientAddress`**: Delivered to address (envelope recipient). Carries the fields of [`MailRuleAddressTest`](#mailruleaddresstest).
- **`RecipientDetail`**: Plus-address detail of the envelope recipient. Carries the fields of [`MailRuleTextTest`](#mailruletexttest).
- **`SpamScore`**: Spam score at or above a threshold (50 or more is spam). Carries the fields of [`MailRuleSpamScore`](#mailrulespamscore).
- **`SubjectOrBody`**: Subject or body text. Carries the fields of [`MailRuleTextTest`](#mailruletexttest).
- **`ReceivedAfter`**: Received on or after a date. Carries the fields of [`MailRuleDate`](#mailruledate).
- **`ReceivedBefore`**: Received on or before a date. Carries the fields of [`MailRuleDate`](#mailruledate).
- **`Schedule`**: Received within weekly time slots. Carries the fields of [`MailRuleSchedule`](#mailruleschedule).
- **`PrivateEvent`**: Calendar event is private. No additional fields.
- **`Keyword`**: Has any of the keywords. Carries the fields of [`MailRuleKeywordTest`](#mailrulekeywordtest).
- **`AnyKeyword`**: Has any keyword. No additional fields.
- **`Flagged`**: Is flagged. No additional fields.
- **`IsAway`**: The vacation response is in effect. No additional fields.




### MailRuleAddressTest

Compares an address field with a list of values



#### `operator`

> Type: [<code>MailRuleAddressOperator</code>](#mailruleaddressoperator) · default: `"is"`
>
> How the addresses are compared


#### `values`

> Type: <code>Set&lt;String&gt;</code> · min items: 1 · max items: 64
>
> Values compared with the addresses; the test matches when any value matches





### MailRuleSentToMe

How the message is addressed to the account



#### `placement`

> Type: [<code>MailRuleSentToMePlacement</code>](#mailrulesenttomeplacement) · default: `"toOrCc"`
>
> Where the account's address appears





### MailRuleTextTest

Compares a text field with a list of values



#### `operator`

> Type: [<code>MailRuleTextOperator</code>](#mailruletextoperator) · default: `"contains"`
>
> How the text is compared


#### `values`

> Type: <code>Set&lt;String&gt;</code> · min items: 1 · max items: 64 · max length: 255
>
> Values compared with the text; the test matches when any value matches





### MailRuleHeaderTest

Compares a named header with a list of values



#### `header`

> Type: <code>String</code> · required · max length: 255
>
> Header name


#### `operator`

> Type: [<code>MailRuleTextOperator</code>](#mailruletextoperator) · default: `"contains"`
>
> How the header is compared


#### `values`

> Type: <code>Set&lt;String&gt;</code> · min items: 1 · max items: 64 · max length: 255
>
> Values compared with the header; the test matches when any value matches





### MailRuleSize

A message size limit



#### `kilobytes`

> Type: <code>UnsignedInt</code> · default: `100` · min: 1
>
> Size in kilobytes





### MailRuleImportance

Importance of the message



#### `level`

> Type: [<code>MailRuleImportanceLevel</code>](#mailruleimportancelevel) · default: `"high"`
>
> Importance level





### MailRuleSensitivity

Sensitivity of the message



#### `level`

> Type: [<code>MailRuleSensitivityLevel</code>](#mailrulesensitivitylevel) · default: `"confidential"`
>
> Sensitivity level





### MailRuleMessageType

Type of the message



#### `kind`

> Type: [<code>MailRuleMessageKind</code>](#mailrulemessagekind) · default: `"meetingRequest"`
>
> Message type





### MailRuleHeaderName

A named header



#### `header`

> Type: <code>String</code> · required · max length: 255
>
> Header name





### MailRuleSpamScore

A spam score threshold



#### `percent`

> Type: <code>UnsignedInt</code> · default: `50` · min: 1 · max: 100
>
> Spam score on a scale of 0 to 100; the test matches at or above it





### MailRuleDate

A point in time



#### `date`

> Type: <code>UTCDateTime</code> · required
>
> Date and time, in UTC





### MailRuleSchedule

Weekly time slots in a time zone; the condition matches when the message arrives within any of them



#### `slots`

> Type: <code>List&lt;</code>[<code>WorkingHoursSlot</code>](#workinghoursslot)<code>&gt;</code> · min items: 1 · max items: 14
>
> Days and times of the week; an end earlier than the start spans midnight into the next day


#### `timeZone`

> Type: [<code>TimeZone</code>](/docs/ref/enum/time-zone)<code>?</code>
>
> Time zone of the slots. When empty, the account time zone at the time the rules were last saved is used.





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





### MailRuleKeywordTest

Keywords tested on the message



#### `keywords`

> Type: <code>Set&lt;String&gt;</code> · min items: 1 · max items: 64
>
> Keywords (IMAP flags) set by an earlier rule or listed in the Keywords header; the test matches when any of them is present





### MailRuleActions

What a rule does to a matching message; each action is given at most once



#### `addKeywords`

> Type: <code>Set&lt;String&gt;</code> · max items: 128
>
> Keywords added to the message; $seen marks it as read, $flagged flags it and $notjunk keeps it out of Junk


#### `removeKeywords`

> Type: <code>Set&lt;String&gt;</code> · max items: 128
>
> Keywords removed from the message, before addKeywords is applied; $flagged clears the flag


#### `clearKeywords`

> Type: <code>Boolean</code> · default: `false`
>
> Whether the keywords added by earlier rules are removed first


#### `setImportance`

> Type: [<code>MailRuleImportanceLevel</code>](#mailruleimportancelevel)<code>?</code>
>
> Importance the message is given


#### `redirect`

> Type: [<code>MailRuleRedirect</code>](#mailruleredirect)<code>?</code>
>
> Other addresses the message is redirected to


#### `reply`

> Type: [<code>MailRuleReply</code>](#mailrulereply)<code>?</code>
>
> Template the sender is answered with


#### `copyTo`

> Type: <code>Set&lt;Id&gt;</code> · max items: 16
>
> Mailboxes the message is copied to; the rule keeps working when a mailbox is renamed


#### `moveTo`

> Type: <code>Set&lt;Id&gt;</code> · max items: 16
>
> Mailboxes the message is moved to; moving to Junk also marks it as spam. The rule keeps working when a mailbox is renamed


#### `discard`

> Type: <code>Boolean</code> · default: `false`
>
> Whether the message is deleted permanently


#### `reject`

> Type: [<code>MailRuleReject</code>](#mailrulereject)<code>?</code>
>
> Rejection returned to the sender when their return path is verified, otherwise the message is discarded silently; only alone, and it always stops processing


#### `stopProcessing`

> Type: <code>Boolean</code> · default: `false`
>
> Whether later rules are skipped after this rule matches





### MailRuleRedirect

Redirect target of a rule action



#### `addresses`

> Type: <code>Set&lt;EmailAddress&gt;</code> · min items: 1 · max items: 64
>
> Addresses the message is redirected to


#### `keepCopy`

> Type: <code>Boolean</code> · default: `true`
>
> Whether a copy is also delivered to the account





### MailRuleReply

Automatic reply sent to the sender of a matching message



#### `subject`

> Type: <code>String?</code> · max length: 255
>
> Subject of the reply; when empty, the original subject with a prefix is used


#### `textBody`

> Type: <code>Text</code> · required · max length: 2048
>
> Plain text body of the reply


#### `htmlBody`

> Type: <code>Html?</code> · max length: 2048
>
> HTML body of the reply


#### `days`

> Type: <code>UnsignedInt</code> · default: `7` · max: 365
>
> Minimum number of days between two replies to the same sender; 0 replies to every message





### MailRuleReject

Rejection returned to the sender of a matching message



#### `reason`

> Type: <code>String</code> · required · max length: 1024
>
> Text returned to the sender





## Enums


### MailRuleAddressOperator



| Value | Label |
|---|---|
| `is` | Is exactly the address |
| `contains` | Contains |
| `domain` | Is in the domain |
| `matches` | Matches a wildcard pattern |


### MailRuleSentToMePlacement



| Value | Label |
|---|---|
| `to` | In To |
| `cc` | In Cc |
| `toOrCc` | In To or Cc |
| `notTo` | Not in To |
| `onlyTo` | The account is the only recipient |


### MailRuleTextOperator



| Value | Label |
|---|---|
| `contains` | Contains |
| `is` | Is exactly |
| `matches` | Matches a wildcard pattern |


### MailRuleImportanceLevel



| Value | Label |
|---|---|
| `low` | Low |
| `normal` | Normal |
| `high` | High |


### MailRuleSensitivityLevel



| Value | Label |
|---|---|
| `normal` | Normal |
| `personal` | Personal |
| `private` | Private |
| `confidential` | Confidential |


### MailRuleMessageKind



| Value | Label |
|---|---|
| `meetingRequest` | Meeting request |
| `meetingResponse` | Meeting response |
| `meetingCancellation` | Meeting cancellation |
| `nonDeliveryReport` | Non-delivery report |
| `readReceipt` | Read receipt |
| `automaticReply` | Automatic reply |
| `signed` | Signed |
| `encrypted` | Encrypted |
| `automaticForward` | Automatically forwarded |
| `voicemail` | Voicemail |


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


