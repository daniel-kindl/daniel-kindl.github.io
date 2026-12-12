import assert from 'node:assert/strict';
import { test } from 'node:test';

import { mailto, pageTitle, siteConfig } from './siteConfig.ts';

test('pageTitle appends the site name after an em dash', () => {
  assert.equal(pageTitle('Projects'), 'Projects — Daniel Kindl');
  assert.equal(pageTitle('Projects'), `Projects — ${siteConfig.name}`);
});

test('pageTitle keeps the given title unchanged', () => {
  assert.equal(pageTitle(''), ' — Daniel Kindl');
  assert.equal(pageTitle('A — B'), 'A — B — Daniel Kindl');
});

test('mailto points at the site email', () => {
  assert.equal(mailto, 'mailto:hello@danielkindl.dev');
});
