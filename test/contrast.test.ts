// WCAG AA contrast of the theme tokens, read from the stylesheet.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const css = readFileSync(join(import.meta.dirname, '..', 'src', 'styles', 'global.css'), 'utf8');

type Tokens = Partial<Record<string, string>>;

function tokens(selector: string): Tokens {
  const body = /\{([^}]*)\}/.exec(css.slice(css.indexOf(selector + ' {')))?.[1] ?? '';
  return Object.fromEntries(
    [...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/g)].map(([, name = '', value = '']) => [
      name,
      value,
    ]),
  );
}

function luminance(hex: string) {
  const channelAt = (at: number) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channelAt(1) + 0.7152 * channelAt(3) + 0.0722 * channelAt(5);
}

function contrast(a: string, b: string) {
  const [first, second] = [luminance(a), luminance(b)];
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

const light = tokens(':root');
const themes: Record<string, Tokens> = {
  light,
  dark: { ...light, ...tokens(":root[data-theme='dark']") },
};

await test('contrast calculation matches the WCAG reference values', () => {
  assert.equal(contrast('#000000', '#ffffff'), 21);
  assert.ok(Math.abs(contrast('#767676', '#ffffff') - 4.54) < 0.01);
});

for (const [name, theme] of Object.entries(themes)) {
  await test(`${name} theme text and controls meet WCAG AA`, () => {
    const problems: string[] = [];
    const check = (front: string, back: string, minimum: number) => {
      const [frontColor, backColor] = [theme[front], theme[back]];
      assert.ok(frontColor && backColor, `${front} or ${back} is missing`);
      const ratio = contrast(frontColor, backColor);
      if (ratio < minimum) problems.push(`${front} on ${back}: ${ratio.toFixed(2)}`);
    };
    for (const back of ['bg-primary', 'surface', 'surface-strong']) {
      check('text-primary', back, 4.5);
      check('text-muted', back, 4.5);
    }
    for (const tint of Object.keys(theme).filter((key) => key.startsWith('tint-'))) {
      check('text-primary', tint, 4.5);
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
