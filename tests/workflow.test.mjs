import test from 'node:test';
import assert from 'node:assert/strict';
import {
  available,
  record,
  replaceProof,
  reviewDonation,
  publish,
  deliver,
  donorThreads,
} from '../src/data/workflow.ts';
import { remaining } from '../src/features/donor/model.ts';
import {
  seedChildren,
  attention,
  addEntry,
  validTime,
  measurement,
} from '../src/features/smc/model.ts';
const request = {
  id: 'r',
  name: 'Milk',
  quantity: 5,
  unit: 'boxes',
  status: 'Open',
};
const items = { id: 'a', requestId: 'r', quantity: 3, kind: 'items' };
const money = {
  id: 'b',
  requestId: 'r',
  kind: 'money',
  centavos: 150000,
  method: 'GCash',
};
test('closed requests are hidden and reject submissions', () => {
  const closed = { ...request, status: 'Closed' };
  assert.equal(available([closed], [], 'A').length, 0);
  assert.deepEqual(record([], money, 'A', closed), []);
});
test('two donors share remaining capacity and cannot duplicate or overpledge', () => {
  const rows = record([], items, 'A', request);
  for (const id of ['A', 'B'])
    assert.equal(
      remaining(
        available([request], rows, id)[0],
        rows.filter((r) => r.donorId === id),
      ),
      2,
    );
  assert.equal(record(rows, items, 'A', request), rows);
  assert.equal(record(rows, { ...items, id: 'c' }, 'B', request), rows);
  assert.equal(
    record(rows, { ...items, id: 'c', quantity: 2 }, 'B', request).length,
    2,
  );
});
test('proof belongs to its donor and is locked after manual verification', () => {
  const rows = record([], money, 'A', request);
  assert.equal(replaceProof(rows, 'B', 'b', 'bad')[0].proofUri, undefined);
  const flagged = reviewDonation(rows, 'b', 'Needs review');
  const attached = replaceProof(flagged, 'A', 'b', 'sample');
  assert.equal(attached[0].state, 'Pending');
  const verified = reviewDonation(attached, 'b', 'Verified');
  assert.equal(verified[0].state, 'Verified');
  assert.equal(replaceProof(verified, 'A', 'b', 'edit')[0].proofUri, 'sample');
  assert.equal(reviewDonation(verified, 'b', 'Received')[0].state, 'Verified');
  assert.equal(record([], { ...money, centavos: -1 }, 'A', request).length, 0);
});
test('physical delivery cannot be verified as a money transfer', () => {
  const rows = record([], items, 'A', request);
  assert.equal(reviewDonation(rows, 'a', 'Verified')[0].state, 'Pending');
  assert.equal(reviewDonation(rows, 'a', 'Received')[0].state, 'Received');
});
test('staff and donor have opposite message perspectives with isolated replies', () => {
  const chats = ['A', 'B'].map((id) => ({ id, messages: [] }));
  assert.equal(deliver(chats, 'A', ' ', false, 0), chats);
  assert.equal(deliver(chats, 'X', 'test', false, 0), chats);
  const sent = deliver(chats, 'B', ' Hello ', false, 1);
  assert.equal(sent[0].unread, true);
  assert.equal(sent[0].messages[0].body, 'Hello');
  assert.equal(donorThreads(sent, 'B')[0].messages[0].mine, true);
  const reply = deliver(sent, 'B', 'Hi', true, 2);
  assert.equal(donorThreads(reply, 'B')[0].unread, true);
  assert.equal(donorThreads(reply, 'B')[0].messages[1].mine, false);
  assert.equal(donorThreads(reply, 'A')[0].messages.length, 0);
});
test('announcement edits replace the original and allow withdrawal', () => {
  const post = { id: 'one', title: ' Update ', body: 'Hello', published: true };
  const posts = publish([], post);
  assert.equal(posts[0].title, 'Update');
  assert.equal(publish(posts, { ...post, body: ' ' }), posts);
  const draft = publish(posts, { ...post, published: false });
  assert.equal(draft.length, 1);
  assert.equal(draft[0].published, false);
});
test('today excludes future follow-ups and includes overdue records without counting a child twice', () => {
  const now = new Date(2026, 11, 25),
    kids = seedChildren(now);
  kids[1].next = '2027-01-06';
  kids[0].next = '2026-12-20';
  const result = attention(kids, [], now);
  assert.deepEqual(
    result.follow.map((c) => c.id),
    ['NC-014', 'NC-033'],
  );
  assert.equal(result.total, 2);
});
test('backdated visits preserve current measurements while retaining the snapshot', () => {
  const child = seedChildren(new Date(2026, 11, 25))[0];
  const older = { ...child, last: '2026-01-01', height: '101' };
  const result = addEntry(child, older, {
    kind: 'Check-up',
    recordedFor: older.last,
    note: 'history',
  });
  assert.equal(result.last, child.last);
  assert.equal(result.height, child.height);
  assert.equal(result.entries[0].snapshot.height, '101');
});
test('medication time and measurement validation', () => {
  for (const t of ['00:00', '23:59']) assert.ok(validTime(t));
  for (const t of ['24:00', '09:60', '8pm']) assert.ok(!validTime(t));
  for (const n of ['0', '-1', '1e2', '']) assert.ok(!measurement(n));
  assert.ok(measurement('19.5'));
});

test('completed donations stay final in the preview as well as in SQL', () => {
  for (const [gift, state] of [
    [money, 'Verified'],
    [items, 'Received'],
  ]) {
    const rows = reviewDonation(record([], gift, 'A', request), gift.id, state);
    assert.equal(reviewDonation(rows, gift.id, 'Needs review')[0].state, state);
  }
});
test('pending review receives a new revision when proof changes', () => {
  const rows = record([], money, 'A', request);
  const next = replaceProof(rows, 'A', money.id, 'new');
  assert.notEqual(next[0].revision, rows[0].revision);
  assert.equal(next[0].state, 'Pending');
});
test('donor-only snapshots respect quantities reserved by other accounts', () => {
  const rows = record([], items, 'A', { ...request, reserved: 4 });
  assert.equal(rows.length, 0);
});
test('impossible amounts and unsupported methods are rejected before upload', () => {
  for (const invalid of [
    { centavos: 100000000000 },
    { method: 'Unsupported' },
  ]) {
    assert.equal(record([], { ...money, ...invalid }, 'A', request).length, 0);
  }
});
test('a follow-up status with no appointment is visible on the staff dashboard', () => {
  const child = {
    ...seedChildren(new Date())[0],
    status: 'Follow-up',
    next: '',
  };
  assert.equal(attention([child], []).total, 1);
});
