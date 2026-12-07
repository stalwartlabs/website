---
sidebar_position: 12
title: "Branding"
description: "Present the sign-in, consent and RSVP pages and the calendar emails under an organisation's own name, logo, colours and footer, for the whole server, per tenant or per domain."
---

A server that hosts mail for an organisation, or for several, can present itself under their identity instead of Stalwart's. Branding applies to the pages the server shows to people who are not yet signed in to an application: the sign-in, consent and device authorisation pages, and the RSVP page for calendar invitations. It also applies to the emails the server writes itself, the calendar invitations and the alarm reminders. A brand sets the name and logos these show, their colours and typeface, the text and links of their footer, and a cookie notice, each in several languages if needed.

In a multi-tenant deployment, each tenant and each domain can have its own brand, so that the users of each organisation see their organisation and not the hosting provider. The server operator decides which parts of the brand the levels below may change.

:::tip[Enterprise feature]
The footer text, the links and the cookie notice, with their translations, are available in every edition. The display name, logos, icon, colours, font, corners, colour scheme, hiding the "Powered by Stalwart" mark and field locking are available in the [Enterprise edition](/docs/server/enterprise) of Stalwart.
:::

## Brand levels

A brand can be set at three levels:

- The server brand is the [Branding](/docs/ref/object/branding) singleton. It is found in the WebUI under <!-- breadcrumb:Branding --><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" /><circle cx="13.5" cy="6.5" r=".5" fill="currentColor" /><circle cx="17.5" cy="10.5" r=".5" fill="currentColor" /><circle cx="6.5" cy="12.5" r=".5" fill="currentColor" /><circle cx="8.5" cy="7.5" r=".5" fill="currentColor" /></svg> Branding<!-- /breadcrumb:Branding -->.
- A tenant brand is the [`branding`](/docs/ref/object/tenant#branding) field of a [Tenant](/docs/ref/object/tenant). Tenants are found in the WebUI under <!-- breadcrumb:Tenant --><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><rect width="20" height="14" x="2" y="3" rx="2" /><line x1="8" x2="16" y1="21" y2="21" /><line x1="12" x2="12" y1="17" y2="21" /></svg> Management › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" /></svg> Directory › Tenants<!-- /breadcrumb:Tenant -->.
- A domain brand is the [`branding`](/docs/ref/object/domain#branding) field of a [Domain](/docs/ref/object/domain). Domains are found in the WebUI under <!-- breadcrumb:Domain --><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><rect width="20" height="14" x="2" y="3" rx="2" /><line x1="8" x2="16" y1="21" y2="21" /><line x1="12" x2="12" y1="17" y2="21" /></svg> Management › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg> Domains › Domains<!-- /breadcrumb:Domain -->.

Every field of a brand is optional, and each empty field takes the value of the level above it: a domain inherits from the tenant that owns it, a tenant from the server, and the server from Stalwart's built-in brand. A domain that belongs to no tenant inherits directly from the server. A brand set on the server therefore applies everywhere, and a tenant or domain only needs to set the fields in which it differs.

A few fields behave differently. `links` is inherited as a whole: a level that sets any links replaces the full list of the level above. The display name, footer text and cookie notice are resolved per field from the most specific level that has the text in the visitor's language or untranslated (see [Translations](#translations)). And `accentColorDark` is inherited only together with `accentColor`: a level that sets its own light accent without a dark one gets a dark accent derived from its own light accent, not the dark accent of the level above.

## Brand selection

The server has to decide which domain a page or an email belongs to before it can apply the domain's brand.

For the sign-in, consent and device authorisation pages, it uses the hostname of the request. When the application that started the sign-in passed the user's address as a `login_hint`, the domain of that address is used instead, so that a user who signs in on a shared hostname still sees the brand of their own domain. The name is matched against the names and [aliases](/docs/ref/object/domain#aliases) of the hosted domains, and when none matches, against its registrable domain, so that `mail.example.com` selects the brand of `example.com`. A hostname that matches no domain gets the server brand.

The RSVP page and the calendar emails belong to an account rather than a hostname. The RSVP page uses the brand of the account that sent the invitation, alarm emails that of the account that owns the alarm, and invitations, updates and cancellations that of the organiser's account. An account takes the brand of the domain of its email address. An account without an email address takes the brand of its tenant, or the server brand when it belongs to no tenant.

## Brand fields

The brand fields fall into three groups: the identity of the organisation, the style of the pages, and the footer.

### Identity

[`displayName`](/docs/ref/object/branding#displayname) names the organisation in the brand bar and in page titles. Alarm emails also use it as their sender name, as long as [`fromName`](/docs/ref/object/calendar-alarm#fromname) on the CalendarAlarm singleton is empty or keeps its default, <!-- default:CalendarAlarm.fromName -->`Stalwart Calendar`<!-- /default -->.

[`logo`](/docs/ref/object/branding#logo) is the logo shown on light backgrounds and [`logoDark`](/docs/ref/object/branding#logodark) the one shown on dark backgrounds; without a dark logo, the light one is used for both. [`icon`](/docs/ref/object/branding#icon) is a square image used as the favicon of the pages and as the logo of emails. When no icon is set, the pages derive the favicon from the logo. When neither a logo nor a display name is available, the pages show Stalwart's mark, and when the logo cannot be loaded they show the display name in its place.

### Style

[`accentColor`](/docs/ref/object/branding#accentcolor) colours buttons, links and highlights on the pages in light mode and in emails, and [`accentColorDark`](/docs/ref/object/branding#accentcolordark) does the same in dark mode. Both are written as `#rrggbb`; other notations are rejected with `Colours must be written as #rrggbb`. The server also rejects an accent colour that does not reach a contrast ratio of 3:1 against the page background (light for `accentColor`, dark for `accentColorDark`), because buttons in that colour would be hard to see, with `The colour does not have enough contrast against the page background (3:1)`. The text on buttons is black or white, whichever contrasts more with the accent, and link colours are adjusted until they are readable on the page. Without a dark accent, the server lightens the light accent until it is readable on the dark background.

[`font`](/docs/ref/object/branding#font) selects the typeface of the pages: `system`, `inter` or `plusJakartaSans`. The typefaces are not shipped with the pages, so a device that lacks the chosen one shows the system typeface instead. Emails always use the system typeface of the reader's client. [`corners`](/docs/ref/object/branding#corners) chooses between rounded, sharp and pill-shaped buttons, inputs and cards. [`colorScheme`](/docs/ref/object/branding#colorscheme) sets whether the pages open in light mode, in dark mode or following the device, until the visitor chooses a scheme, which the browser then remembers.

### Footer

[`footerText`](/docs/ref/object/branding#footertext) is a short line shown in the footer of the pages and of emails, such as the company name and registration number. [`links`](/docs/ref/object/branding#links) lists the legal and support links that an operator is often required to publish, such as the privacy notice, the imprint, the terms of service or a support address. Each link has a `kind`, which gives it a default label in the visitor's language, and a `url`, which may be a `mailto:` address. A link can also carry a `text` that is shown on the public about page instead of, or in addition to, the link. The footers of the pages and emails list only the links that have an address. Link addresses must use `https`, `http` or `mailto`, and a link with neither an address nor a text is rejected with `Links must have an address or a text`.

[`cookieNotice`](/docs/ref/object/branding#cookienotice) is shown to visitors on their first visit to a page.

The pages and the invitation and alarm emails end with a "Powered by Stalwart" mark. [`hidePoweredBy`](/docs/ref/object/branding#hidepoweredby) removes it.

## Logo values

`logo`, `logoDark` and `icon` accept the same kinds of value:

- An `https` URL of the image
- An `http` URL, accepted only in the server brand and in domains that belong to no tenant
- The image itself, base64-encoded or as a `data:` URI

A logo stored in the brand must be a PNG, JPEG, WebP or SVG image of at most 256 KB. The icon must be a square PNG image of at least 128 by 128 pixels and at most 64 KB. SVG images can contain scripts, so the server refuses an SVG logo that contains scripts, event handlers or references to external resources. It also serves every brand image with a restrictive content security policy.

A stored image that breaks these rules is rejected when the brand is saved, with one of these errors:

- `The logo exceeds 256 KB`
- `Logos must be PNG, JPEG, WebP or SVG images`
- `SVG images must not contain scripts, event handlers or external references`
- `The icon exceeds 64 KB`, `The icon must be a PNG image`, `The icon must be square` or `The icon must be at least 128x128 pixels`

A logo given as a URL is downloaded by the server, not by the browser, when it is first needed rather than when the brand is saved, so saving checks only the URL and not the image behind it. The download must complete within 15 seconds, follow at most 5 redirects and return at most 1 MiB, and a downloaded SVG is refused under the same rules as a stored one. The server keeps the downloaded image until the brand changes or the server restarts, so a new image published at the same URL is picked up only after the brand is saved again. Brands of tenants and of the domains they own are subject to a stricter rule: their URLs must use `https`, must not contain credentials and must resolve to public IP addresses, for the reasons given in [Restrictions on tenant-owned objects](/docs/auth/authorization/tenants#restrictions-on-tenant-owned-objects).

## Logos in emails

Many mail clients do not display SVG or WebP images, so the logo of an email is chosen and converted separately from the logo of the pages. The server uses the icon when it is a square PNG. Otherwise it uses the light logo: PNG, JPEG and GIF logos are sent as they are, while SVG and WebP logos are converted to a PNG image of at most 300 by 150 pixels. The dark logo is never used in emails.

When a logo is set but cannot be used, because it cannot be downloaded or converted, the email shows the display name in its place, or no logo when the brand has no display name, and the server logs the reason as a `resource.download-external` event, such as `Failed to convert brand logo for email`. An email for which no logo, icon or display name is configured at any level shows Stalwart's logo.

## Translations

[`translations`](/docs/ref/object/branding#translations) holds the display name, footer text and cookie notice in other languages, and each link has its own `translations` for its label, address and text. A visitor receives the translation of the first language preferred by their browser. An email is written in the language of the account it belongs to. When a brand has no translation for that language, the server uses a translation for another region of the same language, such as `pt-PT` for `pt-BR`, and then the untranslated value. The server tries these at each level in turn, from the domain up to the server.

As a result, a level's untranslated text takes precedence over the translations of the levels above it. A domain that sets an untranslated footer text shows it, or its own translation, to every visitor, even when the tenant above it has a translation of its footer for the visitor's language. A level that overrides a text should therefore translate it into every language its visitors use.

## Field access

A hosting provider may allow customers to use their own logo but require the provider's footer and legal links, or a tenant may want all its domains to look the same. [`fieldAccess`](/docs/ref/object/branding#fieldaccess) controls this. It is set in the server brand and in each tenant brand, and it maps each field to the levels below that may change it: `admins` lets the administrators of tenants and domains change the field, and `locked` lets nobody below change it. A field without an entry keeps the access set above, and at server level it can be changed below.

A lock applies to every level underneath: a field the server locks cannot be changed by tenants or domains, and a tenant cannot reopen it with its own `fieldAccess`. Locking a text field also locks its translations. An attempt to change a locked field is rejected with `These fields are locked by a higher level and cannot be changed`, and the error lists the fields, such as `branding/logo`. Values already set below for a field that is locked later are kept but ignored.

Moving a domain to another tenant checks the domain's brand against the locks of the new tenant and of the server. A domain that sets a field locked there cannot be moved until the field is cleared, and the change is rejected with `These fields are locked by the new tenant or the server; clear them before moving the domain`.

## Examples

The following update of the Branding singleton sets the server brand of a hosting provider. Tenants and domains may change the display name, logos and accent colours, but every page shows the provider's footer text and legal links:

```json
{
  "displayName": "Example Hosting",
  "logo": "https://www.example.com/assets/logo.svg",
  "logoDark": "https://www.example.com/assets/logo-dark.svg",
  "icon": "https://www.example.com/assets/icon-256.png",
  "accentColor": "#1a73e8",
  "font": "inter",
  "footerText": "Example Hosting Ltd, registered in England no. 01234567",
  "links": [
    {"kind": "privacy", "url": "https://www.example.com/privacy"},
    {"kind": "imprint", "url": "https://www.example.com/imprint"},
    {"kind": "support", "url": "mailto:support@example.com"}
  ],
  "fieldAccess": {
    "footerText": "locked",
    "links": "locked"
  },
  "translations": {
    "de-DE": {"footerText": "Example Hosting Ltd, eingetragen in England unter Nr. 01234567"}
  }
}
```

The following update of a domain gives it its own name, logo and accent colour, and inherits everything else from its tenant and from the server:

```json
{
  "branding": {
    "displayName": "Northwind Mail",
    "logo": "https://www.northwind.example/logo.png",
    "accentColor": "#0b6e4f"
  }
}
```

## Delivery to the pages

The pages fetch their brand from the anonymous [`GET /branding`](/docs/server/http/api#other-http-routes) endpoint, which browsers and proxies may cache for up to five minutes. A change to a brand takes effect on the server and on every node of a cluster as soon as it is saved, but a visitor who loaded a page shortly before may see the previous brand until the cache expires.

`GET /logo` returns the light logo of the brand selected by the request's hostname, or by its `domain` query parameter, for applications that need the logo as an image. It returns `404` when the brand has no logo.
