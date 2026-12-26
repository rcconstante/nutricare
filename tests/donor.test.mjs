import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatEntry,
  parseValue,
  requests,
  remaining,
  appendMessage,
  seedThreads,
  pesos,
} from '../src/features/donor/model.ts';

test('pledges are whole units and limited to the remaining request', () => {
  for (const v of ['0', '-2', '2.1', '51', 'abc', ''])
    assert.equal(parseValue(v, false, 50), 0);
  assert.equal(parseValue('50', false, 50), 50);
  const gifts = [
    { kind: 'items', quantity: 17, requestId: 'formula' },
    { kind: 'money', centavos: 100, requestId: 'formula' },
    { kind: 'items', quantity: 3, requestId: 'medicine' },
  ];
  assert.equal(remaining(requests[0], gifts), 33);
  assert.equal(remaining(requests[1], gifts), 21);
});
test('simulated payments use integer centavos', () => {
  assert.equal(parseValue('1000.05', true, 1), 100005);
  assert.equal(pesos(100005), '\u20b11,000.05');
  for (const v of ['-1', '0', '0.001', '0.00', '1e2', '1x', ''])
    assert.equal(parseValue(v, true, 50), 0);
});
test('sending only updates the recipient thread and puts it first', () => {
  const inbox = seedThreads(100000);
  assert.equal(appendMessage(inbox, 'sister', '   ', 123), inbox);
  assert.equal(appendMessage(inbox, 'unknown', 'Hello', 123), inbox);
  const next = appendMessage(inbox, 'sister', ' Hello ', 123);
  assert.equal(next[0].id, 'sister');
  assert.equal(next[0].messages.at(-1).body, 'Hello');
  assert.equal(next[1], inbox[0]);
  assert.equal(inbox[1].messages.length, 1);
  assert.equal(seedThreads(100000)[1].messages.length, 1);
});

test('numeric input groups pesos and rejects invalid pasted data', () => {
  assert.equal(formatEntry('1000', true), '1,000');
  assert.equal(formatEntry('1,0000', true), '10,000');
  assert.equal(formatEntry('00001234567', true), null);
  assert.equal(formatEntry('1,00', true), '100');
  assert.equal(formatEntry('', true), '');
  assert.equal(formatEntry('007', false), '7');
  for (const value of ['12a', '-1', '1.23', '2e5', '1000000000'])
    assert.equal(formatEntry(value, true), null);
  for (const n of [1, 999, 1000, 99999, 1234567, 999999999]) {
    const display = formatEntry(String(n), true);
    assert.equal(parseValue(display, true, 0), n * 100);
    assert.equal(pesos(n * 100).slice(1), display);
  }
  assert.equal(parseValue('1,23', true, 0), 0);
  assert.equal(parseValue('1,000', false, 2000), 0);
});
