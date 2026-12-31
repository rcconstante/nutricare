import test from 'node:test';
import assert from 'node:assert/strict';
import {
  announcementPreview,
  publishedPosts,
} from '../src/features/donor/announcements.ts';
test('published posts are newest first without changing staff order', () => {
  const posts = [
    { id: 1, published: true, updated: 10 },
    { id: 2, published: false, updated: 30 },
    { id: 3, published: true, updated: 20 },
  ];
  assert.deepEqual(
    publishedPosts(posts).map((p) => p.id),
    [3, 1],
  );
  assert.deepEqual(
    posts.map((p) => p.id),
    [1, 2, 3],
  );
});
test('announcement previews keep short posts and limit long or multiline content', () => {
  assert.deepEqual(announcementPreview('Drop off today.'), {
    text: 'Drop off today.',
    more: false,
  });
  assert.equal(announcementPreview('a'.repeat(150)).more, false);
  assert.equal(
    announcementPreview('a'.repeat(149) + '💙💙').text,
    'a'.repeat(149) + '💙…',
  );
  assert.equal(announcementPreview('1\n2\n3\n4').more, true);
  assert.equal(announcementPreview('Weekend '.repeat(150)).more, true);
});
