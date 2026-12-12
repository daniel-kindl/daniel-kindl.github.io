---
name: Daniel Kindl Portfolio
description: A portfolio that looks like a build log. Bracketed mono status labels, hairline borders, no shadows and one rare accent.
colors:
  paper: '#faf9f6'
  ink: '#1a1a1a'
  graphite: '#666666'
  hairline: '#e5e5e5'
  void: '#0a0a0a'
  bone: '#f5f5f5'
  ash: '#a0a0a0'
  hairline-dark: '#262626'
  terminal-green: '#10b981'
typography:
  display:
    fontFamily: 'Space Grotesk, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(1.25rem, 3vw, 3.75rem)'
    fontWeight: 700
    lineHeight: 1
    letterSpacing: '-0.025em'
  body:
    fontFamily: 'Kindl Sans, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: 'Space Grotesk, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.75rem'
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: '0.05em'
  mono:
    fontFamily: 'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
    fontSize: '0.75rem'
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: '-0.025em'
  meta:
    fontFamily: 'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
    fontSize: '0.75rem'
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: '-0.025em'
  prose-subtitle:
    fontFamily: 'Space Grotesk, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.05rem'
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: '-0.01em'
  prose-minor:
    fontFamily: 'Space Grotesk, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: '-0.01em'
  prose-code:
    fontFamily: 'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
    fontSize: '0.8125rem'
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: '-0.025em'
rounded:
  none: '0px'
  dot: '9999px'
spacing:
  sm: '0.5rem'
  md: '1rem'
  lg: '1.5rem'
  section: '5rem'
components:
  button-primary:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
    typography: '{typography.mono}'
    rounded: '{rounded.none}'
    padding: '8px 16px'
    height: '44px'
  button-primary-hover:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.paper}'
  button-secondary:
    backgroundColor: 'transparent'
    textColor: '{colors.graphite}'
    typography: '{typography.mono}'
    rounded: '{rounded.none}'
    padding: '8px 16px'
    height: '44px'
  button-secondary-hover:
    textColor: '{colors.ink}'
  tag:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.graphite}'
    typography: '{typography.mono}'
    rounded: '{rounded.none}'
    padding: '4px 10px'
    height: '24px'
  tag-hover:
    textColor: '{colors.ink}'
---

# Design System: Daniel Kindl Portfolio

The frontmatter above holds the design tokens. This page explains how to use them. The values in
code are the CSS variables in `src/styles/global.css`.

## Overview

**North star: "The Build Log".** Each page looks like the terminal output of a well-run CI
pipeline, not like a brochure. The design of the site is evidence for its main claim about its
author: production discipline before decoration.

Do not use the style of glossy SaaS marketing: soft gradients, rounded cards, friendly
illustrations or drop shadows.

Key characteristics:

- Mono status labels in square brackets. This is the one signature motif.
- No border radius, except one 8px dot on each timeline event. No box shadow at this time.
- A 1px border separates regions: a bottom rule or a left rail. No card has a surface color that
  is different from the page.
- One accent hue, green, only for interaction and focus.
- Three typefaces with fixed jobs. Space Grotesk is for structure: headings and eyebrows. JetBrains
  Mono is for controls and system state: navigation, buttons, tags and metadata. Kindl Sans is for
  body text.

## Colors

The palette is near-monochrome paper and ink with one rare accent. Each neutral has a light value
and a dark value. The `data-theme` attribute on the root element selects the theme.

| Name           | Light     | Dark      | Variable               | Use                                                                                 |
| :------------- | :-------- | :-------- | :--------------------- | :---------------------------------------------------------------------------------- |
| Ink            | `#1a1a1a` | `#f5f5f5` | `--text-primary`       | Text with high emphasis. The fill of a primary button on hover.                     |
| Paper          | `#faf9f6` | `#0a0a0a` | `--bg-primary`         | The page background. Dark is near-black, not pure black.                            |
| Graphite       | `#666666` | `#a0a0a0` | `--text-muted`         | Muted text: captions, eyebrows, metadata. The border of a primary button and a tag. |
| Hairline       | `#e5e5e5` | `#262626` | `--border-color`       | Dividers, rails and figure frames.                                                  |
| Input border   | `#8a8a8a` | `#666666` | `--border-interactive` | The border of the search input. It has a 3:1 contrast with the page.                |
| Terminal green | `#10b981` | `#10b981` | `--accent`             | Text selection and the skip link. See the Rare Accent Rule.                         |
| Focus green    | `#047857` | `#10b981` | `--accent-focus`       | The focus ring of the copy-code button and of a scrollable table.                   |

