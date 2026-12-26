# Tech Decisions

Log of durable stack and tooling decisions. One entry per decision: **Status / Context /
Decision / Consequences.**

Add an entry only for a durable decision. A durable decision has one or more of these properties:

- The choice is architectural.
- The choice is a tooling or platform choice with a real trade-off.
- The choice is costly to reverse.
- A later reader is likely to question the choice.
- A future contributor needs the reason.

Leave existing entries unchanged. When a decision changes, append a new dated entry.

These changes do not get an entry:

- a routine refactor
- a content change
- a dependency bump
- a formatting choice
- an implementation detail that the code already shows

---

## 1. Runtime: Node.js 24 (LTS)

**Status:** Accepted — 2026-07-11

**Context:** Node has moved to a yearly major-release cadence. As of this decision, Node 24 is
the current Active LTS line; Node 22 is in Maintenance-only LTS (security patches until April
2027, no new features); Node 26 is the Current (non-LTS) line, not recommended for production
until it reaches LTS status in October 2026.

**Decision:** Pin to Node 24.x via `.nvmrc` (`24`) and `package.json` `engines.node: ">=24.0.0"`.

**Consequences:** Contributors run `nvm use` to match. Revisit when Node 24 moves to
Maintenance LTS (expected ~2027) or when a feature we need requires Node 26+.

---

## 2. Framework: Astro 7

**Status:** Accepted — 2026-07-11

**Context:** The site is a static-first portfolio/playground hosted on GitHub Pages — no
server runtime needed. Astro's island architecture ships zero JS by default and only hydrates
components that are explicitly marked interactive, which fits a mostly-static content site with
a handful of interactive "playground" pieces. Astro 7 is the current stable major.

**Decision:** Astro `^7.0`, TypeScript strict mode (`astro/tsconfigs/strict`).

**Consequences:** Content pages (projects, writing) render as static HTML with no JS cost.
Interactive pieces are opt-in per component via `client:*` directives. Astro's Content
Collections (with Zod schemas) give us type-checked frontmatter at build time instead of loose
markdown.

---

## 3. Island framework: Svelte 5

**Status:** Accepted — 2026-07-11

**Context:** A handful of interactive "playground" components need a real framework
(state, reactivity) rather than vanilla JS, but the site shouldn't ship a full framework
runtime to every page. Astro supports multiple island frameworks (React, Vue, Svelte, Preact,
Solid); the choice only affects the hydrated islands, not the static pages.

**Decision:** Svelte `^5.x` via `@astrojs/svelte`, used exclusively for `src/components/islands/`.

**Consequences:** Smallest runtime footprint of the mainstream options, which matters since
these components hydrate client-side. Svelte 5's runes API is the current idiomatic style —
new Svelte code should use runes, not the legacy `export let` reactivity model.

---

## 4. Styling: Tailwind CSS 4

**Status:** Accepted — 2026-07-11

**Context:** Tailwind v4 removed the JS config file (`tailwind.config.js`) in favor of a
CSS-first config via `@theme` blocks directly in the stylesheet. This is a meaningful
architecture change from most existing Tailwind tutorials/docs online, which still show v3's
`tailwind.config.js` with `theme.extend`.

**Decision:** Tailwind `^4.x` via `@tailwindcss/vite`. Design tokens (type scale, color
palette, spacing, motion) will be defined directly in `src/styles/tokens.css` using `@theme`,
making the token file itself the Tailwind config — no separate JS config to keep in sync.

**Consequences:** Anyone referencing Tailwind docs/tutorials for this project needs to confirm
they're v4-aware; v3 config patterns (`tailwind.config.js`) don't apply. Custom design tokens
defined in Epic 1 become directly available as Tailwind utility classes with no bridging layer.

---

## 5. Linting & formatting: ESLint 10 (flat config) + Prettier 3

**Status:** Accepted — 2026-07-11

**Context:** ESLint 9+ uses flat config (`eslint.config.mjs`) instead of `.eslintrc.*`.
Current `eslint-plugin-astro` requires ESLint 10+. `typescript-eslint`'s `tseslint.config()`
helper is deprecated in favor of ESLint core's own `defineConfig()`.

**Decision:** ESLint `^10.x` with flat config via `defineConfig()`, `typescript-eslint` for TS
rules, `eslint-plugin-astro` and `eslint-plugin-svelte` for framework-specific linting.
Prettier `^3.x` with `prettier-plugin-astro`, `prettier-plugin-svelte`, and
`prettier-plugin-tailwindcss` (class sorting — must be listed last in the plugins array).

**Consequences:** Config uses the current, non-deprecated APIs from day one instead of
accumulating deprecation warnings. `npm run lint` / `npm run format` / `npm run typecheck`
are the standard local checks; VS Code is configured to format-on-save via `.vscode/settings.json`.

---

## 6. Commit discipline: Husky + commitlint (Conventional Commits)

**Status:** Accepted — 2026-07-11

**Context:** With two Git remotes (local OneDev + GitHub) and issue-by-issue development, commit
messages need to be consistent enough to trace back to backlog items and, eventually, support
automated changelog generation.

**Decision:** `husky` manages Git hooks; `@commitlint/cli` + `@commitlint/config-conventional`
enforce [Conventional Commits](https://www.conventionalcommits.org/) format on every commit via
a `commit-msg` hook. `lint-staged` runs ESLint/Prettier on staged files only via a `pre-commit`
hook.

**Consequences:** Commits that don't match `type: description` format (e.g. `feat:`, `fix:`,
`chore:`) are rejected locally, before they ever reach either remote. Commit messages reference
OneDev issue numbers by convention (e.g. `chore: add husky and commitlint (#1)`) though this
isn't currently enforced by tooling.

---

## 7. Module resolution: `paths` without `baseUrl`

**Status:** Accepted — 2026-07-11

**Context:** TypeScript 6.0 deprecated `baseUrl` as a module-resolution lookup root (removed
entirely in TS 7.0). `paths` has not required `baseUrl` since TS 4.1 — writing each path entry
with an explicit `./` prefix is now the recommended pattern.

**Decision:** `tsconfig.json` defines `paths` aliases (`@components/*`, `@layouts/*`, `@lib/*`,
`@styles/*`, `@content/*`, `@assets/*`) with explicit `./src/...` prefixes and no `baseUrl`.

**Consequences:** Config is forward-compatible with TS 7.0 without needing
`ignoreDeprecations`. Astro/Vite's bundler resolution reads `tsconfig.json` paths natively, so
no separate Vite alias config is needed — verified once real files exist under
`src/components/`.

---

## 8. Typefaces: Space Grotesk / JetBrains Mono / IBM Plex Sans

**Status:** Accepted — 2026-07-11

**Context:** Self-hosting fonts (not Google Fonts CDN) means license terms matter upfront.
All three candidates needed to permit self-hosting/webfont embedding without restriction.

**Decision:** Space Grotesk (display), JetBrains Mono (monospace/accent), IBM Plex Sans (body).
All SIL OFL 1.1 — free commercial use, no attribution required, variable font format (single
file per family covers the full weight range).

**Consequences:** No licensing risk. Variable fonts keep `public/fonts/` small — 3 files total
instead of one per weight. Space Grotesk has no italic; use weight/color for emphasis instead.

