import { createContext, useState, useContext, type ReactNode } from 'react';
import { requests, appendMessage, type Thread, pesos } from '../donor/model';
import { seedChildren, attention, type Support, type Supply } from './model';
function seedInbox(): Thread[] {
  const now = Date.now();
  return [
    ['Maria Santos', 'MS', 'When can I drop off the formula?'],
    ['Carlo Reyes', 'CR', 'Could you confirm my donation?'],
    ['Jane Cruz', 'JC', 'Thank you for the update.'],
  ].map(([name, initials, body], i) => ({
    id: initials,
    initials,
    name,
    role: 'Registered donor',
    unread: i < 2,
    messages: [{ id: 'first', mine: false, body, at: now - 600000 * (i + 1) }],
  }));
}
const recent: Support[] = [
  {
    id: 'NC-0081',
    donor: 'Maria Santos',
    item: requests[0].name,
    details: pesos(250000) + ' · GCash',
    state: 'Verified',
    money: true,
  },
  {
    id: 'NC-0080',
    donor: 'Carlo Reyes',
    item: requests[1].name,
    details: pesos(100000) + ' · Maya',
    state: 'Pending',
    money: true,
  },
  {
    id: 'NC-0079',
    donor: 'Jane Cruz',
    item: requests[2].name,
    details: '12 packs',
    state: 'Pending',
    money: false,
  },
];
function useWorkspace() {
  const [children, setChildren] = useState(() => seedChildren(new Date()));
  const [selected, select] = useState('NC-014');
  const [supplies, setSupplies] = useState<Supply[]>(() =>
    requests.map((x) => ({
      ...x,
      status: x.partial ? 'Partially fulfilled' : 'Open',
    })),
  );
  const [support, setSupport] = useState(recent);
  const [threads, setThreads] = useState(seedInbox);

  function read(id: string) {
    setThreads((old) =>
      old.map((t) => (t.id === id ? { ...t, unread: false } : t)),
    );
  }
  function send(id: string, body: string) {
    const at = Date.now();
    setThreads((old) => appendMessage(old, id, body, at));
  }
  return {
    children,
    setChildren,
    selected,
    select,
    supplies,
    setSupplies,
    support,
    setSupport,
    threads,
    read,
    send,
    unread: threads.filter((t) => t.unread).length,
    ...attention(children, supplies),
  };
}
const Context = createContext<ReturnType<typeof useWorkspace> | null>(null);
export function StaffSession({ children }: { children: ReactNode }) {
  const value = useWorkspace();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useStaff() {
  const value = useContext(Context);
  if (!value) throw Error('Staff session required');
  return value;
}
