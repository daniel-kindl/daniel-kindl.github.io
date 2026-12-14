import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { MarkdownHeading } from 'astro';

import { activeSection, getTocHeadings, hasToc } from './toc.ts';

const heading = (depth: number, text: string): MarkdownHeading => ({
  depth,
  text,
  slug: text.toLowerCase(),
});

await test('keeps only h2 and h3', () => {
  const headings = [
    heading(1, 'Title'),
    heading(2, 'Section'),
    heading(3, 'Sub'),
    heading(4, 'Deep'),
  ];

  assert.deepEqual(
    getTocHeadings(headings).map((h) => h.text),
    ['Section', 'Sub'],
  );
});

await test('preserves document order', () => {
  const headings = [heading(3, 'First'), heading(2, 'Second'), heading(3, 'Third')];

  assert.deepEqual(
    getTocHeadings(headings).map((h) => h.text),
    ['First', 'Second', 'Third'],
  );
});

await test('suppresses a rail with fewer than two entries', () => {
  assert.equal(hasToc([]), false);
  assert.equal(hasToc([heading(2, 'Only')]), false);
  assert.equal(hasToc([heading(2, 'One'), heading(3, 'Two')]), true);
});

await test('marks the last heading above a quarter of the viewport', () => {
  assert.equal(
    activeSection({ tops: [-400, 120, 500], viewportHeight: 800, atEnd: false, target: -1 }),
    1,
  );
  assert.equal(
    activeSection({ tops: [300, 900], viewportHeight: 800, atEnd: false, target: -1 }),
    0,
  );
});

await test('at the end of the page, marks the last visible heading', () => {
  assert.equal(
    activeSection({ tops: [-900, -100, 400, 650], viewportHeight: 800, atEnd: true, target: -1 }),
    3,
  );
  assert.equal(
    activeSection({
      tops: [-900, -100, 400.4, 799.6],
      viewportHeight: 800,
      atEnd: true,
      target: -1,
    }),
    3,
  );
});

await test('at the end of the page, prefers the visible heading the reader selected', () => {
  assert.equal(
    activeSection({ tops: [-900, 40, 400, 650], viewportHeight: 800, atEnd: true, target: 2 }),
    2,
  );
  assert.equal(
    activeSection({ tops: [-900, -100, 400, 650], viewportHeight: 800, atEnd: true, target: 0 }),
    3,
  );
});
