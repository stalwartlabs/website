---
title: Vulnerability Disclosure Policy
description: How to report security vulnerabilities in Stalwart software and services, our response commitments, and the legal safe harbour for good-faith research.
order: 13
lastUpdated: December 5, 2026
---

Stalwart Labs S.L. ('Stalwart Labs', 'we', 'us' or 'our') takes the security of its software and services seriously. This Vulnerability Disclosure Policy sets out how to report a vulnerability, what you can expect from us, and the safe-harbour protections we provide to good-faith security researchers. The corresponding machine-readable file is published at [/.well-known/security.txt](/.well-known/security.txt) in accordance with [RFC 9116](https://www.rfc-editor.org/rfc/rfc9116).

## Scope

This policy applies to:

**In scope:**

- the Stalwart Mail and Collaboration Server, all currently supported versions (see [Supported versions](#supported-versions) below);
- the official Docker images published by Stalwart Labs;
- the websites operated by Stalwart Labs S.L.: **stalw.art**, **account.stalw.art**, and **support.stalw.art**;
- documentation that, if followed, would lead to an insecure deployment.

**Out of scope:**

- third-party integrations, plugins, or forks not maintained by Stalwart Labs;
- vulnerabilities that require physical access to the server hosting Stalwart;
- social engineering of Stalwart staff, customers, or community members;
- denial-of-service or volumetric attacks;
- attacks that depend on already-compromised credentials, unless the vulnerability itself enables credential compromise;
- theoretical findings without a practical exploitation path;
- self-hosted deployments operated by third parties (please contact the operator of the deployment directly).

## Supported versions

We provide security updates for the following versions of Stalwart:

| Version | Supported          | End of support |
| ------- | ------------------ | -------------- |
| 1.x     | :white_check_mark: | TBD            |
| 0.16.x  | :white_check_mark: | TBD            |
| 0.15.x  | :x:                | Ended          |
| 0.14.x  | :x:                | 2026-06-08     |
| 0.13.x  | :x:                | 2026-03-31     |
| < 0.13  | :x:                | Ended          |

We support the current major version and one previous major version. Within the current major version, security fixes are released in the latest minor release only and are not backported to earlier minor releases: every 1.x release is compatible with the previous ones, and upgrading from one 1.x release to a later one requires no migration. We strongly encourage operators to keep their installation on a currently supported version.

## How to report a vulnerability

**Do not report security vulnerabilities through public GitHub issues, public discussions, the Support Portal, social media, or any other public channel.** Public reports give attackers the time window between disclosure and patch release.

Use one of the following private channels:

1. **Email** (preferred): send the details to **security@stalw.art**. PGP encryption is available on request.
2. **GitHub private security advisory**: open a draft advisory in the relevant repository under [github.com/stalwartlabs](https://github.com/stalwartlabs) using the "Report a vulnerability" button on the Security tab.
3. **Backup**: if you have not received an acknowledgement within forty-eight (48) hours, follow up at **hello@stalw.art** referencing your earlier report.

### What to include

To help us triage and address the issue quickly, please include:

**Required:**

- a clear description of the vulnerability and its category (for example, authentication bypass, server-side request forgery, memory corruption);
- the affected component and version, with commit hash where applicable;
- step-by-step reproduction instructions;
- an impact assessment (what could an attacker achieve, under what preconditions).

**Helpful, where available:**

- the configuration required to reproduce the issue;
- proof-of-concept code, scripts, or network captures (please redact any third-party data);
- relevant log excerpts;
- a suggested mitigation or fix.

## Our response process

**Timeline commitments:**

- **Initial acknowledgement:** within twenty-four (24) hours of receipt.
- **Triage and detailed response:** within seventy-two (72) hours, including an initial severity assessment and the channel we will use for ongoing communication.
- **Status updates:** at least every seven (7) days until the issue is resolved.
- **Resolution target:** ninety (90) days from receipt for the majority of issues; longer for issues that require coordinated upstream changes.

**What we will do:**

1. Acknowledge your report and assign an internal tracking identifier.
2. Validate the vulnerability and assess its severity (using CVSS v3.1 unless otherwise specified).
3. Develop, test, and review the fix.
4. Coordinate the disclosure timeline with you, and with relevant upstreams or downstreams where applicable.
5. Release a security update and publish a security advisory through GitHub Security Advisories. Critical issues may receive an out-of-band release.
6. Credit you in the advisory by name or handle, unless you ask us not to (see [Recognition](#recognition)).

## Disclosure policy

We follow coordinated disclosure principles:

- **Default timeline:** ninety (90) days from your initial report to public disclosure.
- **Earlier disclosure:** may occur if the issue is being actively exploited in the wild, or if a coordinated industry-wide disclosure date applies.
- **Later disclosure:** may be necessary for complex issues that require significant code changes, downstream coordination, or operator preparation.
- **Pre-notification:** customers with an active SLA plan are notified of security fixes under embargo before public disclosure, so that patches can be applied in advance. For severe issues, we may also pre-notify operators of other large Stalwart deployments under embargo.

## Legal safe harbour

If you act in good faith and comply with this policy, Stalwart Labs S.L. will:

- **Not** initiate or support legal action against you in connection with your research;
- **Not** report your activity to law enforcement;
- **Not** suspend or terminate your access to the Services in connection with your research;
- consider your activity to be authorised by us, as the owner of the systems concerned, for the purposes of laws on unauthorised access to information systems, such as Article 197 bis of the Spanish Criminal Code and the other national laws implementing Directive 2013/40/EU, the UK Computer Misuse Act 1990 and the U.S. Computer Fraud and Abuse Act;
- consider your activity to be authorised use for the purposes of any anti-circumvention provisions, such as those implementing Article 6 of Directive 2001/29/EC and Article 7 of Directive 2009/24/EC, and section 1201 of the U.S. Digital Millennium Copyright Act;
- waive any claim against you under our [Terms and Conditions](/legal/terms) or [Acceptable Use Policy](/legal/aup) for activity that complies with this policy.

To benefit from this safe harbour, you must:

- **Test only against your own Stalwart installation, or against a deployment operated by Stalwart Labs and explicitly designated as in scope.** Do not test against installations operated by third parties without the operator's authorisation.
- **Not access, modify, exfiltrate, or destroy data** belonging to Stalwart Labs or to any third party. If you incidentally observe data that is not your own, stop, do not retain it, and tell us in your report.
- **Not degrade the availability** of the Services. No volumetric, brute-force, or denial-of-service testing.
- **Not publicly disclose** the vulnerability before the agreed coordinated-disclosure date.
- Act in good faith and not for malicious purpose, extortion, or competitive advantage.

If you are unsure whether a given activity falls within this safe harbour, ask us at **security@stalw.art** before you proceed. We would rather have the conversation than read about it later.

This safe harbour does not authorise activity that violates the rights of third parties, even where it would otherwise be permitted under this policy, and we cannot bind third parties or public prosecutors. If a third party brings legal action against you for activity that complied with this policy, we will make it known that your activity was authorised by us.

## Recognition

We believe in recognising security researchers who help keep Stalwart users safe:

- **Security advisory credit**: by default, we credit reporters in our published GitHub Security Advisories. Tell us if you would prefer to remain anonymous, or if you would like a specific name, handle, or organisation to appear.
- **Hall of fame**: significant contributions may be listed in our security acknowledgements.
- **Stalwart merchandise**: we may send swag for notable contributions.

We do not currently operate a paid bug bounty programme, and we are not affiliated with any third-party bounty platform. Beware of any communication that claims otherwise.

## Regulatory reporting

Stalwart Labs S.L. is the manufacturer of the Stalwart software for the purposes of Regulation (EU) 2024/2847 (the Cyber Resilience Act). Where the Cyber Resilience Act requires it, we notify actively exploited vulnerabilities and severe incidents affecting the security of Stalwart to the competent computer security incident response team (CSIRT) and to ENISA through the single reporting platform, and we inform affected users of the measures they can take. Reports you send us under this policy may therefore be shared with those authorities in confidence; we will tell you if this happens. We will not share your identity with them without your consent unless the law requires it.

If you have found a vulnerability in a component that Stalwart depends on, please also report it to the maintainers of that component. We will coordinate with them where the issue affects Stalwart.

## Personal data

We use the contact details and other personal data in your report only to handle it, to communicate with you, to credit you if you wish, and to meet our legal obligations, as described in our [Privacy Policy](/legal/privacy).

## Security updates

**Stay informed:**

- Subscribe to [GitHub Releases](https://github.com/stalwartlabs/stalwart/releases) for the Stalwart server.
- Watch the [GitHub Security Advisories](https://github.com/stalwartlabs/stalwart/security/advisories) page.
- Operators of the Stalwart Mail and Collaboration Server should monitor the relevant Docker image registry for updated tags.

**Update process:**

- Security updates are normally released as patch versions (for example, 1.2.2 → 1.2.3).
- Critical vulnerabilities may receive out-of-band releases.
- Docker images are updated at the same time as the source release.

## Contact

- **Vulnerability reports:** **security@stalw.art**
- **General security questions:** **hello@stalw.art**
- **PGP key:** available on request to **security@stalw.art**.
- **Postal address:** Stalwart Labs S.L., Attn: Security, Pedro Asua Kalea 69, 01008 Vitoria-Gasteiz, Spain.

## Changes to this policy

We may update this Vulnerability Disclosure Policy from time to time. The current version is dated at the top of this page. The accompanying [/.well-known/security.txt](/.well-known/security.txt) file lists the current policy URL and an `Expires` date in accordance with RFC 9116; we refresh that file before its expiry.
