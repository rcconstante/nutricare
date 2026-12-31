import { useIsFocused } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  View,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import {
  PaperAirplaneIcon,
  LockClosedIcon,
} from 'react-native-heroicons/outline';
import { clock, type Message } from '../donor/model';
import { ui as s } from '../../theme/ui';
import { COLORS as c } from '../../theme/tokens';
export function Conversation({
  thread,
  send,
  markRead,
}: {
  markRead: (id: string) => void;
  thread?: import('../donor/model').Thread;
  send: (id: string, text: string) => void | Promise<boolean>;
}) {
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState('');
  const focused = useIsFocused();
  const lastRead = useRef('');
  useEffect(() => {
    if (!focused || !thread?.unread) return;
    const key = thread.id + ':' + thread.messages.at(-1)?.id;
    if (lastRead.current === key) return;
    lastRead.current = key;
    markRead(thread.id);
  }, [focused, thread, markRead]);
  const ref = useRef<FlatList<Message>>(null);
  const insets = useSafeAreaInsets(),
    height = useHeaderHeight();
  const bottom = () => ref.current?.scrollToEnd({ animated: false });
  if (!thread) return <Text>Conversation unavailable.</Text>;
  return (
    <KeyboardAvoidingView
      style={[s.page, { paddingBottom: Math.max(10, insets.bottom) }]}
      keyboardVerticalOffset={height}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={{ paddingHorizontal: 18, paddingBottom: 10, gap: 4 }}>
        <Text style={s.heading}>{thread.name}</Text>
        <Text style={s.small}>{thread.role}</Text>
      </View>
      <View style={[s.row, s.tint, { marginHorizontal: 16 }]}>
        <LockClosedIcon color={c.primary} size={17} />
        <Text style={[s.small, { flex: 1 }]}>
          Keep children’s names and health details out of messages.
        </Text>
      </View>
      <FlatList
        ref={ref}
        style={{ flex: 1 }}
        data={thread.messages}
        keyboardShouldPersistTaps="handled"
        onLayout={bottom}
        onContentSizeChange={bottom}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item, index }) => {
          const day = new Date(item.at).toDateString();
          const showDay =
            !index ||
            day !== new Date(thread.messages[index - 1].at).toDateString();
          return (
            <View style={{ gap: 10 }}>
              {showDay && (
                <Text style={[s.small, { textAlign: 'center' }]}>
                  {day === new Date().toDateString() ? 'Today' : day}
                </Text>
              )}
              <View
                style={{
                  alignSelf: item.mine ? 'flex-end' : 'flex-start',
                  maxWidth: '83%',
                  backgroundColor: item.mine ? c.primary : '#EAF1FC',
                  borderRadius: 19,
                  borderBottomLeftRadius: item.mine ? 19 : 5,
                  borderBottomRightRadius: item.mine ? 5 : 19,
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  gap: 4,
                }}
              >
                <Text
                  selectable
                  style={[
                    s.body,
                    { fontSize: 15, color: item.mine ? 'white' : c.ink },
                  ]}
                >
                  {item.body}
                </Text>
                <Text
                  style={[
                    s.small,
                    {
                      fontSize: 10,
                      color: item.mine ? '#D7E7FF' : c.inkMuted,
                      alignSelf: 'flex-end',
                    },
                  ]}
                >
                  {clock(item.at)}
                </Text>
              </View>
            </View>
          );
        }}
      />
      <View
        style={[
          s.row,
          s.divider,
          { paddingHorizontal: 14, alignItems: 'flex-end' },
        ]}
      >
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          maxLength={2000}
          accessibilityLabel="Write a message"
          placeholder="Write a message…"
          placeholderTextColor={c.inkMuted}
          style={[
            s.field,
            {
              flex: 1,
              maxHeight: 120,
              minHeight: 46,
              borderRadius: 23,
              paddingVertical: 12,
              backgroundColor: 'white',
            },
          ]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          disabled={busy || !text.trim()}
          onPress={async () => {
            setBusy(true);
            if ((await send(thread.id, text)) !== false)
              setText((old) => (old === text ? '' : old));
            setBusy(false);
          }}
          style={({ pressed }) => [
            s.icon,
            {
              backgroundColor: c.primary,
              borderRadius: 22,
              opacity: !text.trim() ? 0.4 : pressed ? 0.7 : 1,
            },
          ]}
        >
          <PaperAirplaneIcon size={21} color="white" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
