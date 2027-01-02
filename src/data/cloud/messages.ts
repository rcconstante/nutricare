import type { SupabaseClient } from '@supabase/supabase-js';

// Read markers are monotonic in SQL. A late response must not drop a newer marker.
export function createReadQueue(
  send: (key: string, id: string) => Promise<void>,
) {
  const pending = new Map<string, string>();
  let flushing = false;
  async function flush() {
    if (flushing) return;
    flushing = true;

    try {
      for (const [key, id] of [...pending]) {
        if (pending.get(key) !== id) continue;
        try {
          await send(key, id);
          if (pending.get(key) === id) pending.delete(key);
        } catch {
          // Keep it for the next foreground refresh, even if the thread closes.
        }
      }
    } finally {
      flushing = false;
    }
  }
  return {
    mark(key: string, id: string) {
      pending.set(key, id);
    },
    clear() {
      pending.clear();
    },
    flush,
  };
}

export function watchMessages(
  db: SupabaseClient,
  id: string,
  role: 'smc' | 'donor',
  refresh: () => void,
) {
  const topic = role === 'smc' ? 'nc:staff' : 'nc:donor:' + id;
  const channel = db.channel(topic, { config: { private: true } });
  let open = true;
  channel
    .on('broadcast', { event: 'refresh' }, () => {
      if (open) refresh();
    })
    .subscribe((status) => {
      if (open && status === 'SUBSCRIBED') refresh();
    });
  return () => {
    open = false;
    void db.removeChannel(channel).catch(() => {
      /* Disconnected socket */
    });
  };
}
