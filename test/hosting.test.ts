// The files that Cloudflare reads from the production build in dist/. Run after `npm run build`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const dist = join(import.meta.dirname, '..', 'dist');

/** The header lines of one rule in dist/_headers. An unknown pattern returns an empty list. */
function headersFor(pattern: string) {
  const lines = readFileSync(join(dist, '_headers'), 'utf8').split('\n');
  const start = lines.indexOf(pattern);
  if (start === -1) return [];
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => !/^\s+\S/.test(line));
  return rest.slice(0, end === -1 ? undefined : end).map((line) => line.trim());
}

await test('each page gets the security headers', () => {
  assert.deepEqual(headersFor('/*'), [
    'Permissions-Policy: camera=(), microphone=(), geolocation=()',
    'Referrer-Policy: strict-origin-when-cross-origin',
    'X-Content-Type-Options: nosniff',
  ]);
});

await test('search engines do not index the test copy', () => {
  assert.deepEqual(headersFor('https://next.danielkindl.dev/*'), ['X-Robots-Tag: noindex']);
});

// Cloudflare applies a rule to a 404 response too. For some seconds in a deploy, a request for a new
// file can reach the old version and get a 404. A cached 404 then breaks the page for that visitor.
await test('no rule sets a cache time', () => {
  assert.doesNotMatch(readFileSync(join(dist, '_headers'), 'utf8'), /cache-control/i);
});
