import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getProjectStatusLabel } from './projectStatus.ts';

await test('getProjectStatusLabel gives a visitor-facing label for each status', () => {
  assert.equal(getProjectStatusLabel('development'), 'In Development');
  assert.equal(getProjectStatusLabel('finished'), 'Shipped');
  assert.equal(getProjectStatusLabel('maintaining'), 'Actively Maintained');
  assert.equal(getProjectStatusLabel('archived'), 'Archived');
});
