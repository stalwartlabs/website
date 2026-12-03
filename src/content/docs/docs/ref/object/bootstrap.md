---
title: "Bootstrap"
description: "Initial setup shown the first time Stalwart starts. Configures the server's identity, storage, user accounts, logging, and DNS management."
custom_edit_url: null
---

Initial setup shown the first time Stalwart starts. Configures the server's identity, storage, user accounts, logging, and DNS management.

## Fields


### `defaultHostname`

> Type: <code>String</code> · required
>
> The public hostname this server answers to, for example mail.example.com.
> Used in SMTP greetings, outgoing message headers, and TLS certificate requests.


### `defaultDomain`

> Type: <code>String</code> · required
>
> The primary email domain this installation will serve, for example example.com.
> Additional domains can be added at any time after setup.


### `requestTlsCertificate`

> Type: <code>Boolean</code> · default: `true`
>
> Automatically obtain a free TLS certificate for the server hostname from Let's Encrypt using the ACME protocol, so clients can connect securely out of the box.
> Turn this off if you plan to install a certificate manually.


### `generateDkimKeys`

> Type: <code>Boolean</code> · default: `true`
>
> Generate DKIM signing keys for the default domain. DKIM cryptographically signs outgoing mail and significantly improves the chances that messages reach the recipient's inbox instead of spam.
> Turn this off only if you plan to manage DKIM keys yourself.


### `dataStore`

> Type: [<code>DataStore</code>](/docs/ref/object/data-store) · default: `{"@type":"RocksDb","path":"/var/lib/stalwart/"}`
>
> Where structured data is kept: email metadata, calendars, contacts, mailbox state, and server settings.
> RocksDB is recommended for single-node installations; PostgreSQL, MySQL, SQLite, and FoundationDB are also supported.


### `blobStore`

> Type: [<code>BlobStore</code>](/docs/ref/object/blob-store) · default: `{"@type":"Default"}`
>
> Where the raw content of email messages, attachments, and other large files is stored.
> Leave as default to reuse the data store, or point to an object storage service such as S3 for larger deployments.


### `searchStore`

> Type: [<code>SearchStore</code>](/docs/ref/object/search-store) · default: `{"@type":"Default"}`
>
> Where the full-text search index is kept, so users can search across message bodies and attachments.
> Leave as default to reuse the data store, or point to a dedicated search backend for larger deployments.


### `inMemoryStore`

> Type: [<code>InMemoryStore</code>](/docs/ref/object/in-memory-store) · default: `{"@type":"Default"}`
>
> Where short-lived data lives: session caches, rate-limit counters, and temporary tokens.
> Leave as default to keep this data in the memory of the server process, or point to Stalwart Keep or Redis for multi-node deployments.


### `directory`

