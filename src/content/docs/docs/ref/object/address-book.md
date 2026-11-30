---
title: "AddressBook"
description: "Configures address book and contact storage settings."
custom_edit_url: null
---

Configures address book and contact storage settings.

This object can be configured from the [WebUI](/docs/management/webui/) under <span data-target="AddressBook"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M8 2v4" /><path d="M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" /></svg> Calendar & Contacts › Address Book</span>

## Fields


### `defaultDisplayName`

> Type: <code>String?</code> · default: `"Stalwart Address Book ({account})"`
>
> Specifies the display name of the default address book created for a new account; {account} is replaced with the account name


### `defaultHrefName`

> Type: <code>String?</code> · default: `"default"`
>
> Specifies the default href name for a contact when it is created


### `maxVCardSize`

> Type: <code>Size</code> · default: `524288`
>
> Specifies the maximum size of a vCard file that can be uploaded to the server


### `maxAddressBooks`

> Type: <code>UnsignedInt?</code> · default: `250` · min: 1
>
> The default maximum number of address books a user can create


### `maxContacts`

> Type: <code>UnsignedInt?</code> · min: 1
>
> The default maximum number of contact cards a user can create


### `vCardVersion`

> Type: [<code>VCardVersion</code>](#vcardversion) · default: `"v4"`
>
> vCard version used when serializing contact cards for clients that do not request a specific version


### `maxAddressBooksPerCard`

> Type: <code>UnsignedInt</code> · default: `10` · min: 1
>
> Maximum number of address books a single contact card can belong to


### `maxMediaSize`

> Type: <code>Size</code> · default: `2097152`
>
> Maximum total size of the media (photos, logos, sounds and keys) embedded in a single contact card



## JMAP API

The AddressBook singleton is available via the `urn:stalwart:jmap` capability.


### `x:AddressBook/get`

This is a standard [`Foo/get`](https://www.rfc-editor.org/rfc/rfc8620#section-5.1) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.1), Section 5.1.

For singletons, the `ids` argument should be the literal `singleton` (or `null` to return the single instance).


This method requires the `sysAddressBookGet` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:AddressBook/get",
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



### `x:AddressBook/set`

This is a standard [`Foo/set`](https://www.rfc-editor.org/rfc/rfc8620#section-5.3) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.3), Section 5.3.

For singletons, only the `update` argument with id `singleton` is accepted; `create` and `destroy` arguments are rejected.


This method requires the `sysAddressBookUpdate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:AddressBook/set",
          {
            "update": {
              "singleton": {
                "defaultDisplayName": "updated value"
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
stalwart-cli get AddressBook
```


### Update

```sh
stalwart-cli update AddressBook --field defaultDisplayName='updated value'
```



## Enums


### VCardVersion



| Value | Label |
|---|---|
| `v4` | vCard 4.0 |
| `v3` | vCard 3.0 |


