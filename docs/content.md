# Content

How to add a project, a post or a video. For the code workflow, see
[`CONTRIBUTING.md`](../CONTRIBUTING.md).

`src/content.config.ts` defines the three collections and their schemas. Each entry is an `.mdx`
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
   stack: ['C#', '.NET 10', 'xUnit']
   links:
     production: 'https://...'
     play: 'https://...'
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

| Field       | Rule                                                                                                                                                                  |
| :---------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `links`     | Each link is optional. The case study shows the available links in order as "Live site", "Google Play", "GitHub" and "Release".                                       |
| `status`    | One of `development`, `finished`, `maintaining` or `archived`.                                                                                                        |
| `dates.end` | Use `null` for an ongoing project. The timeline then ends with "Present".                                                                                             |
| `weight`    | An integer. A higher weight comes first. `/projects` shows all projects. The home page shows the first three with a screenshot, and the first of them leads the page. |

### Project screenshots

Add an optional `demo` to project frontmatter. Use a real capture in `src/assets/projects/`.
`/projects` and the case study show it on a tinted panel. The home page does so for the first three
projects with a `demo`. Each capture in the case study links to its full-size image. Ocho uses the following fields.

```yaml
demo:
  src: '../../assets/projects/ocho.png'
  alt: 'Work phase with 19 seconds left in round 2 of 8. A strip at the top shows the whole workout. Pause and Stop sit below the countdown.'
  tint: red
```

- `tint` is `blue`, `slate`, `green` or `red`. Select the one nearest to the main color of the
  app. The default is `slate`.
- `more` adds up to two phone captures, each with its own `src` and `alt`. The lead
  project shows the main one and the first of these. The case study shows all of them, and below
  56rem only the main one.
- A capture that is wider than it is tall fills the width of its panel. In a column card at 56rem
  and wider, it keeps the height of the phone captures and the card crops its right side. A phone capture sits in a
  narrow panel, and a card crops its lower part.
- Give each project with a `demo` a higher `weight` than each project without one. The first
  project leads the home page and `/projects`, so use a wide capture or two phone captures there. A built-site check compares the order
  with the "Next project" links.

