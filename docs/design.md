# Design

Show what Daniel builds. The pages are plain and neutral, and the color comes from the project
screenshots. Use no illustration, pixel art, mascot or decorative image.

## Color and type

Use the variables in [global.css](../src/styles/global.css). The system preference selects the
initial theme. A visitor can override it with the sun or moon button.

- Pair `--text-primary` with `--text-muted` for supporting details on `--bg-primary`. Use
  `--surface` for code and inputs, and `--surface-strong` for tags, table headings and inline code.
- There is no accent color. Underline links in prose and the contact links on the home page.
  Underline other links, the footer included, on hover. The primary button inverts the text and
  page colors.
- Use the `--tint-*` colors only behind a project screenshot and the text of the lead project. That
  text uses `--text-primary`.
- `test/contrast.test.ts` checks the text and control colors against WCAG AA in both themes.
- Set all text in Onest: 400 for prose, 500 for controls, 600 for headings and 650 for the name in
  the header. Keep JetBrains Mono for code. Preload only Onest. See
  [the font licenses](../LICENSE-CONTENT.md).
- Icons are 24px line drawings in `Icon.astro` with one stroke width.
- The social links in the footer are the solid logos in `Logo.astro`, in the text color. This is the
  one exception to the line drawings. Each has a hidden name and a tooltip. Other links stay text.

## Layout

One item leads each page, and the type size shows its rank: the page title, the lead item, the section
headings, then the other items. A short page title uses `.display`. A long title, such as the one of a
post, uses `.title` alone.

`Container` gives every page the same left edge and a content width of up to 77rem. A page with
less content sets `--measure` and stays aligned to that edge.

- **Header.** Daniel's name goes home. The links, search and the theme button follow. Below 42rem
  the name takes the first row. Keep the visual order and the tab order the same.
- **Home.** One clear order: the statement with the contact links, the lead project, two more projects
  with a screenshot, the newest video and the recent posts. The heading sizes follow that order. The
  lead project is the one with the highest weight. It has its text and one wide capture, or two phone captures, on its tint.
- **Projects.** The same gallery as on the home page, with the status and repository link. The title
  link covers the card. The repository link stays independently clickable. On the page of a project,
  the facts stand beside the summary on a wide screen. A single phone capture takes that place
  itself, so the facts then stay below the summary.
- **Writing.** The newest post leads in larger type. Each row has the headline, summary, date and
  reading time, with the topics beside it as plain links.
- **Videos.** The newest video leads with its summary. The others follow in a grid of posters with the
  title, date and length. A video page has the player with the
  chapters beside it, or below it on a phone. On a project page, the player sits between the header
  and the case study.
- **Reading.** Posts and case studies use `ReadingBody`. The column measures up to 43rem.
  Paragraphs, list items, quotes and captions stop at 34em, about 73 characters in Onest. Two or
  more H2 or H3 headings add a sticky table of contents on the right, or a disclosure above the
  text below 56rem. Code and wide tables scroll inside their own containers.
- **CV.** On screen, the employer and the roles are larger than the side projects. Keep the contact details and repository addresses legible on paper. Print uses dark
  type on white in both themes. Check A4 and US Letter after changing the content.

## Figures

Show real screenshots, never mockups. `ProjectShot` puts the main capture of a project on its
tint, with no caption. See [the authoring guide](content.md#project-screenshots).

Use `Figure` for evidence inside a text. Its alt text describes the image. Add a caption
only for a fact that the image does not show. Import images through `astro:assets` so they have
intrinsic dimensions. Use MP4 or WebM with a poster for motion. `Swatch` pairs a color chip
with its hex value.

## Check a change

Check both themes at 360px and on a wide screen. Test the skip link, focus order, section
links and back-to-top link with the keyboard. Try reduced motion. Check the search directory
without JavaScript and full-text results on a production build. Run the
[repository checks](../CONTRIBUTING.md#checks) before handing off changes.
