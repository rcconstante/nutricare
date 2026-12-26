import { openDatabaseAsync } from 'expo-sqlite';

// Reserved for non-sensitive local cache data. No connection during preview.
export function openLocalCache() {
  return openDatabaseAsync('nutricare-cache.db');
}
