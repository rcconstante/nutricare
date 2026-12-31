import { mobile } from './mobile-harness.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

test('Supabase migration, grants, roles and cross-account workflows', async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const [a, b, s] = [1, 2, 3].map(
    (n) => '10000000-0000-4000-8000-00000000000' + n,
  );
  await db.exec(`
 create role anon;create role authenticated;
 create schema auth;create schema storage;
 create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_user_meta_data jsonb);
 create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid')::uuid $$;
 create table storage.buckets(id text,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(bucket_id text,name text);
 alter table storage.objects enable row level security;
 grant usage on schema auth,storage to authenticated;
 grant select,insert on storage.objects to authenticated;
`);
  await db.exec(
    readFileSync(
      new URL(
        '../supabase/migrations/202612310001_nutricare.sql',
        import.meta.url,
      ),
      'utf8',
    ),
  );
  const as = async (id) =>
    db.exec("set role authenticated;set test.uid='" + id + "'");
  const load = async () =>
    (await db.query('select nc_load() as data')).rows[0].data;
  const write = (op, k, v, old = null) =>
    db.query('select nc_write($1,$2,$3::jsonb,$4::jsonb)', [op, k, v, old]);
  await t.test('email must be confirmed before enrollment', async () => {
    const pending = '10000000-0000-4000-8000-000000000004';
    await db.query(
      "insert into auth.users values($1,'pending@example.com',null,'{}')",
      [pending],
    );
    await as(pending);
    await assert.rejects(db.exec('select nc_enroll()'));
    assert.equal(await load(), null);
    await assert.rejects(write('send', pending, { body: 'Test' }));
  });
  for (const id of [a, b, s]) {
    await db.exec('reset role');
    await db.query('insert into auth.users values($1,$2,now(),$3)', [
      id,
      id + '@example.com',
      { fullName: 'Member', phone: '+639123456789', staff: true },
    ]);
    await as(id);
    assert.equal(await load(), null);
    await db.exec('select nc_enroll()');
    assert.equal((await load()).role, 'donor');
  }
  await db.exec(
    "reset role;update nc.accounts set staff=true where id='" +
      s +
      "';set role anon",
  );
  await assert.rejects(load);
  await as(s);
  const child = {
    id: 'NC-015',
    age: 6,
    initials: 'AB',
    weight: '20',
    height: '104',
    entries: [],
    status: 'Stable',
  };
  await write('care', child.id, child);
  const visit = {
    ...child,
    last: '2025-01-01',
    next: '2025-02-01',
    entries: [
      {
        kind: 'Check-up',
        recordedFor: '2025-01-01',
        note: 'Test entry',
        time: 1,
      },
    ],
    medications: [
      {
        name: 'Test',
        dose: 'Test dose',
        time: '12:00',
        instructions: 'Test only',
      },
    ],
  };
  await t.test(
    'care edits reject invalid dates, blank notes, invalid and repeated schedules',
    async () => {
      for (const patch of [
        { weight: '-1' },
        { height: '2e2' },
        { next: '2024-12-31' },
        { last: '2025-02-30' },
        { entries: [{ ...visit.entries[0], note: '   ' }] },
        { medications: [{ ...visit.medications[0], time: '27:00' }] },
        { medications: [...visit.medications, ...visit.medications] },
      ]) {
        await assert.rejects(
          write('care', child.id, { ...visit, ...patch }, child),
        );
      }
    },
  );
  await write('care', child.id, visit, child);
  await assert.rejects(write('care', child.id, child, child));
  await assert.rejects(write('care', child.id, child, visit));
  const req = {
    id: 'r1',
    name: 'Soap',
    unit: 'bars',
    quantity: 5,
    status: 'Open',
  };
  await write('request', 'r1', req);
  const post = {
    id: 'p1',
    title: 'News',
    body: 'Update',
    published: false,
    updated: 1,
  };
  await write('post', 'p1', post);
  await write('wallet', 'GCash', { name: 'Test', number: '09123456789' });
  const first = { name: 'Initial', number: '09111111111' };
  const replacement = { name: 'Revised', number: '09222222222' };
  await write('wallet', 'Maya', first);
  await write('wallet', 'Maya', replacement, first);
  await assert.rejects(write('wallet', 'Maya', null, first));
  await assert.rejects(write('wallet', 'Maya', first, first));
  await write('profile', a, {
    fullName: 'Donor',
    phone: '',
    note: 'Staff only',
  });
  await as(a);
  assert.equal(
    (await db.query("select nc_wallet('GCash') as account")).rows[0].account
      .name,
    'Test',
  );
  await assert.rejects(db.exec('select * from nc.children'));
  for (const op of ['care', 'post', 'request', 'wallet', 'review'])
    await assert.rejects(write(op, 'fake', {}));
  const snapshot = await load();
  assert.equal(snapshot.people.length, 1);
  assert.equal(snapshot.people[0].note, '');
  assert.equal(snapshot.children, null);
  assert.equal(snapshot.posts, null);
  await assert.rejects(write('send', a, { body: ' ' }));
  await assert.rejects(
    write('pledge', 'NC-INVALID1', {
      kind: 'money',
      method: 'Maya',
      centavos: 1100,
      requestId: 'r1',
    }),
  );
  await assert.rejects(
    write('pledge', 'NC-STALE001', {
      requestId: 'r1',
      kind: 'money',
      method: 'Maya',
      centavos: 100,
      recipient: first,
    }),
  );
  await write('send', a, { body: 'Hello' });
  await write('seen', a, ['notice']);
  await write('pledge', 'NC-00000001', {
    kind: 'items',
    quantity: 4,
    requestId: 'r1',
  });
  const proof = a + '/proof/abc.jpg';
  await db.query("insert into storage.objects values('nc-private',$1)", [
    proof,
  ]);
  await write('pledge', 'NC-00000002', {
    kind: 'money',
    method: 'GCash',
    recipient: { name: 'Test', number: '09123456789' },
    centavos: 20000,
    requestId: 'r1',
    proofUri: proof,
  });
  await as(b);
  await assert.rejects(
    db.query("insert into storage.objects values('nc-private',$1)", [
      a + '/photo/bad.jpg',
    ]),
  );
  assert.equal(
    (await db.query('select * from storage.objects')).rows.length,
    0,
  );
  assert.equal((await load()).messages, null);
  assert.equal((await load()).rows, null);
  assert.equal((await load()).supplies[0].reserved, 4);
  await assert.rejects(write('send', a, { body: 'no' }));
  await assert.rejects(write('profile', a, { fullName: 'No', phone: '' }));
  await assert.rejects(write('proof', 'NC-00000002', {}));
  await assert.rejects(
    write('pledge', 'NC-00000003', {
      kind: 'items',
      quantity: 2,
      requestId: 'r1',
    }),
  );
  await assert.rejects(
    write('pledge', 'NC-00000003', {
      kind: 'money',
      method: 'GCash',
      recipient: { name: 'Test', number: '09123456789' },
      centavos: 20000,
      requestId: 'r1',
      proofUri: proof,
    }),
  );
  await as(s);
  assert.equal((await load()).children[0].entries.length, 1);
  assert.equal((await load()).messages[0].unread, true);
  await write('read', a, { id: (await load()).messages[0].id });
  assert.equal((await load()).messages[0].unread, false);
  await write('send', a, { body: 'Response' });
  await assert.rejects(
    write(
      'review',
      'NC-00000001',
      { state: 'Verified' },
      { revision: 0, state: 'Pending' },
    ),
  );
  await assert.rejects(
    write(
      'review',
      'NC-00000002',
      { state: 'Verified' },
      { revision: 0, state: 'Pending', proofUri: null },
    ),
  );
  await write(
    'review',
    'NC-00000001',
    { state: 'Received' },
    { revision: 0, state: 'Pending' },
  );
  await write(
    'review',
    'NC-00000002',
    { state: 'Verified' },
    { revision: 0, state: 'Pending', proofUri: proof },
  );
  await write('post', 'p1', { ...post, published: true }, post);
  await assert.rejects(write('request', 'r1', { ...req, quantity: 3 }, req));
  await write('request', 'r1', { ...req, status: 'Closed' }, req);
  await as(a);
  const final = await load();
  assert.equal(final.rows[0].state, 'Verified');
  assert.equal(final.rows[1].state, 'Received');
  assert.equal(final.messages[1].unread, true);
  assert.equal(final.posts[0].published, true);
  assert.equal(final.seen[0], 'notice');
  assert.equal(final.supplies, null);
  await assert.rejects(write('proof', 'NC-00000002', {}));
  await assert.rejects(
    write('pledge', 'NC-00000004', {
      kind: 'items',
      quantity: 1,
      requestId: 'r1',
    }),
  );
  await t.test(
    'revoking staff clears access to care profiles immediately on the next request',
    async () => {
      await db.exec(
        "reset role; update nc.accounts set staff=false where id='" + s + "'",
      );
      await as(s);
      const limited = await load();
      assert.equal(limited.role, 'donor');
      assert.equal(limited.children, null);
      await assert.rejects(write('care', child.id, visit, visit));
      await db.exec(
        "reset role; update nc.accounts set staff=true where id='" + s + "'",
      );
    },
  );
  await t.test('mobile data store with simulated HTTP and real SQL', () =>
    mobile(db, as, b, s),
  );
});
