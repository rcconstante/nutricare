import { client, preview, write } from '../../data/cloud/client';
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
export async function saveAccount(
  wallet: Wallet,
  value: Account | null,
  previous: Account | null,
) {
  if (!preview) return write('wallet', wallet, value, previous);
  if (value) await storage.setItem(key(wallet), JSON.stringify(value));
  else await storage.removeItem(key(wallet));
}

export async function loadAccount(wallet: Wallet): Promise<Account | null> {
  let raw: unknown;
  if (!preview) {
    const { data, error } = await client().rpc('nc_wallet', { wallet });
    if (error) throw error;
    raw = data;
  } else {
    const item = await storage.getItem(key(wallet));
    raw = item === null ? null : JSON.parse(item);
  }
  if (raw === null) return null;
  if (
    typeof raw === 'object' &&
    'name' in raw &&
    'number' in raw &&
    typeof raw.name === 'string' &&
    typeof raw.number === 'string'
  ) {
    const value = account(raw.name, raw.number);
    if (value) return value;
  }
  throw Error('Invalid wallet record');
}

export function useAccount(wallet: Wallet) {
  const [value, setValue] = useState<Account | null>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    loadAccount(wallet)
      .then((value) => {
        if (active) setValue(value);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [wallet]);
  return { value, failed };
}
