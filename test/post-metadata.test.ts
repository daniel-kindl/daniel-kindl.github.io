// Social and structured metadata on the production build in dist/. Run after `npm run build`.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { SITE_ORIGIN, listHtmlFiles } from './site-checks.ts';

const dist = join(import.meta.dirname, '..', 'dist');
const writingDir = join(import.meta.dirname, '..', 'src', 'content', 'writing');

function decode(text: string) {
  return text
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');
}

/** Attributes of every <meta> tag in the page, with values decoded. */
function metaTags(html: string) {
  return [...html.matchAll(/<meta\b[^>]*>/g)].map((m) => {
    const attrs: Partial<Record<string, string>> = {};
    for (const [, name = '', value = ''] of m[0].matchAll(/\s([a-zA-Z:-]+)="([^"]*)"/g))
      attrs[name] = decode(value);
    return attrs;
  });
}

/** Content of the meta tags that use `attr` (`property` or `name`) equal to `key`. */
function metaContent(html: string, attr: 'property' | 'name', key: string) {
  return metaTags(html)
    .filter((t) => t[attr] === key)
    .map((t) => t.content);
}

function jsonLdBlocks(html: string) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(
    (m) => m[1] ?? '',
  );
}

interface BlogPosting {
  '@context': string;
  '@type': string;
  headline: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  url: string;
  mainEntityOfPage: { '@id': string };
  image: string;
  keywords?: string;
  author: { '@type': string; name: string };
}

/** Published posts with the front matter fields the checks need. */
function publishedPosts() {
  return readdirSync(writingDir)
    .filter((f) => /\.mdx?$/.test(f))
    .map((f) => {
      const fm = /^---\n([\s\S]*?)\n---/.exec(readFileSync(join(writingDir, f), 'utf8'))?.[1];
      assert.ok(fm, `${f} has no front matter`);
      const field = (name: string) => new RegExp(`^${name}:\\s*(.+?)\\s*$`, 'm').exec(fm)?.[1];
      const text = (name: string) =>
        field(name)
          ?.replace(/^'(.*)'$/s, '$1')
          .replaceAll("''", "'");
      return {
        id: f.replace(/\.mdx?$/, ''),
        draft: field('draft') === 'true',
        title: text('title'),
        summary: text('summary'),
        date: field('date'),
        updated: field('updated'),
        tags: [...(field('tags')?.matchAll(/'([^']*)'/g) ?? [])].map((m) => m[1]),
      };
    })
    .filter((p) => !p.draft);
}

const posts = publishedPosts();
const postFiles = new Set(posts.map((p) => `writing/${p.id}/index.html`));
const read = (rel: string) => readFileSync(join(dist, rel), 'utf8');

await test('the checks find published posts in the build', () => {
  assert.ok(posts.length > 0, 'no published posts');
  for (const rel of postFiles) assert.ok(listHtmlFiles(dist).includes(rel), `${rel} is missing`);
});

await test('every post has og:type article and the published time', () => {
  for (const post of posts) {
    const html = read(`writing/${post.id}/index.html`);
    assert.deepEqual(metaContent(html, 'property', 'og:type'), ['article'], post.id);
    assert.deepEqual(metaContent(html, 'property', 'article:published_time'), [post.date], post.id);
  }
});

await test('every post has one BlogPosting JSON-LD block that matches the post', () => {
  for (const post of posts) {
    const html = read(`writing/${post.id}/index.html`);
    const blocks = jsonLdBlocks(html);
    assert.equal(blocks.length, 1, `${post.id}: expected one JSON-LD block`);
    const data = JSON.parse(blocks[0] ?? '') as BlogPosting;
    const url = `${SITE_ORIGIN}/writing/${post.id}/`;
    assert.equal(data['@context'], 'https://schema.org', post.id);
    assert.equal(data['@type'], 'BlogPosting', post.id);
    assert.equal(data.headline, post.title, post.id);
    assert.equal(data.description, post.summary, post.id);
    assert.equal(data.datePublished, post.date, post.id);
    assert.equal(data.dateModified, post.updated, post.id);
    assert.equal(data.url, url, post.id);
    assert.equal(data.mainEntityOfPage['@id'], url, post.id);
    assert.deepEqual(metaContent(html, 'property', 'og:url'), [url], post.id);
    assert.equal(data.image, `${SITE_ORIGIN}/assets/meta/og-default.png`, post.id);
    assert.equal(data.keywords, post.tags.length ? post.tags.join(', ') : undefined, post.id);
    assert.equal(data.author['@type'], 'Person', post.id);
    assert.equal(data.author.name, 'Daniel Kindl', post.id);
  }
});

await test('pages that are not posts keep og:type website and have no article data', () => {
  const others = listHtmlFiles(dist).filter((rel) => !postFiles.has(rel));
  assert.ok(others.length > 0);
  for (const rel of others) {
    const html = read(rel);
    assert.deepEqual(metaContent(html, 'property', 'og:type'), ['website'], rel);
    assert.deepEqual(metaContent(html, 'property', 'article:published_time'), [], rel);
    assert.deepEqual(jsonLdBlocks(html), [], rel);
  }
});

await test('every page has the five Twitter card tags with name= and none with property=', () => {
  const keys = ['card', 'url', 'title', 'description', 'image'].map((k) => `twitter:${k}`);
  for (const rel of listHtmlFiles(dist)) {
    const tags = metaTags(read(rel));
    for (const key of keys) {
      assert.equal(tags.filter((t) => t.name === key).length, 1, `${rel}: name="${key}"`);
    }
    const wrong = tags.filter((t) => t.property?.startsWith('twitter:')).map((t) => t.property);
    assert.deepEqual(wrong, [], `${rel}: twitter tags with property=`);
  }
});

await test('Twitter card values match the Open Graph values', () => {
  for (const rel of listHtmlFiles(dist)) {
    const html = read(rel);
    for (const key of ['url', 'title', 'description', 'image']) {
      assert.deepEqual(
        metaContent(html, 'name', `twitter:${key}`),
        metaContent(html, 'property', `og:${key}`),
        `${rel}: twitter:${key}`,
      );
    }
    assert.deepEqual(metaContent(html, 'name', 'twitter:card'), ['summary_large_image'], rel);
  }
});
