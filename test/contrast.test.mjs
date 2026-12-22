// WCAG AA contrast of the theme tokens, read from the stylesheet.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const css = readFileSync(join(import.meta.dirname, '..', 'src', 'styles', 'global.css'), 'utf8');

function tokens(selector) {
  const body = css.slice(css.indexOf(selector + ' {')).match(/\{([^}]*)\}/)?.[1] ?? '';
  return Object.fromEntries(
    [...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/g)].map(([, name, value]) => [name, value]),
  );
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].toSorted((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const light = tokens(':root');
const themes = { light, dark: { ...light, ...tokens(":root[data-theme='dark']") } };

test('contrast calculation matches the WCAG reference values', () => {
  assert.equal(contrast('#000000', '#ffffff'), 21);
  assert.ok(Math.abs(contrast('#767676', '#ffffff') - 4.54) < 0.01);
});

for (const [name, theme] of Object.entries(themes)) {
  test(`${name} theme text and controls meet WCAG AA`, () => {
    const problems = [];
    const check = (front, back, minimum) => {
      assert.ok(theme[front] && theme[back], `${front} or ${back} is missing`);
      const ratio = contrast(theme[front], theme[back]);
      if (ratio < minimum) problems.push(`${front} on ${back}: ${ratio.toFixed(2)}`);
    };
    for (const back of ['bg-primary', 'surface', 'surface-strong']) {
      check('text-primary', back, 4.5);
      check('text-muted', back, 4.5);
    }
    check('text-primary', 'selection', 4.5);
    check('border-interactive', 'bg-primary', 3);
    check('border-interactive', 'surface', 3);
    for (const token of Object.keys(theme).filter((key) => key.startsWith('astro-code-token'))) {
      check(token, 'surface', 4.5);
    }
    assert.deepEqual(problems, []);
  });
}
