import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { draftIds, extractLinks, listHtmlFiles } from './site-checks.ts';

const dist = join(import.meta.dirname, '..', 'dist');
const read = (file: string) => readFileSync(join(dist, file), 'utf8');
const published = (section: string) => {
  const dir = join(import.meta.dirname, '..', 'src', 'content', section);
  return readdirSync(dir).filter((f) => /\.mdx?$/.test(f)).length - draftIds(dir).length;
};

await test('primary destinations and contact links are present before JavaScript loads', () => {
  for (const file of listHtmlFiles(dist)) {
    const html = read(file);
    const homeLink = /<header\b.*?<a\b[^>]*href="\/"[^>]*>(.*?)<\/a>/s.exec(html)?.[1];
    assert.equal(homeLink?.trim(), 'Daniel Kindl', file);
    assert.match(
      html,
      /<header\b.*?href="\/"[^>]*>.*?<nav\b.*?<\/nav>.*?href="\/search".*?id="theme-toggle"/s,
      file + ' header order differs from the layout',
    );
    const header = extractLinks(/<header\b.*?<\/header>/s.exec(html)?.[0] ?? '');
    const footer = extractLinks(/<footer\b.*?<\/footer>/s.exec(html)?.[0] ?? '');
    for (const path of ['/', '/projects', '/videos', '/writing', '/about', '/cv', '/search']) {
      assert.ok(header.includes(path), file + ' header is missing ' + path);
    }
    for (const path of ['mailto:hello@danielkindl.dev', '/rss.xml', '/colophon']) {
      assert.ok(footer.includes(path), file + ' footer is missing ' + path);
    }
  }
});

