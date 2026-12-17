# Developer portfolio

Help developers find a post or tool in one scan. Use a short introduction, four dated posts
and three project rows. Keep the project summary and source link visible next to the name.
The writing index adds summaries, reading time and tags. The projects index uses
the same rows for all projects.

## Layout and typography

Use the shared styles in [global.css](../src/styles/global.css). The main column is 51rem wide
at most. Align the header, section headings and footer to that column. Separate rows with a
thin rule. On phones, move dates above headlines and the stack below the project description.
Keep search and the theme switch visible above the navigation on narrow screens.

Use Finlandica for headings and prose. Use JetBrains Mono at regular weight for metadata and
code. Keep dates in YYYY-MM-DD format on the homepage. Green marks links and focus against
a near-white or charcoal background. Use Daniel’s name as the home link. Keep the DK mark out of the header.

The header pet walks to random points between the name and navigation. Click its track or
focus the pause button and press Space to stop or resume it. Remember a manual pause for the tab. Suspend motion offscreen. Keep it still without JavaScript
or with reduced motion. Hide it when the gap is narrower than 68px.

The sprite in `public/pet.webp` has six 28 × 22 frames. The first four form the walk cycle.
The last two show the puppy sitting and blinking. Display at twice the native size.

## Reading and print

- **Reading.** Posts and case studies use `ReadingBody`. The column measures up to 43rem.
  Paragraphs, list items, quotes and captions stop at 54ch (about 75 characters in Finlandica). Two or more
  H2 or H3 headings add a sticky table of contents on the right, or a disclosure above the text
  below 56rem. Code and wide tables scroll inside their own containers.
- **CV.** Keep the contact details and repository addresses legible on paper. Print uses dark
  type on white in both themes. Check A4 and US Letter after changing the content.

## Figures

Use real screenshots in case studies. Link each capture to its full-size image.

Use `Figure` for evidence in a case study. Include a caption that explains what to look for
and alt text that describes the image. Import images through `astro:assets` so they have
intrinsic dimensions. Use MP4 or WebM with a poster for motion. `Swatch` pairs a color chip
with its hex value. See [the authoring guide](content.md#project-screenshots).

## Check a change

Check both themes at 360px and on a wide screen. Test the skip link, focus order, section
links and back-to-top link with the keyboard. Try reduced motion. Check the search directory
without JavaScript and full-text results on a production build. Run the
[repository checks](../CONTRIBUTING.md#checks) before handing off changes.
