import assert from 'node:assert/strict';
import { test } from 'node:test';
import { extractLinks, findUnsafeBlankLinks } from './site-checks.ts';

await test('extractLinks reads double-quoted, single-quoted and unquoted href and src', () => {
  const html = `<a href="/a">x</a><a href='/b'>x</a><a href=/c>x</a><img src='/d.png'><img src=/e.png>`;
  assert.deepEqual(extractLinks(html), ['/a', '/b', '/c', '/d.png', '/e.png']);
});

await test('extractLinks reads every srcset candidate and decodes ampersands', () => {
  const html = `<img src="/a.png" srcset="/a-1.png 1x, /a-2.png?x=1&amp;y=2 2x"><source srcset='/b.webp'>`;
  assert.deepEqual(extractLinks(html), ['/a.png', '/a-1.png', '/a-2.png?x=1&y=2', '/b.webp']);
});

await test('extractLinks reads og:image and twitter:image as site paths', () => {
  const html = `<meta property="og:image" content="https://danielkindl.dev/og/a.png"><meta name="twitter:image" content="https://danielkindl.dev/og/b.png"><meta name="description" content="/not-a-link">`;
  assert.deepEqual(extractLinks(html), ['/og/a.png', '/og/b.png']);
});

await test('findUnsafeBlankLinks flags target=_blank links without noopener', () => {
  const html = `<a href="https://a.test" target="_blank" rel="noopener noreferrer">ok</a><a href="https://b.test" target="_blank">bad</a><a href="/c" target='_blank' rel="nofollow">bad</a><a href="/d">ok</a>`;
  assert.deepEqual(findUnsafeBlankLinks('p.html', html), [
    'p.html: https://b.test opens a new tab without rel="noopener"',
    'p.html: /c opens a new tab without rel="noopener"',
  ]);
});
