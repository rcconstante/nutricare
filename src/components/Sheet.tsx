import type { ReactNode } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  KeyboardAvoidingView,
  ScrollView,
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ui as s } from '../theme/ui';
export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent visible animationType="slide" onRequestClose={close}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{
          flex: 1,
          backgroundColor: '#10244470',
          justifyContent: 'flex-end',
          paddingTop: insets.top + 20,
        }}
      >
        <Pressable
          accessibilityLabel="Dismiss"
          style={StyleSheet.absoluteFill}
          onPress={close}
        />
        <View
          style={{
            maxHeight: '100%',
            borderTopLeftRadius: 26,
            borderTopRightRadius: 26,
            overflow: 'hidden',
            backgroundColor: 'white',
          }}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              s.content,
              { paddingTop: 22, paddingBottom: insets.bottom + 22 },
            ]}
          >
            <View style={s.row}>
              <Text
                accessibilityRole="header"
                style={[s.heading, { fontSize: 20, flex: 1 }]}
              >
                {title}
              </Text>
              <Pressable
                accessibilityRole="button"
                hitSlop={10}
                onPress={close}
              >
                <Text style={s.accent}>Close</Text>
              </Pressable>
            </View>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
