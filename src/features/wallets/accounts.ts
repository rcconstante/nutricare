import { useEffect, useState } from 'react';
import storage from 'expo-sqlite/kv-store';
import { mobileNumber } from '../auth/registration';

export const wallets = ['GCash', 'Maya'] as const;
export type Wallet = (typeof wallets)[number];
export type Account = { name: string; number: string };
const key = (wallet: Wallet) => 'donation-recipient.v1.' + wallet;

export function account(name: string, number: string): Account | null {
  const normalized = mobileNumber(number);
  if (!normalized || !name.trim() || name.trim().length > 80) return null;
  return { name: name.trim(), number: '0' + normalized.slice(3) };
}
export async function saveAccount(wallet: Wallet, value: Account | null) {
  if (value) await storage.setItem(key(wallet), JSON.stringify(value));
  else await storage.removeItem(key(wallet));
}

export function useAccount(wallet: Wallet) {
  const [value, setValue] = useState<Account | null>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    async function load() {
      const raw = await storage.getItem(key(wallet));
      const result = raw === null ? null : JSON.parse(raw);
      const parsed = result && account(result.name, result.number);
      if (raw !== null && !parsed) throw Error('Invalid wallet record');
      if (active) setValue(parsed);
    }
    load().catch(() => {
      if (active) setFailed(true);
    });
    return () => {
      active = false;
    };
  }, [wallet]);
  return { value, failed };
}
