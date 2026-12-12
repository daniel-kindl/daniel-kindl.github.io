# Content

How to add a project or a post. For the code workflow, see
[`CONTRIBUTING.md`](../CONTRIBUTING.md).

`src/content.config.ts` defines the two collections and their schemas. Each entry is an `.mdx`
file. The file name without the extension is the entry `id` and the last part of its URL (ADR #12).
A frontmatter error fails `npm run typecheck`, the build and CI. The error names the file and the
field.

## Add a project

1. Create `src/content/projects/<slug>.mdx`. Use kebab-case for the slug. The URL is
   `/projects/<slug>`.
2. Write the frontmatter:

   ```yaml
   ---
   title: 'Project Title'
   summary: 'One or two sentences, 200 characters or fewer.'
   role: 'Solo Developer'
   stack: ['C#', '.NET 10', 'xUnit']
   links:
     production: 'https://...'
     repository: 'https://...'
     release: 'https://...'
   status: 'development'
   dates:
     start: 2026-01-01
     end: null
   weight: 5
   ---
   ```

3. Write the body below the frontmatter. See [Write a case study](#write-a-case-study).

No other registration is necessary. The project shows on `/projects` and gets its own page.

| Field       | Rule                                                                                                                                                      |
| :---------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `links`     | Each link is optional. The case study shows the available links in order as "Live site", "GitHub" and "Release".                                          |
| `status`    | One of `development`, `finished`, `maintaining` or `archived`.                                                                                            |
| `dates.end` | Use `null` for an ongoing project. The timeline then ends with "Present".                                                                                 |
| `weight`    | An integer. A higher weight comes first. The home page shows the two projects with the highest weights. `/projects` shows all projects in the same order. |

### Project art and screenshots

For an optional illustrated cover, put a 256 × 96 pixel WebP in `src/assets/covers/<slug>.webp`.
Use the same slug as the MDX file. `Cover.astro` picks it up for the card and the case study
without a frontmatter change. Leave the file out if the project has no illustration.

Add an optional `demo` to project frontmatter. Use a real capture in `src/assets/projects/`.
The case study shows it beside or below the introduction and links to the full-size image.
Ocho uses the following fields.

```yaml
demo:
  src: '../../assets/projects/ocho.png'
  alt: 'Red workout screen with 43 seconds left in round 1 of 20.'
  caption: 'The countdown stays centered above the pause and stop controls.'
```

The original captures are [Ocho](https://github.com/daniel-kindl/ocho/blob/9611a1e/website/public/screenshots/v3/tabata-work.png)
and [Folium](https://github.com/daniel-kindl/folium/blob/a469a94/artifacts/android-ui-polish-pixel9a/01-library-dark.png).

### Write a case study

- Start with `## Context` and end with `## Outcome`.
- Between them, write one `##` section for each important topic, for example the mechanism, the
  hard decision or the verification. Do not write one list of everything you delivered.
- Give each section a specific title. Two or more H2 or H3 headings show a table of contents, so the
  titles are also the navigation of the page.
- Add a `## Trade-offs` section when a real trade-off exists.

## Add a post

1. Create `src/content/writing/<slug>.mdx`. The URL is `/writing/<slug>`. The RSS feed also uses
   the slug.
2. Write the frontmatter:

   ```yaml
   ---
   title: 'Post Title'
   summary: 'One or two sentences, 250 characters or fewer.'
   date: 2026-07-14
   updated: 2026-07-20
   tags: ['C#', '.NET', 'Performance']
   draft: false
   project: directory-sync-tool
   ---
   ```

3. Write the body in Markdown below the frontmatter.

No other registration is necessary. A post that is not a draft shows on `/writing`, in the RSS feed
and on its tag pages.

| Field     | Rule                                                                                                                                                                                                                                                |
| :-------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `updated` | Optional. Set it by hand only after an important change to a published post. A typo fix does not count.                                                                                                                                             |
| `tags`    | Free text. Each tag gets a page at `/writing/tags/<slug>`. Use the text of an existing tag when it fits, so that the posts share one tag page. For example, do not add `dotnet` when `.NET` exists.                                                 |
| `draft`   | `true` removes the post from the production build and from the RSS feed. `npm run dev` still shows it.                                                                                                                                              |
| `project` | Optional. The `id` of an entry in `src/content/projects/`. An `id` that does not exist fails the build. The post then links to the project, and the project page lists the post under "Related writing". Use it only for a post about that project. |

## Add media and components

Put the components for entries in `src/components/content/`. Import them below the frontmatter:

```mdx
---
title: 'Project Title'
---

import Figure from '@components/content/Figure.astro';
import Swatch from '@components/content/Swatch.astro';
import phaseScreen from '@assets/projects/ocho-phase-screen.png';

<Figure
  src={phaseScreen}
  alt="Session screen showing the red work plate"
  caption="Work phase. Full-bleed red-500, white text on the plate."
/>

| Phase  | Light plate                | On-plate |
| ------ | -------------------------- | -------- |
| `WORK` | <Swatch color="#E5484D" /> | White    |
```

- `Figure` takes an imported image in `src` or the path of a video under `public/` in `video`.
  Do not give both. `caption` is always necessary, and `alt` is necessary for an image.
  `./eng/verify.sh` fails when the caption or the alt text is missing.
- Put images in `src/assets/` and import them. Do not use a URL string. The import lets
  `astro:assets` convert the image to AVIF and WebP and set its size.
- `srcDark` is an optional second image for the dark theme, for example for a diagram with fixed
  colors. It needs `src`. CSS shows the image for the current theme. Both images use the same
  `alt`. A built-site check fails a figure image with an empty `alt` or with `aria-hidden`.
- Do not use a GIF. Use MP4 or WebM in the `video` prop, with a `poster`. A GIF of UI motion fails
  the Lighthouse budget in [`lighthouserc.json`](../lighthouserc.json).
- `Swatch` shows a color chip next to its hex value, also in a table cell. Use it for a color
  value. Do not describe a color in words.

A figure is evidence. If a caption cannot say what the image proves, do not add the image. See
Media & Figures in [`design.md`](design.md).

MDX does not accept a raw `{` or `<` outside code. If the build fails with a parse error in an
`.mdx` file, look for these characters first.

## Check an entry

Run `./eng/verify.sh`. It checks the frontmatter, the `project` references and the build. CI runs
the same script on the pull request. Then run `npm run dev` and read the page in both themes.

## Voice

Write for a hiring manager or a technical recruiter. A post has a second reader: a working
engineer who wants to learn a method. In a post, state the problem, the reason and a trade-off when
a real one exists.

- Use "I" only for work that you did.
- Name a deliverable, a date, a test count or a link that the visitor can open.
- Add no incident or number that you cannot show. If you do not have a fact, leave it out.
- Do not add a testimonial, a client logo, a usage metric or a case study that is not true.
- Use plain, specific sentences. Write as a working engineer who is open to a conversation.
