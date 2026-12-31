import type { Post } from '../../data/workflow';

export function publishedPosts(posts: Post[]) {
  return posts.filter((p) => p.published).sort((a, b) => b.updated - a.updated);
}

export function announcementPreview(body: string) {
  const compact = body.trim().replace(/\s+/g, ' ');
  const chars = Array.from(compact);
  if (chars.length <= 150 && body.trim().split(/\r?\n/).length <= 3)
    return { text: compact, more: false };
  const excerpt = chars.slice(0, 150).join('');
  const at = excerpt.lastIndexOf(' ');
  const cut = chars.length > 150 && at > 110 ? excerpt.slice(0, at) : excerpt;
  return { text: cut.trimEnd() + (chars.length > 150 ? '…' : ''), more: true };
}