The Kynex captures show a sample workout in version 0.5.0 on a Galaxy A14 5G, without the system
bars. The Folium captures show a sample library in the version 0.4.0 screens on the same phone, also
without the system bars. They come from the verification build of commit `0f6c1f5`, which has the
same app code as the release. The Ocho capture shows a Tabata in version 3.9.0 on the same phone, also
without the system bars. The Diffy capture shows a sample repository in the version 1.1.0 window on
Linux. The AxView capture shows a demo app in the version 1.4.0 window. The originals of two captures are
in other repositories:
[MazeLab](https://github.com/daniel-kindl/mazelab/blob/b5f55c9/docs/media/demo.png) and
[AxView](https://github.com/daniel-kindl/axview/blob/237128b/docs/images/preview.png).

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

## Add a video

A video is a long YouTube video about a project or about software development. Do not add a Short.
YouTube hosts the video. The repository holds the text and the poster.

1. Upload the video to YouTube and allow embedding.
2. Save its thumbnail as `src/assets/videos/<slug>.jpg`, 1920 x 1080 pixels.
3. Create `src/content/videos/<slug>.mdx`. The URL is `/videos/<slug>`.
4. Write the frontmatter:

   ```yaml
   ---
   title: 'Video Title'
   summary: 'One or two sentences, 50 to 160 characters.'
   date: 2026-12-26
   youtubeId: 'FjdN7Dv1a50'
   length: '2:14'
   poster: '../../assets/videos/<slug>.jpg'
   project: axview
   chapters:
     - { time: '0:00', title: 'Open a view from the terminal' }
   credits:
     - kind: 'Music'
       work: 'Momentum'
       author: 'JMHBM (Beat Mekanik)'
       source: 'https://...'
       license: 'CC BY 4.0'
       licenseUrl: 'https://creativecommons.org/licenses/by/4.0/'
       changes: 'Shortened.'
   draft: false
   ---
   ```

5. Write text below the frontmatter only for a fact that the summary and the chapters do not give.

The video shows on `/videos` and in the site search. It is not in the RSS feed.

| Field            | Rule                                                                                                                                                                                                                    |
| :--------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `date`           | The day of the upload. For two videos on one day, add the UTC time to the newer one, for example `2026-12-26T13:38:08Z`.                                                                                                |
| `youtubeId`      | The 11 characters after `v=` in the YouTube address.                                                                                                                                                                    |
| `length`, `time` | `m:ss` or `h:mm:ss`, in quotes.                                                                                                                                                                                         |
| `project`        | Optional. The `id` of an entry in `src/content/projects/`. The project page then shows its newest video and links the others. The main button of the video page opens the project. Without a project, it opens YouTube. |
| `chapters`       | Optional. Use the chapters of the YouTube description.                                                                                                                                                                  |
| `credits`        | Optional. Add each work that needs a credit, for example music under CC BY.                                                                                                                                             |
| `draft`          | `true` removes the video from the production build. `npm run dev` still shows it.                                                                                                                                       |

The home page shows the newest video.

## Add media and components

Put the components for entries in `src/components/content/`. Import them below the frontmatter:

```mdx
---
title: 'Project Title'
---

import Figure from '@components/content/Figure.astro';
import Swatch from '@components/content/Swatch.astro';
import phaseScreen from '@assets/projects/ocho-phase-screen.png';

<Figure src={phaseScreen} alt="Session screen showing the red work plate" />

| Phase  | Light plate                | On-plate |
| ------ | -------------------------- | -------- |
| `WORK` | <Swatch color="#D13B40" /> | White    |
```

- Give `Figure` one source. Use `src` for an imported image, `diagram` for an imported SVG
  component or `video` for a video under `public/`. Inline diagrams inherit the page font and
  theme colors. Give every figure an `alt` description. `./eng/verify.sh` fails when it
  is missing. Add a `caption` only for a fact that the image does not show.
- Put images in `src/assets/` and import them. Do not use a URL string. The import lets
  `astro:assets` convert the image to AVIF and WebP and set its size.
- `srcDark` is an optional second image for the dark theme, for example for a diagram with fixed
  colors. It needs `src`. CSS shows the image for the current theme. Both images use the same
  `alt`. A built-site check fails a figure image with an empty `alt` or with `aria-hidden`.
- Do not use a GIF. Use MP4 or WebM in the `video` prop, with a `poster`. A GIF of UI motion fails
  the Lighthouse budget in [`lighthouserc.json`](../lighthouserc.json).
- `Swatch` shows a color chip next to its hex value, also in a table cell. Use it for a color
  value. Do not describe a color in words.

A figure is evidence. If it proves nothing, do not add it. See Figures in [`design.md`](design.md).

MDX does not accept a raw `{` or `<` outside code. If the build fails with a parse error in an
`.mdx` file, look for these characters first.

## Check an entry

Run `./eng/verify.sh`. It checks the frontmatter, the `project` references and the build. CI runs
the same script on the pull request. Then run `npm run dev` and read the page in both themes.

## Voice

Write for developers looking for a method or a tool. On the CV and About page, also consider
hiring managers and technical recruiters. In a post, state the problem, the reason and a trade-off when
a real one exists.

- Use "I" only for work that you did.
- Name a deliverable, a date, a test count or a link that the visitor can open.
- Add no incident or number that you cannot show. If you do not have a fact, leave it out.
- Do not add a testimonial, a client logo, a usage metric or a case study that is not true.
- Do not write text that fills space. Leave out a caption that describes a visible image, an
  introduction that repeats the page title and a sentence that explains the page itself.
- Use plain, specific sentences. Write as a working engineer who is open to a conversation.
