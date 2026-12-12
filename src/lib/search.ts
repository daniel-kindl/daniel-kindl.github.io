interface IndexedPage {
  content: string;
  meta: Record<string, string>;
}

// Pagefind can still shorten an unknown term to a prefix or drop it from a multi-word query.
export function filterSymbolMatches<T extends IndexedPage>(query: string, pages: T[]): T[] {
  const terms = query
    .toLowerCase()
    .replaceAll('"', '')
    .split(/\s+/)
    .map((term) => term.replace(/^[^\p{L}\p{N}#+.]+|[^\p{L}\p{N}#+.]+$/gu, ''))
    .filter((term) => /[#+]/.test(term));
  if (!terms.length) return pages;

  return pages.filter(({ content, meta }) => {
    const text = [content, ...Object.values(meta)].join(' ').toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}
