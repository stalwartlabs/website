---
title: "Tenant"
description: "Defines a tenant for multi-tenant environments with isolated resources and quotas."
custom_edit_url: null
---

Defines a tenant for multi-tenant environments with isolated resources and quotas.

:::note[Enterprise feature]
This object is only available with an [Enterprise license](/docs/server/enterprise).
:::

This object can be configured from the [WebUI](/docs/management/webui/) under <span data-target="Tenant"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><rect width="20" height="14" x="2" y="3" rx="2" /><line x1="8" x2="16" y1="21" y2="21" /><line x1="12" x2="12" y1="17" y2="21" /></svg> Management › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" /></svg> Directory › Tenants</span>

## Fields


### `name`

> Type: <code>String</code> · required
>
> Name of the tenant, unique across the server


### `createdAt`

> Type: <code>UTCDateTime</code> · server-set
>
> Creation date of the tenant


### `roles`

> Type: [<code>Roles</code>](#roles) · default: `{"@type":"Default"}`
>
> Roles assigned to this tenant


### `permissions`

> Type: [<code>Permissions</code>](#permissions) · default: `{"@type":"Inherit"}`
>
> Permissions assigned to this tenant


### `branding`

> Type: [<code>ManagedBrand</code>](#managedbrand) · default: `{}`
>
> Branding of the tenant's login and public pages and of its emails; empty fields use the server branding


### `quotas`

> Type: <code>Map&lt;</code>[<code>TenantStorageQuota</code>](#tenantstoragequota)<code>, UnsignedInt&gt;</code>
>
> Quotas for different object types within this tenant


### `usedDiskQuota`

> Type: <code>Size</code> · server-set
>
> Amount of disk space currently used by this tenant (bytes)



## JMAP API

The Tenant object is available via the `urn:stalwart:jmap` capability.


### `x:Tenant/get`

This is a standard [`Foo/get`](https://www.rfc-editor.org/rfc/rfc8620#section-5.1) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.1), Section 5.1.


This method requires the `sysTenantGet` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Tenant/get",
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



### `x:Tenant/set`

This is a standard [`Foo/set`](https://www.rfc-editor.org/rfc/rfc8620#section-5.3) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.3), Section 5.3.

Supports the following operations in a single call: create, update, destroy.



#### Create

This operation requires the `sysTenantCreate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Tenant/set",
          {
            "create": {
              "new1": {
                "name": "Example",
                "permissions": {
                  "@type": "Inherit"
                },
                "quotas": {},
                "roles": {
                  "@type": "Default"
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

This operation requires the `sysTenantUpdate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Tenant/set",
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

This operation requires the `sysTenantDestroy` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Tenant/set",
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




### `x:Tenant/query`

This is a standard [`Foo/query`](https://www.rfc-editor.org/rfc/rfc8620#section-5.5) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.5), Section 5.5.


This method requires the `sysTenantQuery` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Tenant/query",
          {
            "filter": {
              "text": "example"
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




The `x:Tenant/query` `filter` argument accepts the following conditions (combinable with `AnyOf` / `AllOf` / `Not` per RFC 8620):

| Condition | Kind |
|---|---|
| `text` | text |

## CLI

`stalwart-cli` wraps the same JMAP calls. See the [CLI reference](/docs/management/cli/) for installation, authentication, and general usage.


### Fetch

```sh
stalwart-cli get Tenant id1
```


### Create

```sh
stalwart-cli create Tenant \
  --field name=Example \
  --field 'roles={"@type":"Default"}' \
  --field 'permissions={"@type":"Inherit"}' \
  --field 'quotas={}'
```


### Query

```sh
stalwart-cli query Tenant
stalwart-cli query Tenant --where text=example
```


### Update

```sh
stalwart-cli update Tenant id1 --field name='updated value'
```


### Delete

```sh
stalwart-cli delete Tenant --ids id1
```



## Nested types


### Roles

Role assignment for groups and tenants.


- **`Default`**: Default role. No additional fields.
- **`Custom`**: Custom role. Carries the fields of [`CustomRoles`](#customroles).




### CustomRoles

Custom role assignment with specific role references.



#### `roleIds`

> Type: <code>Set&lt;Id&lt;</code>[<code>Role</code>](/docs/ref/object/role)<code>&gt;&gt;</code>
>
> List of roles assigned to this principal.





### Permissions

Permission assignment mode for accounts, groups, and tenants.


- **`Inherit`**: Inherited permissions. No additional fields.
- **`Merge`**: Permissions are combined with inherited permissions. Carries the fields of [`PermissionsList`](#permissionslist).
- **`Replace`**: Permissions replace all inherited permissions. Carries the fields of [`PermissionsList`](#permissionslist).




### PermissionsList

Explicit permission grants and denials.



#### `enabledPermissions`

> Type: <code>Set&lt;</code>[<code>Permission</code>](/docs/ref/permissions)<code>&gt;</code>
>
> List of permissions that are explicitly enabled.


#### `disabledPermissions`

> Type: <code>Set&lt;</code>[<code>Permission</code>](/docs/ref/permissions)<code>&gt;</code>
>
> List of permissions that are explicitly disabled, even if they would be inherited through other roles or groups. This takes precedence over enabled permissions.





### ManagedBrand

Branding of a level that has levels below it (server or tenant), with the fields those levels may change.



#### `fieldAccess`

> Type: <code>Map&lt;</code>[<code>BrandField</code>](#brandfield)<code>, </code>[<code>BrandFieldAccess</code>](#brandfieldaccess)<code>&gt;</code> · [enterprise](/docs/server/enterprise)
>
> Who below this level may change each field. A field without an entry keeps the access set above, or at server level can be changed by tenant and domain administrators. A level cannot change the access of a field locked above it.


#### `displayName`

> Type: <code>String?</code> · [enterprise](/docs/server/enterprise) · max length: 64
>
> Name shown in the brand bar, page titles and as the sender name of system emails


#### `logo`

> Type: <code>String? (image: URL or data URI)</code> · [enterprise](/docs/server/enterprise) · max length: 350000
>
> URL or base64-encoded logo for light backgrounds (PNG, JPEG, WebP or SVG, up to 256 KB)


#### `logoDark`

> Type: <code>String? (image: URL or data URI)</code> · [enterprise](/docs/server/enterprise) · max length: 350000
>
> URL or base64-encoded logo for dark backgrounds. When empty, the light logo is used.


#### `icon`

> Type: <code>String? (image: URL or data URI)</code> · [enterprise](/docs/server/enterprise) · max length: 90000
>
> URL or base64-encoded square PNG used as the favicon and as the logo in emails, at least 128x128 pixels and up to 64 KB. When empty, it is derived from the logo on pages and the built-in icon is used in emails.


#### `accentColor`

> Type: <code>Color?</code> · [enterprise](/docs/server/enterprise)
>
> Accent colour of buttons, links and highlights in light mode and in emails. Text on it is black or white, whichever has the higher contrast.


#### `accentColorDark`

> Type: <code>Color?</code> · [enterprise](/docs/server/enterprise)
>
> Accent colour in dark mode. When empty, a lighter shade of the light accent is used.


#### `font`

> Type: [<code>BrandFont</code>](#brandfont)<code>?</code> · [enterprise](/docs/server/enterprise)
>
> Typeface of the public pages. Emails always use the system typeface.


#### `corners`

> Type: [<code>BrandCorners</code>](#brandcorners)<code>?</code> · [enterprise](/docs/server/enterprise)
>
> Corner style of buttons, inputs and cards


#### `colorScheme`

> Type: [<code>BrandColorScheme</code>](#brandcolorscheme)<code>?</code> · [enterprise](/docs/server/enterprise)
>
> Colour scheme of the public pages before the visitor picks one


#### `footerText`

> Type: <code>String?</code> · max length: 280
>
> Short text shown in the footer of public pages and emails, such as the company name and registration number


#### `links`

> Type: <code>List&lt;</code>[<code>PublicLink</code>](#publiclink)<code>&gt;</code> · max items: 20
>
> Links shown in the footer and about page of public pages and in email footers, such as the privacy notice, imprint, terms or support. When empty, the links of the level above are used.


#### `cookieNotice`

> Type: <code>Text?</code> · max length: 2000
>
> Cookie notice shown on the first visit to a public page


#### `hidePoweredBy`

> Type: <code>Boolean?</code> · [enterprise](/docs/server/enterprise)
>
> Hide the Powered by Stalwart footer


#### `translations`

> Type: <code>Map&lt;</code>[<code>Locale</code>](/docs/ref/enum/locale)<code>, </code>[<code>BrandText</code>](#brandtext)<code>&gt;</code> · max items: 20
>
> Display name, footer text and cookie notice in other languages. Visitors and email recipients get the translation of their language, then of another region of it, then the fields above. Each translated field follows the access of its field.





### PublicLink

A link shown in the footer and about page of public pages and in email footers, such as the privacy notice, the imprint or support.



#### `kind`

> Type: [<code>PublicLinkKind</code>](#publiclinkkind) · default: `"other"`
>
> What the link points to; decides its default label and where it is shown


#### `label`

> Type: <code>String?</code> · max length: 64
>
> Label shown to visitors. When empty, the default label of the kind is used.


#### `url`

> Type: <code>Uri?</code>
>
> Address of the page. Use mailto: for contact addresses. A link needs an address, a text or both.


#### `text`

> Type: <code>Text?</code> · max length: 20000
>
> Text shown on the public about page instead of, or in addition to, the link


#### `translations`

> Type: <code>Map&lt;</code>[<code>Locale</code>](/docs/ref/enum/locale)<code>, </code>[<code>PublicLinkText</code>](#publiclinktext)<code>&gt;</code> · max items: 20
>
> Label, address and text in other languages, chosen like the brand translations; empty fields use the values above





### PublicLinkText

Label, address and text of a link in one language.



#### `label`

> Type: <code>String?</code> · max length: 64
>
> Label shown to visitors


#### `url`

> Type: <code>Uri?</code>
>
> Address of the page in this language


#### `text`

> Type: <code>Text?</code> · max length: 20000
>
> Text shown on the public about page





### BrandText

Brand texts in one language; empty fields use the untranslated value.



#### `displayName`

> Type: <code>String?</code> · [enterprise](/docs/server/enterprise) · max length: 64
>
> Display name


#### `footerText`

> Type: <code>String?</code> · max length: 280
>
> Footer text


#### `cookieNotice`

> Type: <code>Text?</code> · max length: 2000
>
> Cookie notice





## Enums


### BrandField



| Value | Label |
|---|---|
| `displayName` | Display name |
| `logo` | Logo |
| `logoDark` | Logo (dark) |
| `icon` | Icon |
| `accentColor` | Accent colour |
| `accentColorDark` | Accent colour (dark) |
| `font` | Font |
| `corners` | Corners |
| `colorScheme` | Colour scheme |
| `footerText` | Footer text |
| `links` | Links |
| `cookieNotice` | Cookie notice |
| `hidePoweredBy` | Hide Powered by Stalwart |


### BrandFieldAccess



| Value | Label |
|---|---|
| `admins` | Tenant and domain administrators |
| `locked` | Nobody |


### BrandFont



| Value | Label |
|---|---|
| `system` | System typeface |
| `inter` | Inter |
| `plusJakartaSans` | Plus Jakarta Sans |


### BrandCorners



| Value | Label |
|---|---|
| `rounded` | Rounded |
| `sharp` | Sharp |
| `pill` | Pill |


### BrandColorScheme



| Value | Label |
|---|---|
| `auto` | Follow the device |
| `light` | Light |
| `dark` | Dark |


### PublicLinkKind



| Value | Label |
|---|---|
| `privacy` | Privacy notice |
| `imprint` | Imprint |
| `terms` | Terms of service |
| `accessibility` | Accessibility statement |
| `cookies` | Cookie policy |
| `support` | Support |
| `contact` | Contact |
| `abuse` | Abuse contact |
| `other` | Other |


### TenantStorageQuota



| Value | Label |
|---|---|
| `maxAccounts` | Maximum number of accounts |
| `maxGroups` | Maximum number of groups |
| `maxDomains` | Maximum number of domains |
| `maxMailingLists` | Maximum number of mailing lists |
| `maxRoles` | Maximum number of roles |
| `maxOauthClients` | Maximum number of OAuth clients |
| `maxDkimKeys` | Maximum number of DKIM keys |
| `maxDnsServers` | Maximum number of DNS servers |
| `maxDirectories` | Maximum number of external directories |
| `maxAcmeProviders` | Maximum number of ACME providers |
| `maxDiskQuota` | Maximum disk space allocated (bytes) |


