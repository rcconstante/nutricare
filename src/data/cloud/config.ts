export function configuration(dev: boolean, url?: string, key?: string) {
  const endpoint = url?.trim();
  const publishable = key?.trim();
  if (dev && !endpoint && !publishable) return { mode: 'preview' } as const;
  if (
    !endpoint ||
    !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(endpoint) ||
    !publishable ||
    !/^sb_publishable_[\w-]+$/.test(publishable)
  )
    return { mode: 'blocked' } as const;
  return { mode: 'connected', url: endpoint, key: publishable } as const;
}
