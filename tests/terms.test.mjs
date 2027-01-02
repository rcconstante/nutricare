import test from 'node:test';
import assert from 'node:assert/strict';
import {
  loadDocument,
  parseDocument,
  pages,
} from '../src/features/auth/policies.ts';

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
    assert.throws(() => parseDocument(value, 'Terms and Conditions'));
  }
});
test('each open fetches the latest public terms without account credentials and handles failure', async (t) => {
  let revision = 0;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, pages['Terms and Conditions'] + '.json');
    assert.equal(options.credentials, 'omit');
    if (options.signal.aborted) throw new Error('cancelled');
    if (++revision === 3) return new Response('', { status: 503 });
    return Response.json({ ...sample, updated: String(revision) });
  });
  const controller = new AbortController();
  assert.equal(
    (await loadDocument('Terms and Conditions', controller.signal)).updated,
    '1',
  );
  assert.equal(
    (await loadDocument('Terms and Conditions', controller.signal)).updated,
    '2',
  );
  await assert.rejects(
    loadDocument('Terms and Conditions', controller.signal),
    /unavailable/,
  );
  controller.abort();
  await assert.rejects(
    loadDocument('Terms and Conditions', controller.signal),
    /cancelled/,
  );
});

test('onboarding requires a valid web summary and privacy document', () => {
  for (const summary of [undefined, [], [''], [7]])
    assert.throws(() =>
      parseDocument({ ...sample, summary }, 'Privacy Policy'),
    );
  assert.deepEqual(
    parseDocument({ ...sample, summary: ['New notice'] }, 'Privacy Policy')
      .summary,
    ['New notice'],
  );
});
