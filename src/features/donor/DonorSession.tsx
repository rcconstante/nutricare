import { publishedPosts } from './announcements';
import { createContext, useContext, type ReactNode } from 'react';
import { useData } from '../../data/Data';
import {
  available,
  record,
  replaceProof,
  donorThreads,
} from '../../data/workflow';
import type { Gift } from './model';
function useSession(id: string) {
  const { rows, setRows, supplies, chats, chat, posts } = useData();
  const actions = chat(false, id);
  async function submit(gift: Gift) {
    const item = supplies.find((r) => r.id === gift.requestId);
    if (!item || record(rows, gift, id, item) === rows) return false;
    return (await setRows((old) => record(old, gift, id, item))) !== false;
  }
  return {
    id,
    gifts: rows.filter((r) => r.donorId === id),
    requests: available(supplies, rows, id),
    posts: publishedPosts(posts),
    threads: donorThreads(chats, id),
    submit,
    send: actions.send,
    markRead: actions.read,
    updateProof: (key: string, uri?: string) =>
      setRows((old) => replaceProof(old, id, key, uri)),
  };
}
const Context = createContext<ReturnType<typeof useSession> | null>(null);
export function DonorSession({
  children,
  id,
}: {
  children: ReactNode;
  id: string;
}) {
  const value = useSession(id);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useDonor() {
  const data = useContext(Context);
  if (!data) throw Error('Missing donor session');
  return data;
}
