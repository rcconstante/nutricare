import test from 'node:test';
import assert from 'node:assert/strict';
import {
  loadTerms,
  parseTerms,
  termsPage,
} from '../src/features/auth/terms.ts';

const sample = {
  updated: '1 January',
  contact: 'test@example.org',
  sections: [{ heading: 'Introduction', body: 'Test content.' }],
};
test('terms reject invalid or incomplete web content', () => {
  for (const value of [
    null,
    {},
    { ...sample, sections: [] },
    { ...sample, sections: [null] },
    { ...sample, sections: [{ heading: 'Test', body: 12 }] },
    { ...sample, contact: 'test@example.org?bcc=x' },
  ]) {
    assert.throws(() => parseTerms(value));
  }
});
test('each open fetches the latest public terms without account credentials and handles failure', async (t) => {
  let revision = 0;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, termsPage + '.json');
    assert.equal(options.credentials, 'omit');
    if (options.signal.aborted) throw new Error('cancelled');
    if (++revision === 3) return new Response('', { status: 503 });
    return Response.json({ ...sample, updated: String(revision) });
  });
  const controller = new AbortController();
  assert.equal((await loadTerms(controller.signal)).updated, '1');
  assert.equal((await loadTerms(controller.signal)).updated, '2');
  await assert.rejects(loadTerms(controller.signal), /unavailable/);
  controller.abort();
  await assert.rejects(loadTerms(controller.signal), /cancelled/);
});
