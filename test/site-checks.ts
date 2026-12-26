// Pure helpers for built-site sanity checks. No dependencies beyond Node.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';

export const SITE_ORIGIN = 'https://danielkindl.dev';

type Attributes = Partial<Record<string, string>>;

export function listHtmlFiles(dir: string, base = dir): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    if (name === 'pagefind') continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...listHtmlFiles(full, base));
    else if (name.endsWith('.html')) out.push(posix.normalize(full.slice(base.length + 1)));
  }
  return out;
}

export function extractLinks(html: string) {
  const links: string[] = [];
  const decode = (value: string) => value.replaceAll('&amp;', '&');
  const attribute = /\s(href|src|srcset)=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi;
  for (const m of html.matchAll(attribute)) {
    const value = decode(m[2] ?? m[3] ?? m[4] ?? '');
    if (m[1]?.toLowerCase() === 'srcset') {
      for (const candidate of value.split(/,\s+|,$/)) {
        const url = candidate.trim().split(/\s+/)[0];
        if (url) links.push(url);
      }
    } else links.push(value);
  }
  for (const tag of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = attributes(tag[0]);
    const key = (attrs.property ?? attrs.name ?? '').toLowerCase();
    if ((key === 'og:image' || key === 'twitter:image') && attrs.content) {
      const content = decode(attrs.content);
      links.push(
        content.startsWith(SITE_ORIGIN + '/') ? content.slice(SITE_ORIGIN.length) : content,
      );
    }
  }
  return links;
}

/** Return links that open a new tab without rel="noopener" for one page. */
export function findUnsafeBlankLinks(pageRel: string, html: string) {
  return [...html.matchAll(/<a\b[^>]*>/gi)]
    .map((m) => attributes(m[0]))
    .filter((a) => a.target?.toLowerCase() === '_blank' && !/\bnoopener\b/i.test(a.rel ?? ''))
    .map((a) => `${pageRel}: ${a.href ?? '(no href)'} opens a new tab without rel="noopener"`);
}

export function extractIds(html: string) {
  return new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
}

/** Map a site path (no origin) to a file in dist, or null. */
export function resolvePath(distDir: string, pathname: string) {
  const clean = decodeURIComponent(pathname.replace(/\?.*$/s, ''));
  const candidates = clean.endsWith('/')
    ? [join(distDir, clean, 'index.html')]
    : [join(distDir, clean), join(distDir, clean, 'index.html'), join(distDir, `${clean}.html`)];
  return candidates.find((c) => existsSync(c) && statSync(c).isFile()) ?? null;
}

/** Return broken internal links and anchors for one page. */
export function findBrokenLinks(
  distDir: string,
  pageRel: string,
  html: string,
  readPage = (file: string) => readFileSync(file, 'utf8'),
) {
  const broken: string[] = [];
  const pageUrl = new URL(`/${pageRel}`, SITE_ORIGIN);
  for (const raw of extractLinks(html)) {
    if (raw === '') continue;
    let url: URL;
    try {
      url = new URL(raw, pageUrl);
    } catch {
      broken.push(`${pageRel}: ${raw} (invalid URL)`);
      continue;
    }
    if (url.origin !== SITE_ORIGIN) continue;
    const hash = url.hash.slice(1);
    let file: string | null;
    if (url.pathname === pageUrl.pathname) file = join(distDir, pageRel);
    else {
      file = resolvePath(distDir, url.pathname);
      if (!file) {
        broken.push(`${pageRel}: ${raw} (missing target)`);
        continue;
      }
    }
    if (
      hash &&
      file.endsWith('.html') &&
      !extractIds(readPage(file)).has(decodeURIComponent(hash))
    ) {
      broken.push(`${pageRel}: ${raw} (missing anchor)`);
    }
  }
  return broken;
}

export function draftIds(writingDir: string) {
  return readdirSync(writingDir)
    .filter((f) => /\.mdx?$/.test(f))
    .filter((f) => {
      const fm = /^---\n([\s\S]*?)\n---/.exec(readFileSync(join(writingDir, f), 'utf8'));
      return /^draft:\s*true\s*$/m.test(fm?.[1] ?? '');
    })
    .map((f) => f.replace(/\.mdx?$/, ''));
}

