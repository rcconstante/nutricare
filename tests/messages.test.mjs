import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createReadQueue, watchMessages } from '../src/data/cloud/messages.ts';

test('failed reads retry and new messages supersede stale read markers', async () => {
  const attempts = [];
  const queue = createReadQueue(async (thread, id) => {
    attempts.push([thread, id]);
    if (attempts.length === 1) throw Error('offline');
    if (attempts.length === 2) queue.mark(thread, '12');
  });
  queue.mark('one', '11');
  await queue.flush();
  await queue.flush();
  await queue.flush();
  await queue.flush();
  assert.deepEqual(attempts, [
    ['one', '11'],
    ['one', '11'],
    ['one', '12'],
  ]);
  queue.mark('two', '13');
  queue.clear();
  await queue.flush();
  assert.equal(attempts.length, 3);
});
test('private broadcasts refresh the correct workspace and stop on logout', () => {
  for (const role of ['smc', 'donor']) {
    let count = 0,
      signal,
      removed = false;
    const channel = {
      on(type, filter, callback) {
        assert.equal(type, 'broadcast');
        assert.equal(filter.event, 'refresh');
        signal = callback;
        return channel;
      },
      subscribe(callback) {
        callback('SUBSCRIBED');
      },
    };
    const disconnect = watchMessages(
      {
        channel(name, options) {
          assert.equal(name, role === 'smc' ? 'nc:staff' : 'nc:donor:abc');
          assert.equal(options.config.private, true);
          return channel;
        },
        async removeChannel(c) {
          removed = c === channel;
        },
      },
      'abc',
      role,
      () => count++,
    );
    signal();
    assert.equal(count, 2);
    disconnect();
    assert.ok(removed);
    signal();
    assert.equal(count, 2);
  }
});
