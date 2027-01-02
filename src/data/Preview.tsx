import { useState, useRef } from 'react';
import { requests } from '../features/donor/model';
import { seedChildren, type Supply } from '../features/smc/model';
import { demoAccounts } from '../features/auth/demoAccounts';
import {
  deliver,
  type Chat,
  type Person,
  type Post,
  type Submission,
} from './workflow';
const initial: Person[] = ['Maria Santos', 'Carlo Reyes', 'Jane Cruz'].map(
  (fullName, i) => ({
    id: ['MS', 'CR', 'JC'][i],
    email: ['donor', 'carlo', 'jane'][i] + '@example.com',
    phone: '',
    fullName,
    note: '',
  }),
);
function thread(p: Person, i = -1): Chat {
  const body =
    [
      'When can I drop off the formula?',
      'Could you confirm my donation?',
      'Thank you for the update.',
    ][i] ?? 'Welcome! Send us a message to coordinate your donation.';
  return {
    id: p.id,
    name: p.fullName,
    initials: p.fullName
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase(),
    role: 'Registered donor',
    unread: i === 0 || i === 1,
    donorUnread: i < 0,
    messages: [
      { id: 'first', mine: i < 0, body, at: Date.now() - 600000 * (i + 1) },
    ],
  };
}
function seed(): Submission[] {
  return requests.map((r, i) => ({
    id: 'NC-00' + (81 - i),
    revision: 0,
    createdAt: Date.now() - 3600000 * (i + 1),
    donorId: initial[i].id,
    item: r.name,
    unit: r.unit,
    requestId: r.id,
    state: i === 0 ? 'Verified' : 'Pending',
    ...(i === 2
      ? { kind: 'items', quantity: 12 }
      : {
          kind: 'money',
          centavos: i ? 100000 : 250000,
          method: i ? 'Maya' : 'GCash',
          recipient: { name: 'Example Foundation', number: '09000000000' },
        }),
  }));
}
export function usePreviewData() {
  const [people, setPeople] = useState(initial);
  const [posts, setPosts] = useState<Post[]>([]);
  const [rows, setRows] = useState(seed);
  const [chats, setChats] = useState(() => initial.map(thread));
  const [children, setChildren] = useState(() => seedChildren(new Date()));
  const [supplies, setSupplies] = useState<Supply[]>(() =>
    requests.map((x) => ({
      ...x,
      status: x.partial ? 'Partially fulfilled' : 'Open',
    })),
  );
  const [remember, setRemember] = useState('');
  const [seen, setSeen] = useState<Record<string, string[]>>({});
  // Disposable preview credentials only. Never serialize passwords or put them in navigation params.
  const credentials = useRef(
    new Map([['MS', String(demoAccounts[1].password)]]),
  );
  const pending = useRef('');
  const find = (email: string) =>
    people.find((p) => p.email.toLowerCase() === email.trim().toLowerCase());
  const taken = (email: string) =>
    !!find(email) || email.trim().toLowerCase() === demoAccounts[0].email;
  function register(data: Omit<Person, 'id' | 'note'>) {
    if (taken(data.email) || !pending.current) return;
    const person = { ...data, id: 'donor-' + Date.now(), note: '' };
    credentials.current.set(person.id, pending.current);
    pending.current = '';
    setPeople((old) => [person, ...old]);
    setChats((old) => [thread(person), ...old]);
    return person.id;
  }
  function update(person: Person) {
    setPeople((old) => old.map((p) => (p.id === person.id ? person : p)));
    setChats((old) =>
      old.map((t) =>
        t.id === person.id
          ? { ...t, name: person.fullName, initials: thread(person).initials }
          : t,
      ),
    );
  }
  function chat(staff: boolean, owner?: string) {
    return {
      read: (id: string) => {
        if (staff || owner === id)
          setChats((old) =>
            old.map((t) =>
              t.id === id
                ? { ...t, [staff ? 'unread' : 'donorUnread']: false }
                : t,
            ),
          );
      },
      send: (id: string, body: string) => {
        const at = Date.now();
        if (staff || owner === id)
          setChats((old) => deliver(old, id, body, staff, at));
      },
    };
  }
  return {
    cloud: false as const,
    people,
    update,
    find,
    taken,
    register,
    remember,
    setRemember,
    seen,
    setSeen,
    stage: (value: string) => {
      pending.current = value;
    },
    matches: (email: string, value: string) =>
      credentials.current.get(find(email)?.id ?? '') === value,
    changePassword: (id: string, password: string) =>
      credentials.current.set(id, password),
    posts,
    setPosts,
    rows,
    setRows,
    chats,
    chat,
    children,
    setChildren,
    supplies,
    setSupplies,
  };
}