---

## 9. Theming: `data-theme` attribute + `global.css`, not `tokens.css`/`.dark` class

**Status:** Accepted — 2026-07-14

**Context:** ADR-4 planned `src/styles/tokens.css` as the Tailwind `@theme` config, with dark mode
via a `.dark` class. Implementation diverged: the theme toggle (`ThemeScript.astro`, `Header.astro`)
sets a `data-theme="dark"` attribute on `<html>`, and `src/styles/global.css` defines the actual
`--bg-primary`/`--text-primary`/`--text-muted`/`--border-color` variables under
`:root`/`:root[data-theme='dark']`. `tokens.css` was never imported anywhere and had no effect.

**Decision:** Delete `tokens.css`. `global.css` + the `data-theme` attribute is the theme system;
components consume tokens via Tailwind arbitrary-value syntax (`bg-(--bg-primary)`), not `@theme`
color utilities.

**Consequences:** No dead file conflicting with the live implementation. Any future rework of the
token/theme system should extend `global.css` directly rather than reintroducing a `.dark`-class
config file.

---

## 10. TypeScript: staying on `^6.0.3`, not upgrading to 7 yet

**Status:** Accepted — 2026-07-14

**Context:** TypeScript 7 (`7.0.2`) is out and ADR-7 was written anticipating it. Attempted the
bump: `@astrojs/language-server` (via `@astrojs/check`, which backs `astro check`) crashes
outright on TS 7 (`Cannot read properties of undefined (reading 'fileExists')` in
`AstroCheck.getTsconfig`), and `typescript-eslint@8.63.0`'s peer dependency caps at
`typescript@>=4.8.4 <6.1.0` — npm only warns, but the crash confirms real incompatibility, not
just an unacknowledged peer range.

**Decision:** Stay on `typescript@^6.0.3` until `@astrojs/check`/`@astrojs/language-server` and
`typescript-eslint` both ship TS 7 support.

**Consequences:** Re-attempt this bump by running `npm run typecheck` after upgrading — if it
still crashes, the toolchain isn't ready yet. Don't bump `typescript` alone without re-verifying.

---

## 11. Release automation: `semantic-release`, not release-please

**Status:** Accepted — 2026-07-29

**Context:** The homegrown bump logic in `deploy.yml` only inspected `github.event.head_commit.message`
(a single commit, not the full set of commits in a push), never created a git tag, and had no
changelog. ADR #6 anticipated commit discipline eventually supporting "automated changelog
generation." `googleapis/release-please` was evaluated first, but its core mechanism is a
standing "release PR" that a human must merge — this conflicts with the requirement for zero
manual intervention on every release (no PR to click through). `semantic-release` releases
directly on push instead, with no PR step.

