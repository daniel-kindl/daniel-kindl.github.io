# Operations

This page is for the owner, who deploys and operates the live site. For code changes, see
[`CONTRIBUTING.md`](../CONTRIBUTING.md).

## Environment

| Part           | What it does                                                                                                                                                |
| :------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cloudflare     | The Worker `portfolio` serves the files in `dist/`. Cloudflare also holds the DNS of `danielkindl.dev`, gives the HTTPS certificate and runs Web Analytics. |
| GitHub Pages   | Holds a second copy of the site for a rollback. It also redirects `www.danielkindl.dev` and `daniel-kindl.github.io` to the site.                           |
| GitHub Actions | Checks each pull request and deploys each push to `master` to both hosts.                                                                                   |

The canonical origin is `https://danielkindl.dev` (ADR #13). The Worker route `danielkindl.dev/*`
sends its traffic to the Worker. The route is not in `cloudflare.config.ts`, because the deploy token
cannot read routes (ADR #37). `next.danielkindl.dev` serves the same files.

The response headers are in `public/_headers`. The other Cloudflare settings are in the Cloudflare
dashboard. ADR #24 in [`tech-decisions.md`](tech-decisions.md) records their intended state. A
change to a setting needs a new ADR entry. The newest entry for a setting gives its intended value.

The site has no database and no user data. The deploy to GitHub Pages uses the OIDC token of the
workflow. The deploy to Cloudflare uses the one secret, `CLOUDFLARE_API_TOKEN`. To restore the site,
deploy `master` again.

## Deploy

A merge to `master` starts `.github/workflows/deploy.yml`:

1. The `build` job runs `./eng/verify.sh` and uploads `dist/`. It has read access only. A failure
   stops the deploy, and the live site does not change.
2. The `deploy` job publishes the artifact to GitHub Pages. Only this job has `pages: write` and
   `id-token: write`, and it runs no repository code.
3. The `cloudflare` job uploads the same files to the Worker. This changes the live site. If only
   this job fails, the live site keeps the last deploy.

For up to 35 seconds in a deploy, a new file can return 404 to some visitors.

A deploy takes about one minute. Only one deploy runs at a time, and a new deploy waits for the
current one.

To deploy `master` again with no new commit, start the `Production Deployment` workflow by hand
from the Actions tab.

## Check a deploy

1. Open the `Production Deployment` run for the merge commit. Make sure that it passed.
2. Open `https://danielkindl.dev` in a browser. Make sure that the change shows.
3. Open the `Lighthouse` run for the same commit. A failure on `master` does not stop the deploy,
   but fix it in the next pull request.

To check the live headers or the analytics script, use a browser or a browser-like request. A plain
`curl` does not show the Cloudflare beacon.

## Monitor

- Cloudflare Web Analytics shows the visits.
- The `Lighthouse` workflow runs on each push to `master` with the budgets in
  [`lighthouserc.json`](../lighthouserc.json).
- No uptime check and no alert exist. A failed workflow sends the usual GitHub notification.

## Maintain

- Dependabot opens weekly pull requests for npm packages and GitHub Actions
  ([`.github/dependabot.yml`](../.github/dependabot.yml)). Each one passes the same checks as other
  pull requests.
- To change the Node.js major version, use one pull request. Change `.nvmrc`, `engines.node` in
  `package.json` and `package-lock.json`, the `node-version` in each workflow and `NODE_MAJOR` in
  `test/node-version.test.ts`. Record the decision as an ADR entry. See ADR #27.

## Roll back

ADR #24 and ADR #37 are the source for these steps.

- Bad content or code: open a revert pull request. The required checks run. The squash merge
  deploys the revert.
- Cloudflare does not serve the site correctly: go back to GitHub Pages. In the Cloudflare dashboard,
  open Workers & Pages > `portfolio` > Settings > Domains & Routes and delete the route
  `danielkindl.dev/*`. The DNS records still point to GitHub Pages, so it serves the site again in
  some seconds.
- Bad Cloudflare setting: set the setting back to its intended value.
- A Cloudflare feature breaks the site, for example a script that Web Analytics injects: turn off
  that feature.

Do not set the DNS records to "DNS only" and do not pause Cloudflare. Visitors then connect to GitHub
Pages directly and get a certificate error, because the GitHub Pages certificate is not valid.

## Common failures

| Indicator                                                        | Cause                                                                                 | Recovery                                                                                                      |
| :--------------------------------------------------------------- | :------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------ |
| The `Production Deployment` run fails at `Verify` (`build` job). | A check failed on `master`. The site keeps the last deploy.                           | Read the step log. Fix the problem in a pull request.                                                         |
| The `deploy` job fails at `Deploy to GitHub Pages`.              | A GitHub Pages or Actions problem.                                                    | Check the GitHub status page. Start the workflow again by hand.                                               |
| The `cloudflare` job fails at `Deploy to Cloudflare`.            | A Cloudflare problem, or the token is not valid. The live site keeps the last deploy. | Read the step log. Check the Cloudflare status page. For a token problem, replace the token as in "Security". |
| Visitors get a certificate error.                                | A request reached GitHub Pages without Cloudflare.                                    | Turn the Cloudflare proxy on for the DNS records.                                                             |
| The site loops between HTTP and HTTPS.                           | The SSL/TLS mode is Flexible.                                                         | Set the SSL/TLS mode to Full (ADR #24).                                                                       |
| A `mailto:` link points to `/cdn-cgi/l/email-protection`.        | Email Address Obfuscation is on.                                                      | Turn it off (ADR #24).                                                                                        |
| A response header from ADR #24 is missing.                       | `public/_headers` or the setting changed.                                             | Restore the header in `public/_headers`, or the setting from ADR #24.                                         |

## Security

`CLOUDFLARE_API_TOKEN` is a secret of the GitHub environment `cloudflare`, which only `master` can
use. The token can change each Worker in the Cloudflare account. It cannot change DNS, domains or
zone settings. If it leaks, delete the token `GitHub Actions: deploy portfolio` in the Cloudflare
dashboard, create a new one with the permission `Workers Scripts: Edit` and replace the secret.

To report a vulnerability, see [`SECURITY.md`](../SECURITY.md).
