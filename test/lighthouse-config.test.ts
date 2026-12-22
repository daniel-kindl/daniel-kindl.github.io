// Guards the Lighthouse CI settings. A noisy single run must not decide a pull request, and no
// threshold may get weaker. To make a threshold stricter, raise the value here as well.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

interface AssertionOptions {
  aggregationMethod?: string;
  minScore?: number;
  maxNumericValue?: number;
}
interface LighthouseConfig {
  ci: {
    collect: { numberOfRuns: number };
    assert: { assertions: Partial<Record<string, [level: string, options: AssertionOptions]>> };
  };
}

const { ci: config } = JSON.parse(
  readFileSync(join(import.meta.dirname, '..', 'lighthouserc.json'), 'utf8'),
) as LighthouseConfig;

const MIN_SCORES = {
  'categories:performance': 0.9,
  'categories:accessibility': 0.95,
  'categories:best-practices': 0.95,
  'categories:seo': 0.95,
};
const MAX_VALUES = {
  'largest-contentful-paint': 2500,
  'cumulative-layout-shift': 0.05,
  'resource-summary:font:size': 96000,
  'resource-summary:script:size': 30000,
};

await test('each URL runs at least 3 times', () => {
  assert.ok(
    config.collect.numberOfRuns >= 3,
    `numberOfRuns is ${String(config.collect.numberOfRuns)}`,
  );
});

await test('every assertion is an error and judges the median run, not the best run', () => {
  for (const [id, assertion] of Object.entries(config.assert.assertions)) {
    assert.equal(assertion?.[0], 'error', id);
    assert.equal(assertion[1].aggregationMethod, 'median-run', `${id}: aggregationMethod`);
  }
});

await test('no score threshold is below its floor and none is missing', () => {
  for (const [id, floor] of Object.entries(MIN_SCORES)) {
    const options = config.assert.assertions[id]?.[1];
    assert.ok(options?.minScore, `${id} is not asserted`);
    assert.ok(
      options.minScore >= floor,
      `${id}: minScore ${String(options.minScore)} < ${String(floor)}`,
    );
  }
});

await test('no limit is above its ceiling and none is missing', () => {
  for (const [id, ceiling] of Object.entries(MAX_VALUES)) {
    const options = config.assert.assertions[id]?.[1];
    assert.ok(options?.maxNumericValue !== undefined, `${id} is not asserted`);
    assert.ok(
      options.maxNumericValue <= ceiling,
      `${id}: maxNumericValue ${String(options.maxNumericValue)} > ${String(ceiling)}`,
    );
  }
});