**Decision:** `semantic-release` runs as a step inside `.github/workflows/deploy.yml`'s existing
`deploy` job, positioned after `npm ci` and before `npm run build` (not a separate workflow —
`src/lib/buildInfo.ts` embeds `pkg.version` and the current commit hash into every page at build
time, so the version bump must land before the build step, in the same job). On each push to
`master` it uses `@semantic-release/commit-analyzer` + `@semantic-release/release-notes-generator`
(both with the `conventionalcommits` preset, correctly handling `!` and `BREAKING CHANGE:`
footers) to compute the next version from all commits since the last `vX.Y.Z` tag, then
`@semantic-release/changelog`, `@semantic-release/npm` (`npmPublish: false`), and
`@semantic-release/git` update `CHANGELOG.md`/`package.json`/`package-lock.json`, commit
(`chore(release): X.Y.Z [skip ci]`), tag, and push, and `@semantic-release/github` creates the
GitHub Release. `chore`-type commits (Dependabot's style) are visible in `CHANGELOG.md` under a
"Chores & Dependencies" section but don't trigger a release by themselves — this is the library's
default behavior, not a special-cased override. Nine annotated tags (`v0.0.2`-`v1.1.1`) were
backfilled onto their historical commits and `CHANGELOG.md` was bootstrapped once with a small
local script (`scripts/changelog-bootstrap.mjs`) before automated releases took over.
`scripts/sync-mirror.ps1` now also mirrors tags from `hosting` (GitHub) to `origin` (OneDev),
one-way and non-destructively, same as the branch.

**Consequences:** No release PR ever exists to forget to merge — every push to `master` that
contains a `feat`/`fix`/`perf`/breaking commit releases immediately and automatically. The
tradeoff versus release-please is less visibility/review before a release ships (no PR diff to
eyeball CHANGELOG output before it's live), acceptable for a solo portfolio project. Husky's
`commit-msg`/`pre-commit` hooks are disabled for this one step via `HUSKY=0`, since
`@semantic-release/git`'s commit is not run with `--no-verify` and would otherwise be subject to
hooks meant for human contributors. A chore-only stretch (e.g. several weeks of only Dependabot
bumps) produces no release/tag/changelog entry on its own; those commits ride along and appear in
the changelog the next time a `feat`/`fix` does land.

`conventional-changelog-conventionalcommits` is pinned to `^9.3.1`, not the latest `10.x`, found
during dry-run verification: v10 rewrote its templates from Handlebars strings to plain functions
using `@conventional-changelog/template`'s composable helpers, which is a different rendering
contract than `conventional-changelog-writer@8.x`'s Handlebars-partial-registration pipeline that
`@semantic-release/release-notes-generator` still relies on. With v10, `headerPartial` happens to
render correctly (Handlebars calls partial functions with the root context as the first argument,
which coincidentally matches what a top-level partial expects), but `commitPartial` receives
`(commitObject, handlebarsOptions)` where the function expects `(rootContext, commit)` — the
arguments are effectively swapped, so every commit line silently renders as an empty string and
the changelog body is dropped entirely with no error. `.github/dependabot.yml` ignores major-version
updates for this package for the same reason ADR #10 ignores TypeScript majors — verify
`commitPartial` output manually (`npx semantic-release --dry-run --no-ci`) before ever bumping it.

---

## 12. Content authoring: `@astrojs/mdx` alongside plain Markdown

**Status:** Accepted — 2026-08-01

**Context:** Case studies had outgrown plain prose. The Ocho entry described a four-state color
system entirely in words — the one kind of content that should be shown rather than told — and
there was no way to put a color swatch, a captioned figure, or any component into a content
entry. Three options were considered. Raw HTML inside `.md` works today but puts inline styles and
unscoped class names into content files, where Tailwind's scanner can't see them and no type
checking applies. A frontmatter-driven media array (schema-validated, rendered by
`src/pages/projects/[id].astro`) keeps content clean but can only place figures around the prose,
not at the point in the argument where the evidence belongs. MDX allows components inline at the
exact position they're being cited.

**Decision:** Install `@astrojs/mdx` and register it in `astro.config.mjs`. Both collections in
`src/content.config.ts` already glob `**/[^_]*.{md,mdx}`, so no schema or loader change was needed;
the loader had anticipated MDX from the start. `.mdx` is the format for all entries in both
collections rather than a per-entry opt-in, so there is one authoring path to learn and no
judgment call about when an entry has earned the upgrade. Components intended for content live in
`src/components/content/` (`Figure.astro`, `Swatch.astro`), separate from `src/components/ui/`
primitives, so it's clear which are safe to reference from an entry.

**Consequences:** MDX compiles at build time and ships no client JS, so the Lighthouse
`resource-summary:script:size` budget (30 KB) is unaffected. Prettier formats `.mdx` with its
built-in parser; no plugin needed. The cost is that MDX is stricter than Markdown about raw HTML
and unescaped `{` and `<` outside code fences, which is the usual cause when an entry fails to
build. `generate-assets.js` filters content files by extension independently of the loader, so its
filter has to track this glob or an entry silently ships without an OG image.

---

## 13. Canonical origin: `danielkindl.dev`, not the `github.io` subdomain

**Status:** Accepted — 2026-08-01

**Context:** The site was published at `daniel-kindl.github.io`, a hostname owned by the platform
rather than by me. Hosting stays on GitHub Pages, but a project's public address shouldn't be
something a hosting change would invalidate, and `github.io` reads as a staging URL on a CV.

**Decision:** Serve the site from `danielkindl.dev`, configured as the GitHub Pages custom domain
with HTTPS enforced. The domain is the canonical origin everywhere it's stated: `site` in
`astro.config.mjs` (which is what `@astrojs/sitemap`, `@astrojs/rss`, and every absolute canonical
and OG URL in `Layout.astro` derive from), `Host`/`Sitemap` in `public/robots.txt`, the README, and
the `links.production` field of the portfolio case study. Repository URLs still point at
`github.com/daniel-kindl/daniel-kindl.github.io`, because that's the repository's actual name.

**Consequences:** `site` in `astro.config.mjs` is the single value that has to change if the domain
ever moves again; everything else derives from it, so getting it wrong silently publishes a sitemap
and OG tags advertising the wrong origin. The old `github.io` URLs keep working, since GitHub Pages
redirects them to the custom domain, so previously indexed links don't break. The custom domain
lives in the repository's Pages settings rather than a committed `public/CNAME` file; adding the
file would make it survive a settings reset, at the cost of a second place to keep in sync.

This entry also supersedes one detail in ADR #11: `src/lib/buildInfo.ts` no longer embeds the
commit hash, only `pkg.version`. The hash was noise for visitors, and dropping it removed a
`git rev-parse` shell-out from the build.

---

## 14. Content commits: a repo-specific `content:` type, outside the release rules

**Status:** Accepted — 2026-08-02

**Context:** Every content entry added so far was committed as `feat:` (`feat: add blog post about
homelab setup`, `feat: publish post on the AI-assisted development workflow behind this site`,
`feat: add DK Timer project case study`). Since ADR #11, `feat:` means a minor version bump, so
publishing a blog post moved the version displayed in the footer and cut a GitHub Release. That
conflates two different things: the version identifies the _site_ — its components, build, and
tooling — while entries under `src/content/` are what the site publishes. A new post is not a new
version of the software any more than a new article is a new version of a newspaper's printing
press.

**Decision:** Add a repo-specific `content` type for anything under `src/content/`. It is registered
in two places: `commitlint.config.mjs` overrides `type-enum` with `@commitlint/config-conventional`'s
default list plus `content`, and `release.config.mjs` adds `{ type: 'content', section: 'Content' }`
to the `release-notes-generator` preset config so it gets its own changelog section.
`@semantic-release/commit-analyzer` is deliberately left alone: its `conventionalcommits` release
rules only bump for `feat`, `fix`, `perf`, `revert`, and breaking changes, so an unrecognized type
produces no release by default. This is the same mechanism ADR #11 already relies on for `chore`,
not a special-cased override. `feat:`/`fix:` stay reserved for the site itself, including changes to
the components and schemas that _render_ content.

**Consequences:** Publishing is decoupled from versioning: a stretch of content-only commits
produces no release, no tag, and no version bump, and those commits ride along in the changelog
under "Content" the next time a `feat`/`fix` lands (identical to the chore behavior described in
ADR #11). The cost is that `content:` is not part of the Conventional Commits spec, so any tool
reading this history without `commitlint.config.mjs` sees an unknown type; the failure mode is
benign, since unknown types are ignored rather than misread. Historical `feat:` content commits are
left as they are, because rewriting published history to correct a convention is not worth the tag
churn.

## 15. Island framework: removing Svelte, superseding ADR #3

**Status:** Accepted — 2026-08-02 (supersedes #3)

**Context:** ADR #3 chose Svelte 5 via `@astrojs/svelte` for `src/components/islands/`. That
directory no longer exists, and neither does `src/components/playground/` — both were removed as
dead code once the placeholder components in them turned out to be unused. The repository contains
zero `.svelte` files. What remained was four installed packages (`@astrojs/svelte`, `svelte`,
`eslint-plugin-svelte`, `prettier-plugin-svelte`), a registered integration, a `svelte.config.js`,
and matching entries in the ESLint, Prettier and lint-staged configs — all serving nothing.

The dependency weight is not the argument. `production-portfolio-system.mdx` states in production
that "every claim it makes about engineering discipline is checkable against the repository it ships
from." README, `AGENTS.md` and `colophon.astro` all advertised "Svelte 5 islands." On a site whose
own case study invites that check, an unbacked stack claim is a content defect, not a docs nit.

**Decision:** Remove the integration and all four packages, delete `svelte.config.js`, drop the
Svelte cases from `eslint.config.mjs`, `.prettierrc.json` and `.lintstagedrc.json`, and remove Svelte
from the colophon's stack list. `src/data/cv.ts` keeps Svelte: that is Daniel's personal skill
inventory, not a claim about this site's build.

ADR #3 is left intact rather than edited — it recorded a decision that was correct when made.

**Consequences:** There is no island framework installed. An interactive component now costs an
explicit `npx astro add svelte` first, which is a deliberate speed bump rather than a barrier; the
runes guidance in ADR #3 still applies whenever that happens. Verified by deleting `node_modules`
and running `npm ci` followed by generate-assets, lint, format:check, typecheck, test and build —
proving nothing depended on Svelte resolving transitively.

---

## 16. Deployment: no site version, superseding the release half of ADR #11 and #14

**Status:** Accepted — 2026-09-28 (supersedes the release automation in #11 and the version reason in #14)

**Context:** ADR #11, and the later dependency-free replacement in `scripts/release.mjs`, cut a
semantic version on every push to `master` that contained a `feat`, `fix`, `perf`, `revert`, or
breaking commit. That step rewrote `CHANGELOG.md`, `package.json`, and `package-lock.json`,
committed, tagged, opened a GitHub Release, and forced a second production build so the footer
could show the new version. ADR #14 added a `content:` commit type so a post would not move that
version. `SECURITY.md` already says only the revision on `master` is supported. A personal
portfolio has one deployed revision and no package consumers, so the version, the changelog, and
the second build recorded a release nobody installs.

**Decision:** Deploy builds once and publishes that output. It does not bump `package.json`,
rewrite a changelog, create a commit, create a tag, or open a GitHub Release. Remove
`scripts/release.mjs`, `scripts/release.test.mjs`, `scripts/changelog-bootstrap.mjs`,
`CHANGELOG.md`, and `src/lib/buildInfo.ts`. The footer no longer shows a version. Git history and
pull requests are the change record. `scripts/sync-mirror.ps1` mirrors `master` only.
Dependabot no longer ignores `conventional-changelog-conventionalcommits`.

Conventional Commits stay. ADR #6 uses them for commit discipline, not to calculate a version.
The `content:` type stays so a post or case study stays distinct from a change to the site.
`package.json` keeps its current `version` field as a static private-package field. Nothing in
the build reads it, and deploy does not write it. Existing git tags stay in place.

ADR #11 and ADR #14 are left intact. They record decisions that were correct when made.

**Consequences:** A push to `master` publishes the commit that passed the gates. A content-only
commit and a site commit take the same deploy path. The deploy token needs `contents: read`,
`pages: write`, and `id-token: write`. It no longer needs permission to push.

---

## 17. Local checks: `npm run check`, no Git hooks

**Status:** Accepted — 2026-09-28 (supersedes the hook enforcement in #6; narrows the commit-format sentence in #16)

**Context:** ADR #6 installed Husky, commitlint, and lint-staged so every commit used a
Conventional Commits subject and so staged files passed ESLint and Prettier. ADR #11 used that
subject to calculate a version. ADR #16 removed the version step and kept the subject format as
discipline. The hooks, `commitlint.config.mjs`, and the `lint-pr-title` job
(`amannn/action-semantic-pull-request`) still rejected a subject that did not match. CI on every
pull request to `master` already runs ESLint, Prettier, the Astro type check, the tests, and the
production build. The local hook repeated the source checks and stopped the commit before CI could
report the same result. The subject format no longer changes a version, a changelog, or a tag.

**Decision:** Remove Husky, `@commitlint/cli`, `@commitlint/config-conventional`, lint-staged,
`commitlint.config.mjs`, `.lintstagedrc.json`, and the `commit-msg` and `pre-commit` hooks. Remove
the `lint-pr-title` job. `npm run check` runs lint, the format check, the type check, and the
tests. CI and deploy run `npm run check` in place of those four steps. Asset generation, the
dependency audit, the production build, and the Lighthouse budget stay as their own steps.

A commit subject stays a writing convention: one line, `type: description`, `content:` for a change
under `src/content/`, and `feat:` or `fix:` for a change to the site. No hook and no workflow
rejects a subject.

**Consequences:** `npm install` does not install Git hooks. Run `npm run check` before a pull
request. CI is the gate on `master`. A subject that skips the type prefix can land. History before
this ADR keeps its old subjects. ADR #6 and ADR #16 stay as written.

---

## 18. Pull-request CI checks; deploy publishes

**Status:** Accepted — 2026-09-28 (narrows the CI and deploy sentence in #17)

**Context:** After #16 and #17, a pull request and a push to `master` still did the same work.
Each run installed dependencies, ran `npm audit --audit-level=high`, generated assets, ran
`npm run check`, built the site, and ran Lighthouse CI. Lighthouse collected three runs of the
five URLs in `lighthouserc.json`. Deploy repeated that work and then published the site. The
release step, the full git history, and the pull-request title check are already gone. Checkout
uses the default fetch depth. The deploy token already has only `contents: read`, `pages: write`,
and `id-token: write`.

**Decision:** A pull request to `master` runs `npm ci`, `npm run check`, and `npm run build`.
That is the merge gate. `npm run check` is lint, the format check, the type check, and the tests.

A push to `master`, or a manual run of the deploy workflow, installs dependencies, runs
`npm run generate-assets`, builds once, and deploys that output to GitHub Pages. Deploy does not
run `npm run check`, `npm audit`, or Lighthouse.

Neither workflow runs `npm audit`. Dependabot opens the weekly dependency updates. An advisory
in the registry does not fail an unrelated pull request.

Lighthouse moves to `.github/workflows/lighthouse.yml`. A push to `master`, or a manual run,
generates assets, builds, and collects one run of the same five URLs. The assertions stay. The
workflow does not run on a pull request, and a failure does not stop the Pages deploy. Three runs
smooth score variance. One run still fails a broken page, a script over 30 KB, a font over 96 KB,
or a category score under its minimum. If one run fails and a repeat passes, raise `numberOfRuns`
in that workflow only.

Concurrency stays split. Pull-request CI cancels an older run on the same ref. Deploy uses the
`pages` group and does not cancel an in-progress publish. Lighthouse uses its own group, cancels
an older run on the same ref, and does not share the deploy group. The Lighthouse job can upload
a report, so its token also has `actions: write`.

**Consequences:** A pull request can merge while Lighthouse is red on an earlier commit. The next
push to `master` measures the new site. The pull-request build does not generate images. Deploy
generates them before the published build. Run `npm audit` locally when you want that report.
ADR #17 stays as written.

---

## 19. Committed icons and one share image

**Status:** Accepted — 2026-09-28 (retires the per-entry image step described in #12 and #18)

**Context:** `generate-assets.js` used the `canvas` package to draw icons, a default Open Graph
image, and one Open Graph image per project and writing entry. `canvas` is a native module. A fresh
machine needed Cairo and Pango before `npm install` could finish. Deploy and the Lighthouse
workflow ran the script because those PNG files were gitignored. The per-entry image showed the
entry title on a dark card. `og:title` and `og:description` already carry that title and the
summary. A replacement rasterizer (WASM or another native binding) would keep a generator, a font,
and a second copy of the content-file rules.

**Decision:** Remove `canvas`, `generate-assets.js`, and the `generate-assets` script. Commit
`public/icon.svg`, `public/apple-touch-icon.png`, `public/assets/meta/icon-192.png`,
`public/assets/meta/icon-512.png`, and `public/assets/meta/og-default.png`. Every page uses
`/assets/meta/og-default.png` unless the page passes `ogImage`. Deploy and Lighthouse no longer
generate images. They install dependencies and build.

**Consequences:** A social card shows the site image plus the page title and description. A new
entry does not need an image step. `npm install` does not build a native graphics module. ADR #12
and ADR #18 stay as written. The sentence in #12 that keeps `generate-assets.js` in step with the
content glob no longer applies. The deploy sentence in #18 that runs `npm run generate-assets` no
longer applies.

---

## 20. One verify script for CI and deploy, narrowing ADR #18

**Status:** Accepted — 2026-10-15 (narrows the CI and deploy decision in #18)

**Context:** ADR #18 had pull-request CI run `npm ci`, `npm run check`, and `npm run build`, and
had deploy build without `npm run check`. It also named `npm run generate-assets`, which ADR #19
removed. Local runs and the two workflows each listed their own steps. Lint warnings, `astro check`
warnings, and Astro build warnings did not fail any of them.

**Decision:** `./eng/verify.sh` is the one local and CI entry point. It runs `npm ci` in CI or
when `node_modules` is missing, then lint, the format check, the type check, the tests, and the
production build. A lint warning, an `astro check` warning or hint, or an Astro build warning
fails the script. Pull-request CI and deploy both run it. Deploy publishes the `dist/` that the
script built.

**Consequences:** Deploy now runs the full source checks before it publishes, so a red check on
`master` stops a publish. A deploy takes slightly longer. The rest of ADR #18 (no `npm audit`,
concurrency groups, Lighthouse in its own workflow) is unchanged. ADR #18 stays as written.

---

## 21. Lighthouse on pull requests as a merge gate

**Status:** Accepted — 2026-10-15 (narrows the Lighthouse paragraph in #18)

**Context:** ADR #18 ran Lighthouse only on a push to `master`, so a pull request could merge while
the budget was red. The budget catches a script over 30 KB, a font over 96 KB, and a category score
under its minimum, and those are cheapest to fix before merge.

**Decision:** `.github/workflows/lighthouse.yml` also runs on a pull request to `master`. The job
name stays `lighthouse`, and the protect-master ruleset requires that check. `lighthouserc.json` is
unchanged: one run of the same five URLs with the same assertions.

**Consequences:** A pull request that breaks a budget cannot merge. One run can be noisy. If a
pull request fails and a re-run passes, raise `numberOfRuns` as ADR #18 says, not the thresholds.
The run on `master` stays and still does not block the deploy. ADR #18 stays as written.

---

## 22. Pull-request title check, updating ADR #17

**Status:** Accepted — 2026-10-15 (updates the "no workflow rejects a subject" sentence in #17)

**Context:** ADR #17 removed Husky, commitlint, and the `lint-pr-title` job, so nothing checks a
subject. The protect-master ruleset allows only squash merges, and the squash commit takes the
pull-request title. A title that skips the type prefix lands on `master` as is.

**Decision:** Add `.github/workflows/pr-title.yml` with one job, `pr-title`. It runs on a pull
request to `master` (opened, edited, reopened, synchronize), reads the title through an environment
variable, and matches it with a Bash regex: `type(scope)?!?: description`, no trailing period.
Types: `feat`, `fix`, `content`, `docs`, `chore`, `test`, `refactor`, `perf`, `ci`, `build`,
`style`, `revert`. The job has no token permissions, no checkout, no third-party action, and no
npm dependency. The protect-master ruleset requires `pr-title`. A pull-request template reminds
the author of the format.

**Consequences:** `master` history stays conventional through squash merges. Local commits on a
branch are still free-form, and Git hooks stay out (the rest of ADR #17 holds). Dependabot titles
(`chore: bump ...`) already match. ADR #17 stays as written.

---

## 23. Retire the OneDev mirror

**Status:** Accepted — 2026-10-15 (retires the OneDev mirror mentioned in #6, #11, and #16)

**Context:** `scripts/sync-mirror.ps1` fast-forwarded `master` from GitHub to a local OneDev
remote through a Windows scheduled task on one machine. That mirror is no longer in use. GitHub is
the only remote: issues, pull requests, the protect-master ruleset, CI, and Pages all live there.
The colophon page still told visitors the repository had two remotes.

**Decision:** Remove `scripts/sync-mirror.ps1` and the OneDev mirror sections in `AGENTS.md` and
`README.md`. The colophon names GitHub as the only remote. GitHub `master` is the single source of
truth.

**Consequences:** No script, repository document, or colophon text describes a OneDev remote, the
`hosting` remote name, or the `PortfolioSiteMirrorSync` task. OneDev mentions in `src/data/cv.ts`
and `src/content/writing/started-homelab.mdx` describe Daniel's homelab and skills, not this
repository, and stay as history. Delete that scheduled task on the Windows machine if it still
exists. Earlier ADRs that mention OneDev stay as written.

---

## 24. Cloudflare in front of GitHub Pages: headers, no CSP, rollback

**Status:** Accepted, 2026-10-24 (adds to #13 and #16)

**Context:** GitHub Pages hosts the site. The domain `danielkindl.dev` is on Cloudflare. The name
servers and the apex records are Cloudflare's, and live responses carry `server: cloudflare`. No
file, document, or earlier ADR said so. Four facts follow from this layer:

- GitHub Pages cannot set response headers. On 2026-10-23 the live site sent no
  `Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options`,
  `Referrer-Policy`, or `Permissions-Policy` header. Cloudflare adds its own `nel` and
  `report-to` headers for Network Error Logging, with the endpoint `a.nel.cloudflare.com`.
- Cloudflare can change the live HTML. With Email Address Obfuscation on, it added an
  `email-decode` script. It also rewrote the `mailto:` links in the footer and on the home page to
  `/cdn-cgi/l/email-protection` links that need JavaScript. CI tests `dist/`, not the live HTML,
  so it cannot see this. The address is public in `src/lib/siteConfig.ts`, so the rewrite
  protects nothing.
- Cloudflare Web Analytics runs on the live site. Cloudflare injects a script from
  `static.cloudflareinsights.com` (with a `data-cf-beacon` attribute) at the edge. The page then
  sends a POST to `/cdn-cgi/rum`. The script is not in `src/` or `dist/`. A check of `dist/` or of
  the origin HTML does not show it. CI tests `dist/`, not the live HTML, so CI cannot see it.
- A strong Content Security Policy does not fit this site. Astro's `security.csp` option does not
  support `<ClientRouter />` or Shiki (Astro configuration reference, `security.csp`). The site
  uses both (`src/layouts/Layout.astro`, `astro.config.mjs`). The built pages have inline scripts,
  for example `ThemeScript.astro`, and Shiki writes inline styles.

**Decision:**

1. Cloudflare is part of the hosting. Its settings live in the Cloudflare dashboard, not in this
   repository. These settings are the intended state:
   - SSL/TLS mode: Full, as the permanent mode (Daniel, 2026-10-24). The GitHub Pages
     certificate is stuck in the `bad_authz` state. It stayed in that state after the custom
     domain was removed and added again, and it expires on 2026-10-29. There is no support ticket
     to fix it. Full does not validate the origin certificate, so an expired certificate still
     works (Cloudflare SSL/TLS docs, "Full"). Visitors get the Cloudflare edge certificate. On
     2026-10-24 it was from Google Trust Services and valid to 2026-12-27.
   - Enforce HTTPS in the GitHub Pages settings: off. It was on when checked on 2026-10-23 and off
     when checked on 2026-10-24. GitHub turned it off when the custom domain was removed and added
     again. It cannot come back while the Pages certificate is not valid. This changes ADR #13. In
     Full mode, Cloudflare connects to GitHub Pages with the same scheme as the visitor request.
     Always Use HTTPS sends visitors to HTTPS, so Cloudflare also uses HTTPS to GitHub Pages. Never
     use Flexible: Cloudflare then uses plain HTTP to GitHub Pages. If Enforce HTTPS is on again,
     Flexible also makes the site loop.
   - Web Analytics: on, with automatic installation. Daniel chose to keep it on 2026-10-23. The
     site has one third-party script, and it comes from Cloudflare.
   - Email Address Obfuscation: off. The `mailto:` links work without JavaScript.
   - Always Use HTTPS: on. Minimum TLS version: 1.2.
   - `X-Content-Type-Options: nosniff`: on, through the No-Sniff option in the HSTS panel of the
     dashboard, with HSTS itself off.
   - One response-header rule for all paths of `danielkindl.dev`. It sets
     `Referrer-Policy: strict-origin-when-cross-origin` and
     `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
   - HSTS: off, by decision. The HSTS setting in the dashboard stays off, and no rule sends
     `Strict-Transport-Security`. If a visitor reaches GitHub Pages directly, its certificate
     is not valid. With HSTS, the visitor cannot pass that error. Always Use HTTPS still sends
     HTTP requests to HTTPS.
2. Add no Content Security Policy. A policy with `'unsafe-inline'` gives little protection. A
   policy built on hashes breaks when Astro or Shiki changes its inline output. Both kinds of
   policy also need `script-src` for `static.cloudflareinsights.com`. The POST to `/cdn-cgi/rum`
   is same-origin, so `connect-src 'self'` covers it. The site has no server-side input and no
   login. The only third-party script is the Cloudflare beacon. The attack surface is small. The
   only input is the search box, and Pagefind runs in the browser. Add no frame-protection header
   for the same reason. No page has an action that a frame can trick a visitor into.
3. Rollback:
   - Bad content or code: open a revert pull request. The required checks run. A squash merge
     deploys the revert in about 40 seconds. A re-run of an old `Production Deployment` run is
     another option, but it is not tested.
   - Bad header rule or setting: disable the rule or restore the setting in the Cloudflare
     dashboard. If the dashboard is down, no change is possible until it returns.
   - Bad proxy state: turn off the Cloudflare feature that causes the problem, such as Web
     Analytics. Do not set the DNS records to "DNS only", and do not pause Cloudflare. Visitors then
     reach GitHub Pages directly. After 2026-10-29 they get a certificate error there. The site has
     no path around Cloudflare until GitHub issues a valid Pages certificate.

**Consequences:** Cloudflare changes are manual, and no pull request reviews them. This ADR is the
record of the intended settings. Any change to a setting needs a new ADR entry. The difference
between this record and the live site is the drift risk. A check of the live headers after deploy is
possible, but it is not needed now. A check of the live site must use a browser-like request. A
plain `curl` does not show the beacon. Full mode encrypts the connection from Cloudflare to GitHub
Pages but does not authenticate GitHub Pages. A party on that path could show its own certificate.
This risk is accepted for a static site with no login. The site depends on Cloudflare for HTTPS. A
move away from Cloudflare needs a valid Pages certificate first. A return to Full (strict) or to
HSTS needs a valid Pages certificate and a new ADR entry. The site has no CSP, and a scanner will
report that. Add a CSP if the site gets server-side input, a login, or a third-party script other
than the Cloudflare beacon. Add one also if Astro supports both `<ClientRouter />` and Shiki in
`security.csp`. A header rule in Cloudflare is not part of `dist/`. A move to another host needs the
same headers set there.

---

## 25. Node range below 25 and required action pinning, updating ADR #1

**Status:** Accepted, 2026-10-23 (updates the `engines.node` value in #1)

**Context:** ADR #1 set `engines.node` to `">=24.0.0"`. That range has no upper bound, so a Node
major version that the project does not test would satisfy it. `.nvmrc` and every workflow use
Node 24. Separately, all 10 `uses:` lines in the workflow files pin an action to a full commit
SHA, and Dependabot has a `github-actions` entry that updates the pins.

**Decision:** `package.json` and `package-lock.json` set `engines.node` to `">=24.0.0 <25"`.
`.nvmrc` (`24`) and each `node-version` in the workflows stay at `24`.
`test/node-version.test.mjs` checks that they agree with the range. The repo setting
`sha_pinning_required` is on. It is a repo setting, not a file, and it was set through the GitHub
Actions permissions API.

**Consequences:** A change to Node 25 in `.nvmrc` or in a workflow fails the test until the range
changes on purpose. A workflow that uses an action without a full commit SHA fails when it runs.
Each new action needs a full commit SHA. The rest of ADR #1 (Node 24 LTS, `.nvmrc`, when to
revisit) holds. ADR #1 stays as written.

---

## 26. Body font renamed to Kindl Sans, updating ADR #8

**Status:** Accepted, 2026-10-23 (updates the body font in #8)

**Context:** ADR #8 chose IBM Plex Sans for body text. "Plex" is a Reserved Font Name under the
SIL OFL 1.1. A Modified Version of the font cannot keep that name. The body font file is a
subset, which is a Modified Version.

**Decision:** The body font family is "Kindl Sans". The file is
`public/fonts/KindlSans-VariableFont_wght.woff2`. Kindl Sans is a Modified Version of IBM Plex
Sans 3.201 under the SIL OFL 1.1. The OFL texts for the three fonts are in
`public/fonts/*-OFL.txt`.

**Rejected options:** Ship the full upstream Plex file. It is larger than the
subset and breaks the 96000 byte font budget (ADR #21). Ask IBM for permission to use the name
"Plex" on a subset. A request has no date for an answer.

**Consequences:** Docs use "Kindl Sans" for the body font and keep the credit to IBM Plex Sans.
The choice of Space Grotesk, JetBrains Mono, and a Plex-based body font in ADR #8 holds. Two
statements in ADR #8 are wrong now. "No attribution required" is wrong: the OFL requires each
font file to keep its copyright notice and license text, and the repo keeps them in
`public/fonts/*-OFL.txt`. "No licensing risk" is wrong: the Reserved Font Name "Plex" was a
risk, and this ADR is the fix. ADR #8 stays as written and still names IBM Plex Sans.

---

## 27. Runtime moves to Node 26, updating ADR #1 and ADR #25

**Status:** Accepted, 2026-10-24 (updates the Node version in #1 and the `engines.node` range in #25)

**Context:** ADR #1 says to revisit the runtime when Node 24 moves to Maintenance LTS. Node 24 moved
to Maintenance LTS on 2026-10-20, so that trigger is met. Node 24 has support until 2028-04-30. Node
26 becomes Active LTS on 2026-10-28 and has support until 2029-04-30. Node 25 reached end of life on
2026-06-01. These dates come from the `nodejs/Release` schedule. `./eng/verify.sh` passes on Node
26.12.1 with the changes below.

**Decision:** `package.json` and `package-lock.json` set `engines.node` to `">=26.3.0 <27"`. The
lower bound is 26.3.0 because `astro-eslint-parser` 3.0.0 and `eslint-plugin-astro` 3.2.1 require
Node 26.3.0 or later on the 26 line. `.nvmrc` is `26`. Each `node-version` in `ci.yml`,
`deploy.yml`, and `lighthouse.yml` is `26`. `test/node-version.test.mjs` checks the range, the major
version 26 in `.nvmrc` and in each workflow, and the root entry in `package-lock.json`.

**Rejected options:** Stay on Node 24 until near its end of life on 2028-04-30. That is safe and
needs no work now, but Node 26 has support for one more year. Use Node 25. It is end of life.

**Consequences:** Contributors install Node 26.3.0 or a later 26.x release to work on the repo. A
change to Node 27 in `.nvmrc` or in a workflow fails the test until the range and the `NODE_MAJOR`
constant in the test change on purpose. The rest of ADR #25 (`sha_pinning_required`) holds. ADR #1
and ADR #25 stay as written.

---

## 28. Oxanium for display type

**Status:** Accepted, 2026-12-12 (updates the display font in #8 and #26)

**Context:** The display face has to fit the pixel lettering in the DK mark, the name against
the sky and the navigation at 1rem. The three font files share a 96 KB budget.

**Decision:** Replace Space Grotesk with [Oxanium](https://github.com/google/fonts/tree/main/ofl/oxanium).
Its square dots and clipped corners repeat details in the artwork. Keep Kindl Sans for prose
and JetBrains Mono for code and data.

**Consequences:** One 15 KB WOFF2 file covers weights 600 through 700 and Latin text including
Czech. The preload and the local fallback in the display stack keep the name on one line while
the font loads. Recheck the fallback metrics if the display face changes.

---

## 29. Finlandica for text and JetBrains Mono for code

**Status:** Accepted, 2026-12-12 (supersedes #8, #26 and #28)

**Context:** The home name fills the sky at 6rem. The same family needs to read well in
long articles at 17–19px and distinguish dates and tags from surrounding text.

**Decision:** Use [Finlandica](https://github.com/google/fonts/tree/main/ofl/finlandica)
at weights 400 through 700. Its square dots and angular strokes fit the station artwork.
Set metadata in medium weight and use tabular figures for dates. Keep
[JetBrains Mono](https://github.com/google/fonts/tree/main/ofl/jetbrainsmono) at 400 for code.
Both WOFF2 files are Latin subsets with Czech diacritics under the SIL OFL 1.1.

**Consequences:** The home page preloads 23,616 bytes of text type. Code adds 11,984 bytes
on demand. The old three preloads totaled 57,904 bytes. Recheck fallback widths against
Daniel’s name and the logging article after a font change. Check the printed CV on A4 and
US Letter as well.

---

## 30. Split deploy jobs, lint workflows with zizmor, Dependabot cooldown, updating ADR #18 and ADR #21

**Status:** Accepted, 2026-12-12 (corrects a statement in #21)

**Context:** `deploy.yml` ran `npm ci` and the build in the job that held `pages: write` and
`id-token: write`, so a dependency script ran with the Pages deploy token. No checkout set
`persist-credentials: false`, and no linter checked the workflow files. Dependabot opened a pull
request as soon as a release appeared. ADR #21 says `lighthouserc.json` is "one run" of the five
URLs. That is wrong: `lighthouserc.json` sets `numberOfRuns` to 3, and
`test/lighthouse-config.test.mjs` asserts 3.

**Decision:** Split `deploy.yml` into two jobs. `build` has `contents: read`, runs
`./eng/verify.sh` and uploads `dist/`. `deploy` needs `build`, has only `pages: write` and
`id-token: write`, and runs `actions/deploy-pages`. The workflow-level permissions are `{}`. Every
`actions/checkout` sets `persist-credentials: false`. `.github/workflows/zizmor.yml` runs zizmor
on a pull request to `master`. It runs `zizmor==1.33.1` from PyPI with `pipx`, because the
repository allows only GitHub-owned actions and `treosh/lighthouse-ci-action`. It is not a required check,
and the ruleset is unchanged. Dependabot waits 7 days (`cooldown.default-days`) in both ecosystems
before it proposes a new release. The job names `validate`, `lighthouse` and `pr-title` stay.

**Consequences:** The build runs without a write token, and only the deploy job can publish. The
deploy workflow cannot be run end to end before a merge, so the first run on `master` is its test.
Check that run (`docs/operations.md`). Dependabot does not update the zizmor version; bump it by hand. zizmor can report new findings when a new version adds an
audit. A security update from Dependabot is not delayed by the cooldown. The Lighthouse gate in
#21 collects three runs, not one, so the noise note in #21 applies to a three-run result. ADR #21
stays as written.

---

## 31. Use JetBrains Mono for metadata as well as code, updating ADR #29

**Status:** Accepted, 2026-12-14

**Context:** The homepage now lists posts by date and projects by technology. Readers scan
those fields alongside titles.

**Decision:** Use the existing JetBrains Mono face at weight 400 for metadata and code.
Keep Finlandica for prose and headings. Only Finlandica gets a preload.

**Consequences:** Pages with dates or tags load the mono font even when they have no code.
The two font files together remain under the 96 KB budget.

---

## 32. Onest for text, a neutral palette and no artwork, superseding ADR #29 and ADR #31

**Status:** Accepted, 2026-12-22 (supersedes the text font in #29 and all of #31)

**Context:** The Signal Hill landscape, the pixel icons and the mascot gave the site its identity,
and the font was chosen to fit them. Daniel removed all artwork from the design and chose a layout
that leads with project screenshots.

**Decision:** Use [Onest](https://github.com/google/fonts/tree/main/ofl/onest) at weights 400
through 700 for all text, metadata included. Keep JetBrains Mono at 400 for code only. Use neutral
colors for the pages, with no accent color. Each project selects one of four tints for the panel
behind its screenshot.

**Rejected options:** A type-only index of project names. It does not show the interfaces that
Daniel builds. A writing-first page with a fixed sidebar, for the same reason. Finlandica without
the artwork. Its angular shapes came from the pixel art.

**Consequences:** The Onest file is a Latin subset with Czech diacritics and has 26,440 bytes. Both
font files stay under the 96 KB budget, and pages without code load one. The font names
an older repository in its copyright record than in its license file, so the font test pins both. A
new project needs a good, current screenshot to appear at the top of the home page.

---

## 33. Check the built site in Chromium with Playwright

**Status:** Accepted, 2026-12-22

**Context:** The gate read the built HTML only. The theme switch, search, the table of contents,
code copying and the layout at each width had checks only in private scripts outside the repository.

**Decision:** `test/browser.test.ts` serves `dist/` with `astro preview` and opens it in Chromium
through the `playwright` library. It runs on `node:test` as part of `./eng/verify.sh`, in CI and
before each deploy.

**Rejected options:** `@playwright/test`. It adds a second test runner and its configuration.
Firefox and WebKit as well. They need system packages that the gate cannot install on each host.

**Consequences:** The first run on a machine downloads Chromium. A failed download stops the gate,
and so a deploy. Behavior in Firefox and Safari stays unchecked.

---

## 34. Use normal page loads instead of the client router

**Status:** Accepted, 2026-12-22

**Context:** `<ClientRouter />` replaced each page load with a script that swaps the document. Every
page script had to listen for its events and guard against a second start. The links to full-size
captures had to opt out. The router was also most of the script on each page.

**Decision:** Remove `<ClientRouter />`. Each page script runs once, on load. `prefetchAll` stays on
in `astro.config.mjs`, because the router had turned it on.

**Rejected options:** The `@view-transition` rule, to keep the router's fade between pages. Chromium
reports a script error each time a visitor goes to a full-size capture and back.

**Consequences:** Pages change without a fade. The browser can restore an old copy of a page on
Back, so `ThemeScript.astro` applies the stored theme again then. The router no longer blocks
`security.csp`, which ADR #24 names, but Shiki still does.

---

## 35. Plain CSS instead of Tailwind, superseding ADR #4

**Status:** Accepted, 2026-12-22

**Context:** Most styles were already scoped CSS and shared classes in `global.css`. Tailwind added
its reset and a few dozen utility classes. The utility layer overrode the shared classes, so a
button did not use the gap that its own class set.

**Decision:** Remove Tailwind and its Prettier plugin. `global.css` has three cascade layers: a reset
for the elements that the site uses, the base styles and the shared classes. Each other rule is in
the scoped `<style>` of its page or component.

**Rejected options:** Tailwind for everything. The gallery, the reading layout and the print styles
need real CSS, so both approaches would stay.

**Consequences:** The shared stylesheet is 12 KB instead of 24 KB before compression. A new element,
such as a `select`, can need its own reset rule.

---

## 36. Host on Cloudflare Workers static assets, deployed from GitHub Actions

**Status:** Accepted, 2026-12-22 (will supersede the hosting parts of #13 and #24)

**Context:** GitHub Pages serves the site behind the Cloudflare proxy (#24). Pages cannot set a
response header, so the headers live in the Cloudflare dashboard, where no pull request reviews
them. The Pages certificate is stuck, so the site already depends on Cloudflare for HTTPS.

**Decision:** Serve `dist/` from a Cloudflare Worker that has only static files and no code. GitHub
keeps the code, the checks and the deploy pipeline.

- `cloudflare.config.ts` holds the Worker settings and `public/_headers` holds the response headers.
- `deploy.yml` builds and checks once. A separate job uploads that build with `cf`, an npm package,
  so the list of allowed actions (#30) does not change. The job passes `./dist`, because `cf` runs
  `astro build` without the `postbuild` script when it builds by itself, and search then breaks.
- The move has three steps: a test copy at `next.danielkindl.dev` with a deploy to both hosts, then
  the switch of `danielkindl.dev`, then the end of the Pages deploy. A later entry records the end.
- `_headers` sets no `Cache-Control`. Cloudflare applies a rule to a 404 response too. In a deploy,
  a request for a new file can reach the old version for some seconds. With a long cache time, the
  visitor keeps that 404. The default makes the browser check each file for a change.

**Consequences:** The repository has its first deploy secret, an API token in the GitHub environment
`cloudflare`, which only `master` can use. Its permission covers each Worker in the account, because
the login that created it cannot grant a permission for one Worker. It does not cover DNS or zone
settings. The deploy job installs the npm packages without install scripts, but `cf` and its
dependencies run with the token. This changes the rule in #30 that no dependency runs in a deploy
job. A redirect to the URL with a trailing slash has the status 307 instead of 301.

---

## 37. Send `danielkindl.dev` to the Worker with a route, updating ADR #36

**Status:** Accepted, 2026-12-22 (updates #36, changes the hosting parts of #13 and #24)

**Context:** The live domain needs to move from GitHub Pages to the Worker with no gap. Cloudflare
does not attach a custom domain to a name that has A records from another host (error 100117). To
delete the A records first makes a gap, and a resolver can keep the empty answer for some time. The
name also holds the mail records.

**Decision:** The Worker route `danielkindl.dev/*` sends the traffic to the Worker. The DNS records
stay. The route is not in `cloudflare.config.ts`: with a route in that file, each deploy reads the
routes of the zone, and the deploy token has no permission for that. A deploy without the route in
the file keeps the route.

GitHub Pages stays as the rollback and for the two redirects until a later entry records its end.
`public/_headers` now sets the same headers as the dashboard rule of #24. The rule stays while a
rollback to GitHub Pages is possible.

**Consequences:** A request about three times each second during the switch saw no failure, and 625
requests after it were correct. A rollback is the deletion of one route. The route is a dashboard
setting, so no pull request reviews a change to it.

---

## 38. End the GitHub Pages deploy, updating ADR #36 and ADR #37

**Status:** Accepted, 2026-12-22 (completes #36, replaces the hosting parts of #13 and #24)

**Context:** `danielkindl.dev` runs on the Worker since #37. GitHub Pages was only the rollback and
the server of two redirects. It got each deploy, and four `A` records and one `CNAME` pointed to it.

**Decision:**

- `deploy.yml` deploys only to Cloudflare. The test copy `next.danielkindl.dev` is gone.
- A Cloudflare redirect rule sends `www.danielkindl.dev` to `https://danielkindl.dev` with a 301. It
  keeps the path and the query.
- `danielkindl.dev` and `www.danielkindl.dev` each have one proxied `AAAA` record, `100::`. It is a
  placeholder with no server. The route stays, because a custom domain needs a name with no records.
- The response-header rule of #24 is gone. `public/_headers` sets the headers. The No-Sniff option
  stays on.
- GitHub Pages stays on in the repository settings, with its custom domain and no new deploy. It
  redirects old `daniel-kindl.github.io` links.

**Consequences:** A rollback is a revert pull request or an earlier Worker version, not another host.
The site depends on Cloudflare alone. The SSL/TLS mode has no effect on these two names, because
Cloudflare connects to no other server for them. The reason of #24 against HSTS, the invalid
certificate of GitHub Pages, does not apply to them. HSTS stays off until a separate decision.

---

## 39. Send HSTS, replacing the HSTS part of ADR #24

**Status:** Accepted, 2026-12-22 (replaces the HSTS part of #24 and #38)

**Context:** #24 left HSTS off, because the certificate of GitHub Pages was not valid and HSTS stops
a visitor from passing that error. Since #38, no traffic to this site can reach GitHub Pages.
Browsers already use only HTTPS here, because the whole `.dev` domain is on their HSTS preload list.

**Decision:** `public/_headers` sends `Strict-Transport-Security: max-age=31536000`. The header has no
`includeSubDomains` and no `preload`: it speaks only for this site, and the preload list covers `.dev`.
The HSTS setting in the dashboard stays off, so the header has one source.

**Consequences:** Clients that do not use the preload list also stay on HTTPS for a year after a visit.
In a browser nothing changes. The site must keep a valid certificate, which `.dev` needs anyway.

---

## 40. Deploy with a token for one Worker, updating ADR #36

**Status:** Accepted, 2026-12-22 (replaces the token of #36)

**Context:** The deploy token of #36 could change each Worker in the account, because the `cf` login
cannot create a token for one Worker. The Cloudflare dashboard can.

**Decision:** The deploy uses the account token `GitHub Actions: deploy portfolio only`. It has the
role Individual Workers Editor on the Worker `portfolio` and no other permission. The earlier token is deleted.

**Consequences:** A leaked token cannot change another Worker in the account. The token cannot create
a Worker, so a new name in `cloudflare.config.ts` needs a new Worker and a new token first. Only the
dashboard can create the replacement. `docs/operations.md` has the steps.

---

## 41. Embed YouTube videos after a click, updating ADR #24

**Status:** Accepted, 2026-12-26 (answers the CSP condition of #24)

**Context:** The site shows long videos that are on YouTube. The normal embed contacts YouTube and
loads its scripts on each page view, also when nobody plays the video. The video files are too large
for the repository. #24 says to add a Content Security Policy (CSP) if the site gets a third-party
script other than the Cloudflare beacon.

**Decision:** The page shows a poster from this site. A click on the poster or on a chapter puts a
frame from `www.youtube-nocookie.com` in its place. The poster and the chapters are normal links to
YouTube, so they work without JavaScript. The site does not use the YouTube IFrame API, because that
is a script in the page itself. The site still has no CSP: the YouTube scripts run in a frame of
another origin and cannot read or change the page, so the condition of #24 is not met.

**Consequences:** A visitor who plays no video sends nothing to YouTube. A visitor who plays one gets
the YouTube terms, and possibly ads and suggested videos. A video that is deleted or no longer
embeddable on YouTube fails on this site too, and no check reports it. A chapter click in a running
player loads the player again. If the site later uses the IFrame API, #24 asks for a CSP.
