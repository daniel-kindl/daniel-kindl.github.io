import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterSymbolMatches } from './search.ts';

const pages = [
  { content: 'C++ on Android', meta: { stack: 'C#' } },
  { content: 'C# on Android', meta: { stack: '.NET' } },
  { content: 'Android', meta: { stack: 'Kotlin' } },
];

await test('symbol terms must appear in the body or metadata, regardless of case', () => {
  assert.deepEqual(filterSymbolMatches('android c++', pages), [pages[0]]);
  assert.deepEqual(filterSymbolMatches('"c#"', pages), pages.slice(0, 2));
  assert.deepEqual(filterSymbolMatches('C# C++', pages), [pages[0]]);
});

await test('ordinary terms keep Pagefind ranking and stemming', () => {
  assert.deepEqual(filterSymbolMatches('apps', pages), pages);
});

await test('punctuation around a symbol term is ignored', () => {
  assert.deepEqual(filterSymbolMatches('(C#),', pages), pages.slice(0, 2));
});
