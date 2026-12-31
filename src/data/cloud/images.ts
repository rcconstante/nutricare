import { File } from 'expo-file-system';
import { randomUUID } from 'expo-crypto';
import { client } from './client';

const bucket = () => client().storage.from('nc-private');
export async function upload(
  owner: string,
  kind: 'proof' | 'photo',
  uri?: string,
) {
  if (!uri) return null;
  const file = new File(uri);
  if (!file.exists || file.size > 5242880) throw Error('Invalid file');
  const bytes = await file.arrayBuffer();
  if (bytes.byteLength < 12 || bytes.byteLength > 5242880)
    throw Error('Invalid file');
  const header = new Uint8Array(bytes, 0, 12);
  const ext =
    header[0] === 255 && header[1] === 216
      ? 'jpg'
      : header[0] === 137 && header[1] === 80
        ? 'png'
        : String.fromCharCode(...header.slice(8, 12)) === 'WEBP'
          ? 'webp'
          : null;
  if (!ext) throw Error('Unsupported image');
  const path = owner + '/' + kind + '/' + randomUUID() + '.' + ext;
  const { error } = await bucket().upload(path, bytes, {
    contentType: 'image/' + (ext === 'jpg' ? 'jpeg' : ext),
    upsert: false,
  });
  if (error) throw error;
  return path;
}
export class PrivateImages {
  private cache = new Map<string, { url: string; expires: number }>();
  async resolve(paths: (string | undefined | null)[]) {
    const desired = new Set(paths.filter((p): p is string => !!p));
    for (const [path, value] of this.cache)
      if (!desired.has(path) || value.expires < Date.now())
        this.cache.delete(path);
    const pending = [...desired].filter((path) => !this.cache.has(path));
    if (!pending.length) return;
    // A transient Storage outage should not block access to unrelated records.
    const { data, error } = await bucket()
      .createSignedUrls(pending, 300)
      .catch(() => ({ data: null, error: true }));
    if (error || !data) return;
    for (const row of data)
      if (row.path && row.signedUrl)
        this.cache.set(row.path, {
          url: row.signedUrl,
          expires: Date.now() + 240000,
        });
  }
  url(path?: string) {
    return path ? this.cache.get(path)?.url : undefined;
  }
}
