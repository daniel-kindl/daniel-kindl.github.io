import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, mock, test } from 'node:test';
import { filterSymbolMatches } from '../src/lib/search.ts';

interface Page {
  url: string;
  content: string;
  meta: Record<string, string>;
}
interface Pagefind {
  options: (settings: { baseUrl: string }) => Promise<void>;
  search: (query: string | null) => Promise<{ results: { data: () => Promise<Page> }[] }>;
}

// The build writes this file, so the type check cannot resolve it.
const client = new URL('../dist/pagefind/pagefind.js', import.meta.url).href;
const { options, search } = (await import(client)) as Pagefind;

// Let the generated Pagefind client load its index from dist without a server.
mock.method(globalThis, 'fetch', (url: string) =>
  Promise.resolve(new Response(readFileSync(new URL(url)))),
);
// The tests below are not awaited: an awaited test would let this hook run after the first one.
after(() => {
  mock.restoreAll();
});
await options({ baseUrl: '/' });

async function matches(query: string | null) {
  const { results } = await search(query);
  return Promise.all(results.map((result) => result.data()));
}

for (const query of ['C#', 'C++', '.NET']) {
  void test(`Pagefind keeps the punctuation in ${query}`, async () => {
    const pages = await matches(query);
    for (const page of pages) {
      const text = [page.content, ...Object.values(page.meta)].join(' ').toLowerCase();
      assert.ok(text.includes(query.toLowerCase()), page.url);
    }
    if (query !== 'C++') assert.ok(pages.some((page) => page.url === '/projects/folium/'));
  });
}

void test('Pagefind excludes labels and controls from excerpt text', async () => {
  const pages = await matches(null);
  assert.ok(pages.length > 0);
  for (const { content, url } of pages) {
    assert.doesNotMatch(content, /RoleSolo|Timeline\d|opens in new tab|Full size/, url);
    assert.doesNotMatch(content, /min read\.|SystemsPerformance|\.NETTDD/, url);
    assert.doesNotMatch(content, /View CV|Email me|Experience\d|Core stack/, url);
  }
});

void test('project stacks, post tags and profile skills stay searchable', async () => {
  const pages = await matches('C#');
  for (const url of [
    '/projects/directory-sync-tool/',
    '/writing/tiered-comparison-directory-sync/',
    '/about/',
  ]) {
    assert.ok(
      pages.some((page) => page.url === url),
      url,
    );
  }
  assert.ok(
    (await matches('File Systems')).some(
      (page) => page.url === '/writing/tiered-comparison-directory-sync/',
    ),
  );
});

for (const query of ['A+', 'a#', 'C++ Android']) {
  void test(`search rejects partial matches for ${query}`, async () => {
    assert.deepEqual(filterSymbolMatches(query, await matches(query)), []);
  });
}
