import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { draftIds, extractIds, extractLinks, listHtmlFiles } from './site-checks.mjs';

const dist = join(import.meta.dirname, '..', 'dist');
const read = (file) => readFileSync(join(dist, file), 'utf8');
const published = (section) => {
  const dir = join(import.meta.dirname, '..', 'src', 'content', section);
  return readdirSync(dir).filter((f) => /\.mdx?$/.test(f)).length - draftIds(dir).length;
};

test('primary destinations and contact links are present before JavaScript loads', () => {
  for (const file of listHtmlFiles(dist)) {
    const html = read(file);
    const homeLink = html.match(/<header\b.*?<a\b[^>]*href="\/"[^>]*>(.*?)<\/a>/s)?.[1];
    assert.equal(homeLink?.trim(), 'Daniel Kindl', file);
    assert.match(
      html,
      /<header\b.*?<header-pet\b.*?aria-label="Pause pet animation".*?href="\/search".*?id="theme-toggle".*?<nav\b/s,
      file,
    );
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

test('homepage links, keyboard order and layout stay accessible', () => {
  const home = read('index.html');
  const styles = extractLinks(home)
    .filter((link) => link.endsWith('.css'))
    .map(read)
    .join('\n');
  const css = (home + styles).replaceAll(/\[data-astro-cid-[\w-]+\]/g, '');
  assert.match(css, /\.intro p a[^{]*\{[^}]*text-decoration:\s*underline/);
  assert.match(css, /a\[href\^=["']?mailto[^}]*overflow-wrap:\s*anywhere/);
  assert.doesNotMatch(css, /\bnav\s*\{[^}]*\border:/);
  assert.ok(/\bnav\s*\{[^}]*flex-wrap:\s*wrap/.test(css), 'navigation cannot wrap');
  assert.ok(/\.mast\.home\s*\{[^}]*position:\s*relative/.test(css), 'home header is out of flow');
});

test('the homepage links to its selection and features the first entries from both indexes', () => {
  const home = read('index.html');
  assert.ok(extractLinks(home).includes('#projects'));
  assert.ok(extractIds(home).has('projects'));
  const links = extractLinks(home);
  const post = links.findIndex((href) => href.startsWith('/writing/'));
  const project = links.findIndex((href) => href.startsWith('/projects/'));
  assert.ok(post >= 0 && post < project, 'recent posts must precede project rows');
  for (const [section, count] of [
    ['projects', 3],
    ['writing', 4],
  ]) {
    const entries = (html) => [
      ...new Set(
        extractLinks(html).filter(
          (link) => link.startsWith('/' + section + '/') && !link.includes('/tags/'),
        ),
      ),
    ];
    const all = entries(read(section + '/index.html'));
    assert.equal(all.length, published(section));
    assert.deepEqual(entries(home), all.slice(0, count));
  }
});

test('writing rows link to the post once and keep tag links separate', () => {
  const rows = read('writing/index.html').match(/<article\b.*?<\/article>/gs) ?? [];
  assert.ok(
    rows.some((row) => row.includes('href="/writing/tags/')),
    'missing tag links',
  );
  for (const row of rows) {
    const [post, ...tags] = extractLinks(row);
    assert.match(post, /^\/writing\/[^/]+$/);
    for (const tag of tags) assert.ok(tag.startsWith('/writing/tags/'), tag);
    assert.doesNotMatch(row, /<a\b[^>]*>(?:(?!<\/a>).)*<a\b/s);
  }
});

test('code blocks and table wrappers are keyboard focusable', () => {
  for (const file of listHtmlFiles(dist)) {
    const html = read(file);
    for (const [pre] of html.matchAll(/<pre\b[^>]*>/g)) {
      assert.match(pre, /\btabindex="0"/, file);
    }
    const tables = html.match(/<table\b/g) ?? [];
    const wrappers = html.match(/<div\b[^>]*\btabindex="0"[^>]*>\s*<table\b/g) ?? [];
    assert.equal(wrappers.length, tables.length, file);
  }
});

test('every case study leads to the next project in the index, wrapping at the end', () => {
  const links = extractLinks(read('projects/index.html'));
  const projects = [...new Set(links.filter((link) => link.startsWith('/projects/')))];
  assert.ok(projects.length > 1);
  projects.forEach((path, i) => {
    const next = projects[(i + 1) % projects.length];
    const html = read(path.slice(1) + '/index.html');
    assert.ok(extractLinks(html).includes(next), path + ' should link to ' + next);
  });
});

test('contents links match the reading order on phones and desktops', () => {
  const entries = listHtmlFiles(dist).filter((file) =>
    /^(projects|writing)\/[^/]+\/index\.html$/.test(file),
  );
  assert.equal(entries.length, published('projects') + published('writing'));
  for (const file of entries) {
    const html = read(file);
    const headings = [...html.matchAll(/<h[23]\b[^>]*\sid="([^"]+)"/g)].map(
      (match) => '#' + match[1],
    );
    const lists = [...html.matchAll(/<ul\b[^>]*\bdata-toc\b[^>]*>.*?<\/ul>/gs)];
    assert.equal(lists.length, headings.length >= 2 ? 2 : 0, file);
    for (const [list] of lists) assert.deepEqual(extractLinks(list), headings, file);
  }
});

test('search offers a labelled input and a browsable directory without the index', () => {
  const page = read('search/index.html');
  assert.match(page, /<label\b[^>]*for="search-input"/);
  assert.match(page, /<input\b[^>]*id="search-input"/);
  const directory = page.match(/<ul\b[^>]*id="search-directory".*?<\/ul>/s)?.[0] ?? '';
  const files = listHtmlFiles(dist).filter(
    (file) => file === 'about/index.html' || /^(projects|writing)\/[^/]+\/index\.html$/.test(file),
  );
  for (const file of files) assert.match(read(file), /<\w+\b[^>]*\sdata-pagefind-body\b/, file);
  const urls = files.map((file) => '/' + file.replace('/index.html', ''));
  assert.deepEqual(extractLinks(directory).sort(), urls.sort());
});

test('topic pages show their own topic as text, not a link to the same page', () => {
  const pages = listHtmlFiles(dist).filter((file) =>
    /^writing\/tags\/[^/]+\/index\.html$/.test(file),
  );
  assert.ok(pages.length > 0, 'no topic pages');
  for (const file of pages) {
    const self = '/' + file.replace(/\/index\.html$/, '');
    const main = read(file).match(/<main\b.*?<\/main>/s)?.[0] ?? '';
    const rows = main.match(/<article\b.*?<\/article>/gs) ?? [];
    assert.ok(rows.length > 0, file);
    assert.ok(!extractLinks(main).includes(self), file + ' links to itself');
    for (const row of rows) assert.match(row, /class="chip[^"]*"/, file + ' row hides its topic');
  }
});

for (const file of ['projects/axview/index.html', 'about/index.html']) {
  test(`details on ${file} fit narrow screens with enlarged text`, () => {
    const page = read(file);
    const styles = extractLinks(page)
      .filter((link) => link.endsWith('.css'))
      .map(read)
      .join('\n');
    const css = (page + styles).replaceAll(/\[data-astro-cid-[\w-]+\]/g, '');
    assert.match(css, /dl div\s*\{[^}]*flex-wrap:\s*wrap/, 'details cannot stack');
    assert.match(css, /dd\s*\{[^}]*min-width:\s*0/, 'detail values cannot shrink');
    assert.doesNotMatch(
      css,
      /grid-template-columns:\s*1fr\s*[;}]/,
      'a 1fr track cannot shrink below its content',
    );
  });
}
