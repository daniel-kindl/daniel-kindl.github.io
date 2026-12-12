import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, mock, test } from 'node:test';
import { filterSymbolMatches } from '../src/lib/search.ts';
import { options, search } from '../dist/pagefind/pagefind.js';

// Let the generated Pagefind client load its index from dist without a server.
mock.method(globalThis, 'fetch', async (url) => new Response(readFileSync(new URL(url))));
after(() => mock.restoreAll());
await options({ baseUrl: '/' });

async function matches(query) {
  const { results } = await search(query);
  return Promise.all(results.map((result) => result.data()));
}

for (const query of ['C#', 'C++', '.NET']) {
  test(`Pagefind keeps the punctuation in ${query}`, async () => {
    const pages = await matches(query);
    for (const page of pages) {
      const text = [page.content, ...Object.values(page.meta)].join(' ').toLowerCase();
      assert.ok(text.includes(query.toLowerCase()), page.url);
    }
    if (query !== 'C++') assert.ok(pages.some((page) => page.url === '/projects/folium/'));
  });
}

test('Pagefind excludes labels and controls from excerpt text', async () => {
  const pages = await matches(null);
  assert.ok(pages.length > 0);
  for (const { content, url } of pages) {
    assert.doesNotMatch(content, /RoleSolo|Timeline\d|opens in new tab|Full size/, url);
    assert.doesNotMatch(content, /min read\.|SystemsPerformance|\.NETTDD/, url);
    assert.doesNotMatch(content, /View CV|Email me|Experience\d|Core stack/, url);
  }
});

test('project stacks, post tags and profile skills stay searchable', async () => {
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
  test(`search rejects partial matches for ${query}`, async () => {
    assert.deepEqual(filterSymbolMatches(query, await matches(query)), []);
  });
}