> Type: [<code>DirectoryBootstrap</code>](#directorybootstrap) · default: `{"@type":"Internal"}`
>
> Where user accounts and credentials come from.
> The internal directory is recommended for ease of setup and management through the WebUI, but external OIDC or LDAP directories can be used for single sign-on and user provisioning in larger organizations.


### `tracer`

> Type: [<code>Tracer</code>](/docs/ref/object/tracer) · default: `{"@type":"Log","path":"/var/log/stalwart/"}`
>
> Where the server writes log messages, traces, and diagnostic events.
> Defaults to log files on disk; remote destinations such as OpenTelemetry or webhooks can be added after setup.


### `dnsServer`

> Type: [<code>DnsServerBootstrap</code>](#dnsserverbootstrap) · default: `{"@type":"Manual"}`
>
> Optionally automate the DNS records your mail server needs (SPF, DKIM, DMARC, and more) by connecting to your DNS provider's API.
> Leave as manual unless your DNS is hosted by a supported provider; this can always be enabled later.


### `publishMx`

> Type: <code>Boolean</code> · default: `false`
>
> With automatic DNS management, also publish the MX record, which directs all incoming mail for the default domain to this server and replaces any MX records at the domain. Enable it when this server is to receive the domain's mail from now on.
> When left off, the SPF, DMARC and MTA-STS records are held back as well, because they describe the server that receives the domain's mail; add them to the domain's published records once the MX record points to this server. Has no effect with manual DNS management.



## JMAP API

The Bootstrap singleton is available via the `urn:stalwart:jmap` capability.


### `x:Bootstrap/get`

This is a standard [`Foo/get`](https://www.rfc-editor.org/rfc/rfc8620#section-5.1) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.1), Section 5.1.

For singletons, the `ids` argument should be the literal `singleton` (or `null` to return the single instance).


This method requires the `sysBootstrapGet` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Bootstrap/get",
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



### `x:Bootstrap/set`

This is a standard [`Foo/set`](https://www.rfc-editor.org/rfc/rfc8620#section-5.3) method as defined in [RFC 8620](https://www.rfc-editor.org/rfc/rfc8620#section-5.3), Section 5.3.

For singletons, only the `update` argument with id `singleton` is accepted; `create` and `destroy` arguments are rejected.


This method requires the `sysBootstrapUpdate` [permission](/docs/ref/permissions).

```bash
curl -X POST https://mail.example.com/jmap/ \
  -H 'Authorization: Bearer $TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
      "methodCalls": [
        [
          "x:Bootstrap/set",
          {
            "update": {
              "singleton": {
                "defaultHostname": "updated value"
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
stalwart-cli get Bootstrap
```


### Update

```sh
stalwart-cli update Bootstrap --field defaultHostname='updated value'
```



## Nested types


### DirectoryBootstrap

External directory service configuration for user authentication and lookup.


- **`Internal`**: Use the internal directory. No additional fields.
- **`Ldap`**: LDAP Directory. Carries the fields of [`LdapDirectory`](#ldapdirectory).
- **`Sql`**: SQL Database. Carries the fields of [`SqlDirectory`](#sqldirectory).
- **`Oidc`**: OpenID Connect. Carries the fields of [`OidcDirectory`](#oidcdirectory).




### LdapDirectory

LDAP directory connection and mapping settings.



#### `description`

> Type: <code>String</code> · required
>
> Short description of this directory


#### `url`

> Type: <code>Uri</code> · default: `"ldap://localhost:389"`
>
> URL of the LDAP server


#### `urlFailover`

> Type: <code>Set&lt;Uri&gt;</code> · [enterprise](/docs/server/enterprise)
>
> URLs of backup LDAP servers, tried in order when the primary server is unreachable


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Timeout for establishing a connection to the LDAP server and for each LDAP operation


#### `allowInvalidCerts`

> Type: <code>Boolean</code> · default: `false`
>
> Allow invalid TLS certificates when connecting to the server


#### `useTls`

> Type: <code>Boolean</code> · default: `false`
>
> Use TLS to connect to the remote server


#### `tlsSettings`

> Type: [<code>TlsClientSettings</code>](#tlsclientsettings) · default: `{"@type":"Default"}`
>
> Trusted certificate authorities, revocation lists and client certificate used when TLS is enabled


#### `baseDn`

> Type: <code>String</code> · required
>
> The base distinguished name (DN) from where searches should begin


#### `bindDn`

> Type: <code>String?</code>
>
> The distinguished name of the account that the server will bind as to connect to the LDAP directory


#### `bindSecret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> The password or secret for the bind DN account


#### `bindAuthentication`

> Type: <code>Boolean</code> · default: `true`
>
> Whether to use bind authentication. When enabled, the server will use the filterLogin to search for the user account and then attempt to bind as that account using the provided password. When disabled, the server will use the bind DN and secret to connect to the LDAP server and obtain the secret from the account entry using the attrSecret attribute.


#### `filterLogin`

> Type: <code>String</code> · default: `"(&(objectClass=inetOrgPerson)(mail=?))"`
>
> Searches for user accounts by e-mail address during authentication


#### `filterRecipient`

> Type: <code>String</code> · default: `"(|(&(objectClass=inetOrgPerson)(|(mail=?)(mailAlias=?)))(&(objectClass=groupOfNames)(|(mail=?)(mailAlias=?))))"`
>
> Searches for users or groups matching a recipient e-mail address or alias


#### `filterMemberOf`

> Type: <code>String?</code> · default: `"(&(objectClass=groupOfNames)(member=?))"`
>
> Searches for groups that an account is member of. Use when the group membership is not provided in the account entry. The ? in the filter will be replaced with the account DN.


#### `attrClass`

> Type: <code>Set&lt;String&gt;</code> · default: `{"objectClass":true}`
>
> LDAP attribute for the user's account type, if missing defaults to individual.


#### `attrDescription`

> Type: <code>Set&lt;String&gt;</code> · default: `{"description":true}`
>
> LDAP attributes used to store the user's description


#### `attrEmail`

> Type: <code>Set&lt;String&gt;</code> · default: `{"mail":true}`
>
> LDAP attribute for the user's primary email address


#### `attrEmailAlias`

> Type: <code>Set&lt;String&gt;</code> · default: `{"mailAlias":true}`
>
> LDAP attribute for the user's email alias(es)


#### `attrMemberOf`

> Type: <code>Set&lt;String&gt;</code> · default: `{"memberOf":true}`
>
> LDAP attributes for the groups that a user belongs to. Used when filterMemberOf is not configured or when the group membership is also provided in the account entry.


#### `attrSecret`

> Type: <code>Set&lt;String&gt;</code> · default: `{"userPassword":true}`
>
> LDAP attribute for the user's password hash. This setting is required when binding as a service user. When using bind authentication, configure the secret-changed attribute instead.


#### `attrSecretChanged`

> Type: <code>Set&lt;String&gt;</code> · default: `{"pwdChangeTime":true}`
>
> LDAP attribute that provides a password change hash or a timestamp indicating when the password was last changed. When using bind authentication, this attribute is used to determine when to invalidate OAuth tokens.


#### `groupClass`

> Type: <code>String</code> · default: `"groupOfNames"`
>
> LDAP object class used to identify group entries


#### `poolMaxConnections`

> Type: <code>UnsignedInt</code> · default: `10` · max: 8192
>
> Maximum number of connections that can be maintained simultaneously in the connection pool


#### `poolTimeoutCreate`

> Type: <code>Duration</code> · default: `30000`
>
> Maximum amount of time that the connection pool will wait for a new connection to be created


#### `poolTimeoutRecycle`

> Type: <code>Duration</code> · default: `30000`
>
> Maximum amount of time that the connection pool manager will wait for a connection to be recycled


#### `poolTimeoutWait`

> Type: <code>Duration</code> · default: `30000`
>
> Maximum amount of time that the connection pool will wait for a connection to become available


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this directory belongs to





### TlsClientSettings

TLS settings for outgoing connections.


- **`Default`**: Default trust store, no client certificate. No additional fields.
- **`Custom`**: Custom. Carries the fields of [`TlsClientSettingsCustom`](#tlsclientsettingscustom).




### TlsClientSettingsCustom

Trusted certificate authorities and client certificate for outgoing TLS connections.



#### `caCertificates`

> Type: [<code>PublicTextOptional</code>](#publictextoptional) · default: `{"@type":"None"}`
>
> Trusted certificate authorities in PEM format. When set, they replace the system trust store


#### `revocationLists`

> Type: [<code>PublicTextOptional</code>](#publictextoptional) · default: `{"@type":"None"}`
>
> Certificate revocation lists in PEM format, checked against the trusted certificate authorities. Certificates issued by an authority without a matching list are accepted


#### `verifyHostname`

> Type: <code>Boolean</code> · default: `true`
>
> Whether the server certificate must be valid for the hostname. When disabled, the certificate only needs to chain to a trusted certificate authority


#### `certificate`

> Type: [<code>PublicTextOptional</code>](#publictextoptional) · default: `{"@type":"None"}`
>
> Client certificate chain in PEM format, leaf certificate first, presented to the remote server


#### `privateKey`

> Type: [<code>SecretTextOptional</code>](#secrettextoptional) · default: `{"@type":"None"}`
>
> Private key of the client certificate in PEM format





### PublicTextOptional

An optional text value provided directly, from an environment variable, or from a file, or none.


- **`None`**: No value. No additional fields.
- **`Text`**: Text value. Carries the fields of [`PublicTextValue`](#publictextvalue).
- **`EnvironmentVariable`**: Text value read from environment variable. Carries the fields of [`SecretKeyEnvironmentVariable`](#secretkeyenvironmentvariable).
- **`File`**: Text value read from file. Carries the fields of [`SecretKeyFile`](#secretkeyfile).




### PublicTextValue

A text value provided directly.



#### `value`

> Type: <code>Text</code> · required
>
> Text value





### SecretKeyEnvironmentVariable

A secret value read from an environment variable.



#### `variableName`

> Type: <code>String</code> · required
>
> Environment variable name to read the secret from





### SecretKeyFile

A secret value read from a file.



#### `filePath`

> Type: <code>String</code> · required
>
> File path to read the secret from





### SecretTextOptional

An optional secret text value, or none.


- **`None`**: No secret. No additional fields.
- **`Text`**: Secret value. Carries the fields of [`SecretTextValue`](#secrettextvalue).
- **`EnvironmentVariable`**: Secret read from environment variable. Carries the fields of [`SecretKeyEnvironmentVariable`](#secretkeyenvironmentvariable).
- **`File`**: Secret read from file. Carries the fields of [`SecretKeyFile`](#secretkeyfile).




### SecretTextValue

A secret text value provided directly.



#### `secret`

> Type: <code>Text</code> · required · secret
>
> Password or secret value





### SecretKeyOptional

An optional secret value, or none.


- **`None`**: No secret. No additional fields.
- **`Value`**: Secret value. Carries the fields of [`SecretKeyValue`](#secretkeyvalue).
- **`EnvironmentVariable`**: Secret read from environment variable. Carries the fields of [`SecretKeyEnvironmentVariable`](#secretkeyenvironmentvariable).
- **`File`**: Secret read from file. Carries the fields of [`SecretKeyFile`](#secretkeyfile).




### SecretKeyValue

A secret value provided directly.



#### `secret`

> Type: <code>String</code> · required · secret
>
> Password or secret value





### SqlDirectory

SQL database directory settings.



#### `description`

> Type: <code>String</code> · required
>
> Short description of this directory


#### `store`

> Type: [<code>SqlAuthStore</code>](#sqlauthstore) · default: `{"@type":"Default"}`
>
> Storage backend where accounts and groups are stored


#### `columnEmail`

> Type: <code>String</code> · default: `"name"`
>
> Column holding the account's primary e-mail address. When the column is missing from the result or does not hold an address, the login name is used as the address at sign-in, and recipient lookups find no aliases or groups.


#### `columnSecret`

> Type: <code>String</code> · default: `"secret"`
>
> Column name for the account password.


#### `columnClass`

> Type: <code>String?</code> · default: `"type"`
>
> Column name for account type


#### `columnDescription`

> Type: <code>String?</code> · default: `"description"`
>
> Column name for account full name or description


#### `queryLogin`

> Type: <code>String</code> · default: `"SELECT name, secret, description, type FROM accounts WHERE name = $1 AND active = true"`
>
> Query to obtain the account details by login e-mail address.


#### `queryRecipient`

> Type: <code>String</code> · default: `"SELECT name, secret, description, type FROM accounts WHERE name = $1 AND active = true"`
>
> Query to obtain the account details by recipient e-mail address or alias.


#### `queryMemberOf`

> Type: <code>String?</code> · default: `"SELECT member_of FROM group_members WHERE name = $1"`
>
> Query to obtain the groups an account is member of.


#### `queryEmailAliases`

> Type: <code>String?</code> · default: `"SELECT address FROM emails WHERE name = $1"`
>
> Query to obtain the e-mail aliases of an account.


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this directory belongs to





### SqlAuthStore

Defines the SQL database used to store account and group information for SQL directories.


- **`Default`**: Use data store (SQL only). No additional fields.
- **`PostgreSql`**: PostgreSQL. Carries the fields of [`PostgreSqlStore`](#postgresqlstore).
- **`MySql`**: mySQL. Carries the fields of [`MySqlStore`](#mysqlstore).
- **`Sqlite`**: SQLite. Carries the fields of [`SqliteStore`](#sqlitestore).




### PostgreSqlStore

PostgreSQL data store.



#### `connectTimeout`

> Type: <code>Duration?</code> · default: `15000`
>
> Maximum time to wait for a connection to the database server to be established


#### `responseTimeout`

> Type: <code>Duration?</code> · default: `120000`
>
> Maximum time to wait for the database server to start answering a request before the connection is closed and the request fails. When unset, requests wait indefinitely.


#### `useTls`

> Type: <code>Boolean</code> · default: `false`
>
> Use TLS to connect to the store


#### `allowInvalidCerts`

> Type: <code>Boolean</code> · default: `false`
>
> Allow invalid TLS certificates when connecting to the store


#### `tlsSettings`

> Type: [<code>TlsClientSettings</code>](#tlsclientsettings) · default: `{"@type":"Default"}`
>
> Trusted certificate authorities, revocation lists and client certificate used when TLS is enabled


#### `poolMaxConnections`

> Type: <code>UnsignedInt?</code> · max: 8192 · min: 1
>
> Maximum number of connections to the store. When unset, 4 per CPU core, between 16 and 32.


#### `poolRecyclingMethod`

> Type: [<code>PostgreSqlRecyclingMethod</code>](#postgresqlrecyclingmethod) · default: `"fast"`
>
> Method to use when recycling connections in the pool


#### `readReplicas`

> Type: <code>List&lt;</code>[<code>PostgreSqlSettings</code>](#postgresqlsettings)<code>&gt;</code> · [enterprise](/docs/server/enterprise)
>
> List of read replicas for the store


#### `host`

> Type: <code>String</code> · required
>
> Hostname of the database server


#### `port`

> Type: <code>UnsignedInt</code> · default: `5432` · max: 65535 · min: 1
>
> Port of the database server


#### `database`

> Type: <code>String</code> · default: `"stalwart"`
>
> Name of the database


#### `authUsername`

> Type: <code>String?</code> · default: `"stalwart"`
>
> Username to connect to the store


#### `authSecret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Password to connect to the store


#### `options`

> Type: <code>String?</code>
>
> Additional connection options





### PostgreSqlSettings

PostgreSQL connection settings.



#### `host`

> Type: <code>String</code> · required
>
> Hostname of the database server


#### `port`

> Type: <code>UnsignedInt</code> · default: `5432` · max: 65535 · min: 1
>
> Port of the database server


#### `database`

> Type: <code>String</code> · default: `"stalwart"`
>
> Name of the database


#### `authUsername`

> Type: <code>String?</code> · default: `"stalwart"`
>
> Username to connect to the store


#### `authSecret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Password to connect to the store


#### `options`

> Type: <code>String?</code>
>
> Additional connection options





### MySqlStore

MySQL data store.



#### `idleTimeout`

> Type: <code>Duration?</code> · default: `15000`
>
> Time an idle connection may stay open before the server closes it (sets the MySQL wait_timeout session variable)


#### `useTls`

> Type: <code>Boolean</code> · default: `false`
>
> Use TLS to connect to the store


#### `allowInvalidCerts`

> Type: <code>Boolean</code> · default: `false`
>
> Allow invalid TLS certificates when connecting to the store


#### `tlsSettings`

> Type: [<code>TlsClientSettings</code>](#tlsclientsettings) · default: `{"@type":"Default"}`
>
> Trusted certificate authorities, revocation lists and client certificate used when TLS is enabled


#### `maxAllowedPacket`

> Type: <code>UnsignedInt?</code> · max: 1073741824 · min: 1024
>
> Maximum size of a packet in bytes


#### `poolMaxConnections`

> Type: <code>UnsignedInt?</code> · max: 8192 · min: 1
>
> Maximum number of connections to the store. When unset, 4 per CPU core, between 16 and 32.


#### `poolMinConnections`

> Type: <code>UnsignedInt?</code> · default: `5` · max: 8192 · min: 1
>
> Minimum number of connections to the store


#### `readReplicas`

> Type: <code>List&lt;</code>[<code>MySqlSettings</code>](#mysqlsettings)<code>&gt;</code> · [enterprise](/docs/server/enterprise)
>
> List of read replicas for the store


#### `host`

> Type: <code>String</code> · required
>
> Hostname of the database server


#### `port`

> Type: <code>UnsignedInt</code> · default: `3306` · max: 65535 · min: 1
>
> Port of the database server


#### `database`

> Type: <code>String</code> · default: `"stalwart"`
>
> Name of the database


#### `authUsername`

> Type: <code>String?</code> · default: `"stalwart"`
>
> Username to connect to the store


#### `authSecret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Password to connect to the store





### MySqlSettings

MySQL connection settings.



#### `host`

> Type: <code>String</code> · required
>
> Hostname of the database server


#### `port`

> Type: <code>UnsignedInt</code> · default: `3306` · max: 65535 · min: 1
>
> Port of the database server


#### `database`

> Type: <code>String</code> · default: `"stalwart"`
>
> Name of the database


#### `authUsername`

> Type: <code>String?</code> · default: `"stalwart"`
>
> Username to connect to the store


#### `authSecret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Password to connect to the store





### SqliteStore

SQLite embedded data store.



#### `path`

> Type: <code>String</code> · required
>
> Path to the SQLite database file, created if missing. When a directory is given, the database is stored in it as stalwart.db


#### `poolWorkers`

> Type: <code>UnsignedInt?</code> · max: 64 · min: 1
>
> Number of worker threads to use for the store, defaults to the number of cores


#### `poolMaxConnections`

> Type: <code>UnsignedInt?</code> · max: 8192 · min: 1
>
> Maximum number of connections to the store. When unset, the number of worker threads, between 4 and 16.





### OidcDirectory

OpenID Connect directory settings.



#### `description`

> Type: <code>String</code> · required
>
> Short description of this directory


#### `issuerUrl`

> Type: <code>Uri</code> · required
>
> The issuer URL of the OpenID Connect provider (e.g. https://sso.example.com/realms/myrealm). It is compared exactly with the issuer reported by the provider, so enter it exactly as the provider reports it, including any trailing slash. Endpoints are discovered from /.well-known/oauth-authorization-server first and then from /.well-known/openid-configuration. For Microsoft Entra ID, use the tenant-specific issuer.


#### `allowInvalidCerts`

> Type: <code>Boolean</code> · default: `false`
>
> Allow invalid TLS certificates when connecting to the OpenID Connect provider


#### `claimUsername`

> Type: <code>String</code> · default: `"preferred_username"`
>
> The claim name used to retrieve the user's login name from the token or user info response. Common values are preferred_username, email, or sub depending on the provider's configuration. If the claim value is not an email address and usernameDomain is set, the domain will be appended automatically (e.g. john becomes john@example.com). If the claim value already contains an @, it is used as-is. If the claim value is not an email address and no usernameDomain is configured, Stalwart will fall back to the email claim. If neither yields a valid email address, authentication will be rejected.


#### `usernameDomain`

> Type: <code>String?</code>
>
> The domain name to append to the username when the value of claimUsername does not contain an @ symbol (e.g. setting this to example.com will turn john into john@example.com). If not set, Stalwart will fall back to the email claim when the username claim does not contain a valid email address.


#### `claimName`

> Type: <code>String?</code>
>
> The claim name used to retrieve the user's display name from the token or user info response. Common values are name or display_name. If not set, the display name will not be populated. When it is set and the access token does not carry the claim, every login calls the provider's user info endpoint to fetch it, so leave it unset unless the provider includes it in access tokens or the extra request is acceptable.


#### `claimGroups`

> Type: <code>String?</code>
>
> The claim name used to retrieve the user's group memberships from the token or user info response. Common values are groups or roles depending on the provider's configuration. If not set, group information will not be populated. Note that some providers omit group claims from the token to keep its size small and only return them via the user info endpoint. When it is set and the access token does not carry the claim, every login calls the user info endpoint to fetch it.


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this directory belongs to


#### `acceptedAudiences`

> Type: <code>Set&lt;String&gt;</code>
>
> Additional values accepted in the token's aud claim besides this server's resource identifiers. Use it for the audience the identity provider puts in access tokens, for example the client id of the web interface, an API identifier, or a project id.


#### `opaqueTokenValidation`

> Type: [<code>OidcOpaqueTokenValidation</code>](#oidcopaquetokenvalidation) · default: `"none"`
>
> How access tokens that are not JWTs are validated. Disabled rejects them. User info calls the provider's UserInfo endpoint, which cannot check the token's audience or scopes, so any token the provider issued to any application is accepted, with the access set by the tokens without scopes option. Introspection calls the provider's RFC 7662 introspection endpoint, checks audience and scopes, and requires client credentials. Only one method is used per token.


#### `introspectionClientId`

> Type: <code>String?</code>
>
> Client id used to authenticate to the introspection endpoint


#### `introspectionClientSecret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Client secret used to authenticate to the introspection endpoint


#### `introspectionAuthMethod`

> Type: [<code>OidcIntrospectionAuth</code>](#oidcintrospectionauth) · default: `"clientSecretBasic"`
>
> How the server authenticates to the introspection endpoint


#### `unscopedTokens`

> Type: [<code>OidcUnscopedTokenPolicy</code>](#oidcunscopedtokenpolicy) · default: `"reject"`
>
> How access tokens that carry none of the interoperable mail, contacts, calendars or files scopes are handled. Tokens issued to this server's web interface always have full access. Reject follows the OAuth profile for open public clients. Interoperable services grants access to mail, contacts, calendars and files, which is enough for mail clients when the provider cannot issue these scopes. Full access also grants management permissions to any such token and should only be used together with a strict audience check.


#### `skipAudienceValidation`

> Type: <code>Boolean</code> · default: `false`
>
> Accept access tokens whose aud claim is missing or matches none of this server's resource identifiers or accepted audiences. Tokens issued to any application at the provider will then be accepted.


#### `allowIdTokenClaims`

> Type: <code>Boolean</code> · default: `false`
>
> Accept JWT access tokens that carry ID token claims such as nonce or at_hash. Needed for providers whose access tokens are copies of the ID token. When enabled, an ID token can be presented as an access token.


#### `lenientIssuerMatch`

> Type: <code>Boolean</code> · default: `false`
>
> Ignore a trailing slash difference between the configured issuer URL and the issuer reported by the provider and found in tokens


#### `trustedProvider`

> Type: <code>Boolean</code> · [enterprise](/docs/server/enterprise) · default: `false`
>
> Let a directory owned by a tenant contact its provider on private networks and over plain HTTP, as a directory owned by the server does. Only a superuser can save a directory with this setting enabled, so a tenant administrator cannot change a trusted directory afterwards.





### DnsServerBootstrap

Automatic DNS server management.


- **`Manual`**: Manual DNS server management. No additional fields.
- **`Tsig`**: RFC2136 (TSIG). Carries the fields of [`DnsServerTsig`](#dnsservertsig).
- **`Cloudflare`**: Cloudflare. Carries the fields of [`DnsServerCloudflare`](#dnsservercloudflare).
- **`DigitalOcean`**: DigitalOcean. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`DeSEC`**: DeSEC. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`Ovh`**: OVH. Carries the fields of [`DnsServerOvh`](#dnsserverovh).
- **`Bunny`**: BunnyDNS. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`Porkbun`**: Porkbun. Carries the fields of [`DnsServerPorkbun`](#dnsserverporkbun).
- **`Dnsimple`**: DNSimple. Carries the fields of [`DnsServerDnsimple`](#dnsserverdnsimple).
- **`Spaceship`**: Spaceship. Carries the fields of [`DnsServerSpaceship`](#dnsserverspaceship).
- **`Route53`**: AWS Route53. Carries the fields of [`DnsServerRoute53`](#dnsserverroute53).
- **`GoogleCloudDns`**: Google Cloud DNS. Carries the fields of [`DnsServerGoogleCloudDns`](#dnsservergoogleclouddns).
- **`Alidns`**: Alibaba Cloud DNS. Carries the fields of [`DnsServerAlidns`](#dnsserveralidns).
- **`ArvanCloud`**: ArvanCloud. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`Autodns`**: InterNetX AutoDNS. Carries the fields of [`DnsServerAutodns`](#dnsserverautodns).
- **`AzureDns`**: Microsoft Azure DNS. Carries the fields of [`DnsServerAzureDns`](#dnsserverazuredns).
- **`BaiduCloud`**: Baidu Cloud DNS. Carries the fields of [`DnsServerBaiduCloud`](#dnsserverbaiducloud).
- **`BluecatV2`**: BlueCat Address Manager. Carries the fields of [`DnsServerBluecatV2`](#dnsserverbluecatv2).
- **`ClouDns`**: ClouDNS. Carries the fields of [`DnsServerClouDns`](#dnsservercloudns).
- **`Constellix`**: Constellix. Carries the fields of [`DnsServerConstellix`](#dnsserverconstellix).
- **`Cpanel`**: cPanel. Carries the fields of [`DnsServerCpanel`](#dnsservercpanel).
- **`Ddnss`**: DDNSS.de. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`DnsMadeEasy`**: DNS Made Easy. Carries the fields of [`DnsServerDnsMadeEasy`](#dnsserverdnsmadeeasy).
- **`Domeneshop`**: Domeneshop. Carries the fields of [`DnsServerDomeneshop`](#dnsserverdomeneshop).
- **`Dreamhost`**: Dreamhost. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`DuckDns`**: DuckDNS. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`Dynu`**: Dynu. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`EasyDns`**: EasyDNS. Carries the fields of [`DnsServerEasyDns`](#dnsservereasydns).
- **`EdgeDns`**: Akamai EdgeDNS. Carries the fields of [`DnsServerEdgeDns`](#dnsserveredgedns).
- **`Exoscale`**: Exoscale. Carries the fields of [`DnsServerExoscale`](#dnsserverexoscale).
- **`FreeMyIp`**: freemyip.com. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`GandiV5`**: Gandi LiveDNS v5. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`Gcore`**: Gcore. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`Glesys`**: GleSYS. Carries the fields of [`DnsServerGlesys`](#dnsserverglesys).
- **`Godaddy`**: GoDaddy. Carries the fields of [`DnsServerGodaddy`](#dnsservergodaddy).
- **`Hetzner`**: Hetzner. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`HostingDe`**: hosting.de. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`Hostinger`**: Hostinger. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`HuaweiCloud`**: Huawei Cloud DNS. Carries the fields of [`DnsServerHuaweiCloud`](#dnsserverhuaweicloud).
- **`Hurricane`**: Hurricane Electric. Carries the fields of [`DnsServerHurricane`](#dnsserverhurricane).
- **`IbmCloud`**: IBM Cloud. Carries the fields of [`DnsServerIbmCloud`](#dnsserveribmcloud).
- **`Infoblox`**: Infoblox NIOS WAPI. Carries the fields of [`DnsServerInfoblox`](#dnsserverinfoblox).
- **`Infomaniak`**: Infomaniak. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`Inwx`**: INWX. Carries the fields of [`DnsServerInwx`](#dnsserverinwx).
- **`Ionos`**: IONOS. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`Ipv64`**: IPv64. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`Joker`**: Joker. Carries the fields of [`DnsServerJoker`](#dnsserverjoker).
- **`Lightsail`**: AWS Lightsail. Carries the fields of [`DnsServerLightsail`](#dnsserverlightsail).
- **`Linode`**: Linode. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`LuaDns`**: LuaDNS. Carries the fields of [`DnsServerLuaDns`](#dnsserverluadns).
- **`MythicBeasts`**: Mythic Beasts. Carries the fields of [`DnsServerMythicBeasts`](#dnsservermythicbeasts).
- **`Namecheap`**: Namecheap. Carries the fields of [`DnsServerNamecheap`](#dnsservernamecheap).
- **`NameDotCom`**: Name.com. Carries the fields of [`DnsServerNameDotCom`](#dnsservernamedotcom).
- **`NameSilo`**: NameSilo. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`Netcup`**: Netcup. Carries the fields of [`DnsServerNetcup`](#dnsservernetcup).
- **`Netlify`**: Netlify. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`Nifcloud`**: Nifcloud. Carries the fields of [`DnsServerNifcloud`](#dnsservernifcloud).
- **`Ns1`**: NS1. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`OracleCloud`**: Oracle Cloud. Carries the fields of [`DnsServerOracleCloud`](#dnsserveroraclecloud).
- **`Plesk`**: Plesk. Carries the fields of [`DnsServerPlesk`](#dnsserverplesk).
- **`Safedns`**: ANS SafeDNS. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`Scaleway`**: Scaleway. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`TencentCloud`**: Tencent Cloud DNSPod. Carries the fields of [`DnsServerTencentCloud`](#dnsservertencentcloud).
- **`Transip`**: TransIP. Carries the fields of [`DnsServerTransip`](#dnsservertransip).
- **`UltraDns`**: UltraDNS. Carries the fields of [`DnsServerUltraDns`](#dnsserverultradns).
- **`Vercel`**: Vercel. Carries the fields of [`DnsServerVercel`](#dnsserververcel).
- **`Volcengine`**: Volcano Engine. Carries the fields of [`DnsServerVolcengine`](#dnsservervolcengine).
- **`Vultr`**: Vultr. Carries the fields of [`DnsServerCloud`](#dnsservercloud).
- **`WebSupport`**: WebSupport. Carries the fields of [`DnsServerWebSupport`](#dnsserverwebsupport).
- **`YandexCloud`**: Yandex Cloud. Carries the fields of [`DnsServerYandexCloud`](#dnsserveryandexcloud).
- **`PowerDns`**: PowerDNS Authoritative. Carries the fields of [`DnsServerPowerDns`](#dnsserverpowerdns).




### DnsServerTsig

RFC2136 TSIG DNS server.



#### `host`

> Type: <code>IpAddr</code> · required
>
> The IP address of the DNS server


#### `port`

> Type: <code>UnsignedInt</code> · default: `53` · max: 65535 · min: 1
>
> The port used to communicate with the DNS server


#### `keyName`

> Type: <code>String</code> · required
>
> The key used to authenticate with the DNS server


#### `key`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> The secret or token used to authenticate with the DNS server


#### `protocol`

> Type: [<code>IpProtocol</code>](#ipprotocol) · default: `"udp"`
>
> The protocol used to communicate with the DNS server


#### `tsigAlgorithm`

> Type: [<code>TsigAlgorithm</code>](#tsigalgorithm) · default: `"hmac-sha512"`
>
> The TSIG algorithm used to authenticate with the DNS server


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### SecretKey

A secret value provided directly, from an environment variable, or from a file.


- **`Value`**: Secret value. Carries the fields of [`SecretKeyValue`](#secretkeyvalue).
- **`EnvironmentVariable`**: Secret read from environment variable. Carries the fields of [`SecretKeyEnvironmentVariable`](#secretkeyenvironmentvariable).
- **`File`**: Secret read from file. Carries the fields of [`SecretKeyFile`](#secretkeyfile).




### DnsServerCloudflare

Cloudflare DNS server.



#### `secret`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> The secret or token used to authenticate with the DNS server


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerCloud

Cloud DNS server with token authentication.



#### `secret`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> The secret or token used to authenticate with the DNS server


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerOvh

OVH DNS server.



#### `applicationKey`

> Type: <code>String</code> · required
>
> The application key used to authenticate with the OVH DNS server


#### `applicationSecret`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> The application secret used to authenticate with the OVH DNS server


#### `consumerKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> The consumer key used to authenticate with the OVH DNS server


#### `ovhEndpoint`

> Type: [<code>OvhEndpoint</code>](#ovhendpoint) · default: `"ovh-eu"`
>
> Which OVH endpoint to use


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerPorkbun

Porkbun DNS server.



#### `apiKeyId`

> Type: <code>String</code> · required
>
> The public API key identifier used to authenticate with Porkbun


#### `secret`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> The secret API key used to authenticate with Porkbun


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerDnsimple

DNSimple DNS server.



#### `token`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> The API token used to authenticate with DNSimple


#### `accountIdentifier`

> Type: <code>String</code> · required
>
> The account ID used to authenticate with DNSimple


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerSpaceship

Spaceship DNS server.



#### `apiKeyId`

> Type: <code>String</code> · required
>
> The API key identifier used to authenticate with Spaceship


#### `secret`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> The secret or token used to authenticate with the DNS server


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerRoute53

AWS Route53 DNS server.



#### `accessKeyId`

> Type: <code>String</code> · required
>
> The AWS access key ID


#### `secretKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> The AWS secret access key


#### `sessionToken`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Optional session token for temporary AWS credentials


#### `region`

> Type: <code>String</code> · default: `"us-east-1"`
>
> The AWS region


#### `hostedZoneId`

> Type: <code>String?</code>
>
> Hosted zone ID to use (resolved automatically by name if not set)


#### `privateZoneOnly`

> Type: <code>Boolean</code> · default: `false`
>
> Whether to restrict zone resolution to private zones only


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerGoogleCloudDns

Google Cloud DNS server.



#### `serviceAccountJson`

> Type: [<code>SecretText</code>](#secrettext) · required
>
> Service account JSON credentials used to authenticate with Google Cloud


#### `projectId`

> Type: <code>String</code> · required
>
> The Google Cloud project ID that owns the managed zone


#### `managedZone`

> Type: <code>String?</code>
>
> Managed zone name (resolved automatically by longest suffix match if not set)


#### `privateZone`

> Type: <code>Boolean</code> · default: `false`
>
> Whether to restrict zone resolution to private zones only


#### `impersonateServiceAccount`

> Type: <code>String?</code>
>
> Optional service account email to impersonate


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### SecretText

A secret text value provided directly, from an environment variable, or from a file.


- **`Text`**: Secret value. Carries the fields of [`SecretTextValue`](#secrettextvalue).
- **`EnvironmentVariable`**: Secret read from environment variable. Carries the fields of [`SecretKeyEnvironmentVariable`](#secretkeyenvironmentvariable).
- **`File`**: Secret read from file. Carries the fields of [`SecretKeyFile`](#secretkeyfile).




### DnsServerAlidns

Alibaba Cloud DNS server.



#### `accessKeyId`

> Type: <code>String</code> · required
>
> The Alibaba Cloud access key ID


#### `secretKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> The Alibaba Cloud access key secret


#### `region`

> Type: <code>String?</code>
>
> Optional regional endpoint (defaults to the global endpoint)


#### `sessionToken`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Optional STS security token for temporary credentials


#### `line`

> Type: <code>String?</code>
>
> Optional ISP line identifier (used for split-resolution accounts)


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerAutodns

InterNetX AutoDNS server.



#### `username`

> Type: <code>String</code> · required
>
> AutoDNS account username


#### `password`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> AutoDNS account password


#### `context`

> Type: <code>UnsignedInt?</code>
>
> Optional account context identifier


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerAzureDns

Microsoft Azure DNS server (OAuth2 client credentials).



#### `tenantId`

> Type: <code>String</code> · required
>
> Azure Active Directory tenant ID


#### `clientId`

> Type: <code>String</code> · required
>
> Application (client) ID


#### `clientSecret`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Application client secret


#### `subscriptionId`

> Type: <code>String</code> · required
>
> Azure subscription ID that owns the DNS zone


#### `resourceGroup`

> Type: <code>String</code> · required
>
> Resource group that contains the DNS zone


#### `environment`

> Type: [<code>AzureEnvironment</code>](#azureenvironment) · default: `"public"`
>
> Azure cloud environment


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerBaiduCloud

Baidu Cloud DNS server.



#### `accessKeyId`

> Type: <code>String</code> · required
>
> Baidu Cloud access key ID


#### `secretKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Baidu Cloud secret key


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerBluecatV2

BlueCat Address Manager v2 REST API.



#### `url`

> Type: <code>Uri</code> · required
>
> Base URL of the BlueCat Address Manager


#### `username`

> Type: <code>String</code> · required
>
> BlueCat account username


#### `password`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> BlueCat account password


#### `configName`

> Type: <code>String</code> · required
>
> BlueCat configuration name


#### `viewName`

> Type: <code>String</code> · required
>
> BlueCat DNS view name


#### `skipDeploy`

> Type: <code>Boolean</code> · default: `false`
>
> Skip deploying changes after applying them


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerClouDns

ClouDNS server.



#### `authId`

> Type: <code>String?</code>
>
> ClouDNS auth ID (use either auth-id or sub-auth-id)


#### `subAuthId`

> Type: <code>String?</code>
>
> ClouDNS sub-auth ID


#### `password`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> ClouDNS auth password


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerConstellix

Constellix DNS server.



#### `apiKeyId`

> Type: <code>String</code> · required
>
> Constellix API key identifier


#### `secretKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Constellix secret key


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerCpanel

cPanel UAPI DNS server.



#### `url`

> Type: <code>Uri</code> · required
>
> Base URL of the cPanel server (e.g. https://host:2083)


#### `username`

> Type: <code>String</code> · required
>
> cPanel account username


#### `token`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> cPanel API token


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerDnsMadeEasy

DNS Made Easy DNS server.



#### `apiKeyId`

> Type: <code>String</code> · required
>
> DNS Made Easy API key identifier


#### `secret`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> DNS Made Easy API secret


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerDomeneshop

Domeneshop DNS server.



#### `token`

> Type: <code>String</code> · required
>
> Domeneshop API token (the public half of the credential, paired with the API secret)


#### `secret`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Domeneshop API secret


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerEasyDns

EasyDNS REST API server.



#### `token`

> Type: <code>String</code> · required
>
> EasyDNS API token (the public half of the credential, paired with the key)


#### `key`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> EasyDNS key


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerEdgeDns

Akamai EdgeDNS server.



#### `host`

> Type: <code>String</code> · required
>
> Akamai API host


#### `clientToken`

> Type: <code>String</code> · required
>
> Akamai client token


#### `clientSecret`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Akamai client secret


#### `accessToken`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Akamai access token


#### `accountSwitchKey`

> Type: <code>String?</code>
>
> Optional account switch key for managing multiple accounts


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerExoscale

Exoscale DNS server.



#### `apiKeyId`

> Type: <code>String</code> · required
>
> Exoscale API key identifier


#### `secret`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Exoscale API secret


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerGlesys

GleSYS DNS server.



#### `username`

> Type: <code>String</code> · required
>
> GleSYS API username (the account or project name)


#### `apiKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> GleSYS API key


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerGodaddy

GoDaddy DNS server.



#### `apiKeyId`

> Type: <code>String</code> · required
>
> GoDaddy API key identifier


#### `secret`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> GoDaddy API secret


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerHuaweiCloud

Huawei Cloud DNS server.



#### `accessKeyId`

> Type: <code>String</code> · required
>
> Huawei Cloud access key ID


#### `secretKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Huawei Cloud secret key


#### `region`

> Type: <code>String</code> · default: `"ap-southeast-1"`
>
> Huawei Cloud region


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerHurricane

Hurricane Electric free DNS service.



#### `credentials`

> Type: <code>List&lt;</code>[<code>HurricaneCredential</code>](#hurricanecredential)<code>&gt;</code> · min items: 1
>
> Per-zone Hurricane Electric DDNS keys


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### HurricaneCredential

Hurricane Electric per-zone DDNS credential.



#### `zone`

> Type: <code>DomainName</code> · required
>
> DNS zone (origin) the credential applies to


#### `secret`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> DDNS key for the zone





### DnsServerIbmCloud

IBM Cloud (SoftLayer classic) DNS server.



#### `username`

> Type: <code>String</code> · required
>
> IBM Cloud account username


#### `apiKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> IBM Cloud API key


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerInfoblox

Infoblox NIOS WAPI server.



#### `host`

> Type: <code>String</code> · required
>
> Infoblox grid master host


#### `port`

> Type: <code>UnsignedInt?</code> · max: 65535 · min: 1
>
> Optional port (defaults to 443)


#### `username`

> Type: <code>String</code> · required
>
> Infoblox account username


#### `password`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Infoblox account password


#### `wapiVersion`

> Type: <code>String?</code>
>
> WAPI version to use (defaults to 2.11)


#### `dnsView`

> Type: <code>String?</code>
>
> DNS view name (defaults to External)


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerInwx

INWX DNS server.



#### `username`

> Type: <code>String</code> · required
>
> INWX account username


#### `password`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> INWX account password


#### `sharedSecret`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Optional shared secret for TOTP-based two-factor authentication


#### `sandbox`

> Type: <code>Boolean</code> · default: `false`
>
> Use the INWX sandbox API instead of production


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerJoker

Joker DMAPI DNS server.



#### `auth`

> Type: [<code>JokerAuth</code>](#jokerauth) · required
>
> Joker authentication method


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### JokerAuth

Joker DMAPI authentication credentials.


- **`ApiKey`**: API Key. Carries the fields of [`JokerAuthApiKey`](#jokerauthapikey).
- **`UsernamePassword`**: Username and Password. Carries the fields of [`JokerAuthUsernamePassword`](#jokerauthusernamepassword).




### JokerAuthApiKey

Joker API key authentication.



#### `apiKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Joker DMAPI API key





### JokerAuthUsernamePassword

Joker username/password authentication.



#### `username`

> Type: <code>String</code> · required
>
> Joker DMAPI account username


#### `password`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Joker DMAPI account password





### DnsServerLightsail

AWS Lightsail DNS server.



#### `accessKeyId`

> Type: <code>String</code> · required
>
> AWS access key ID


#### `secretKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> AWS secret access key


#### `sessionToken`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Optional session token for temporary AWS credentials


#### `region`

> Type: <code>String?</code>
>
> AWS region (defaults to us-east-1)


#### `domain`

> Type: <code>String?</code>
>
> Optional Lightsail domain name to scope record operations to


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerLuaDns

LuaDNS server.



#### `username`

> Type: <code>String</code> · required
>
> LuaDNS account email or username


#### `token`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> LuaDNS API token


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerMythicBeasts

Mythic Beasts DNSv2 server.



#### `username`

> Type: <code>String</code> · required
>
> Mythic Beasts API key ID


#### `password`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Mythic Beasts API key secret


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerNamecheap

Namecheap DNS server.



#### `apiUser`

> Type: <code>String</code> · required
>
> Namecheap API user


#### `apiKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Namecheap API key


#### `clientIp`

> Type: <code>String</code> · required
>
> Whitelisted client IP address registered with Namecheap


#### `username`

> Type: <code>String?</code>
>
> Optional account username (defaults to the API user)


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerNameDotCom

Name.com v4 DNS server.



#### `username`

> Type: <code>String</code> · required
>
> Name.com account username


#### `token`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Name.com API token


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerNetcup

Netcup CloudDNS server.



#### `apiKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Netcup API key used to authenticate with the netcup REST API


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerNifcloud

Nifcloud DNS server.



#### `accessKeyId`

> Type: <code>String</code> · required
>
> Nifcloud access key ID


#### `secretKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Nifcloud secret key


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerOracleCloud

Oracle Cloud Infrastructure DNS server.



#### `tenancyOcid`

> Type: <code>String</code> · required
>
> Tenancy OCID


#### `userOcid`

> Type: <code>String</code> · required
>
> User OCID


#### `fingerprint`

> Type: <code>String</code> · required
>
> API signing key fingerprint


#### `privateKeyPem`

> Type: [<code>SecretText</code>](#secrettext) · required
>
> API signing private key in PEM format


#### `privateKeyPassword`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Optional passphrase for the private key


#### `region`

> Type: <code>String</code> · required
>
> OCI region (e.g. us-ashburn-1)


#### `compartmentOcid`

> Type: <code>String</code> · required
>
> Compartment OCID that owns the DNS zone


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerPlesk

Plesk REST API DNS server.



#### `url`

> Type: <code>Uri</code> · required
>
> Base URL of the Plesk server (e.g. https://host:8443)


#### `apiKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Plesk API key


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerTencentCloud

Tencent Cloud DNSPod server.



#### `accessKeyId`

> Type: <code>String</code> · required
>
> Tencent Cloud SecretId that identifies the API key


#### `secretKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Tencent Cloud secret key


#### `region`

> Type: <code>String?</code>
>
> Optional regional endpoint


#### `sessionToken`

> Type: [<code>SecretKeyOptional</code>](#secretkeyoptional) · default: `{"@type":"None"}`
>
> Optional STS session token for temporary credentials


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerTransip

TransIP v6 DNS server.



#### `username`

> Type: <code>String</code> · required
>
> TransIP account login


#### `privateKeyPem`

> Type: [<code>SecretText</code>](#secrettext) · required
>
> TransIP private key in PEM format


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerUltraDns

UltraDNS REST API server.



#### `username`

> Type: <code>String</code> · required
>
> UltraDNS account username


#### `password`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> UltraDNS account password


#### `url`

> Type: <code>Uri?</code>
>
> Optional REST API base URL override


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerVercel

Vercel DNS server.



#### `token`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Vercel auth token


#### `teamId`

> Type: <code>String?</code>
>
> Optional team ID to scope API requests to


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerVolcengine

Volcano Engine DNS server.



#### `accessKeyId`

> Type: <code>String</code> · required
>
> Volcengine access key ID


#### `secretKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> Volcengine secret key


#### `region`

> Type: <code>String?</code>
>
> Optional regional endpoint


#### `host`

> Type: <code>String?</code>
>
> Optional API host override


#### `scheme`

> Type: <code>String?</code>
>
> Optional URL scheme (http or https)


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerWebSupport

WebSupport DNS server.



#### `apiKeyId`

> Type: <code>String</code> · required
>
> WebSupport API key identifier


#### `secret`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> WebSupport API secret


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerYandexCloud

Yandex Cloud DNS server.



#### `apiKey`

> Type: [<code>SecretText</code>](#secrettext) · required
>
> Base64-encoded IAM service account key JSON


#### `folderId`

> Type: <code>String</code> · required
>
> Yandex Cloud folder ID that owns the DNS zone


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





### DnsServerPowerDns

PowerDNS Authoritative HTTP API server.



#### `apiKey`

> Type: [<code>SecretKey</code>](#secretkey) · required
>
> PowerDNS API key


#### `url`

> Type: <code>Uri?</code>
>
> Base URL of the PowerDNS HTTP API (defaults to http://localhost:8081)


#### `serverId`

> Type: <code>String?</code>
>
> PowerDNS server ID used in API paths (defaults to localhost)


#### `description`

> Type: <code>String</code> · required
>
> Short description of this DNS server


#### `memberTenantId`

> Type: <code>Id&lt;</code>[<code>Tenant</code>](/docs/ref/object/tenant)<code>&gt;?</code> · [enterprise](/docs/server/enterprise)
>
> Identifier for the tenant this DNS server belongs to


#### `timeout`

> Type: <code>Duration</code> · default: `30000`
>
> Request timeout for the DNS server


#### `ttl`

> Type: <code>Duration</code> · default: `300000`
>
> The TTL for new DNS record


#### `pollInterval`

> Type: <code>Duration</code> · default: `15000`
>
> How often to check for DNS records to propagate


#### `propagationTimeout`

> Type: <code>Duration</code> · default: `60000`
>
> How long to wait for DNS records to propagate


#### `propagationDelay`

> Type: <code>Duration?</code>
>
> Initial delay before first propagation check (useful for slow providers)





## Enums


### PostgreSqlRecyclingMethod



| Value | Label |
|---|---|
| `fast` | Fast recycling method |
| `verified` | Verified recycling method |
| `clean` | Clean recycling method |


### OidcOpaqueTokenValidation



| Value | Label |
|---|---|
| `none` | Disabled |
| `userInfo` | UserInfo endpoint (no audience or scope checks) |
| `introspection` | Token introspection (RFC 7662) |


### OidcIntrospectionAuth



| Value | Label |
|---|---|
| `clientSecretBasic` | HTTP Basic (client_secret_basic) |
| `clientSecretPost` | Form parameters (client_secret_post) |
| `none` | No authentication |


### OidcUnscopedTokenPolicy



| Value | Label |
|---|---|
| `reject` | Reject |
| `interoperable` | Interoperable services only |
| `full` | Full access (unsafe) |


### IpProtocol



| Value | Label |
|---|---|
| `udp` | UDP |
| `tcp` | TCP |


### TsigAlgorithm



| Value | Label |
|---|---|
| `hmac-md5` | HMAC-MD5 |
| `gss` | GSS |
| `hmac-sha1` | HMAC-SHA1 |
| `hmac-sha224` | HMAC-SHA224 |
| `hmac-sha256` | HMAC-SHA256 |
| `hmac-sha256-128` | HMAC-SHA256-128 |
| `hmac-sha384` | HMAC-SHA384 |
| `hmac-sha384-192` | HMAC-SHA384-192 |
| `hmac-sha512` | HMAC-SHA512 |
| `hmac-sha512-256` | HMAC-SHA512-256 |


### OvhEndpoint



| Value | Label |
|---|---|
| `ovh-eu` | OVH EU |
| `ovh-ca` | OVH CA |
| `kimsufi-eu` | Kimsufi EU |
| `kimsufi-ca` | Kimsufi CA |
| `soyoustart-eu` | Soyoustart EU |
| `soyoustart-ca` | Soyoustart CA |


### AzureEnvironment



| Value | Label |
|---|---|
| `public` | Public |
| `china` | China |
| `us-government` | US Government |


