import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { tmpdir } from 'node:os';
import { brotliCompressSync } from 'node:zlib';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { familyName, readBase128, readNameRecords } from './woff2.ts';

const root = join(import.meta.dirname, '..');
const fontsDir = join(root, 'public', 'fonts');
const dist = join(root, 'dist');
const read = (file: string) => readFileSync(join(root, file), 'utf8');

// The upstream font names an older repository than the first line of its own license file.
const ONEST_COPYRIGHT =
  'Copyright 2021 The Onest Project Authors (https://github.com/simpals/onest)';

const textFile = 'Onest-VariableFont_wght.woff2';
const fonts: {
  file: string;
  family: string;
  license: string;
  weight: string;
  copyright?: string;
}[] = [
  {
    file: textFile,
    family: 'Onest',
    license: 'Onest-OFL.txt',
    weight: '400 700',
    copyright: ONEST_COPYRIGHT,
  },
  {
    file: 'JetBrainsMono.woff2',
    family: 'JetBrains Mono',
    license: 'JetBrainsMono-OFL.txt',
    weight: '400',
  },
];

const fontFiles = () => readdirSync(fontsDir).filter((file) => file.endsWith('.woff2'));

// Reads the family and sources of each @font-face block. Works on source CSS and on minified CSS.
function fontFaces(css: string) {
  return [...css.matchAll(/@font-face\s*{([^}]*)}/g)].map(([, body = '']) => ({
    weight: /font-weight\s*:\s*([^;}]+)/.exec(body)?.[1]?.trim(),
    display: /font-display\s*:\s*([^;}]+)/.exec(body)?.[1]?.trim(),
    metrics: ['ascent-override', 'descent-override', 'line-gap-override'].every((name) =>
      body.includes(name),
    ),
    family: /font-family\s*:\s*["']?([^;"']+)["']?/.exec(body)?.[1]?.trim(),
    src: /src\s*:\s*([^;}]+)/.exec(body)?.[1]?.trim(),
    url: /url\(\s*["']?([^"')]+)["']?\s*\)/.exec(body)?.[1],
  }));
}

const preloadHrefs = (html: string) =>
  [...html.matchAll(/<link\b[^>]*\brel="preload"[^>]*>/g)]
    .map(([tag]) => /\bhref="([^"]+)"/.exec(tag)?.[1])
    .filter((href) => href?.startsWith('/fonts/'));

await test('only the two licensed families ship, with their original copyright records', () => {
  assert.deepEqual(fontFiles().toSorted(), fonts.map(({ file }) => file).toSorted());
  for (const { file, family, license, copyright } of fonts) {
    const path = join(fontsDir, file);
    assert.equal(familyName(path), family);
    const expected = copyright ?? read('public/fonts/' + license).split('\n')[0];
    const records = readNameRecords(path);
    assert.ok(
      records.some((r) => r.nameID === 0 && r.platformID === 3 && r.text === expected),
      file,
    );
  }
});

await test('the text and code stacks use local metric fallbacks and swap in only the weights shipped', () => {
  const css = read('src/styles/global.css');
  assert.match(css, /--font-sans:\s*'Onest', 'Onest Fallback',/);
  assert.match(css, /--font-mono:\s*'JetBrains Mono', 'JetBrains Mono Fallback',/);
  const faces = fontFaces(css);
  assert.equal(faces.filter(({ url }) => url).length, fonts.length);
  for (const { file, family, weight } of fonts) {
    const hosted = faces.find((face) => face.family === family);
    assert.ok(hosted, family);
    assert.equal(hosted.url, '/fonts/' + file);
    assert.equal(hosted.weight, weight);
    assert.equal(hosted.display, 'swap');
    const fallbacks = faces.filter((face) => face.family === family + ' Fallback');
    assert.ok(fallbacks.length > 0, family);
    for (const fallback of fallbacks) {
      assert.match(fallback.src ?? '', /^local\('[^']+'\)(?:,\s*local\('[^']+'\))*$/);
      assert.ok(fallback.metrics, family);
    }
  }
});

await test('only code selects the mono stack in the site styles', () => {
  const css = read('src/styles/global.css');
  const selectors = [...css.matchAll(/([^{}]+)\{[^{}]*var\(--font-mono\)[^{}]*\}/g)];
  assert.deepEqual(
    selectors.map((match) => match[1]?.replace(/\/\*.*?\*\//g, '').trim()),
    ['.prose code:not(pre code)', '.prose :is(pre, pre code)'],
  );
  const src = join(root, 'src');
  for (const file of readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((name) =>
    /\.(astro|svg)$/.test(name),
  )) {
    assert.doesNotMatch(
      readFileSync(join(src, file), 'utf8'),
      /font-mono|monospace|font-family:[^;{}]*JetBrains Mono/,
      file,
    );
  }
});

await test('only the text font is preloaded in the layout and the build', () => {
  for (const file of ['src/layouts/Layout.astro', 'dist/index.html']) {
    assert.deepEqual(preloadHrefs(read(file)), ['/fonts/' + textFile], file);
  }
});

await test('both font files and licenses are listed in LICENSE-CONTENT.md and shipped in dist', () => {
  const text = read('LICENSE-CONTENT.md');
  const cssFiles = readdirSync(join(dist, '_astro')).filter((file) => file.endsWith('.css'));
  const faces = fontFaces(
    cssFiles.map((file) => readFileSync(join(dist, '_astro', file), 'utf8')).join('\n'),
  );
  for (const { file, family, license } of fonts) {
    assert.ok(text.includes(file) && text.includes(license), family);
    assert.ok(
      faces.some((face) => face.family === family && face.url === '/fonts/' + file),
      family,
    );
    assert.equal(familyName(join(dist, 'fonts', file)), family);
    assert.equal(read('dist/fonts/' + license), read('public/fonts/' + license));
  }
});

await test('the colophon font list names the families of the font files, not the old family', () => {
  const source = read('src/pages/colophon.astro');
  const list = /const fonts = \[([^\]]*)\]/.exec(source)?.[1];
  assert.ok(list, 'no `const fonts = [...]` line in colophon.astro');
  const names = [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(
    names.toSorted(),
    fontFiles()
      .map((file) => familyName(join(fontsDir, file)))
      .toSorted(),
  );
});

await test('readBase128 rejects a leading zero byte (WOFF2 spec section 5.1)', () => {
  assert.equal(readBase128(Buffer.from([0x05]), { at: 0 }), 5);
  assert.throws(() => readBase128(Buffer.from([0x80, 0x05]), { at: 0 }), /leading zero/);
});

await test('the WOFF2 reader stops a Brotli stream that expands past the size limit', () => {
  // One `name` table entry, with a tiny Brotli stream that expands to 64 MiB of zeros.
  const stream = brotliCompressSync(Buffer.alloc(64 * 1024 * 1024));
  const header = Buffer.alloc(48);
  header.write('wOF2', 0, 'latin1');
  header.writeUInt16BE(1, 12); // numTables
  header.writeUInt32BE(stream.length, 20); // totalCompressedSize
  const entry = Buffer.from([5, 0xa0, 0x80, 0x80, 0x00]); // `name`, no transform, 64 MiB
  const dir = mkdtempSync(join(tmpdir(), 'woff2-'));
  const file = join(dir, 'bomb.woff2');
  writeFileSync(file, Buffer.concat([header, entry, stream]));
  assert.throws(() => readNameRecords(file), /larger than|limit|Cannot create a Buffer/i);
});
