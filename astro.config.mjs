import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import starlight from "@astrojs/starlight";
import starlightBlog from "starlight-blog";
import starlightLinksValidator from "starlight-links-validator";
import { visit } from "unist-util-visit";
import remarkGemoji from "remark-gemoji";
import { buildDocsSidebar } from "./src/lib/sidebar.mjs";

// Convert ```mermaid fenced code blocks into <pre class="mermaid"> nodes,
// rendered client-side by the mermaid script injected via Starlight head.
function remarkMermaid() {
  return (tree) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "mermaid" || !parent || index == null) return;
      parent.children[index] = {
        type: "html",
        value: `<pre class="mermaid">${node.value}</pre>`,
      };
    });
  };
}

export default defineConfig({
  site: "https://stalw.art",
  trailingSlash: "ignore",
  // Astro-level redirects: served in dev (`astro dev`) and built into the
  // static output too, so they work regardless of host. The Cloudflare
  // _redirects file in public/ mirrors these for SEO/external bookmarks.
  // With `trailingSlash: "ignore"` Astro normalises `/docs` and `/docs/`
  // to the same route — declaring both forms triggers a router collision
  // warning, so we list the canonical (no trailing slash) form only.
  redirects: {
    "/managed-email": "/cloud",
    "/docs": "/docs/install/",
    "/docs/install/get-started": "/docs/install/",
    "/docs/install/setup-wizard": "/docs/install/platform/",
    "/docs/email/settings": "/docs/email/mailboxes/limits/",
    "/docs/email/settings/jmap": "/docs/email/mailboxes/limits/",
    "/docs/email/settings/imap": "/docs/email/imap/",
    "/docs/email/settings/ratelimit": "/docs/email/sessions/",
    "/docs/email/settings/maintenance": "/docs/email/mailboxes/retention/",
    "/docs/email/management": "/docs/email/addresses/mailing-lists/",
    "/docs/email/management/mailing-lists": "/docs/email/addresses/mailing-lists/",
    "/docs/email/management/masked-email": "/docs/email/addresses/masked-email/",
    "/docs/http": "/docs/server/http/",
    "/docs/http/settings": "/docs/server/http/settings",
    "/docs/http/access-control": "/docs/server/http/access-control",
    "/docs/http/api": "/docs/server/http/api",
    "/docs/http/form-submission": "/docs/server/http/form-submission",
    "/docs/http/jmap": "/docs/email/jmap/",
    "/docs/http/jmap/protocol": "/docs/email/jmap/limits",
    "/docs/http/jmap/capabilities": "/docs/email/jmap/capabilities",
    "/docs/http/jmap/websockets": "/docs/email/jmap/websockets",
    "/docs/http/jmap/push": "/docs/email/jmap/push",
    "/docs/http/webdav": "/docs/collaboration/webdav/",
    "/docs/http/webdav/protocol": "/docs/collaboration/webdav/settings#request-and-result-limits",
    "/docs/domains": "/docs/email/domains",
    "/docs/domains/addresses": "/docs/email/addresses/",
    "/docs/domains/dns-records": "/docs/server/dns/automatic",
    "/docs/domains/mta-sts": "/docs/mta/transport-security/mta-sts#publishing-a-policy",
    "/docs/domains/dkim-rotation": "/docs/mta/authentication/dkim/rotation",
    "/docs/domains/tls-certificates": "/docs/server/tls/domains",
    "/docs/install/dns": "/docs/server/dns/records",
    "/docs/configuration/variables": "/docs/configuration/expressions/variables",
    "/docs/management/webui/branding": "/docs/server/branding",
    "/docs/management/maintenance": "/docs/management/backup",
    "/docs/management/maintenance/backup": "/docs/management/backup",
    "/docs/management/maintenance/migration": "/docs/storage/migration",
    "/docs/management/maintenance/deleted-items": "/docs/storage/deleted-items",
    "/docs/management/maintenance/database": "/docs/development/database-console",
    "/docs/storage/blob-encryption": "/docs/encryption/blob-store",
    "/docs/cluster/configuration/coordination": "/docs/cluster/coordination/configuration",
    "/docs/auth/backend": "/docs/auth/directories/",
    "/docs/auth/backend/internal": "/docs/auth/directories/internal",
    "/docs/auth/backend/ldap": "/docs/auth/directories/ldap",
    "/docs/auth/backend/oidc": "/docs/auth/directories/oidc",
    "/docs/auth/backend/sql": "/docs/auth/directories/sql",
    "/docs/mta/management": "/docs/mta/outbound/queue/management",
    "/docs/management/tasks": "/docs/management/tasks-actions/tasks",
    "/docs/management/actions": "/docs/management/tasks-actions/actions",
    "/docs/applications": "/docs/management/applications/",
    "/docs/applications/update": "/docs/management/applications/update",
    // v1.0 documentation reorganisation (.ignore/v1/20-reorganisation.md).
    "/docs/install/performance": "/docs/performance/",
    "/docs/server/cache": "/docs/performance/caching",
    "/docs/spamfilter/llm": "/docs/spamfilter/ai/",
    "/docs/auth/principals": "/docs/auth/accounts/",
    "/docs/auth/principals/individual": "/docs/auth/accounts/user",
    "/docs/auth/principals/group": "/docs/auth/accounts/group",
    "/docs/auth/oauth/oauth-client": "/docs/auth/oauth/clients",
    "/docs/auth/oauth/client-registration": "/docs/auth/oauth/register-client",
    "/docs/auth/oauth/flows": "/docs/auth/oauth/authorization",
    "/docs/auth/oauth/interoperability": "/docs/auth/oauth/mail-clients",
    "/docs/auth/openid": "/docs/auth/oauth/openid-connect",
    "/docs/auth/openid/provider": "/docs/auth/oauth/openid-connect#signing",
    "/docs/auth/openid/id-tokens": "/docs/auth/oauth/openid-connect#id-tokens",
    "/docs/auth/openid/endpoints": "/docs/auth/oauth/endpoints",
    "/docs/http/security": "/docs/server/http/settings#security",
    "/docs/http/ratelimit": "/docs/server/http/settings#rate-limiting",
    "/docs/development/api": "/docs/server/http/api",
    "/docs/mta/filter/spam": "/docs/mta/filter/",
    "/docs/mta/filter/sieve": "/docs/mta/filter/",
    "/docs/mta/outbound": "/docs/mta/outbound/strategy",
    "/docs/sieve/interpreter": "/docs/sieve/#two-interpreters",
    "/docs/sieve/jmap": "/docs/sieve/user-scripts#jmap-for-sieve",
    "/docs/sieve/managesieve": "/docs/sieve/user-scripts#managesieve",
    "/docs/spamfilter/dmarc": "/docs/spamfilter/settings/scores#authentication-tags",
    "/docs/spamfilter/settings/domain_lists": "/docs/spamfilter/settings/domain-lists",
    "/docs/spamfilter/settings/mime_types": "/docs/spamfilter/settings/mime-types",
    "/docs/storage/backends/composite/sharded-blob": "/docs/storage/backends/composite#sharded-blob-store",
    "/docs/storage/backends/composite/sharded-in-memory": "/docs/storage/backends/composite#sharded-in-memory-store",
    "/docs/storage/backends/composite/sql-replica": "/docs/storage/backends/composite#sql-read-replicas",
    "/docs/storage/lookup": "/docs/configuration/expressions/lookup/",
    "/docs/storage/lookup/local": "/docs/configuration/expressions/lookup/local",
    "/docs/storage/lookup/remote": "/docs/configuration/expressions/lookup/remote",
    "/docs/cluster/orchestration/apache-mesos": "/docs/cluster/orchestration/",
    "/docs/telemetry/tracing/console": "/docs/telemetry/tracing/tracers#console",
    "/docs/telemetry/tracing/log": "/docs/telemetry/tracing/tracers#log-file",
    "/docs/telemetry/tracing/journal": "/docs/telemetry/tracing/tracers#journal",
    "/docs/migration/guide/configure-source/stalwart-old": "/docs/migration/sources/stalwart/source-settings",
    "/docs/migration/guide/configure-source/previous-stalwart": "/docs/migration/sources/stalwart/source-settings",
    "/docs/migration/guide/configure-source/dovecot-postfix": "/docs/migration/sources/dovecot",
    "/docs/migration/guide/configure-source": "/docs/migration/sources/",
    "/docs/migration/guide/preparation": "/docs/migration/installation",
    "/docs/migration/guide/configure-new": "/docs/migration/proxy-cutover#stalwart-settings",
    "/docs/migration/guide/configure-proxy": "/docs/migration/proxy-cutover#proxy",
    "/docs/migration/guide/cutover": "/docs/migration/proxy-cutover#going-live",
    "/docs/migration/guide/migrate-accounts": "/docs/migration/sources/stalwart/accounts",
    "/docs/migration/guide/finalize": "/docs/migration/proxy-cutover#finishing",
    "/docs/migration/guide/hosted": "/docs/migration/domain-cutover",
    "/docs/migration/guide/troubleshooting": "/docs/migration/troubleshooting",
    "/docs/migration/guide": "/docs/migration/proxy-cutover",
    "/docs/migration/import-export/installation": "/docs/migration/installation",
    "/docs/migration/upgrade-0-16/cli-plans": "/docs/install/upgrade/from-0-16/cli-plans",
    "/docs/migration/upgrade-0-16/installation": "/docs/install/upgrade/from-0-16/installation",
    "/docs/migration/upgrade-0-16/migrate": "/docs/install/upgrade/from-0-16/migrate",
    "/docs/migration/upgrade-0-16/prepare": "/docs/install/upgrade/from-0-16/prepare",
    "/docs/migration/upgrade-0-16/quick-guide": "/docs/install/upgrade/from-0-16/quick-guide",
    "/docs/migration/upgrade-0-16/rollback": "/docs/install/upgrade/from-0-16/rollback",
    "/docs/migration/upgrade-0-16/troubleshooting": "/docs/install/upgrade/from-0-16/troubleshooting",
    "/docs/migration/upgrade-0-16/verify": "/docs/install/upgrade/from-0-16/verify",
    "/docs/migration/upgrade-0-16": "/docs/install/upgrade/from-0-16/",
    "/docs/migration/proxy/examples/stalwart-upgrade": "/docs/cluster/proxy/examples/stalwart",
    "/docs/migration/proxy/examples": "/docs/cluster/proxy/#uses",
    "/docs/migration/proxy/mappings/file": "/docs/cluster/proxy/mappings/file",
    "/docs/migration/proxy/mappings/redis": "/docs/cluster/proxy/mappings/redis",
    "/docs/migration/proxy/mappings/sql": "/docs/cluster/proxy/mappings/sql",
    "/docs/migration/proxy/routing/pop3": "/docs/cluster/proxy/routing/imap#pop3",
    "/docs/migration/proxy/routing/managesieve": "/docs/cluster/proxy/routing/imap#managesieve",
    "/docs/migration/proxy": "/docs/cluster/proxy/",
    "/docs/migration/proxy/installation": "/docs/cluster/proxy/installation",
    "/docs/migration/proxy/configuration": "/docs/cluster/proxy/configuration",
    "/docs/migration/proxy/destinations": "/docs/cluster/proxy/destinations",
    "/docs/migration/proxy/listeners": "/docs/cluster/proxy/listeners",
    "/docs/migration/proxy/mappings": "/docs/cluster/proxy/mappings/",
    "/docs/migration/proxy/routing": "/docs/cluster/proxy/routing/",
    "/docs/migration/proxy/routing/imap": "/docs/cluster/proxy/routing/imap",
    "/docs/migration/proxy/routing/smtp": "/docs/cluster/proxy/routing/smtp",
    "/docs/migration/proxy/routing/http": "/docs/cluster/proxy/routing/http",
    "/docs/migration/proxy/management": "/docs/cluster/proxy/management/",
    "/docs/migration/proxy/management/api": "/docs/cluster/proxy/management/api",
    "/docs/migration/proxy/management/cache": "/docs/cluster/proxy/management/cache",
    "/docs/migration/proxy/management/observability": "/docs/cluster/proxy/management/observability",
    "/docs/migration/proxy/management/troubleshooting": "/docs/cluster/proxy/management/troubleshooting",
    "/docs/migration/proxy/examples/cluster": "/docs/cluster/proxy/examples/cluster",
    "/docs/migration/proxy/examples/dovecot": "/docs/cluster/proxy/examples/dovecot",
    "/docs/migration/proxy/examples/stalwart": "/docs/cluster/proxy/examples/stalwart",
    "/legal/license-world": "/legal/license",
    "/legal/license-europe": "/legal/license",
    "/legal/reseller-world": "/legal/reseller",
    "/legal/reseller-europe": "/legal/reseller",
  },
  server: {
    host: "127.0.0.1",
    port: 8787,
  },
  devToolbar: {
    enabled: false,
  },
  vite: {
    optimizeDeps: {
      include: ["mermaid"],
    },
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: "github-light",
        dark: "github-dark-default",
      },
      // Sieve isn't bundled with Shiki; treat it as plain text so highlighting
      // doesn't warn on every page that includes Sieve examples.
      langAlias: { sieve: "text" },
    },
    // remarkGemoji renders Docusaurus/GitHub-style :emoji: shortcodes
    // (e.g. :white_check_mark:) into the actual Unicode glyphs.
    remarkPlugins: [remarkMermaid, remarkGemoji],
  },
  integrations: [
    sitemap({
      // Exclude:
      //  - Starlight tag pages (`/tags/*`)
      //  - blog pagination + tag/author listings (low quality / duplicate)
      filter: (page) =>
        !/\/tags\//.test(page) &&
        !/\/blog\/(?:\d+|tags|authors)\//.test(page),
    }),
    starlight({
      title: "Stalwart",
      logo: {
        src: "./public/favicon.svg",
        alt: "Stalwart",
        replacesTitle: false,
      },
      favicon: "/favicon.svg",
      editLink: {
        baseUrl: "https://github.com/stalwartlabs/website/edit/main/",
      },
      head: [
        // GA4, og:image, twitter:image, RSS link, font preload, JSON-LD,
        // canonical, etc. all live in StarlightHead.astro now so Starlight
        // and marketing pages share one source of truth (Base.astro mirrors
        // the same set for marketing routes that don't go through Starlight).
      ],
      social: [
        { icon: "github", label: "GitHub", href: "https://github.com/stalwartlabs" },
      ],
      components: {
        Head: "./src/components/StarlightHead.astro",
        Header: "./src/components/StarlightHeader.astro",
        // Note: we deliberately do NOT override Footer or PageFrame.
        // Starlight's default per-page Footer (edit on GitHub, last
        // updated, prev/next pagination) is what readers want at the
        // bottom of a docs page; the multi-column marketing footer doesn't
        // make sense inside the docs/blog layout, where the fixed sidebar
        // and TOC overlay it. The marketing footer is only on the
        // marketing pages, served by src/layouts/Base.astro.
      },
      pagefind: true,
      disable404Route: true,
      // Sidebar is generated from src/content/docs/docs at config-load time:
      // labels come from per-directory _meta.yml (label, order, collapsed)
      // and per-file Markdown frontmatter (title, sidebar.order). See
      // src/lib/sidebar.mjs.
      sidebar: buildDocsSidebar(),
      customCss: ["./src/styles/starlight-overrides.css"],
      routeMiddleware: undefined,
      pagination: true,
      lastUpdated: true,
      plugins: [
        starlightBlog({
          title: "Stalwart Blog",
          metrics: { readingTime: true, words: false },
          authors: {
            mdecimus: {
              name: "Mauro D.",
              title: "Project Maintainer",
              url: "https://github.com/mdecimus",
              picture: "/img/authors/mdecimus.png",
            },
          },
        }),
        starlightLinksValidator({
          errorOnRelativeLinks: false,
          errorOnInvalidHashes: true,
          exclude: [
            // Marketing + legal pages are served by the custom [...slug].astro
            // route and are not visible to the docs link validator.
            "/",
            "/{about,anti-spam,architecture,cloud,collaboration,compare,compliance,contact,enterprise,integrations,lawful-interception,legal,mail-server,migration,mta,open-source,pricing,services,support}{,/}",
            "/{about,anti-spam,architecture,cloud,collaboration,compare,compliance,contact,enterprise,integrations,lawful-interception,legal,mail-server,migration,mta,open-source,pricing,services,support}{,/}#*",
            "/legal/**",
            "http://localhost:8081",
          ],
        }),
      ],
    }),
  ],
});
