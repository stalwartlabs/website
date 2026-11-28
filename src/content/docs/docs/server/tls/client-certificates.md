---
sidebar_position: 4
title: "Client certificates"
description: "Require clients to present a TLS certificate from trusted certificate authorities before a listener accepts the connection: configuration, revocation lists, implicit TLS, logging and handshake errors."
---

Some services should only be reachable from known devices or systems: an IMAP or JMAP endpoint for managed laptops, a submission port for internal applications, or an HTTPS listener used only by an administration network. A listener can enforce this at the TLS layer by requiring every client to present a certificate issued by a certificate authority that the administrator trusts. A client without such a certificate never gets past the TLS handshake, so it cannot reach the protocol at all, and in particular cannot try passwords against it.

The certificate only gates the connection. It does not identify the user: once the handshake succeeds, the client authenticates as usual, with OAuth, a passkey or a password. Stalwart does not offer SASL `EXTERNAL` and does not map certificates to accounts, so a valid certificate grants no access to any mailbox by itself.

## Configuration

Client certificates are set per listener, in the [`tlsClientAuth`](/docs/ref/object/network-listener#tlsclientauth) field of the [NetworkListener](/docs/ref/object/network-listener) object (found in the WebUI under <!-- breadcrumb:NetworkListener --><svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg> Settings › <svg class="lucide-icon" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ><path d="M17 19a1 1 0 0 1-1-1v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1z" /><path d="M17 21v-2" /><path d="M19 14V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V10" /><path d="M21 21v-2" /><path d="M3 5V3" /><path d="M4 10a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2z" /><path d="M7 5V3" /></svg> Network › Listeners<!-- /breadcrumb:NetworkListener -->). The field has two variants:

- `Disabled`: the listener does not request a client certificate. This is the setting of every listener unless changed.
- `Required`: every client must present a valid certificate issued by one of the certificate authorities in `caCertificates`, otherwise the handshake fails.

`caCertificates` holds one or more CA certificates in PEM format. Any certificate that chains to one of them is accepted, whatever its subject, so the authorities listed here should issue certificates only to the clients that may connect. A dedicated internal CA serves this purpose better than a public one. When a client certificate carries an extended key usage extension, the extension must include TLS client authentication.

Both certificate fields take their value inline (`Text`), from an environment variable (`EnvironmentVariable`) or from a file (`File`). The following listener accepts IMAP with implicit TLS on port 993 only from clients that hold a certificate from an internal CA, and reads both the CA certificate and the revocation list from files:

```json
{
  "name": "imaps",
  "protocol": "imap",
  "bind": {"[::]:993": true},
  "useTls": true,
  "implicitTls": true,
  "tlsClientAuth": {
    "@type": "Required",
    "caCertificates": {"@type": "File", "filePath": "/etc/stalwart/client-ca.pem"},
    "revocationLists": {"@type": "File", "filePath": "/etc/stalwart/client-ca.crl"}
  }
}
```

The requirement applies to every client of the listener. On an HTTPS listener this includes web browsers opening the WebUI and every JMAP, CalDAV and CardDAV client, so a service meant for a restricted group usually gets a listener of its own, while the general listeners keep `tlsClientAuth` disabled. ACME TLS-ALPN-01 challenges are still answered on a listener that requires client certificates, because the server handles them before the client certificate check.

## Revocation lists

`revocationLists` takes one or more certificate revocation lists (CRLs) in PEM format. A client certificate listed in one of them is rejected. A certificate issued by an authority for which no list is supplied is accepted, so a CRL only needs to be supplied for the authorities that actually revoke certificates.

The server reads the lists when the listener starts and does not fetch them from distribution points. A newly published list therefore takes effect only after it has been placed in the setting, or in the file it is read from, and the server has restarted.

## Implicit TLS requirement

Client certificates require a listener with both [`useTls`](/docs/ref/object/network-listener#usetls) and [`implicitTls`](/docs/ref/object/network-listener#implicittls) enabled, which means a port where the connection starts with the TLS handshake, as [RFC 8314](https://www.rfc-editor.org/rfc/rfc8314) describes for ports 465, 993 and 995. On a STARTTLS port the connection starts in plain text, and a client that never sends `STARTTLS` would reach the protocol without presenting any certificate, so the requirement could be bypassed.

The server refuses this combination. Saving a listener that requires client certificates without implicit TLS fails with the error `Client certificates require TLS with implicit TLS enabled`. A listener that reaches startup with this combination anyway is not started, and the server logs a `registry.build-error` event for it with the reason `Client certificates require implicit TLS, otherwise clients can skip the handshake`.

[Listeners](/docs/server/listener#implicit-tls-and-starttls) explains the two TLS modes.

## Applying changes

Changes to `tlsClientAuth`, including a new revocation list, take effect only when the server restarts, like other [listener changes](/docs/server/listener#applying-changes). Reloading the settings or the TLS certificates does not rebuild the client certificate check.

The CA certificates and revocation lists are checked when the listener is saved, and an invalid value is refused with an error that names the problem. When they cannot be loaded at startup, for example because a file is missing or no longer parses, the listener is not started, and the server logs a `registry.build-error` event with the reason `Invalid client certificate settings: <error>`. The listener is never started without TLS or without the client certificate check.

## Logging

For each connection on an implicit-TLS listener that presented a client certificate, the event that opens the session, such as `imap.connection-start` or `http.connection-start`, carries two extra keys: `subject`, the subject name of the client certificate, and `fingerprint`, its SHA-256 fingerprint in hexadecimal. These keys identify which device or system opened a session. The connection start events are logged at the `debug` level, so the [tracer](/docs/telemetry/tracing/) must include that level for them to appear.

## Rejected clients

A client that presents no certificate, or a certificate that does not validate, fails the handshake. The server logs a `tls.handshake-error` event with the reason given by the TLS library, for example:

- `peer sent no certificates`: the client did not present a certificate, usually because none is configured for it.
- `invalid peer certificate: UnknownIssuer`: the certificate does not chain to any of the certificate authorities in `caCertificates`.
- `invalid peer certificate: Revoked`: the certificate is listed in one of the revocation lists.

Expired certificates and certificates without the TLS client authentication usage are rejected in the same way, with a reason that says so.
