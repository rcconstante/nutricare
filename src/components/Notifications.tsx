import { useData } from '../data/Data';
import { useState, type Dispatch, type SetStateAction } from 'react';
import { Pressable, View, Text } from 'react-native';
import { BellIcon, ChevronRightIcon } from 'react-native-heroicons/outline';
import { Sheet } from './Sheet';
import { ui as s } from '../theme/ui';
import { COLORS } from '../theme/tokens';
export type Notice = {
  id: string;
  title: string;
  body: string;
  open: () => void;
};
export function useNoticeState(id = 'staff') {
  const data = useData();
  const setSeen: Dispatch<SetStateAction<string[]>> = (action) =>
    data.setSeen((old) => ({
      ...old,
      [id]: typeof action === 'function' ? action(old[id] ?? []) : action,
    }));
  return { seen: data.seen[id] ?? [], setSeen };
}
export function Notifications({
  items,
  seen,
  setSeen,
}: {
  items: Notice[];
  seen: string[];
  setSeen: Dispatch<SetStateAction<string[]>>;
}) {
  const [visible, setVisible] = useState(false);
  const unread = items.filter((n) => !seen.includes(n.id)).length;
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={'Notifications, ' + unread + ' unread'}
        onPress={() => setVisible(true)}
        style={{
          width: 46,
          height: 46,
          marginRight: 10,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <BellIcon color={COLORS.ink} size={24} />
        {unread > 0 && (
          <View
            style={{
              position: 'absolute',
              top: 7,
              right: 10,
              width: 10,
              height: 10,
              borderRadius: 5,
              backgroundColor: '#DF3556',
              borderWidth: 1.5,
              borderColor: 'white',
            }}
          />
        )}
      </Pressable>
      {visible && (
        <Sheet title="Notifications" close={() => setVisible(false)}>
          {unread > 0 && (
            <Pressable
              accessibilityRole="button"
              onPress={() => setSeen(items.map((n) => n.id))}
            >
              <Text style={s.accent}>Mark all as read</Text>
            </Pressable>
          )}
          {!items.length && <Text style={s.body}>You’re all caught up.</Text>}
          {items.map((item) => (
            <Pressable
              accessibilityRole="button"
              key={item.id}
              style={[s.card, s.row, !seen.includes(item.id) && s.tint]}
              onPress={() => {
                setSeen((prev) => [...new Set([...prev, item.id])]);
                setVisible(false);
                item.open();
              }}
            >
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.heading}>{item.title}</Text>
                <Text style={s.body}>{item.body}</Text>
              </View>
              <ChevronRightIcon size={18} color={COLORS.inkMuted} />
            </Pressable>
          ))}
        </Sheet>
      )}
    </>
  );
}
