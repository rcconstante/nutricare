import type { Post, Submission, Person, Chat } from '../workflow';
import type { Child, Supply } from '../../features/smc/model';
import type { Message } from '../../features/donor/model';
import { client } from './client';
import type { PrivateImages } from './images';

type Snapshot = {
  id: string;
  role: 'donor' | 'smc';
  name: string;
  seen: string[];
  people: Person[] | null;
  rows: Submission[] | null;
  children: Child[] | null;
  supplies: Supply[] | null;
  posts: Post[] | null;
  messages: (Message & { donor: string; unread: boolean })[] | null;
};
export async function load(images: PrivateImages) {
  const { data: raw, error } = await client().rpc('nc_load');
  const data = raw as Snapshot | null;
  if (error) throw error;
  if (!data) return null;
  const people = data.people ?? [],
    rows = data.rows ?? [];
  const paths = new Map(
    rows.map((r) => [r.id, r.kind === 'money' ? r.proofUri : undefined]),
  );
  await images.resolve([...paths.values(), ...people.map((p) => p.photo)]);
  const grouped = new Map<string, NonNullable<Snapshot['messages']>>();
  for (const m of data.messages ?? []) {
    const list = grouped.get(m.donor) ?? [];
    list.push(m);
    grouped.set(m.donor, list);
  }
  const chats: Chat[] = people.map((p) => {
    const messages = grouped.get(p.id) ?? [];
    const unread = messages.some((m) => m.unread);
    return {
      id: p.id,
      name: p.fullName,
      role: 'Registered donor',
      initials: p.fullName
        .split(/\s+/)
        .map((x) => x[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      unread,
      donorUnread: unread,
      messages,
    };
  });
  chats.sort(
    (a, b) => (b.messages.at(-1)?.at ?? 0) - (a.messages.at(-1)?.at ?? 0),
  );
  return {
    id: data.id,
    role: data.role,
    name: data.name,
    paths,
    people: people.map((p) => ({ ...p, photo: images.url(p.photo) })),
    rows: rows.map<Submission>((r) =>
      r.kind === 'money'
        ? {
            ...r,
            proofUri: images.url(r.proofUri),
            proofUnavailable: !!r.proofUri && !images.url(r.proofUri),
          }
        : r,
    ),
    chats,
    children: data.children ?? [],
    supplies: data.supplies ?? [],
    posts: data.posts ?? [],
    seen: { [data.role === 'smc' ? 'staff' : data.id]: data.seen },
  };
}
export type Workspace = NonNullable<Awaited<ReturnType<typeof load>>>;
