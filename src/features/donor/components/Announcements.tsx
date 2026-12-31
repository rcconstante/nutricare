import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ChevronRightIcon } from 'react-native-heroicons/outline';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Post } from '../../../data/workflow';
import { COLORS, font } from '../../../theme/tokens';
import { useDonor } from '../DonorSession';
import { announcementPreview } from '../announcements';

const date = (updated: number) =>
  new Date(updated).toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
type Open = { open: (id: string) => void };

function PostCard({ post, open }: Open & { post: Post }) {
  const preview = announcementPreview(post.body);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Read the full announcement"
      onPress={() => open(post.id)}
      style={({ pressed }) => [s.card, pressed && s.pressed]}
    >
      <View style={s.row}>
        <Text style={s.date}>{date(post.updated)}</Text>
        <ChevronRightIcon size={17} color={COLORS.primary} />
      </View>
      <Text style={s.title}>{post.title}</Text>
      <Text style={s.text}>{preview.text}</Text>
      {preview.more && <Text style={s.link}>See more</Text>}
    </Pressable>
  );
}
export function LatestAnnouncements({ open, all }: Open & { all: () => void }) {
  const { posts } = useDonor();
  if (!posts.length) return null;
  return (
    <View style={s.section}>
      <View style={s.row}>
        <Text accessibilityRole="header" style={s.heading}>
          Announcements
        </Text>
        {posts.length > 1 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View all announcements"
            hitSlop={10}
            onPress={all}
          >
            <Text style={s.link}>View all</Text>
          </Pressable>
        )}
      </View>
      <PostCard post={posts[0]} open={open} />
    </View>
  );
}
export function AnnouncementList({ open }: Open) {
  const { posts } = useDonor();
  const { bottom } = useSafeAreaInsets();
  return (
    <FlatList
      data={posts}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <PostCard post={item} open={open} />}
      contentContainerStyle={[s.container, { paddingBottom: bottom + 22 }]}
      ListEmptyComponent={<Text style={s.text}>No announcements yet.</Text>}
    />
  );
}
export function AnnouncementDetail({ id }: { id: string }) {
  const { posts } = useDonor();
  const post = posts.find((item) => item.id === id);
  const { bottom } = useSafeAreaInsets();
  return (
    <ScrollView
      contentContainerStyle={[s.container, { paddingBottom: bottom + 28 }]}
    >
      {post ? (
        <>
          <Text style={s.date}>{date(post.updated)}</Text>
          <Text accessibilityRole="header" style={s.fullTitle}>
            {post.title}
          </Text>
          <Text selectable style={s.fullBody}>
            {post.body}
          </Text>
        </>
      ) : (
        <Text style={s.text}>This announcement is no longer available.</Text>
      )}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  section: { marginTop: 22, gap: 12 },
  container: {
    padding: 20,
    maxWidth: 600,
    alignSelf: 'center',
    width: '100%',
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  heading: {
    ...font('bold'),
    fontSize: 19,
    letterSpacing: -0.45,
    color: COLORS.ink,
  },
  date: {
    ...font('medium'),
    fontSize: 12,
    color: COLORS.primary,
    flexShrink: 1,
  },
  card: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 19,
    padding: 16,
    gap: 8,
  },
  pressed: { backgroundColor: '#F0F6FF' },
  title: {
    ...font('semiBold'),
    fontSize: 17,
    lineHeight: 23,
    color: COLORS.ink,
    letterSpacing: -0.35,
  },
  text: { ...font(), fontSize: 14, lineHeight: 21, color: COLORS.inkMuted },
  link: { ...font('semiBold'), fontSize: 14, color: COLORS.primary },
  fullTitle: {
    ...font('bold'),
    fontSize: 26,
    lineHeight: 33,
    letterSpacing: -0.6,
    color: COLORS.ink,
  },
  fullBody: { ...font(), fontSize: 16, lineHeight: 26, color: COLORS.ink },
});
