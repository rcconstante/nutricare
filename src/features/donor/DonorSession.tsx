import { createContext, useContext, useState, type ReactNode } from 'react';
import { appendMessage, seedThreads, type Gift, type Thread } from './model';

type Session = {
  gifts: Gift[];
  updateProof: (id: string, uri?: string) => void;
  submit: (gift: Gift) => void;
  threads: Thread[];
  markRead: (id: string) => void;
  send: (id: string, text: string) => void;
};
const SessionContext = createContext<Session | null>(null);
export function useDonor() {
  const session = useContext(SessionContext);
  if (!session) throw Error('Donor session required');
  return session;
}
// Keep all preview data scoped to the authenticated workspace, never module globals.
export function DonorSession({ children }: { children: ReactNode }) {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [threads, setThreads] = useState(() => seedThreads(Date.now()));
  function submit(gift: Gift) {
    setGifts((old) =>
      old.some((g) => g.id === gift.id) ? old : [gift, ...old],
    );
  }
  function updateProof(id: string, proofUri?: string) {
    setGifts((prev) =>
      prev.map((g) =>
        g.kind === 'money' && g.id === id ? { ...g, proofUri } : g,
      ),
    );
  }
  function markRead(id: string) {
    setThreads((old) =>
      old.map((t) => (t.id === id ? { ...t, unread: false } : t)),
    );
  }
  function send(id: string, text: string) {
    const now = Date.now();
    setThreads((old) => appendMessage(old, id, text, now));
  }
  return (
    <SessionContext.Provider
      value={{ gifts, updateProof, submit, threads, send, markRead }}
    >
      {children}
    </SessionContext.Provider>
  );
}
