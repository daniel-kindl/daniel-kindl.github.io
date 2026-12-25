// The videos section on the production build in dist/. Run after `npm run build`.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { draftIds, extractLinks, listHtmlFiles } from './site-checks.ts';

const root = join(import.meta.dirname, '..');
const dist = join(root, 'dist');
const videosDir = join(root, 'src', 'content', 'videos');
const read = (file: string) => readFileSync(join(dist, file), 'utf8');
const drafts = draftIds(videosDir);
const published = readdirSync(videosDir)
  .filter((file) => /\.mdx?$/.test(file))
  .map((file) => file.replace(/\.mdx?$/, ''))
  .filter((id) => !drafts.includes(id));

await test('/videos lists every published video', () => {
  assert.ok(published.includes('axview-tour'));
  const links = extractLinks(read('videos/index.html'));
  const listed = links.filter((link) => /^\/videos\/[^/]+$/.test(link));
  assert.deepEqual([...new Set(listed)].sort(), published.map((id) => `/videos/${id}`).sort());
});

await test('a draft video has no page', () => {
  for (const id of drafts) assert.ok(!existsSync(join(dist, 'videos', id)), id);
});

await test('videos are in the sitemap and not in the RSS feed', () => {
  assert.match(read('sitemap-0.xml'), /\/videos\/axview-tour\//);
  assert.doesNotMatch(read('rss.xml'), /\/videos\//);
});

await test('the AxView video and project link to each other', () => {
  assert.ok(extractLinks(read('videos/axview-tour/index.html')).includes('/projects/axview'));
  assert.ok(extractLinks(read('projects/axview/index.html')).includes('/videos/axview-tour'));
});

await test('a credit reads as sentences', () => {
  const text = read('videos/axview-tour/index.html')
    .replaceAll(/<[^>]*>/g, '')
    .replaceAll(/\s+/g, ' ');
  assert.ok(text.includes('Music: Momentum by JMHBM (Beat Mekanik), CC BY 4.0. Shortened, with'));
});

await test('the video sits between the project header and the case study', () => {
  const html = read('projects/axview/index.html');
  const article = html.slice(html.indexOf('<article'));
  const player = article.indexOf('data-video-player');
  assert.ok(article.indexOf('</header>') < player);
  assert.ok(player < article.indexOf('id="context"'));
});

await test('a project without a video has no trace of one', () => {
  const main = /<main\b.*?<\/main>/s.exec(read('projects/mazelab/index.html'))?.[0] ?? '';
  assert.ok(main);
  assert.doesNotMatch(main, /data-video-player|\/videos/);
});

await test('no built page embeds YouTube or loads a file from it', () => {
  for (const file of listHtmlFiles(dist)) {
    assert.doesNotMatch(read(file), /<iframe\b|ytimg\.com|<script\b[^>]*youtube/, file);
  }
});

await test('the footer links YouTube and Instagram', () => {
  const links = extractLinks(/<footer\b.*?<\/footer>/s.exec(read('index.html'))?.[0] ?? '');
  assert.ok(links.includes('https://www.youtube.com/@danielkindldev'));
  assert.ok(links.includes('https://instagram.com/danielkindl.dev'));
});

await test('the menu and the home page show videos only from four on', () => {
  const home = read('index.html');
  const header = extractLinks(/<header\b.*?<\/header>/s.exec(home)?.[0] ?? '');
  if (published.length < 4) {
    assert.ok(!header.includes('/videos'));
    assert.ok(!extractLinks(home).some((link) => link.startsWith('/videos')));
  } else {
    assert.ok(header.includes('/videos'), 'the menu has no Videos link');
    const entries = (html: string) => [
      ...new Set(extractLinks(html).filter((link) => /^\/videos\/[^/]+$/.test(link))),
    ];
    assert.deepEqual(entries(home), entries(read('videos/index.html')).slice(0, 2));
  }
});
