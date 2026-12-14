---
name: Signal Hill
description: Daniel Kindl’s portfolio and blog. A pixel-art radio station at dawn and dusk, a green accent and a quiet reading column.
colors:
  paper: '#fff9ef'
  ink: '#201e32'
  muted: '#625968'
  surface: '#fffef9'
  rule: '#dbd3cb'
  accent: '#1e6b3f'
  night: '#111222'
  cream: '#fff6e8'
  muted-dark: '#bbb9cf'
  surface-dark: '#1a1b30'
  rule-dark: '#37374e'
  accent-dark: '#7fe0a0'
  button: '#7fd39a'
  button-ink: '#1b1729'
  button-edge: '#2c7a4a'
  beacon: '#ff6554'
  beacon-glow: '#ff3d47'
  meteor: '#fff0cf'
typography:
  name:
    fontFamily: 'Finlandica, Finlandica Fallback, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(2.5rem, 14.6vw, 6rem)'
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: '-0.02em'
  title:
    fontFamily: 'Finlandica, Finlandica Fallback, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(2.5rem, 5.75vw, 5.5rem)'
    fontWeight: 680
    lineHeight: 1.14
    letterSpacing: '-0.02em'
  headline:
    fontFamily: 'Finlandica, Finlandica Fallback, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(2.15rem, 4.5vw, 4rem)'
    fontWeight: 680
    lineHeight: 1.14
    letterSpacing: '-0.02em'
  contact:
    fontFamily: 'Finlandica, Finlandica Fallback, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(1.4rem, 0.75rem + 3.4vw, 3.8rem)'
    fontWeight: 680
    lineHeight: 1.2
    letterSpacing: '-0.02em'
  section:
    fontFamily: 'Finlandica, Finlandica Fallback, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(1.72rem, 3vw, 2.55rem)'
    fontWeight: 680
    lineHeight: 1.14
    letterSpacing: '-0.02em'
  item:
    fontFamily: 'Finlandica, Finlandica Fallback, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(1.38rem, 2.12vw, 1.88rem)'
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: '-0.01em'
  navigation:
    fontFamily: 'Finlandica, Finlandica Fallback, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 600
    lineHeight: 1.25
  button:
    fontFamily: 'Finlandica, Finlandica Fallback, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 650
    lineHeight: 1.4
  body:
    fontFamily: 'Finlandica, Finlandica Fallback, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.5
  lead:
    fontFamily: 'Finlandica, Finlandica Fallback, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(1.12rem, 1.55vw, 1.35rem)'
    lineHeight: 1.55
  prose:
    fontFamily: 'Finlandica, Finlandica Fallback, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(1.05rem, 1rem + 0.2vw, 1.18rem)'
    lineHeight: 1.7
  prose-heading:
    fontFamily: 'Finlandica, Finlandica Fallback, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(1.65rem, 2.4vw, 2.1rem)'
    fontWeight: 650
    lineHeight: 1.28
    letterSpacing: '-0.02em'
  small:
    fontFamily: 'Finlandica, Finlandica Fallback, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.9rem'
    lineHeight: 1.45
  metadata:
    fontFamily: 'Finlandica, Finlandica Fallback, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.9rem'
    fontWeight: 500
    lineHeight: 1.45
  label:
    fontFamily: 'Finlandica, Finlandica Fallback, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.8rem'
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: '0.08em'
  mono:
    fontFamily: 'JetBrains Mono, JetBrains Mono Fallback, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
    fontSize: '0.85em'
    fontWeight: 400
    lineHeight: normal
  code:
    fontFamily: 'JetBrains Mono, JetBrains Mono Fallback, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
    fontSize: '0.88rem'
    fontWeight: 400
    lineHeight: 1.65
rounded:
  inline-code: '0.22em'
  tag: '0.3rem'
  button: '0.42rem'
  input: '0.5rem'
  code: '0.6rem'
  illustration: '0.75rem'
  card: '0.8rem'
  device: '1rem'
---

# Signal Hill

A radio station overlooks a valley at dawn and dusk. Its lit windows and the mailbox by the
contact links give the portfolio a setting. The station is fictional.
Daniel’s profile and project details come from [the CV data](../src/data/cv.ts) and the
[content collections](content.md).

## Color and type

