import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { extractIds, extractLinks, listHtmlFiles } from './site-checks.mjs';

const dist = join(import.meta.dirname, '..', 'dist');
const read = (file) => readFileSync(join(dist, file), 'utf8');

test('primary destinations and contact links are present before JavaScript loads', () => {
  for (const file of listHtmlFiles(dist)) {
    const html = read(file);
    const header = extractLinks(html.match(/<header\b.*?<\/header>/s)?.[0] ?? '');
    const footer = extractLinks(html.match(/<footer\b.*?<\/footer>/s)?.[0] ?? '');
    for (const path of ['/', '/projects', '/writing', '/about', '/cv', '/search']) {
      assert.ok(header.includes(path), file + ' header is missing ' + path);
    }
    for (const path of ['mailto:hello@danielkindl.dev', '/rss.xml', '/colophon']) {
      assert.ok(footer.includes(path), file + ' footer is missing ' + path);
    }
  }
});

test('the homepage links to its selection and features the first entries from both indexes', () => {
  const home = read('index.html');
  assert.ok(extractLinks(home).includes('#projects'));
  assert.ok(extractIds(home).has('projects'));
  for (const [section, count] of [
    ['projects', 2],
    ['writing', 3],
  ]) {
    const entries = (html) => [
      ...new Set(
        extractLinks(html).filter(
          (link) => link.startsWith('/' + section + '/') && !link.includes('/tags/'),
        ),
      ),
    ];
    const all = entries(read(section + '/index.html'));
    assert.ok(all.length > 0);
    assert.deepEqual(entries(home), all.slice(0, count));
  }
});