await test('homepage links, keyboard order and layout stay accessible', () => {
  const home = read('index.html');
  const styles = extractLinks(home)
    .filter((link) => link.endsWith('.css'))
    .map(read)
    .join('\n');
  const css = (home + styles).replaceAll(/\[data-astro-cid-[\w-]+\]/g, '');
  assert.match(css, /\.contact a[^{]*\{[^}]*text-decoration:\s*underline/);
  assert.match(css, /a\[href\^=["']?mailto[^}]*overflow-wrap:\s*anywhere/);
  assert.doesNotMatch(css, /\bnav\s*\{[^}]*\border:/);
  assert.ok(/\bnav\s*\{[^}]*flex-wrap:\s*wrap/.test(css), 'navigation cannot wrap');
});

await test('the homepage shows projects with screenshots first, then recent posts', () => {
  const home = read('index.html');
  const entries = (html: string, section: string) => [
    ...new Set(
      extractLinks(html).filter(
        (link) => link.startsWith('/' + section + '/') && !link.includes('/tags/'),
      ),
    ),
  ];
  const links = extractLinks(home);
  const post = links.findIndex((href) => href.startsWith('/writing/'));
  const project = links.findIndex((href) => href.startsWith('/projects/'));
  assert.ok(project >= 0 && project < post, 'projects must precede recent posts');

  const projects = entries(read('projects/index.html'), 'projects');
  assert.equal(projects.length, published('projects'));
  const featured = entries(home, 'projects');
  assert.ok(featured.length >= 3);
  assert.deepEqual(featured, projects.slice(0, featured.length));

  const posts = entries(read('writing/index.html'), 'writing');
  assert.equal(posts.length, published('writing'));
  assert.deepEqual(entries(home, 'writing'), posts.slice(0, 4));
});

await test('the home page leads with one project and two more, and names no others', () => {
  const main = /<main\b.*?<\/main>/s.exec(read('index.html'))?.[0] ?? '';
  const cards = main.match(/<article\b.*?<\/article>/gs) ?? [];
  const projects = cards.filter((card) => card.includes('href="/projects/'));
  assert.equal(projects.length, 3);
  assert.match(projects[0] ?? '', /href="\/projects\/axview\/?"/);
  // AxView has one wide capture. A lead project with phone captures shows two.
  assert.equal((projects[0]?.match(/<img\b/g) ?? []).length, 1);
  assert.doesNotMatch(main, /More projects/);
});

await test('the social links in the footer have a logo, a hidden name and a tooltip', () => {
  const footer = /<footer\b.*?<\/footer>/s.exec(read('index.html'))?.[0] ?? '';
  const links = (footer.match(/<a\b.*?<\/a>/gs) ?? []).filter((link) =>
    link.includes('target="_blank"'),
  );
  const names = links.map((link) => {
    assert.match(link, /<svg\b[^>]*aria-hidden="true"/);
    const tooltip = /<a\b[^>]*\btitle="([^"]+)"/.exec(link)?.[1] ?? '';
    assert.match(link, new RegExp(`class="sr-only"[^>]*>\\s*${tooltip}\\s*<`));
    return tooltip;
  });
  assert.deepEqual(names, ['GitHub', 'LinkedIn', 'Bluesky', 'X', 'YouTube', 'Instagram', 'TikTok']);
});

await test('each project screenshot has alt text and belongs to a linked project', () => {
  for (const file of ['index.html', 'projects/index.html']) {
    const cards = (read(file).match(/<article\b.*?<\/article>/gs) ?? []).filter((card) =>
      card.includes('<img'),
    );
    assert.ok(cards.length >= 3, file + ' has too few screenshots');
    for (const card of cards) {
      for (const [image] of card.matchAll(/<img\b[^>]*>/g)) {
        assert.match(image, /\balt="[^"]{20,}"/, file);
      }
      assert.ok(
        extractLinks(card).some((href) => href.startsWith('/projects/')),
        file,
      );
    }
  }
});

await test('each case study screenshot opens its own full-size capture', () => {
  for (const id of ['axview', 'diffy', 'folium', 'kynex', 'ocho']) {
    const head = /<article\b.*?<\/header>/s.exec(read(`projects/${id}/index.html`))?.[0] ?? '';
    const images = head.match(/<img\b/g) ?? [];
    const links = (head.match(/<a\b.*?<\/a>/gs) ?? []).filter((link) => link.includes('<img'));
    assert.equal(images.length, ['folium', 'kynex'].includes(id) ? 3 : 1, id);
    assert.equal(links.length, images.length, id + ' needs one link for each screenshot');
    const targets = links.map((link) => extractLinks(/<a\b[^>]*>/.exec(link)?.[0] ?? '')[0]);
    assert.equal(new Set(targets).size, images.length, id + ' links must differ');
  }
});

await test('project screenshots have no caption', () => {
  const pages = listHtmlFiles(dist).filter((file) => /^projects\/[^/]+\/index\.html$/.test(file));
  assert.ok(pages.length > 0);
  for (const file of pages) {
    const head = /<article\b.*?<\/header>/s.exec(read(file))?.[0] ?? '';
    assert.match(head, /<h1\b/, file);
    assert.doesNotMatch(head, /<figcaption/, file);
  }
});

await test('no page has a mascot, scenery or pixel art', () => {
  for (const file of listHtmlFiles(dist)) {
    assert.doesNotMatch(read(file), /header-pet|pet\.webp|\/art\/|pixelated/, file);
  }
  const shipped = readdirSync(dist, { recursive: true, encoding: 'utf8' });
  assert.deepEqual(
    shipped.filter((name) => /(^|\/)(pet\.webp|art)(\/|$)/.test(name)),
    [],
  );
});

await test('writing rows link to the post once and keep tag links separate', () => {
  const rows = read('writing/index.html').match(/<article\b.*?<\/article>/gs) ?? [];
  assert.ok(
    rows.some((row) => row.includes('href="/writing/tags/')),
    'missing tag links',
  );
  for (const row of rows) {
    const [post, ...tags] = extractLinks(row);
    assert.match(post ?? '', /^\/writing\/[^/]+$/);
    for (const tag of tags) assert.ok(tag.startsWith('/writing/tags/'), tag);
    assert.doesNotMatch(row, /<a\b[^>]*>(?:(?!<\/a>).)*<a\b/s);
  }
});

await test('code blocks and table wrappers are keyboard focusable', () => {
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

await test('every case study leads to the next project in the index, wrapping at the end', () => {
  const links = extractLinks(read('projects/index.html'));
  const projects = [...new Set(links.filter((link) => link.startsWith('/projects/')))];
  assert.ok(projects.length > 1);
  projects.forEach((path, i) => {
    const next = projects[(i + 1) % projects.length] ?? '';
    const html = read(path.slice(1) + '/index.html');
    assert.ok(extractLinks(html).includes(next), path + ' should link to ' + next);
  });
});

await test('contents links match the reading order on phones and desktops', () => {
  const entries = listHtmlFiles(dist).filter((file) =>
    /^(projects|writing)\/[^/]+\/index\.html$/.test(file),
  );
  assert.equal(entries.length, published('projects') + published('writing'));
  for (const file of entries) {
    const html = read(file);
    const headings = [...html.matchAll(/<h[23]\b[^>]*\sid="([^"]+)"/g)].map(
      ([, id = '']) => '#' + id,
    );
    const lists = [...html.matchAll(/<ul\b[^>]*\bdata-toc\b[^>]*>.*?<\/ul>/gs)];
    assert.equal(lists.length, headings.length >= 2 ? 2 : 0, file);
    for (const [list] of lists) assert.deepEqual(extractLinks(list), headings, file);
  }
});

await test('search offers a labelled input and a browsable directory without the index', () => {
  const page = read('search/index.html');
  assert.match(page, /<label\b[^>]*for="search-input"/);
  assert.match(page, /<input\b[^>]*id="search-input"/);
  const directory = /<ul\b[^>]*id="search-directory".*?<\/ul>/s.exec(page)?.[0] ?? '';
  const files = listHtmlFiles(dist).filter(
    (file) =>
      file === 'about/index.html' || /^(projects|videos|writing)\/[^/]+\/index\.html$/.test(file),
  );
  for (const file of files) assert.match(read(file), /<\w+\b[^>]*\sdata-pagefind-body\b/, file);
  const urls = files.map((file) => '/' + file.replace('/index.html', ''));
  assert.deepEqual(extractLinks(directory).sort(), urls.sort());
});

await test('topic pages show their own topic as text, not a link to the same page', () => {
  const pages = listHtmlFiles(dist).filter((file) =>
    /^writing\/tags\/[^/]+\/index\.html$/.test(file),
  );
  assert.ok(pages.length > 0, 'no topic pages');
  for (const file of pages) {
    const self = '/' + file.replace(/\/index\.html$/, '');
    const main = /<main\b.*?<\/main>/s.exec(read(file))?.[0] ?? '';
    const rows = main.match(/<article\b.*?<\/article>/gs) ?? [];
    assert.ok(rows.length > 0, file);
    assert.ok(!extractLinks(main).includes(self), file + ' links to itself');
    for (const row of rows) assert.match(row, /class="chip[^"]*"/, file + ' row hides its topic');
  }
});

for (const file of ['projects/axview/index.html', 'about/index.html']) {
  await test(`details on ${file} fit narrow screens with enlarged text`, () => {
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
