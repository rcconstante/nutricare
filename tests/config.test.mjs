import { test } from 'node:test';
import assert from 'node:assert/strict';
import { configuration } from '../src/data/cloud/config.ts';
const url = 'https://example.supabase.co',
  key = 'sb_publishable_example';
test('only an unconfigured development build may use fixtures', () => {
  assert.equal(configuration(true, '', '').mode, 'preview');
  assert.equal(configuration(false, '', '').mode, 'blocked');
  for (const dev of [true, false]) {
    for (const [u, k] of [
      [url, ''],
      ['', key],
      ['http://example.supabase.co', key],
      [url, 'sb_secret_example'],
      [url + '.test', key],
    ]) {
      assert.equal(configuration(dev, u, k).mode, 'blocked');
    }
    assert.equal(configuration(dev, url, key).mode, 'connected');
  }
});
