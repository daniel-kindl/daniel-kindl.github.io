// Checks of dist/ in a real browser: what a visitor can do on the built site.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { preview } from 'astro';
import { type Browser, type BrowserContextOptions, chromium, type Page } from 'playwright';
import { listHtmlFiles, publishedVideos } from './site-checks.ts';

const root = join(import.meta.dirname, '..');
const routes = listHtmlFiles(join(root, 'dist')).map(
  (file) => '/' + file.replace(/(^|\/)index\.html$/, '$1'),
);

let server: Awaited<ReturnType<typeof preview>> | undefined;
let browser: Browser | undefined;
let origin: string;

before(async () => {
  server = await preview({ root, logLevel: 'error', server: { host: '127.0.0.1', port: 4390 } });
  origin = `http://127.0.0.1:${String(server.port)}`;
  browser = await chromium.launch();
});

after(async () => {
  // Undefined when the start failed. An open server would keep the test process alive.
  try {
    await browser?.close();
  } finally {
    await server?.stop();
  }
});

/** Runs a check on a new page and fails on any script error or failed request of the site. */
async function visit(check: (page: Page) => Promise<void>, options: BrowserContextOptions = {}) {
  assert.ok(browser);
  const context = await browser.newContext({
    baseURL: origin,
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
    ...options,
  });
  context.setDefaultTimeout(10_000);
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${String(response.status())} ${response.url()}`);
  });
  try {
    await check(page);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const theme = (page: Page) => page.evaluate(() => document.documentElement.dataset.theme);

void test('no page scrolls sideways or has a broken image', async () => {
  // A new context for each width: on a resize, the browser keeps an image that it already has.
  const checkWidth = (width: number) =>
    visit(
      async (page) => {
        for (const route of routes) {
          await page.goto(route);
          const broken = await page.evaluate(async () => {
            const images = [...document.images];
            for (const image of images) image.loading = 'eager';
            await Promise.allSettled(images.map((image) => image.decode()));
            return images.filter((image) => !image.naturalWidth).map((image) => image.currentSrc);
          });
          assert.deepEqual(broken, [], `${route} at ${String(width)}px`);
          assert.ok((await overflow(page)) <= 0, `${route} at ${String(width)}px`);
        }
      },
      { viewport: { width, height: 900 } },
    );
  await Promise.all([320, 360, 390, 768, 896, 1024, 1920].map(checkWidth));
});

void test('text at 200% fits on a phone', async () => {
  await visit(
    async (page) => {
      for (const route of ['/', '/projects/kynex/', '/projects/ocho/', '/about/', '/writing/']) {
        await page.goto(route);
        await page.addStyleTag({ content: 'html { font-size: 200% }' });
        assert.ok((await overflow(page)) <= 0, route);
      }
    },
    { viewport: { width: 390, height: 800 } },
  );
});

void test('the social links stand in one row on a phone and are easy to tap', async () => {
  await visit(
    async (page) => {
      await page.goto('/');
      const boxes = await page
        .locator('footer a[target="_blank"]')
        .evaluateAll((links) =>
          links.map((link) => link.getBoundingClientRect().toJSON() as DOMRect),
        );
      assert.equal(boxes.length, 7);
      assert.equal(new Set(boxes.map(({ top }) => top)).size, 1);
      assert.ok(Math.max(...boxes.map(({ right }) => right)) <= 320);
      for (const { width, height } of boxes) assert.ok(width >= 44 && height >= 44);
      // Larger text may wrap the row, but nothing may leave the screen.
      await page.addStyleTag({ content: 'html { font-size: 200% }' });
      assert.ok((await overflow(page)) <= 0);
    },
    { viewport: { width: 320, height: 800 } },
  );
});

void test('the size of a home page heading follows its importance', async () => {
  for (const width of [360, 1280]) {
    await visit(
      async (page) => {
        await page.goto('/');
        const size = (selector: string) =>
          page
            .locator(selector)
            .first()
            .evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
        const statement = await size('h1');
        const lead = await size('main article h3');
        const section = await size('main h2:not(.sr-only)');
        const card = await size('main article:nth-of-type(2) h3');
        assert.ok(statement > lead && lead > section && section > card, String(width));
      },
      { viewport: { width, height: 800 } },
    );
  }
});

void test('one item leads each list page, below the page title in size', async () => {
  for (const width of [360, 1280]) {
    await visit(
      async (page) => {
        for (const path of ['/projects/', '/writing/']) {
          await page.goto(path);
          const sizes = await page
            .locator('main :is(h1, article h2)')
            .evaluateAll((all) => all.map((one) => parseFloat(getComputedStyle(one).fontSize)));
          const [title = 0, lead = 0, ...others] = sizes;
          assert.ok(others.length > 0, path);
          assert.ok(title > lead && lead > Math.max(...others), `${path} at ${String(width)}`);
        }
      },
      { viewport: { width, height: 800 } },
    );
  }
});

void test('the capture or the facts stand beside the summary of a project', async () => {
  await visit(
    async (page) => {
      const beside = async (selector: string) => {
        const summary = await page.locator('.entry-head .lead').boundingBox();
        const other = await page.locator(selector).boundingBox();
        assert.ok(summary && other, selector);
        return other.x >= summary.x + summary.width && other.y < summary.y + summary.height;
      };
      await page.goto('/projects/');
      const paths = await page
        .locator('main article :is(h2, h3) a')
        .evaluateAll((all) => all.map((one) => one.getAttribute('href') ?? ''));
      const layouts = new Set<string>();
      for (const path of paths) {
        await page.goto(path);
        const phone = (await page.locator('.entry-head.split').count()) > 0;
        layouts.add(phone ? 'capture' : 'facts');
        assert.ok(await beside(phone ? '.entry-head .capture' : '.entry-head dl'), path);
      }
      assert.equal(layouts.size, 2);
    },
    { viewport: { width: 1280, height: 800 } },
  );
});

void test('a topic in the writing list has no box, also under the pointer', async () => {
  await visit(async (page) => {
    await page.goto('/writing/');
    const topic = page.locator('main article a[href^="/writing/tags/"]').first();
    const background = () =>
      topic.locator('span').evaluate((one) => getComputedStyle(one).backgroundColor);
    assert.equal(await background(), 'rgba(0, 0, 0, 0)');
    await topic.hover();
    assert.equal(await background(), 'rgba(0, 0, 0, 0)');
  });
});

void test('the printed CV keeps one size for roles and projects', async () => {
  await visit(async (page) => {
    await page.goto('/cv/');
    const sizes = () =>
      page
        .locator('main article h3')
        .evaluateAll((all) => [...new Set(all.map((one) => getComputedStyle(one).fontSize))]);
    const [role = '', project = '', ...others] = await sizes();
    assert.ok(parseFloat(role) > parseFloat(project));
    assert.deepEqual(others, []);
    await page.emulateMedia({ media: 'print' });
    assert.equal((await sizes()).length, 1);
  });
});

void test('the theme follows the system until the visitor selects one', async () => {
  await visit(
    async (page) => {
      const toggle = page.getByRole('button', { name: 'Dark mode' });
      await page.goto('/');
      assert.equal(await theme(page), 'dark');
      assert.equal(await toggle.getAttribute('aria-pressed'), 'true');

      await toggle.click();
      assert.equal(await theme(page), 'light');
      await page.getByRole('navigation').getByRole('link', { name: 'Writing' }).click();
      await page.waitForURL(/\/writing\/?$/);
      assert.equal(await theme(page), 'light');
      assert.equal(await toggle.getAttribute('aria-pressed'), 'false');

      await toggle.click();
      assert.equal(await theme(page), 'dark', 'the toggle works after a navigation');

      // A page that Back restores from the cache can predate the last change.
      await page.evaluate(() => {
        localStorage.setItem('theme', 'light');
        window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
      });
      assert.equal(await theme(page), 'light');
      assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
    },
    { colorScheme: 'dark' },
  );
});

void test('the skip link is first and moves the focus past the header', async () => {
  await visit(async (page) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(() => !!document.activeElement?.closest('main')));
  });
});

void test('search answers from the index and keeps the query in the URL', async () => {
  await visit(async (page) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Search' }).click();
    await page.locator('#search-input').fill('C#');
    await page.locator('#search-results a').first().waitFor();
    assert.match(await page.locator('#search-status').innerText(), /^\d+ results?$/);
    assert.equal(new URL(page.url()).searchParams.get('q'), 'C#');

    await page.reload();
    await page.locator('#search-results a').first().waitFor();
  });
});

void test('a project card opens its page and keeps its other links separate', async () => {
  await visit(async (page) => {
    await page.goto('/projects/');
    const card = page.locator('.gallery article').first();
    const target = await card.locator('a[href^="https://github.com/"]').evaluate((link) => {
      link.scrollIntoView({ block: 'center' });
      const box = link.getBoundingClientRect();
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return top?.closest('a')?.getAttribute('href');
    });
    assert.match(target ?? '', /^https:\/\/github\.com\//);

    const box = await card.locator('img').first().boundingBox();
    assert.ok(box);
    await page.mouse.click(box.x + box.width / 2, Math.max(box.y, 0) + 40);
    await page.waitForURL(/\/projects\/[\w-]+\/?$/);
  });
});

void test('each capture in a case study opens its own full-size image', async () => {
  await visit(async (page) => {
    await page.goto('/projects/kynex/');
    const count = await page.locator('.shot a').count();
    assert.equal(count, 3);
    const opened = new Set<string>();
    for (let index = 0; index < count; index++) {
      await page.locator('.shot a').nth(index).click();
      await page.waitForURL(/\/_astro\//);
      const name = /\/_astro\/([\w-]+)\./.exec(page.url())?.[1] ?? '';
      const source = readFileSync(join(root, `src/assets/projects/${name}.png`));
      // A PNG file holds its width at byte 16.
      const width = await page.evaluate(() => document.images[0]?.naturalWidth);
      assert.equal(width, source.readUInt32BE(16), name);
      opened.add(page.url());
      await page.goBack();
      await page.waitForURL(/\/projects\/kynex\/?$/);
    }
    assert.equal(opened.size, count);
  });
});

void test('an article marks the section in view and copies code', async () => {
  await visit(
    async (page) => {
      await page.goto('/writing/');
      await page.locator('main a[href^="/writing/parent-killed-its-child"]').first().click();
      const contents = page.getByRole('navigation', { name: 'Table of contents' });
      await contents.getByRole('link', { name: 'The server is listening' }).click();
      await contents.locator('[aria-current]', { hasText: 'The server is listening' }).waitFor();
      assert.equal(await contents.locator('[aria-current]').count(), 1);

      const block = page.locator('.code-block-wrapper').first();
      await block.getByRole('button').click();
      await block.getByRole('button', { name: 'Copied' }).waitFor();
      assert.equal(
        await page.evaluate(() => navigator.clipboard.readText()),
        await block.locator('code').textContent(),
      );
      assert.equal(await block.getByRole('button').count(), 1);
    },
    { permissions: ['clipboard-read', 'clipboard-write'] },
  );
});

void test('the contents arrow on a phone points down when closed and up when open', async () => {
  await visit(
    async (page) => {
      await page.goto('/projects/kynex/');
      const summary = page.locator('summary', { hasText: 'On this page' });
      // The drawing points right, so the turn of its x-axis on the screen is the angle of the arrow.
      const angle = () =>
        summary.locator('path').evaluate((path: SVGPathElement) => {
          const matrix = path.getScreenCTM();
          return matrix && Math.round((Math.atan2(matrix.b, matrix.a) * 180) / Math.PI);
        });
      assert.equal(await angle(), 90);
      await summary.click();
      assert.equal(await angle(), -90);
    },
    { viewport: { width: 390, height: 844 } },
  );
});

void test('the CV print button prints once', async () => {
  await visit(async (page) => {
    await page.addInitScript(() => {
      window.print = () => {
        document.body.dataset.prints = String(Number(document.body.dataset.prints ?? 0) + 1);
      };
    });
    await page.goto('/');
    await page.getByRole('navigation').getByRole('link', { name: 'CV' }).click();
    await page.locator('[data-print]').click();
    assert.equal(await page.locator('body').getAttribute('data-prints'), '1');
  });
});

/** Answers for YouTube, so that no test needs it. Returns each request that left the site. */
async function stubYouTube(page: Page) {
  const requests: string[] = [];
  await page.route(
    (url) => url.origin !== origin,
    async (route) => {
      requests.push(route.request().url());
      await route.fulfill({ contentType: 'text/html', body: '<title>Player</title>' });
    },
  );
  return requests;
}

void test('a video contacts YouTube only after the visitor starts it', async () => {
  const newest = publishedVideos(join(root, 'src/content/videos')).find(
    ({ project }) => project === 'axview',
  );
  assert.ok(newest);
  for (const [path, youtubeId] of [
    ['/videos/axview-tour/', 'FjdN7Dv1a50'],
    ['/projects/axview/', newest.youtubeId],
  ] as const) {
    await visit(async (page) => {
      const requests = await stubYouTube(page);
      await page.goto(path, { waitUntil: 'networkidle' });
      await page.locator('[data-video-player]').scrollIntoViewIfNeeded();
      assert.deepEqual(requests, [], path);

      await page.getByRole('link', { name: /^Play video/ }).click();
      const frame = page.locator('[data-video-player] iframe');
      await frame.waitFor();
      const player = `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&start=0`;
      assert.equal(await frame.getAttribute('src'), player);
      assert.ok(await frame.getAttribute('title'));
      assert.deepEqual(requests, [player]);
      assert.equal(new URL(page.url()).pathname, path);
    });
  }
});

void test('a chapter starts the video there, also from a running player', async () => {
  await visit(async (page) => {
    await stubYouTube(page);
    await page.goto('/videos/axview-tour/');
    const frame = page.locator('[data-video-player] iframe');
    const chapters = page.locator('[data-video-start]');
    const entries = await page.evaluate(() => history.length);
    await chapters.filter({ hasText: '1:34' }).click();
    assert.match((await frame.getAttribute('src')) ?? '', /&start=94$/);
    await chapters.filter({ hasText: '0:24' }).click();
    assert.equal(await frame.count(), 1);
    assert.match((await frame.getAttribute('src')) ?? '', /&start=24$/);
    assert.ok(await frame.evaluate((element) => element === document.activeElement));

    // The player must not add entries that Back has to pass.
    assert.equal(await page.evaluate(() => history.length), entries);
  });
});

void test('without JavaScript the poster and the chapters lead to YouTube', async () => {
  await visit(
    async (page) => {
      await page.goto('/videos/axview-tour/');
      const watch = 'https://www.youtube.com/watch?v=FjdN7Dv1a50';
      const poster = page.getByRole('link', { name: /^Play video/ });
      assert.equal(await poster.getAttribute('href'), watch);
      const chapter = page.locator('[data-video-start]', { hasText: '1:34' });
      assert.equal(await chapter.getAttribute('href'), `${watch}&t=94s`);
    },
    { javaScriptEnabled: false },
  );
});

void test('the site works without JavaScript', async () => {
  await visit(
    async (page) => {
      await page.goto('/');
      assert.ok(!(await page.locator('#theme-toggle').isVisible()));
      assert.ok(await page.locator('.gallery img').first().isVisible());
      await page.goto('/search/');
      assert.ok(await page.locator('#search-directory a').first().isVisible());
    },
    { javaScriptEnabled: false },
  );
});