/** The published videos, newest first, with the front matter fields that the checks need. */
export function publishedVideos(videosDir: string) {
  const drafts = draftIds(videosDir);
  return readdirSync(videosDir)
    .filter((file) => /\.mdx?$/.test(file))
    .map((file) => {
      const text = readFileSync(join(videosDir, file), 'utf8');
      const field = (name: string) =>
        new RegExp(`^${name}:\\s*['"]?([^'"\\n]+)`, 'm').exec(text)?.[1]?.trim();
      return {
        id: file.replace(/\.mdx?$/, ''),
        date: field('date') ?? '',
        youtubeId: field('youtubeId') ?? '',
        project: field('project'),
      };
    })
    .filter(({ id }) => !drafts.includes(id))
    .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}

export function xmlTagValues(xml: string, tag: string) {
  return [...xml.matchAll(new RegExp(`<${tag}>([^<]*)</${tag}>`, 'g'))].map((m) => m[1] ?? '');
}

/**
 * Return problems with images inside <figure> elements for one page. Every figure image needs
 * a non-empty alt and must not be aria-hidden. A figure with a theme variant hides the inactive
 * image with display: none, so each image carries the same alt.
 */
export function findFigureImageProblems(pageRel: string, html: string) {
  const problems: string[] = [];
  for (const figure of html.matchAll(/<figure[\s>][\s\S]*?<\/figure>/g)) {
    for (const img of figure[0].matchAll(/<img\b[^>]*>/g)) {
      const tag = img[0];
      const alt = /\salt(?:="([^"]*)")?/.exec(tag);
      if (!alt?.[1]?.trim()) problems.push(`${pageRel}: figure image has no alt text`);
      if (/\saria-hidden=/.test(tag)) problems.push(`${pageRel}: figure image is aria-hidden`);
    }
  }
  return problems;
}

/** Return the URL a built page must declare as canonical. */
export function expectedCanonical(pageRel: string) {
  if (pageRel === 'index.html') return `${SITE_ORIGIN}/`;
  if (pageRel.endsWith('/index.html'))
    return `${SITE_ORIGIN}/${pageRel.slice(0, -'index.html'.length)}`;
  return `${SITE_ORIGIN}/${pageRel}`;
}

function attributes(tag: string) {
  const attrs: Attributes = {};
  for (const m of tag.matchAll(/\s([a-zA-Z-:]+)=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g))
    attrs[(m[1] ?? '').toLowerCase()] = m[2] ?? m[3] ?? m[4];
  return attrs;
}

function metaTags(html: string, name: string) {
  return [...html.matchAll(/<meta\b[^>]*>/g)]
    .map((m) => attributes(m[0]))
    .filter((a) => a.name?.toLowerCase() === name);
}

/** Return problems with the head metadata and the h1 count of one built page. */
export function findHeadMetadataProblems(pageRel: string, html: string) {
  const problems: string[] = [];
  const titles = [...html.matchAll(/<title>([\s\S]*?)<\/title>/g)];
  if (titles.length !== 1)
    problems.push(`${pageRel}: expected one <title>, found ${String(titles.length)}`);
  else if (!titles[0]?.[1]?.trim()) problems.push(`${pageRel}: <title> is empty`);

  const descriptions = metaTags(html, 'description');
  if (descriptions.length !== 1) {
    problems.push(
      `${pageRel}: expected one meta description, found ${String(descriptions.length)}`,
    );
  } else if (!descriptions[0]?.content?.trim())
    problems.push(`${pageRel}: meta description is empty`);

  const canonicals = [...html.matchAll(/<link\b[^>]*>/g)]
    .map((m) => attributes(m[0]))
    .filter((a) => a.rel?.toLowerCase() === 'canonical');
  if (canonicals.length !== 1) {
    problems.push(`${pageRel}: expected one canonical link, found ${String(canonicals.length)}`);
  } else if (canonicals[0]?.href !== expectedCanonical(pageRel)) {
    problems.push(
      `${pageRel}: canonical is ${String(canonicals[0]?.href)}, expected ${expectedCanonical(pageRel)}`,
    );
  }

  const h1Count = [...html.matchAll(/<h1[\s>]/g)].length;
  if (h1Count !== 1) problems.push(`${pageRel}: expected one <h1>, found ${String(h1Count)}`);
  return problems;
}

/** True when the page has a robots meta tag that contains noindex. */
export function hasNoindex(html: string) {
  return metaTags(html, 'robots').some((a) => /\bnoindex\b/i.test(a.content ?? ''));
}