**The Hairline Rule.** Show separation with one 1px border in the hairline color. Do not use a
shadow or a card background. To separate two regions, draw a line between them.

**The Rare Accent Rule.** Terminal green shows only at interaction and focus: the selection
highlight, the skip link and the focus rings named above. It never fills a button, a tag or a
decorative surface. It is a signal because it is rare.

## Typography

| Role    | Typeface       | Use                                                              |
| :------ | :------------- | :--------------------------------------------------------------- |
| Display | Space Grotesk  | Each heading (bold, uppercase, tight tracking) and each eyebrow. |
| Mono    | JetBrains Mono | Navigation, buttons, tags, dates, metadata and bracketed labels. |
| Body    | Kindl Sans     | Paragraph text only.                                             |

Each typeface falls back to the system fonts listed in the frontmatter. Kindl Sans is a Modified
Version of IBM Plex Sans 3.201 under the SIL OFL 1.1. See
[`LICENSE-CONTENT.md`](../LICENSE-CONTENT.md).

### Hierarchy

| Level         | Weight | Size                                                      | Use                                                                       |
| :------------ | :----- | :-------------------------------------------------------- | :------------------------------------------------------------------------ |
| Hero H1       | 700    | `text-4xl` to `text-6xl`                                  | The home page headline only.                                              |
| H1            | 700    | `text-3xl` to `text-4xl`, tight leading                   | Page titles.                                                              |
| H2            | 700    | `text-xl` to `text-2xl`                                   | Section headings.                                                         |
| H3            | 700    | `text-base` to `text-lg`. `0.875rem` on a timeline event. | Card and subsection headings.                                             |
| H4 to H6      | 700    | `0.875rem`, tight tracking                                | A rare nested heading in a post.                                          |
| Body          | 400    | `1rem`, line height 1.625                                 | Paragraph text. Long text uses `leading-relaxed`.                         |
| Eyebrow       | 400    | `0.75rem`, `tracking-wider`, uppercase, graphite          | The small label above a section or a card, for example "Selected Work".   |
| Mono and meta | 400    | `0.75rem`, `tracking-tight`                               | Buttons, tags, dates and rail entries. Timeline dates use `tabular-nums`. |

- The hero H1 uses `leading-tight` below the `sm:` breakpoint and `leading-none` at `sm:` and
  above. On a narrow phone the headline wraps to three lines, and `leading-none` makes the lines
  touch.
- Text that reads as a sentence uses at least
  `text-sm` (`0.875rem`), also inside a metadata block.
- H1 to H3 are always uppercase with tight tracking. No heading uses sentence case.

### The prose register

Long Markdown text (`.prose`) has three steps of its own. Nothing outside `.prose` uses them.

| Token            | Size        | Use                                                                                                   |
| :--------------- | :---------- | :---------------------------------------------------------------------------------------------------- |
| `prose-subtitle` | `1.05rem`   | `.prose h3`. A fixed size a little above body text. Prose headings do not grow at `md:`.              |
| `prose-minor`    | `0.875rem`  | `.prose h4` to `h6`, and `.prose table`. The same step as a timeline event.                           |
| `prose-code`     | `0.8125rem` | `.prose pre`. Larger than a label for long code, smaller than body text to mark it as machine output. |

### The Bracket Label Rule

Put a transient or system-state label in square brackets and in mono type:

- The skip link: `[SKIP_TO_CONTENT]`.
- The copy-code button: `[Copy]`, then `[Copied]`.
- The theme toggle: `[Light]` or `[Dark]`.
- The mobile table of contents: `[+] On This Page`.

Permanent navigation labels and body text never use brackets.

## Layout

- The site is one column of full-width bands. A hairline `border-b` separates the bands. Do not
  use a grid of floating cards.
- `Container` (`max-w-5xl`, `px-4`, `md:px-8`) owns the horizontal inset. The header, the footer
  and the page content all use it, so they share the same left and right edge. The `<main>`
  element has no width limit and no padding.
- The homepage uses `py-10` on phones and `md:py-12` between sections. The hero grows with its text.
- A left rail marks secondary information on the About page and the CV timeline.

## Elevation and shapes

- The code has no `box-shadow`. Show depth only with borders and space. A future component can
  add a shadow for a real need, but do not add one by default.
- Each corner is square: buttons, tags, cards, inputs and containers. The one exception is the
  8px dot (`rounded-full`) on each timeline event.
