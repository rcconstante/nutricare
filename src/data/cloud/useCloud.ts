import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState } from 'react-native';
import type { Person, Submission } from '../workflow';
import { client, disconnect, write } from './client';
import { PrivateImages, upload } from './images';
import { load, type Workspace } from './snapshot';

type ListChange<T> = (items: T[]) => T[];
const empty: Pick<
  Workspace,
  'people' | 'children' | 'rows' | 'posts' | 'chats' | 'supplies' | 'seen'
> = {
  people: [],
  children: [],
  rows: [],
  posts: [],
  chats: [],
  supplies: [],
  seen: {} as Record<string, string[]>,
};

export function useCloud() {
  const [session, setSession] = useState<Workspace | null>(null);
  const [remember, setRemember] = useState('');
  const images = useRef(new PrivateImages());
  const generation = useRef(0);
  const busy = useRef(false);
  const syncFailed = useRef(false);
  const logout = useCallback(() => {
    generation.current++;
    images.current = new PrivateImages();
    setSession(null);
    disconnect();
  }, []);
  async function start() {
    const version = ++generation.current;
    const snapshot = await load(images.current);
    if (version !== generation.current) throw Error('Session changed');
    setSession(snapshot);
    return snapshot;
  }
  const refresh = useCallback(
    async (id: string, role: string) => {
      const version = ++generation.current;
      try {
        const next = await load(images.current);
        if (version !== generation.current) return;
        if (!next || next.id !== id || next.role !== role) return logout();
        setSession(next);
        syncFailed.current = false;
      } catch {
        if (version !== generation.current) return;
        const { data } = await client()
          .auth.getSession()
          .catch(() => ({ data: { session: null } }));
        if (version !== generation.current) return;
        if (
          !data.session ||
          (data.session.expires_at ?? 0) * 1000 <= Date.now()
        )
          return logout();
        if (!syncFailed.current)
          Alert.alert(
            'Unable to refresh',
            'Check your connection. Updates will retry automatically.',
          );
        syncFailed.current = true;
      }
    },
    [logout],
  );
  const id = session?.id,
    role = session?.role;
  useEffect(() => {
    if (!id || !role) return;
    let fetching = false;
    async function poll() {
      if (
        !id ||
        !role ||
        fetching ||
        busy.current ||
        AppState.currentState !== 'active'
      )
        return;
      fetching = true;
      try {
        await refresh(id, role);
      } finally {
        fetching = false;
      }
    }
    const timer = setInterval(poll, 6000);
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') void poll();
    });
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, [id, role, refresh]);

  async function save(action: () => Promise<void>) {
    if (!session || client() !== owner) return false;
    if (busy.current) {
      Alert.alert('Saving in progress', 'Please retry shortly.');
      return false;
    }
    busy.current = true;
    const version = ++generation.current;
    try {
      await action();
      if (version !== generation.current) return false;
      await refresh(session.id, session.role);
      return true;
    } catch {
      if (version === generation.current) {
        Alert.alert(
          'Change could not be confirmed',
          'Refresh and check the latest record before trying again. Images must be JPEG, PNG or WebP up to 5 MB.',
        );
        await refresh(session.id, session.role);
      }
      return false;
    } finally {
      busy.current = false;
    }
  }
  const owner = client();
  const state = session ?? empty;
  function edit<T extends { id: string }>(
    op: string,
    list: T[],
    change: ListChange<T>,
  ) {
    return save(async () => {
      const next = change(list);
      const item = next.find((n) => !list.includes(n));
      const old = list.find((n) =>
        item ? n.id === item.id : !next.includes(n),
      );
      if (!item && !old) throw Error('No change');
      await write(op, item?.id ?? old!.id, item, old);
    });
  }
  function setRows(change: ListChange<Submission>) {
    return save(async () => {
      const item = change(state.rows).find((n) => !state.rows.includes(n));
      if (!session || !item) throw Error('Invalid donation');
      const previous = state.rows.find((r) => r.id === item.id);
      if (session.role === 'smc') {
        await write(
          'review',
          item.id,
          { state: item.state },
          {
            revision: previous?.revision,
            state: previous?.state,
            proofUri: session.paths.get(item.id),
          },
        );
        return;
      }
      const db = client();
      const proofUri =
        item.kind === 'money'
          ? await upload(session.id, 'proof', item.proofUri)
          : null;
      if (db !== client()) throw Error('Session changed');
      await write(
        previous ? 'proof' : 'pledge',
        item.id,
        { ...item, proofUri },
        previous ? { revision: previous.revision } : undefined,
      );
    });
  }
  function update(person: Person) {
    return save(async () => {
      if (!session) return;
      const current = state.people.find((p) => p.id === person.id);
      if (!current) throw Error('Missing profile');
      const db = client();
      if (session.role === 'donor' && person.email !== current.email) {
        const { error } = await db.auth.updateUser({ email: person.email });
        if (error) throw error;
        Alert.alert(
          'Verify your email',
          'Follow the confirmation links sent to your email addresses.',
        );
        return;
      }
      const photo =
        session.role === 'smc'
          ? null
          : person.photo === current.photo
            ? undefined
            : await upload(session.id, 'photo', person.photo);
      if (db !== client()) throw Error('Session changed');
      await write(
        'profile',
        person.id,
        { ...person, photo },
        {
          fullName: current.fullName,
          phone: current.phone,
          note: current.note,
        },
      );
    });
  }
  function chat() {
    return {
      send: (key: string, body: string) =>
        save(() => write('send', key, { body })),
      read: (key: string) => {
        const thread = state.chats.find((t) => t.id === key);
        if (thread?.unread && owner === client())
          void write('read', key, { id: thread.messages.at(-1)?.id })
            .then(() => {
              if (session && owner === client() && !busy.current)
                void refresh(session.id, session.role);
            })
            .catch(() => {});
      },
    };
  }
  function setSeen(
    fn: (old: Record<string, string[]>) => Record<string, string[]>,
  ) {
    if (session && owner === client()) {
      const seen = fn(session.seen);
      setSession((current) => (current ? { ...current, seen } : null));
      void write(
        'seen',
        session.id,
        seen[session.role === 'smc' ? 'staff' : session.id],
      ).catch(() => {
        if (owner === client()) Alert.alert('Read status could not be saved');
      });
    }
  }
  return {
    ...state,
    cloud: true as const,
    session,
    start,
    logout,
    remember,
    setRemember,
    chat,
    update,
    setRows,
    setSeen,
    setChildren: (change: ListChange<Workspace['children'][number]>) =>
      edit('care', state.children, change),
    setPosts: (change: ListChange<Workspace['posts'][number]>) =>
      edit('post', state.posts, change),
    setSupplies: (change: ListChange<Workspace['supplies'][number]>) =>
      edit('request', state.supplies, change),
    changePassword: (_id: string, password: string) =>
      save(async () => {
        const { error } = await client().auth.updateUser({ password });
        if (error) throw error;
      }),
  };
}
