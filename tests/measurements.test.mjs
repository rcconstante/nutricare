import { test } from 'node:test';
import assert from 'node:assert/strict';
import { metricInput, adjustMetric } from '../src/features/smc/measurements.ts';
test('child ages stay within 0 through 17', () => {
  for (const v of ['0', '1', '17', '']) assert.equal(metricInput('age', v), v);
  for (const v of ['18', '999', '012', '-1', '1.5', '1a'])
    assert.equal(metricInput('age', v), null);
  assert.equal(adjustMetric('age', '17', 1), null);
  assert.equal(adjustMetric('age', '0', -1), null);
});
test('decimal measurements reject malformed pastes and step without floating point artifacts', () => {
  for (const k of ['height', 'weight']) {
    for (const v of ['1000', '0.000', '18.0.', '-2', '12kg'])
      assert.equal(metricInput(k, v), null);
    assert.equal(metricInput(k, '112,45'), '112.45');
    assert.equal(metricInput(k, '.7'), '0.7');
    assert.equal(adjustMetric(k, '999.99', 1), null);
    assert.equal(adjustMetric(k, '0.01', -1), null);
  }
  assert.equal(adjustMetric('height', '105.5', 1), '106.5');
  assert.equal(adjustMetric('weight', '16.2', 1), '16.3');
});
