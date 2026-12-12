import assert from 'node:assert/strict';
import { test } from 'node:test';

import { slugify } from './slug.ts';

await test('spells out characters that would otherwise be stripped', () => {
  assert.equal(slugify('C#'), 'csharp');
  assert.equal(slugify('C++'), 'cplusplus');
});

await test('collapses runs of punctuation into a single separator', () => {
  assert.equal(slugify('CI/CD'), 'ci-cd');
  assert.equal(slugify('Spec — Traceability'), 'spec-traceability');
});

await test('trims separators from both ends', () => {
  assert.equal(slugify('.NET'), 'net');
  assert.equal(slugify('  Hello World  '), 'hello-world');
});

await test('is idempotent on an already-slugified value', () => {
  assert.equal(slugify('ci-cd'), 'ci-cd');
});
