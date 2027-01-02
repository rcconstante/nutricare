// Exercise the real React store and Supabase JS request serialization. Only
// native APIs, the HTTP transport and the authenticated identity are simulated.
import { registerHooks } from 'node:module';
import { createElement, act } from 'react';
import { create } from 'react-test-renderer';
import assert from 'node:assert/strict';
import {
  record,
  reviewDonation,
  donorThreads,
  replaceProof,
} from '../src/data/workflow.ts';

export async function mobile(db, as, donor, staff) {
  const hooks = registerHooks({
    resolve(spec, ctx, next) {
      const stubs = {
        'react-native-url-polyfill/auto': 'export {}',
        'react-native':
          'export const Alert={alert:(...args)=>globalThis.alerts.push(args)},AppState={currentState:"background",addEventListener:()=>({remove(){}})}',
        'expo-crypto': 'export const randomUUID=()=>crypto.randomUUID()',
        'expo-file-system':
          'export class File {exists=true;size=12;async arrayBuffer(){return Uint8Array.of(255,216,255,224,0,16,74,70,73,70,0,1).buffer}}',
      };
      if (Object.hasOwn(stubs, spec))
        return {
          url: 'data:text/javascript,' + encodeURIComponent(stubs[spec]),
          shortCircuit: true,
        };
      if (
        ctx.parentURL?.includes('/src/data/cloud/') &&
        spec.startsWith('.') &&
        !spec.endsWith('.ts')
      )
        return next(spec + '.ts', ctx);
      return next(spec, ctx);
    },
  });
  const original = globalThis.fetch;
  globalThis.__DEV__ = false;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  globalThis.alerts = [];
  process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://localtest.supabase.co';
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY =
    'sb_publishable_fake_local_only';
  let app,
    store,
    storageDown = false,
    removed = [];
  try {
    const { useCloud } = await import('../src/data/cloud/useCloud.ts');
    globalThis.fetch = async (url, opts) => {
      const path = new URL(url).pathname;
      if (path.startsWith('/storage/v1/object/nc-private/')) {
        const name = path.slice('/storage/v1/object/nc-private/'.length);
        assert.ok(opts.body instanceof ArrayBuffer);
        await db.query("insert into storage.objects values('nc-private',$1)", [
          name,
        ]);
        return Response.json({
          Key: 'nc-private/' + name,
          Id: crypto.randomUUID(),
        });
      }
      const params = JSON.parse(opts.body ?? '{}');
      if (path === '/rest/v1/rpc/nc_unused_images') {
        return Response.json(
          (await db.query('select * from nc_unused_images()')).rows,
        );
      }
      if (
        path === '/storage/v1/object/nc-private' &&
        opts.method === 'DELETE'
      ) {
        const result = await db.query(
          "delete from storage.objects where bucket_id='nc-private' and name=any($1::text[]) returning name",
          [params.prefixes],
        );
        removed.push(...result.rows.map((row) => row.name));
        return Response.json(result.rows);
      }
      if (path === '/rest/v1/rpc/nc_load') {
        const snapshot = (await db.query('select nc_load() as result')).rows[0]
          .result;
        return Response.json(snapshot);
      }
      if (path === '/storage/v1/object/sign/nc-private') {
        if (storageDown)
          return Response.json({ message: 'Unavailable' }, { status: 400 });
        const visible = (
          await db.query('select name from storage.objects')
        ).rows.map((row) => row.name);
        assert.ok(params.paths.every((p) => visible.includes(p)));
        return Response.json(
          params.paths.map((path) => ({
            path,
            signedURL: '/object/sign/nc-private/' + path + '?token=fake',
          })),
        );
      }
      if (path === '/rest/v1/rpc/nc_write') {
        try {
          const { op, k, v, previous } = params;
          await db.query('select nc_write($1,$2,$3::jsonb,$4::jsonb)', [
            op,
            k,
            v,
            previous,
          ]);
          return new Response(null, { status: 204 });
        } catch (e) {
          return Response.json({ message: e.message }, { status: 400 });
        }
      }
      throw Error('Unexpected request ' + path);
    };
    function Probe() {
      store = useCloud();
      return null;
    }
    await act(async () => {
      app = create(createElement(Probe));
    });
    const run = async (cb) => {
      let value;
      await act(async () => {
        value = await cb();
      });
      return value;
    };
    const login = async (id) => {
      await as(id);
      await run(() => store.start());
      assert.equal(store.session?.id, id);
    };
    await login(staff);
    const request = {
      id: 'rr',
      name: 'Milk',
      quantity: 2,
      status: 'Open',
      unit: 'boxes',
      category: 'Milk',
      description: '',
      posted: 'Today',
    };
    assert.equal(
      await run(() => store.setSupplies((old) => [request, ...old])),
      true,
    );
    assert.equal(store.supplies[0].name, 'Milk');
    const news = {
      id: 'new',
      published: true,
      title: 'Test',
      body: 'Details',
      updated: 123,
    };
    assert.equal(
      await run(() => store.setPosts((old) => [news, ...old])),
      true,
    );
    await run(() => store.logout());
    assert.equal(store.children.length, 0);
    await login(donor);
    assert.equal(store.children.length, 0);
    assert.equal(store.people.length, 1);
    assert.equal(store.posts[0].id, 'new');
    await tProfile();
    const { removeUnusedImages } = await import('../src/data/cloud/images.ts');
    const { client } = await import('../src/data/cloud/client.ts');
    const orphan = donor + '/photo/9999.jpg';
    await db.exec('reset role');
    await db.query(
      "insert into storage.objects values('nc-private',$1,now()-interval '2 days')",
      [orphan],
    );
    await as(donor);
    assert.equal(await removeUnusedImages(client(), donor), true);
    assert.deepEqual(removed, [orphan]);

    async function tProfile() {
      assert.equal(
        await run(() =>
          store.update({
            ...store.people[0],
            photo: 'file:///avatar.jpg',
            fullName: 'Demo Donor',
          }),
        ),
        true,
      );
      assert.match(store.people[0].photo, /photo\//);
      assert.equal(
        await run(() =>
          store.update({ ...store.people[0], phone: '+639999999999' }),
        ),
        true,
      );
      assert.match(store.people[0].photo, /photo\//);
      assert.equal(
        await run(() => store.update({ ...store.people[0], photo: undefined })),
        true,
      );
      assert.equal(store.people[0].photo, undefined);
    }
    const cash = {
      id: 'NC-CASH0001',
      kind: 'money',
      centavos: 123400,
      method: 'GCash',
      recipient: { name: 'Test', number: '09123456789' },
      requestId: 'rr',
      proofUri: 'file:///image.jpg',
    };
    assert.equal(
      await run(() =>
        store.setRows((old) => record(old, cash, donor, request)),
      ),
      true,
    );
    assert.match(store.rows[0].proofUri, /proof\//);
    const original = store.rows[0].proofUri;
    assert.equal(
      await run(() =>
        store.setRows((old) =>
          replaceProof(old, donor, cash.id, 'file:///second.jpg'),
        ),
      ),
      true,
    );
    assert.notEqual(store.rows[0].proofUri, original);
    assert.equal(store.rows[0].revision, 1);
    const gift = {
      id: 'NC-TEST0001',
      createdAt: 1,
      kind: 'items',
      quantity: 2,
      requestId: 'rr',
    };
    assert.equal(
      await run(() =>
        store.setRows((old) => record(old, gift, donor, request)),
      ),
      true,
    );
    assert.equal(store.rows[0].state, 'Pending');
    assert.equal(
      await run(() => store.chat().send(donor, 'Delivery tomorrow')),
      true,
    );
    await run(() => store.logout());
    await login(staff);
    const staffFiles = (await db.query('select name from storage.objects'))
      .rows;
    assert.equal(
      staffFiles.length,
      2,
      'only the two current proof files should be accessible',
    );
    assert.equal(
      staffFiles.some((f) => f.name.includes('/photo/')),
      false,
    );
    const money = store.rows.find((r) => r.id === cash.id);
    assert.match(money.proofUri, /proof\//);
    assert.equal(
      await run(() =>
        store.setRows((old) => reviewDonation(old, cash.id, 'Verified')),
      ),
      true,
    );
    assert.equal(store.rows.find((r) => r.id === cash.id).state, 'Verified');
    assert.equal(store.chats[0].messages.at(-1).body, 'Delivery tomorrow');
    assert.equal(await run(() => store.chat().send(donor, 'Confirmed')), true);
    assert.equal(
      await run(() =>
        store.setRows((old) => reviewDonation(old, gift.id, 'Received')),
      ),
      true,
    );
    assert.equal(
      await run(() =>
        store.setPosts((old) => old.filter((p) => p.id !== news.id)),
      ),
      true,
    );
    await run(() => store.logout());
    await login(donor);
    assert.equal(store.rows[0].state, 'Received');
    assert.equal(store.rows.find((r) => r.id === cash.id).state, 'Verified');
    assert.equal(
      donorThreads(store.chats, donor)[0].messages.at(-1).mine,
      false,
    );
    assert.equal(
      store.posts.some((p) => p.id === 'new'),
      false,
    );
    await run(() => store.logout());
    storageDown = true;
    await login(staff);
    assert.equal(
      store.rows.find((r) => r.id === cash.id).proofUnavailable,
      true,
    );
    assert.equal(store.children.length, 1);
    storageDown = false;
    await run(() => store.logout());
    await login(donor);
    assert.deepEqual(globalThis.alerts, []);
    assert.equal(
      await run(() => store.setSupplies(() => [{ ...request, id: 'illegal' }])),
      false,
    );
    assert.equal(globalThis.alerts.length, 1);
    assert.equal(store.supplies.length, 1);
  } finally {
    if (app) await act(async () => app.unmount());
    globalThis.fetch = original;
    hooks.deregister();
  }
}
