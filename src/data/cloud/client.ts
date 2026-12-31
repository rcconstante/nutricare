import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

import { configuration } from './config';
const config = configuration(
  __DEV__,
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);
export const preview = config.mode === 'preview';

// Sessions are intentionally memory-only. Reopening the app requires sign-in.
function makeClient() {
  if (config.mode !== 'connected') return null;
  return createClient(config.url, config.key, {
    auth: {
      persistSession: false,
      detectSessionInUrl: false,
      autoRefreshToken: true,
    },
  });
}
let instance = makeClient();
export const ready = !!instance;
export function client() {
  if (!instance) throw Error('Supabase configuration required');
  return instance;
}
export function disconnect() {
  const old = instance;
  instance = makeClient();
  if (old)
    void old.auth
      .signOut({ scope: 'local' })
      .catch(() => {})
      .finally(() => old.auth.stopAutoRefresh());
}
export async function write(
  op: string,
  k: string,
  v: unknown,
  previous?: unknown,
) {
  const { error } = await client().rpc('nc_write', {
    op,
    k,
    v: v ?? null,
    previous: previous ?? null,
  });
  if (error) throw error;
}
