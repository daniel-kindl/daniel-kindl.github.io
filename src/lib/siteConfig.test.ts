import assert from 'node:assert/strict';
import { test } from 'node:test';

import { mailto, pageTitle, siteConfig } from './siteConfig.ts';

await test('pageTitle appends the site name after an em dash', () => {
  assert.equal(pageTitle('Projects'), 'Projects — Daniel Kindl');
  assert.equal(pageTitle('Projects'), `Projects — ${siteConfig.name}`);
});

await test('pageTitle keeps the given title unchanged', () => {
  assert.equal(pageTitle(''), ' — Daniel Kindl');
  assert.equal(pageTitle('A — B'), 'A — B — Daniel Kindl');
});

await test('mailto points at the site email', () => {
  assert.equal(mailto, 'mailto:hello@danielkindl.dev');
});
