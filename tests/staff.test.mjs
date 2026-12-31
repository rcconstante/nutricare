import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  mobileNumber,
  acceptsLocalCode,
} from '../src/features/auth/registration.ts';
import { isDate, seedChildren, attention } from '../src/features/smc/model.ts';
test('PH number normalization keeps the correct masked suffix', () => {
  for (const value of ['+63 917 123 8421', '09171238421', '9171238421'])
    assert.equal(mobileNumber(value), '+639171238421');
  for (const value of ['+63', '01123456789', '0917abc8421', ''])
    assert.equal(mobileNumber(value), null);
});
test('local code step accepts six digits only, including leading zeros', () => {
  for (const code of ['000000', '123456', '021005'])
    assert.equal(acceptsLocalCode(code), true);
  for (const code of ['12345', '1234567', '12a345', ''])
    assert.equal(acceptsLocalCode(code), false);
});
test('invalid care dates are rejected', () => {
  assert.ok(isDate('2028-02-29'));
  for (const value of ['2026-02-29', '2026-00-00', '2026-11-31', ''])
    assert.equal(isDate(value), false);
});
test('dashboard totals reflect care and request edits independently', () => {
  const children = seedChildren(new Date(2026, 11, 25));
  const requests = ['Open', 'Open', 'Partially fulfilled'].map((status) => ({
    status,
  }));
  const data = attention(children, requests, new Date(2026, 11, 25));
  assert.deepEqual(
    [data.risk.length, data.follow.length, data.total, data.open.length],
    [1, 2, 3, 3],
  );
  children[0].status = 'Stable';
  requests[0].status = 'Closed';
  const changed = attention(children, requests, new Date(2026, 11, 25));
  assert.deepEqual([changed.total, changed.open.length], [2, 2]);
  assert.equal(children[0].next, '2027-01-01');
});
