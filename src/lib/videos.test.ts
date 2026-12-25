import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  embedUrl,
  getProjectVideos,
  getPublished,
  getVideoActions,
  isPromoted,
  TIMESTAMP,
  toSeconds,
  watchUrl,
} from './videos.ts';

function video(id: string, date: string, options: { project?: string; draft?: boolean } = {}) {
  return {
    id,
    data: {
      date: new Date(date),
      draft: options.draft ?? false,
      project: options.project ? { id: options.project } : undefined,
    },
  };
}
const ids = (videos: { id: string }[]) => videos.map(({ id }) => id);

await test('a timestamp converts to seconds', () => {
  assert.equal(toSeconds('0:00'), 0);
  assert.equal(toSeconds('01:36'), 96);
  assert.equal(toSeconds('1:02:03'), 3723);
});

await test('a timestamp takes minutes with one or two digits, and hours', () => {
  for (const valid of ['0:00', '9:59', '01:36', '10:00', '59:59', '1:02:03', '12:00:00'])
    assert.match(valid, TIMESTAMP);
  for (const invalid of ['', '36', '1:6', '1:60', '60:00', '1:2:03', '1:60:00', '1:00 '])
    assert.doesNotMatch(invalid, TIMESTAMP);
});

await test('the menu and the home page get videos from the fourth one on', () => {
  const videos = ['a', 'b', 'c', 'd'].map((id) => video(id, '2026-01-01'));
  assert.equal(isPromoted(videos.slice(0, 3)), false);
  assert.equal(isPromoted(videos), true);
});

await test('the YouTube links carry the start time only when there is one', () => {
  assert.equal(watchUrl('FjdN7Dv1a50'), 'https://www.youtube.com/watch?v=FjdN7Dv1a50');
  assert.equal(watchUrl('FjdN7Dv1a50', 96), 'https://www.youtube.com/watch?v=FjdN7Dv1a50&t=96s');
});

await test('the embed uses the nocookie host and starts at the given second', () => {
  assert.equal(
    embedUrl('FjdN7Dv1a50', 96),
    'https://www.youtube-nocookie.com/embed/FjdN7Dv1a50?autoplay=1&start=96',
  );
});

await test('videos are newest first, and the id decides on the same day', () => {
  const videos = [video('b', '2026-01-02'), video('old', '2026-01-01'), video('a', '2026-01-02')];
  assert.deepEqual(ids(getPublished(videos, false)), ['a', 'b', 'old']);
});

await test('a draft shows only when drafts are on', () => {
  const videos = [video('live', '2026-01-01'), video('wip', '2026-01-02', { draft: true })];
  assert.deepEqual(ids(getPublished(videos, false)), ['live']);
  assert.deepEqual(ids(getPublished(videos, true)), ['wip', 'live']);
});

await test('a project gets its newest video and the others', () => {
  const videos = getPublished(
    [
      video('first', '2026-01-01', { project: 'axview' }),
      video('general', '2026-01-04'),
      video('latest', '2026-01-03', { project: 'axview' }),
      video('other', '2026-01-05', { project: 'kynex' }),
      video('second', '2026-01-02', { project: 'axview' }),
    ],
    false,
  );
  const { newest, others } = getProjectVideos(videos, 'axview');
  assert.equal(newest?.id, 'latest');
  assert.deepEqual(ids(others), ['second', 'first']);
});

await test('a project without a video gets none', () => {
  const result = getProjectVideos([video('general', '2026-01-04')], 'folium');
  assert.deepEqual(result, { newest: undefined, others: [] });
});

await test('the project comes first in the actions, and YouTube when there is no project', () => {
  const youtube = { href: watchUrl('FjdN7Dv1a50'), label: 'Watch on YouTube', external: true };
  assert.deepEqual(getVideoActions('FjdN7Dv1a50', { id: 'axview', title: 'AxView' }), [
    { href: '/projects/axview', label: 'AxView project', external: false },
    youtube,
  ]);
  assert.deepEqual(getVideoActions('FjdN7Dv1a50'), [youtube]);
});
