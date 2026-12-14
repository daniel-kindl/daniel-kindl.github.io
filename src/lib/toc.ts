import type { MarkdownHeading } from 'astro';

/** Below H3 the nesting is too fine to navigate by, so the rail stops there. */
export function getTocHeadings(headings: MarkdownHeading[]): MarkdownHeading[] {
  return headings.filter((heading) => heading.depth === 2 || heading.depth === 3);
}

/** A single-entry rail is just a link to the top of the page — not worth the column. */
export function hasToc(tocHeadings: MarkdownHeading[]): boolean {
  return tocHeadings.length >= 2;
}

interface SectionState {
  /** Top edge of each heading relative to the viewport, in document order. */
  tops: number[];
  viewportHeight: number;
  /** The page cannot scroll further, so the final headings may never reach the marker line. */
  atEnd: boolean;
  /** Index of the heading named by the URL hash, or -1. */
  target: number;
}

/** Index of the contents entry to mark as the current section. */
export function activeSection({ tops, viewportHeight, atEnd, target }: SectionState): number {
  if (atEnd) {
    const targetTop = tops[target];
    if (targetTop !== undefined && targetTop >= 0 && targetTop < viewportHeight) return target;
    const lastVisible = tops.findLastIndex((top) => top < viewportHeight);
    if (lastVisible >= 0) return lastVisible;
  }
  return Math.max(
    0,
    tops.findLastIndex((top) => top <= viewportHeight * 0.25),
  );
}
