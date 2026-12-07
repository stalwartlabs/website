---
title: "Domain"
description: "Defines an email domain and its DNS, DKIM, and TLS certificate settings."
custom_edit_url: null
---

Defines an email domain and its DNS, DKIM, and TLS certificate settings.

This object can be configured from the [WebUI](/docs/management/webui/) under <span data-target="Domain"><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><rect width="20" height="14" x="2" y="3" rx="2" /><line x1="8" x2="16" y1="21" y2="21" /><line x1="12" x2="12" y1="17" y2="21" /></svg> Management › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg> Domains › Domains</span>

## Fields


### `name`

> Type: <code>DomainName</code> · required
>
> Domain name


### `aliases`

> Type: <code>Set&lt;DomainName&gt;</code>
>
> List of additional domain names that are aliases of this domain


### `enable`

> Type: <code>Boolean</code> · default: `true`
>
> Whether this domain is enabled


### `createdAt`

> Type: <code>UTCDateTime</code> · read-only · server-set
>
> Creation date of the domain


### `description`

> Type: <code>String?</code>
>
> Description of the domain


### `certificateManagement`

> Type: [<code>CertificateManagement</code>](#certificatemanagement) · default: `{"@type":"Manual"}`
>
> Whether TLS certificates for this domain are managed manually or automatically by an ACME provider


### `dkimManagement`

> Type: [<code>DkimManagement</code>](#dkimmanagement) · default: `{"@type":"Automatic"}`
>
> Whether DKIM keys for this domain are managed manually or automatically by the server


### `dnsManagement`

> Type: [<code>DnsManagement</code>](#dnsmanagement) · default: `{"@type":"Manual"}`
>
> Whether DNS records for this domain are managed manually or automatically by a DNS provider


### `dnsZoneFile`

> Type: <code>Text</code> · server-set
>
> Current DNS zone data for the domain


### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this domain belongs to


### `directoryId`

> Type: <code>Id&lt;</code>[<code>Directory</code>](/docs/ref/object/directory)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the directory where accounts for this domain are stored, or null to use the internal directory


### `catchAllAddress`

> Type: <code>EmailAddress?</code>
>
> Catch-all email address that receives messages addressed to unknown local recipients


### `subAddressing`

> Type: [<code>SubAddressing</code>](#subaddressing) · default: `{"@type":"Enabled"}`
>
> Whether sub-addressing (plus addressing) is enabled for the domain


### `allowRelaying`

> Type: <code>Boolean</code> · default: `false`
>
> Whether to allow relaying for non-local recipients, useful in split delivery scenarios


### `reportAddressUri`

> Type: <code>String?</code> · default: `"mailto:postmaster"`
>
> Email address to receive DMARC, TLS-RPT and CAA reports for this domain, or null to not receive reports


### `allowScimProvisioning`

> Type: <code>Boolean</code> · [enterprise](/docs/server/enterprise) · default: `false`
>
> Whether external SCIM clients may provision accounts in this domain. When enabled, SCIM becomes authoritative for accounts in this domain and just-in-time directory provisioning no longer modifies them


### `branding`

> Type: [<code>Brand</code>](#brand) · default: `{}`
>
> Branding of this domain's login and public pages and of the emails of its accounts; empty fields use the tenant and server branding



## JMAP API

The Domain object is available via the `urn:stalwart:jmap` capability.


### `x:Domain/get`

This is a standard [`Foo/get`](https://www.rfc-editor.org/rfc/rfc8620#section-5.1) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.1), Section 5.1.


This method requires the `sysDomainGet` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Domain/get",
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



### `x:Domain/set`

This is a standard [`Foo/set`](https://www.rfc-editor.org/rfc/rfc8620#section-5.3) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.3), Section 5.3.

Supports the following operations in a single call: create, update, destroy.



#### Create

This operation requires the `sysDomainCreate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Domain/set",
          {
            "create": {
              "new1": {
                "aliases": {},
                "certificateManagement": {
                  "@type": "Manual"
                },
                "dnsManagement": {
                  "@type": "Manual"
                },
                "name": "example.com",
                "subAddressing": {
                  "@type": "Enabled"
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

This operation requires the `sysDomainUpdate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Domain/set",
          {
            "update": {
              "id1": {
                "description": "updated value"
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

This operation requires the `sysDomainDestroy` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Domain/set",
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




### `x:Domain/query`

This is a standard [`Foo/query`](https://www.rfc-editor.org/rfc/rfc8620#section-5.5) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.5), Section 5.5.


This method requires the `sysDomainQuery` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Domain/query",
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




The `x:Domain/query` `filter` argument accepts the following conditions (combinable with `AnyOf` / `AllOf` / `Not` per RFC 8620):

| Condition | Kind |
|---|---|
| `text` | text |
| `name` | text |
| `memberTenantId` | id of Tenant |

## CLI

`stalwart-cli` wraps the same JMAP calls. See the [CLI reference](/docs/management/cli/) for installation, authentication, and general usage.


### Fetch

```sh
stalwart-cli get Domain id1
```


### Create

```sh
stalwart-cli create Domain \
  --field name=example.com \
  --field 'aliases={}' \
  --field 'certificateManagement={"@type":"Manual"}' \
  --field 'dnsManagement={"@type":"Manual"}' \
  --field 'subAddressing={"@type":"Enabled"}'
```


### Query

```sh
stalwart-cli query Domain
stalwart-cli query Domain --where text=example
```


### Update

```sh
stalwart-cli update Domain id1 --field description='updated value'
```


### Delete

```sh
stalwart-cli delete Domain --ids id1
```



## Nested types


### CertificateManagement

Defines how TLS certificates for the domain are managed.


- **`Manual`**: Manual TLS certificate management. No additional fields.
- **`Automatic`**: ACME TLS certificate management. Carries the fields of [`CertificateManagementProperties`](#certificatemanagementproperties).




### CertificateManagementProperties

Automatic TLS certificate management settings using an ACME provider.



#### `acmeProviderId`

> Type: <code>Id&lt;</code>[<code>AcmeProvider</code>](/docs/ref/object/acme-provider)<code>&gt;</code> · required
>
> Identifier for the ACME provider managing certificates for this domain


#### `subjectAlternativeNames`

> Type: <code>Set&lt;String&gt;</code>
>
> Hostnames to include in the certificate as Subject Alternative Names (SANs), replacing the default names.
> Enter hostnames only (e.g. `mta-sts`, `autoconfig`), the domain is appended automatically.
> Entries containing a dot are used as written.
> To include the apex domain, enter it in full (e.g. `example.org`).
> Leave empty to use the default names: the domain and a wildcard with DNS-01, otherwise the names Stalwart serves under the domain.





### DkimManagement

Defines how DKIM keys for the domain are managed.


- **`Automatic`**: Automatic DKIM management. Carries the fields of [`DkimManagementProperties`](#dkimmanagementproperties).
- **`Manual`**: Manual DKIM management. No additional fields.




### DkimManagementProperties

Automatic DKIM key generation and rotation settings.



#### `algorithms`

> Type: <code>Set&lt;</code>[<code>DkimSignatureType</code>](#dkimsignaturetype)<code>&gt;</code> · default: `{"Dkim1Ed25519Sha256":true,"Dkim1RsaSha256":true}`
>
> List of signing algorithms to use when generating new DKIM keys


#### `selectorTemplate`

> Type: <code>String</code> · default: `"v{version}-{algorithm}-{date-%Y%m%d}"`
>
> Template for generating DKIM selectors during key rotation. Supported variables:
> - `{algorithm}`: signing algorithm in lowercase (`rsa`, `ed25519`, `mldsa44`)
> - `{hash}`: hash algorithm (`sha256`, or `none` for ML-DSA-44)
> - `{version}`: DKIM version number (`1`, `2`)
> - `{date-<fmt>}`: current UTC date formatted with strftime specifiers (e.g. `{date-%Y%m%d}`)
> - `{epoch}`: current UTC unix timestamp
> - `{random}`: random 8-character alphanumeric string


#### `rsaKeySize`

> Type: [<code>DkimRsaKeySize</code>](#dkimrsakeysize) · default: `"rsa2048"`
>
> Size of the RSA keys generated for the RSA signing algorithms. New sizes apply to keys created from then on, at the next rotation or when an RSA algorithm is added


#### `rotateAfter`

> Type: <code>Duration</code> · default: `7776000000`
>
> How often to rotate DKIM keys. Requires automatic DNS management to be enabled for the domain.


#### `retireAfter`

> Type: <code>Duration</code> · default: `604800000`
>
> How long to keep the old key's DNS record published after rotation before removing it. Requires automatic DNS management.


#### `deleteAfter`

> Type: <code>Duration</code> · default: `2592000000`
>
> How long to retain old DKIM keys on the server after their DNS record has been removed before deleting them permanently. Requires automatic DNS management.





### DnsManagement

Defines how DNS records for the domain are managed.


- **`Manual`**: Manual DNS management. No additional fields.
- **`Automatic`**: Automatic DNS management. Carries the fields of [`DnsManagementProperties`](#dnsmanagementproperties).




### DnsManagementProperties

Automatic DNS record management settings using a DNS provider.



#### `dnsServerId`

> Type: <code>Id&lt;</code>[<code>DnsServer</code>](/docs/ref/object/dns-server)<code>&gt;</code> · required
>
> Identifier for the DNS server provider managing DNS records for this domain


#### `origin`

> Type: <code>String?</code>
>
> Origin domain used to determine the correct DNS zone for managing records. For example, if the domain is "sub.example.com" and DNS records should be managed in the "example.com" zone, set the origin to "example.com". Leave empty to use the domain name itself as the zone origin.


#### `publishRecords`

> Type: <code>Set&lt;</code>[<code>DnsRecordType</code>](#dnsrecordtype)<code>&gt;</code> · default: `{"autoConfig":true,"autoConfigLegacy":true,"autoDiscover":true,"caa":true,"dkim":true,"dmarc":true,"mtaSts":true,"mx":true,"spf":true,"srv":true,"tlsRpt":true}` · min items: 1
>
> Which DNS record types should be automatically published and kept in sync


#### `allowSubdomainSigning`

> Type: <code>Boolean</code> · default: `true`
>
> Whether DKIM2 signatures made by a subdomain of this domain may make From addresses at this domain authentic. When disabled, this server does not DKIM2-sign messages from this domain with a subdomain, and the DKIM2 domain policy record is published with the strict flag when the dkim2Policy record type is selected. With manual DNS management, the policy record found in DNS decides instead





### SubAddressing

Defines sub-addressing (plus addressing) settings for the domain.


- **`Enabled`**: Enable sub-addressing. No additional fields.
- **`Custom`**: Enable custom sub-addressing. Carries the fields of [`SubAddressingCustom`](#subaddressingcustom).
- **`Disabled`**: Disable sub-addressing. No additional fields.




### SubAddressingCustom

Custom sub-addressing rules for the domain.



#### `customRule`

> Type: [<code>Expression</code>](#expression) · required
>
> Expression that defines custom sub-addressing rules for the domain
>
> Available variables: [`MtaRcptVariable`](/docs/ref/expression/variable/mta-rcpt-variable).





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





### Brand

Branding fields shared by the server, tenant and domain levels. Each empty field uses the value of the level above (domain, then tenant, then server, then the built-in default).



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


### DkimSignatureType



| Value | Label |
|---|---|
| `Dkim1Ed25519Sha256` | DKIM1 (Ed25519 SHA-256) |
| `Dkim1RsaSha256` | DKIM1 (RSA SHA-256) |
| `Dkim2Ed25519Sha256` | DKIM2 (Ed25519 SHA-256) |
| `Dkim2RsaSha256` | DKIM2 (RSA SHA-256) |
| `Dkim2MlDsa44` | DKIM2 (ML-DSA-44) |


### DkimRsaKeySize



| Value | Label |
|---|---|
| `rsa2048` | 2048 bits |
| `rsa3072` | 3072 bits |
| `rsa4096` | 4096 bits |


### DnsRecordType



| Value | Label |
|---|---|
| `dkim` | DKIM public keys |
| `tlsa` | TLSA records |
| `spf` | SPF records |
| `mx` | MX records |
| `dmarc` | DMARC policy |
| `srv` | SRV records |
| `mtaSts` | MTA-STS policy record |
| `tlsRpt` | TLS reporting record |
| `caa` | CAA records |
| `autoConfig` | Autoconfig records |
| `autoConfigLegacy` | Legacy Autoconfig records |
| `autoDiscover` | Microsoft Autodiscover records |
| `dkim2Policy` | DKIM2 domain policy record |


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


## Expression references

The following expression contexts are used by fields on this page:

- [`MtaRcptVariable`](/docs/ref/expression/variable/mta-rcpt-variable) (Variables)

