// The videos section on the production build in dist/. Run after `npm run build`.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { draftIds, extractLinks, listHtmlFiles, publishedVideos } from './site-checks.ts';

const root = join(import.meta.dirname, '..');
const dist = join(root, 'dist');
const videosDir = join(root, 'src', 'content', 'videos');
const read = (file: string) => readFileSync(join(dist, file), 'utf8');
const drafts = draftIds(videosDir);
const videos = publishedVideos(videosDir);
const published = videos.map(({ id }) => id);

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

await test('a project page shows its newest video before the case study and links them all', () => {
  const projectsDir = join(root, 'src', 'content', 'projects');
  const projects = readdirSync(projectsDir).map((file) => file.replace(/\.mdx?$/, ''));
  let without = 0;
  for (const project of projects) {
    const html = read(`projects/${project}/index.html`);
    const article = /<article\b.*?<\/article>/s.exec(html)?.[0] ?? '';
    assert.ok(article, project);
    const own = videos.filter((video) => video.project === project);
    const players = [...article.matchAll(/data-video-player="([^"]*)"/g)];
    assert.deepEqual(
      players.map(([, youtubeId]) => youtubeId),
      own.slice(0, 1).map(({ youtubeId }) => youtubeId),
      project,
    );
    const links = extractLinks(article).filter((link) => link.startsWith('/videos'));
    const expected = own.map(({ id }) => `/videos/${id}`);
    assert.deepEqual(links, own.length > 0 ? [...expected, '/videos'] : [], project);
    if (own.length === 0) {
      without += 1;
      const main = /<main\b.*?<\/main>/s.exec(html)?.[0] ?? '';
      assert.ok(main, project);
      assert.doesNotMatch(main, /data-video-player|\/videos/, project);
    } else {
      const player = players[0]?.index ?? -1;
      assert.ok(article.indexOf('</header>') < player, project);
      assert.ok(player < article.indexOf('id="context"'), project);
    }
  }
  assert.ok(without < projects.length, 'no project has a video');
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
