---
title: "Branding"
description: "Server-wide branding of the login, RSVP and other public pages and of the emails the server sends. Tenants and domains can override each field unless it is locked."
custom_edit_url: null
---

Server-wide branding of the login, RSVP and other public pages and of the emails the server sends. Tenants and domains can override each field unless it is locked.

This object can be configured from the [WebUI](/docs/management/webui/) under <span data-target="Branding"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" /><circle cx="13.5" cy="6.5" r=".5" fill="currentColor" /><circle cx="17.5" cy="10.5" r=".5" fill="currentColor" /><circle cx="6.5" cy="12.5" r=".5" fill="currentColor" /><circle cx="8.5" cy="7.5" r=".5" fill="currentColor" /></svg> Branding</span>

## Fields


### `fieldAccess`

> Type: <code>Map&lt;</code>[<code>BrandField</code>](#brandfield)<code>, </code>[<code>BrandFieldAccess</code>](#brandfieldaccess)<code>&gt;</code> · [enterprise](/docs/server/enterprise)
>
> Who below this level may change each field. A field without an entry keeps the access set above, or at server level can be changed by tenant and domain administrators. A level cannot change the access of a field locked above it.


### `displayName`

> Type: <code>String?</code> · [enterprise](/docs/server/enterprise) · max length: 64
>
> Name shown in the brand bar, page titles and as the sender name of system emails


### `logo`

> Type: <code>String? (image: URL or data URI)</code> · [enterprise](/docs/server/enterprise) · max length: 350000
>
> URL or base64-encoded logo for light backgrounds (PNG, JPEG, WebP or SVG, up to 256 KB)


### `logoDark`

> Type: <code>String? (image: URL or data URI)</code> · [enterprise](/docs/server/enterprise) · max length: 350000
>
> URL or base64-encoded logo for dark backgrounds. When empty, the light logo is used.


### `icon`

> Type: <code>String? (image: URL or data URI)</code> · [enterprise](/docs/server/enterprise) · max length: 90000
>
> URL or base64-encoded square PNG used as the favicon and as the logo in emails, at least 128x128 pixels and up to 64 KB. When empty, it is derived from the logo on pages and the built-in icon is used in emails.


### `accentColor`

> Type: <code>Color?</code> · [enterprise](/docs/server/enterprise)
>
> Accent colour of buttons, links and highlights in light mode and in emails. Text on it is black or white, whichever has the higher contrast.


### `accentColorDark`

> Type: <code>Color?</code> · [enterprise](/docs/server/enterprise)
>
> Accent colour in dark mode. When empty, a lighter shade of the light accent is used.


### `font`

> Type: [<code>BrandFont</code>](#brandfont)<code>?</code> · [enterprise](/docs/server/enterprise)
>
> Typeface of the public pages. Emails always use the system typeface.


### `corners`

> Type: [<code>BrandCorners</code>](#brandcorners)<code>?</code> · [enterprise](/docs/server/enterprise)
>
> Corner style of buttons, inputs and cards


### `colorScheme`

> Type: [<code>BrandColorScheme</code>](#brandcolorscheme)<code>?</code> · [enterprise](/docs/server/enterprise)
>
> Colour scheme of the public pages before the visitor picks one


### `footerText`

> Type: <code>String?</code> · max length: 280
>
> Short text shown in the footer of public pages and emails, such as the company name and registration number


### `links`

> Type: <code>List&lt;</code>[<code>PublicLink</code>](#publiclink)<code>&gt;</code> · max items: 20
>
> Links shown in the footer and about page of public pages and in email footers, such as the privacy notice, imprint, terms or support. When empty, the links of the level above are used.


### `cookieNotice`

> Type: <code>Text?</code> · max length: 2000
>
> Cookie notice shown on the first visit to a public page


### `hidePoweredBy`

> Type: <code>Boolean?</code> · [enterprise](/docs/server/enterprise)
>
> Hide the Powered by Stalwart footer


### `translations`

> Type: <code>Map&lt;</code>[<code>Locale</code>](/docs/ref/enum/locale)<code>, </code>[<code>BrandText</code>](#brandtext)<code>&gt;</code> · max items: 20
>
> Display name, footer text and cookie notice in other languages. Visitors and email recipients get the translation of their language, then of another region of it, then the fields above. Each translated field follows the access of its field.



## JMAP API

The Branding singleton is available via the `urn:stalwart:jmap` capability.


### `x:Branding/get`

This is a standard [`Foo/get`](https://www.rfc-editor.org/rfc/rfc8620#section-5.1) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.1), Section 5.1.

For singletons, the `ids` argument should be the literal `singleton` (or `null` to return the single instance).


This method requires the `sysBrandingGet` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Branding/get",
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



### `x:Branding/set`

This is a standard [`Foo/set`](https://www.rfc-editor.org/rfc/rfc8620#section-5.3) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.3), Section 5.3.

For singletons, only the `update` argument with id `singleton` is accepted; `create` and `destroy` arguments are rejected.


This method requires the `sysBrandingUpdate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Branding/set",
          {
            "update": {
              "singleton": {
                "displayName": "updated value"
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
stalwart-cli get Branding
```


### Update

```sh
stalwart-cli update Branding --field displayName='updated value'
```



## Nested types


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


