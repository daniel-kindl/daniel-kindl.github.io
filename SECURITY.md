# Security Policy

## Scope

This repository is a static portfolio site. Astro builds it, and Cloudflare serves
it. It has no backend, no login and no user accounts. The only visitor input is the search
box, and the search runs in the browser. The build uses only the files and the dependencies in
this repository.

Examples of real concerns:

- Cross-site scripting through content that is not escaped.
- A problem in a dependency or in the supply chain.
- Injection into a CI workflow in `.github/workflows/`.

The site has no versions. Only the code that is deployed from `master` gets fixes.

## Report a vulnerability

Report a vulnerability privately. Do not open a public issue.

- Preferred: use the
  [private vulnerability reporting](https://github.com/daniel-kindl/daniel-kindl.github.io/security/advisories/new)
  of this repository.
- Alternative: send the details and the steps to reproduce to hello@danielkindl.dev.

You get an answer within a few days. A confirmed problem gets a fix as soon as possible. There is
no bug bounty.
