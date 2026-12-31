import { ScrollView, Text, View, Pressable } from 'react-native';
import { clock } from '../donor/model';
import { ui as s } from '../../theme/ui';
import { COLORS as c } from '../../theme/tokens';
export function Inbox({
  threads,
  open,
  subtitle,
}: {
  threads: import('../donor/model').Thread[];
  open: (id: string) => void;
  subtitle: string;
}) {
  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Text style={s.title}>Inbox</Text>
      <Text style={s.body}>{subtitle}</Text>
      {!threads.length && <Text style={s.body}>No conversations yet.</Text>}
      <View style={[s.card, { paddingVertical: 0, gap: 0 }]}>
        {threads.map((thread, i) => {
          const last = thread.messages[thread.messages.length - 1];
          const date = new Date(last?.at ?? 0);
          const today = date.toDateString() === new Date().toDateString();
          const tint =
            thread.id === 'sister'
              ? '#7542B0'
              : thread.id === 'receipts'
                ? '#097056'
                : c.primary;
          return (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                open(thread.id);
              }}
              key={thread.id}
              style={({ pressed }) => [
                s.row,
                i > 0 && s.divider,
                { paddingVertical: 18, opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <View
                style={[
                  s.icon,
                  { borderRadius: 22, backgroundColor: tint + '15' },
                ]}
              >
                <Text style={[s.accent, { color: tint }]}>
                  {thread.initials}
                </Text>
              </View>
              <View style={{ flex: 1, gap: 5 }}>
                <View style={s.row}>
                  <Text style={[s.heading, { flex: 1, fontSize: 15 }]}>
                    {thread.name}
                  </Text>
                  <Text style={[s.small, { fontSize: 10 }]}>
                    {!last
                      ? ''
                      : today
                        ? clock(last.at)
                        : date.toLocaleDateString('en-PH', {
                            day: 'numeric',
                            month: 'short',
                          })}
                  </Text>
                </View>
                <View style={s.row}>
                  <Text
                    numberOfLines={1}
                    style={[
                      s.body,
                      { flex: 1, fontSize: 13 },
                      thread.unread && { color: c.ink },
                    ]}
                  >
                    {last?.mine ? 'You: ' : ''}
                    {last?.body ?? 'Start a conversation'}
                  </Text>
                  {thread.unread && (
                    <View
                      accessibilityLabel="1 unread message"
                      style={{
                        borderRadius: 10,
                        width: 20,
                        height: 20,
                        backgroundColor: c.primary,
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={[s.white, { fontSize: 11 }]}>1</Text>
                    </View>
                  )}
                </View>
                <Text style={[s.small, { fontSize: 11, color: tint }]}>
                  {thread.role}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}
