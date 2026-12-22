# Daniel Kindl Portfolio

[![CI](https://img.shields.io/github/actions/workflow/status/daniel-kindl/daniel-kindl.github.io/ci.yml?event=pull_request&label=CI&logo=githubactions&logoColor=white)](https://github.com/daniel-kindl/daniel-kindl.github.io/actions/workflows/ci.yml)
[![Deploy](https://img.shields.io/github/actions/workflow/status/daniel-kindl/daniel-kindl.github.io/deploy.yml?branch=master&label=Deploy&logo=githubactions&logoColor=white)](https://github.com/daniel-kindl/daniel-kindl.github.io/actions/workflows/deploy.yml)
[![Lighthouse](https://img.shields.io/github/actions/workflow/status/daniel-kindl/daniel-kindl.github.io/lighthouse.yml?branch=master&label=Lighthouse&logo=githubactions&logoColor=white)](https://github.com/daniel-kindl/daniel-kindl.github.io/actions/workflows/lighthouse.yml)
[![License: MIT](https://img.shields.io/github/license/daniel-kindl/daniel-kindl.github.io)](LICENSE)

The source of [danielkindl.dev](https://danielkindl.dev), the portfolio site of Daniel Kindl,
software engineer. The site shows projects as case studies, engineering posts, an About page and a
CV.

The site is static. Astro builds it from MDX files, and GitHub Pages serves it behind Cloudflare.

## Features

- Project and post pages from MDX files. A schema checks the frontmatter at build time.
- A homepage that leads with project screenshots, then further projects and recent posts.
- An RSS feed, tag pages and a reading time on each post and case study.
- A table of contents on each entry with two or more H2 or H3 headings.
- Full-text search with [Pagefind](https://pagefind.app) and a directory you can browse without JavaScript.

## What this repository does not do

- It has no backend, no login and no form. The only input is the search box.
- It has no content management system. Each entry is a file in `src/content/`.
- It has no client-side framework. The scripts of a page stay under a 30 KB budget.
- The site has no version and no release. Each merge to `master` deploys it.
- It does not accept changes from other people. To report a problem, open an issue.

## Run the site

You need the Node.js version in [`.nvmrc`](.nvmrc). The `engines` field in
[`package.json`](package.json) gives the supported range.

```bash
npm ci
npm run dev
```

The development server prints its local URL, by default `http://localhost:4321/`.
In development, search filters titles, summaries and topics. For full-text search, run
`npm run build` and then `npm run preview`. Pagefind builds its index from the generated HTML.

## Documentation

| Page                                               | Read it when you                                          |
| :------------------------------------------------- | :-------------------------------------------------------- |
| [`CONTRIBUTING.md`](CONTRIBUTING.md)               | change the code: setup, checks, workflow and conventions. |
| [`docs/content.md`](docs/content.md)               | add or change a project or a post.                        |
| [`docs/design.md`](docs/design.md)                 | change color, type, layout or figures.                    |
| [`docs/operations.md`](docs/operations.md)         | deploy, check or roll back the live site.                 |
| [`docs/tech-decisions.md`](docs/tech-decisions.md) | need the reason for a stack or tooling decision.          |
| [`AGENTS.md`](AGENTS.md)                           | are a coding agent.                                       |
| [`SECURITY.md`](SECURITY.md)                       | found a vulnerability.                                    |

## License

The code uses the MIT license. See [`LICENSE`](LICENSE). The posts in `src/content/writing` use
CC BY 4.0. The CV text, the bio, the personal images and the logo are all rights reserved. The
fonts keep their own license. [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md) has the details.
