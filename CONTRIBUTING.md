# Contributing

This page is for the owner and the coding agents that work on this repository. The repository
does not accept changes from other people. To report a problem, open an issue. To report a
vulnerability, see [`SECURITY.md`](SECURITY.md).

## Stack

Astro with TypeScript in strict mode and plain CSS. The build output is static.
[`package.json`](package.json) and `package-lock.json` hold the versions.

## Set up

1. Install the Node.js version in [`.nvmrc`](.nvmrc). The `engines` field in
   [`package.json`](package.json) gives the supported range.
2. Install the locked dependencies with `npm ci`.
3. Start the development server with `npm run dev`.

The site needs no secrets, no environment variables and no services.

## Commands

| Command                      | What it does                                                         |
| :--------------------------- | :------------------------------------------------------------------- |
| `./eng/verify.sh`            | The full gate. See [Checks](#checks).                                |
| `npm run check`              | Lint, the format check, the type check and the unit tests. No build. |
| `npm run dev`                | Start the development server.                                        |
| `npx astro dev --background` | Start the development server in the background.                      |
| `npm run build`              | Build the site into `dist/` and the search index with Pagefind.      |
| `npm run preview`            | Serve `dist/`.                                                       |
| `npm run typecheck`          | Run `astro check`. A hint is an error in the gate.                   |
| `npm test`                   | Run the unit tests in `src/lib/*.test.ts`.                           |
| `npm run lint`               | Run ESLint. `npm run lint:fix` fixes what it can.                    |
| `npm run format:check`       | Check the format with Prettier. `npm run format` writes it.          |

For a background server, `npx astro dev status` shows its state. `npx astro dev logs` shows its
logs, and `npx astro dev stop` stops it.

## Repository map

| Path                        | What it holds                                                                                                    |
| :-------------------------- | :--------------------------------------------------------------------------------------------------------------- |
| `src/pages/`                | One file for each route. `projects/[id].astro`, `videos/[id].astro` and `writing/[id].astro` render the entries. |
| `src/content/`              | The entries: `projects/`, `videos/` and `writing/`. See [`docs/content.md`](docs/content.md).                    |
| `src/content.config.ts`     | The schemas of the three collections.                                                                            |
| `src/components/ui/`        | Shared controls, icons, container and table of contents.                                                         |
| `src/components/portfolio/` | Project cards, screenshots, lists.                                                                               |
| `src/components/videos/`    | The video player and the card on `/videos`.                                                                      |
| `src/components/content/`   | `ReadingBody` with code copying, plus `Figure` and `Swatch` for MDX.                                             |
| `src/assets/`               | Real screenshots in `projects/`, posters in `videos/` and diagrams in `writing/`.                                |
| `src/layouts/Layout.astro`  | Page metadata, theme setup, navigation, header and footer.                                                       |
| `src/data/cv.ts`            | Profile data for the home page, About, CV and search directory.                                                  |
| `src/lib/`                  | Helpers and their unit tests.                                                                                    |
| `src/styles/global.css`     | The reset, the theme variables, the prose styles and the shared classes.                                         |
| `public/`                   | Fonts, icons and the share image.                                                                                |
| `test/`                     | Checks of `dist/`, also in a browser, and of the repository files. They need a fresh build.                      |
| `eng/verify.sh`             | The one gate for local runs, CI and deploy.                                                                      |
| `.github/workflows/`        | CI, Lighthouse, the pull request title check, zizmor and the deploy.                                             |

## Checks

`./eng/verify.sh` runs these steps and stops at the first failure:

1. `npm ci`, in CI or when `node_modules` is missing.
2. `astro sync`, which generates the types that the type-aware lint needs.
3. ESLint with no warnings allowed.
4. The Prettier check.
5. `astro check`. A warning or a hint fails the step.
6. The unit tests in `src/lib/*.test.ts`.
7. The production build. A build warning fails the step.
8. The download of the Chromium build that Playwright needs, when it is missing.
9. The checks in `test/` against `dist/`. `test/browser.test.ts` opens the site in Chromium.

Run it before you open a pull request. CI runs the same script. No coverage gate exists.

A pull request to `master` must pass three checks before it can merge:

- `validate`: `./eng/verify.sh` (`.github/workflows/ci.yml`).
- `lighthouse`: the budgets in [`lighthouserc.json`](lighthouserc.json), on the URLs listed there
  (`.github/workflows/lighthouse.yml`). The budgets include 30 KB of script and 96 KB of fonts.
- `pr-title`: the title format (`.github/workflows/pr-title.yml`).

The `zizmor` workflow (`.github/workflows/zizmor.yml`) lints the workflow files on each pull request.
It is not a required check. Every checkout sets `persist-credentials: false`.

The repository has no command that runs the `lighthouse` check locally. Read its result on the
pull request.

## Workflow

1. Start from an issue. A trivial content fix can skip the issue when the person who asked says so.
2. Branch from `master` as `type/<issue>-slug`, for example `content/149-update-projects`.
3. Write each commit subject as `type: description`. The full subject has 50 characters or fewer.
   `.github/workflows/pr-title.yml` lists the types. Add no body and
   no trailer. Use `content:` for a change under `src/content/`. See ADR #17 and ADR #22 in
   [`docs/tech-decisions.md`](docs/tech-decisions.md).
4. Run `./eng/verify.sh`.
5. Open a pull request. Fill in [the template](.github/pull_request_template.md). The pull request
   title becomes the squash commit subject, so it uses the same format.
6. Sentinel reviews the pull request. The owner merges it with a squash merge, and GitHub deletes
   the branch.

A merge to `master` deploys the site. See [`docs/operations.md`](docs/operations.md).

## Conventions

- Write styles in the scoped `<style>` of the page or component. Put a class in
  `src/styles/global.css` only when more than one file uses it. Scoped styles always win over the
  shared ones, because the shared ones are in cascade layers. Do not add utility classes.
- Theme colors are CSS variables in `src/styles/global.css`, under `:root` and
  `:root[data-theme='dark']`. Do not write a theme color as a literal value.
- Use the path aliases in `tsconfig.json`, for example `@components/*`.
- No client-side framework is installed (ADR #15). For an interactive component, run
  `npx astro add svelte`. Use Svelte 5 runes and an explicit `client:*` directive.
- Pin each GitHub Action to a full commit SHA, with the version in a comment. The repository
  setting `sha_pinning_required` rejects a tag (ADR #25).
- Record a durable decision as a new dated entry at the end of
  [`docs/tech-decisions.md`](docs/tech-decisions.md). Do not change an existing entry. The top of
  that file says which decisions get an entry.
- Visitor-facing text follows the Voice section of [`docs/content.md`](docs/content.md).

## Debugging

- A schema error names the file and the field. Fix the frontmatter and run `npm run typecheck`.
- An MDX parse error is often a raw `{` or `<` outside a code block. Put it in a code span.
- A failed check in `test/` reads `dist/`. Run `npm run build` first, then
  `node --test "test/*.test.ts"`.
