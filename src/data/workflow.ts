import { methods, type Gift, type Thread } from '../features/donor/model.ts';
import type { Supply, Support } from '../features/smc/model';
export type Submission = Gift & {
  revision: number;
  proofUnavailable?: boolean;
  donorId: string;
  item: string;
  unit: string;
  state: Support['state'];
};
export type Post = {
  id: string;
  title: string;
  body: string;
  updated: number;
  published: boolean;
};
export type Person = {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  photo?: string;
  note: string;
};
export function pledged(rows: Submission[], id: string, except?: string) {
  return rows.reduce(
    (n, r) =>
      n +
      (r.requestId === id && r.kind === 'items' && r.donorId !== except
        ? r.quantity
        : 0),
    0,
  );
}
export function available(
  supplies: Supply[],
  rows: Submission[],
  donorId: string,
) {
  return supplies
    .filter((r) => r.status !== 'Closed')
    .map((r) => ({
      ...r,
      partial: r.status === 'Partially fulfilled',
      reserved: r.reserved ?? pledged(rows, r.id, donorId),
    }));
}
export function record(
  rows: Submission[],
  gift: Gift,
  donorId: string,
  item: Supply,
) {
  if (
    item.status === 'Closed' ||
    item.id !== gift.requestId ||
    rows.some((r) => r.id === gift.id)
  )
    return rows;
  if (
    gift.kind === 'items' &&
    (!Number.isSafeInteger(gift.quantity) ||
      gift.quantity < 1 ||
      gift.quantity + (item.reserved ?? 0) + pledged(rows, item.id) >
        item.quantity)
  )
    return rows;
  if (
    gift.kind === 'money' &&
    (!Number.isSafeInteger(gift.centavos) ||
      gift.centavos < 1 ||
      gift.centavos > 99_999_999_999 ||
      !methods.includes(gift.method))
  )
    return rows;
  const entry: Submission = {
    ...gift,
    revision: 0,
    donorId,
    state: 'Pending',
    item: item.name,
    unit: item.unit,
  };
  return [entry, ...rows];
}
export function replaceProof(
  rows: Submission[],
  owner: string,
  id: string,
  proofUri?: string,
): Submission[] {
  return rows.map((r) =>
    r.id === id &&
    r.donorId === owner &&
    r.kind === 'money' &&
    r.state !== 'Verified'
      ? {
          ...r,
          revision: r.revision + 1,
          proofUri,
          state: proofUri ? 'Pending' : r.state,
        }
      : r,
  );
}
export type Chat = Thread & { donorUnread: boolean };
export function donorThreads(chats: Chat[], id: string): Thread[] {
  return chats
    .filter((t) => t.id === id)
    .map((t) => ({
      ...t,
      name: 'Donation Coordination Team',
      initials: 'DC',
      role: 'SMC staff',
      unread: t.donorUnread,
      messages: t.messages.map((m) => ({ ...m, mine: !m.mine })),
    }));
}
export function deliver(
  chats: Chat[],
  id: string,
  body: string,
  staff: boolean,
  at: number,
) {
  const t = chats.find((r) => r.id === id);
  if (!t || !body.trim()) return chats;
  return [
    {
      ...t,
      unread: !staff,
      donorUnread: staff,
      messages: [
        ...t.messages,
        { id: String(t.messages.length), at, body: body.trim(), mine: staff },
      ],
    },
    ...chats.filter((r) => r !== t),
  ];
}
export function publish(posts: Post[], post: Post) {
  if (!post.title.trim() || !post.body.trim()) return posts;
  return [
    { ...post, title: post.title.trim(), body: post.body.trim() },
    ...posts.filter((p) => p.id !== post.id),
  ];
}

export function reviewDonation(
  rows: Submission[],
  id: string,
  state: Support['state'],
): Submission[] {
  return rows.map((r) => {
    if (
      r.id !== id ||
      r.state === 'Verified' ||
      r.state === 'Received' ||
      r.state === state ||
      state === 'Pending' ||
      (state === 'Verified' && r.kind !== 'money') ||
      (state === 'Received' && r.kind !== 'items')
    )
      return r;
    return { ...r, revision: r.revision + 1, state };
  });
}
