import { reviewDonation } from '../../data/workflow';
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react';
import { useData } from '../../data/Data';
import { pesos } from '../donor/model';
import { attention, isoDate, type Support } from './model';
function useWorkspace() {
  const {
    children,
    setChildren,
    supplies,
    setSupplies,
    people,
    rows,
    setRows,
    chats,
    chat,
  } = useData();
  const [selected, select] = useState(children[0]?.id ?? '');
  const [day, setDay] = useState(() => isoDate(new Date()));
  useEffect(() => {
    const t = setInterval(() => setDay(isoDate(new Date())), 30000);
    return () => clearInterval(t);
  }, []);
  const support: Support[] = rows.map((r) => ({
    id: r.id,
    revision: r.revision,
    requestId: r.requestId,
    donorId: r.donorId,
    donor: people.find((p) => p.id === r.donorId)?.fullName ?? 'Donor',
    item: r.item,
    state: r.state,
    money: r.kind === 'money',
    wallet: r.kind === 'money' && r.method !== 'Bank transfer',
    recipient: r.kind === 'money' ? r.recipient : undefined,
    proofUnavailable: r.proofUnavailable,
    proofUri: r.kind === 'money' ? r.proofUri : undefined,
    details:
      r.kind === 'money'
        ? pesos(r.centavos) + ' / ' + r.method
        : r.quantity + ' ' + r.unit,
  }));
  function review(id: string, state: Support['state']) {
    return setRows((old) => reviewDonation(old, id, state));
  }
  return {
    children,
    setChildren,
    selected,
    select,
    supplies,
    setSupplies,
    support,
    review,
    threads: chats,
    ...chat(true),
    unread: chats.filter((t) => t.unread).length,
    ...attention(children, supplies, new Date(day + 'T12:00:00')),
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