Use the variables in [global.css](../src/styles/global.css). The system preference selects the
initial theme. A visitor can override it with the sun or moon button.

- Use `--bg-primary` for the page and `--surface` for project cards, code and the footer.
  Use `--surface-strong` for tags, table headings and inline code.
- Pair `--text-primary` with `--text-muted` for supporting details. Use `--accent` for links,
  controls and small icons. Keep the 2px `--accent-focus` outline visible on both themes.
- Use `--button` with dark `--button-ink` and a solid lower edge for the main action. A text
  link takes less space for secondary actions. Underline links in prose and linked tags.
- Set all text in Finlandica. The square dots over the i’s in Daniel’s name echo the green stop.
  Use 700 for the name, 680 for page and section titles and 650 for smaller headings.
- Keep default tracking for navigation and text links at 600 and primary buttons at 650.
  Use 400 for prose and 500 for metadata. Use tabular numerals for dates and reading times.
  The table of contents label and code language use spaced capitals at 600.
- Reserve JetBrains Mono Regular for inline code (`mono`) and code blocks (`code`). Preload
  only Finlandica. Both fonts are self-hosted. See [the font licenses](../LICENSE-CONTENT.md).

## Layout

`Container` aligns the header, main sections and footer. It uses up to 72rem, with 1.25rem
gutters on phones. Keep the primary navigation visible. The DK mark goes home. Search and the
theme control sit beside the navigation. At 36rem and below the header uses two rows: the mark
and tools on top, the four sections spread across the second row.

- **Home.** Place Daniel’s name, role, location and introduction against the quiet side of the
  sky. At 56rem and below, move the station under the introduction. Check the last few words of
  each line against the sunset when changing the copy. The two highest-weight projects and
  three most recent posts follow the scene.
- **Projects.** Use two columns above 46rem and one below. The title link covers the card. The
  repository link stays independently clickable. Show up to three technologies here and the
  complete stack, dates, role and status in the case study.
- **Writing.** Each row pairs the date and reading time with a headline. Include the summary and
  linked tags in the indexes. Keep the home page list compact.
- **Reading.** Posts and case studies use `ReadingBody`. The column measures up to 43rem.
  Paragraphs, list items, quotes and captions stop at 54ch (about 75 characters in Finlandica). Two or more
  H2 or H3 headings add a sticky table of contents on the right, or a disclosure above the text
  below 56rem. Code and wide tables scroll inside their own containers.
- **CV.** Keep the contact details and repository addresses legible on paper. Print uses dark
  type on white in both themes. Check A4 and US Letter after changing the content.

## Media & Figures

The dawn and dusk scenes share a 1832 × 429 pixel grid. The home page positions a blinking
beacon and a passing meteor relative to that grid. Both animations stop within five seconds.
Reduced motion keeps the sky still.
The cat by the footer mailbox sweeps its tail, glances at the mailbox and blinks on a 5-second
loop. The loop runs only while the footer is on screen. `public/art/mail-cat.webp` holds seven
144 × 70 frames side by side: rest, blink, glance, tail right by one and two pixels, tail left by
one and two pixels. Edit the frames together so the scene stays aligned.
Hover changes color only; nothing moves under the pointer. Movement (the button press, the
beacon, the meteor, the cat) is opt-in under `prefers-reduced-motion: no-preference`. Reduced
motion keeps the 120ms page cross-fade and color feedback and shows the resting cat. The scenes
and the mailbox are WebP files in `public/art/`. Use pixelated scaling for the cat. Keep decorative art
hidden from assistive technology.

Projects have no illustrated covers. A case study can show a real screenshot. The link opens
the capture at full size. Keep pixel art to the home scenes, the 404 page and the footer.

Use `Figure` for evidence in a case study. Include a caption that explains what to look for
and alt text that describes the image. Import images through `astro:assets` so they have
intrinsic dimensions. Use MP4 or WebM with a poster for motion. `Swatch` pairs a color chip
with its hex value. See [the authoring guide](content.md#project-screenshots).

## Check a change

Check both themes at 360px and on a wide screen. Test the skip link, focus order, section
links and back-to-top link with the keyboard. Try reduced motion. Check the search directory
without JavaScript and full-text results on a production build. Run the
[repository checks](../CONTRIBUTING.md#checks) before handing off changes.