- Each border is 1px and solid. Borders are dividers (`border-b`) and rails (`border-l`).

## Media & Figures

**A figure is evidence, not decoration.** If a caption cannot say what the image proves, the image
does not belong on the page. Do not add a hero image, a stock photo, an illustration or a
screenshot of a UI that the text already describes.

- **Frame:** a 1px hairline border around the media. No radius and no shadow.
- **Caption:** necessary. Mono, `0.75rem`, graphite, below the media.
- **Motion:** MP4 or WebM only, with `muted playsinline loop preload="metadata"` and a poster
  frame. Never a GIF. A few seconds of UI motion as a GIF is 2 to 5 MB. `sharp` cannot optimize
  it, and the Lighthouse budget (LCP 2500 ms or less, performance 0.9 or more) cannot absorb it.
- **Images:** through `astro:assets`, so each image has its size and causes no layout shift. Do not
  use a raw `<img>` in content.
- **Swatches:** show a color value as a 16 by 16 chip with a hairline border, next to the hex value
  in mono. For an example, see the phase color table in the Ocho case study.

`src/components/content/Figure.astro` and `Swatch.astro` implement these rules. The `.prose`
styles in `src/styles/global.css` style them. For the authoring steps, see
[`content.md`](content.md).

## Components

Each control looks plain. Borders and mono labels carry the meaning, not radius or shadow.

### Buttons

`src/lib/buttonStyles.ts` holds the styles.

- **Shape:** a square-cornered rectangle. Each variant has a 44 by 44 px minimum target.
- **Primary:** a 1px graphite border, paper background, ink text, mono uppercase at `0.75rem`,
  `8px 16px` padding. On hover the colors invert fully: ink background, paper text.
- **Secondary:** no border. Graphite text with a graphite underline. On hover the text and the
  underline change to ink.
- **Transition:** `150ms ease-out`.
- **Focus:** a 2px ink outline with a 4px offset.
- **Press:** each `hover:` state has the same `active:` state. A phone does not show `:hover`, so
  `:active` gives the feedback for a tap.

### Tags

- Tags use uppercase 12px mono text. Static stack labels have a hairline border.
- Linked tags have a graphite border, an underline and a 44 by 44 px minimum target. The text
  and border change to ink on hover and press.

### Project card (signature component)

- Keep titles, summaries and actions on the left. A hairline separates projects.
- Show the status and dates on one mono line and let the full stack wrap below it.
- At `md:` and above, the right column holds an optional screenshot and caption. On phones,
  show the screenshot only in the case study so readers can scan the project list.

### Post card

The same divider as the project card, with no metadata rail. It shows a muted mono line
(`date · reading time`), the title, the summary, the tags and a secondary "Read Post →" button.

### Header

- One row in mono type, `text-xs`, `tracking-tight`, uppercase.
- An inactive link is graphite and changes to ink on hover. The link of the current page has an
  ink underline through `aria-current="page"`.
- The wordmark is the text "Daniel Kindl" in bold uppercase, with no icon. It shows an underline
  on hover.
- A `|` character separates the links from the theme toggle.
- On mobile the wordmark and theme toggle share the first row. Navigation fills the second row. There is no separate mobile menu.

### Timeline (signature component)

The CV uses it. It is a `border-l` rail with one 8px filled dot for each event. On desktop the title
is on the left and the date on the right, in mono with `tabular-nums`, uppercase and wide tracking.
On mobile they stack.

### Table of contents

- Mono `text-xs` links in a `<nav>`. It shows only when an entry has two or more H2 or H3 headings.
- On desktop, the page places it. A post gives it a sticky column with a `border-l` rail. A case
  study puts it beside the article. The summary follows the title on all screen sizes.
- On mobile, it is a bordered `<details>` element with the label `[+] On This Page`.
- An `IntersectionObserver` marks the current section. Its link changes to ink and bold.

## Do and do not

Do:

- Put transient system-state labels in square brackets and mono type.
- Separate each region with one hairline border: a bottom rule or a left rail.
- Keep headings uppercase, bold and tight in Space Grotesk. Keep body text in Kindl Sans with
  `leading-relaxed`.
- Invert the colors of a primary button fully on hover.
- Make each interactive target at least 44 by 44 px.

Do not:

- Add a border radius to a button, a tag, a card or a container.
- Add a box shadow by default. A shadow must be a deliberate exception for one component.
- Use terminal green for decoration, such as a button fill, a tag background or a heading.
- Put brackets on permanent navigation labels. Use mono type for body text.
