# Security Policy

## Supported versions

Security fixes land in the latest release of the crate and the npm package only.

## Reporting a vulnerability

Please do not open a public issue. Report it privately through GitHub's [private vulnerability reporting][report] (the "Report a vulnerability" button on the Security tab).

Include what is affected (the crate, the npm package, or both), the version or commit, and the steps or a proof of concept. Once the report is confirmed, the fix is developed in a private fork and published with a [GitHub Security Advisory][advisories] that credits you, unless you prefer otherwise.

`Vixum::dev` and the plugin's `/__vixum` endpoints are for local development. A report that needs them exposed to the internet is not a vulnerability in itself.

[report]: https://github.com/riipandi/vixum/security/advisories/new
[advisories]: https://docs.github.com/en/code-security/security-advisories/working-with-repository-security-advisories/about-repository-security-advisories
