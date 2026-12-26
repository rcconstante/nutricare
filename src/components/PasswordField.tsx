import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { EyeIcon, EyeSlashIcon } from 'react-native-heroicons/outline';
import { COLORS, font } from '../theme/tokens';

type Props = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
};
export function PasswordField({ label, value, onChangeText }: Props) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeSlashIcon : EyeIcon;
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.field}>
        <TextInput
          accessibilityLabel={label}
          style={styles.input}
          autoCapitalize="none"
          autoComplete="off"
          importantForAutofill="no"
          autoCorrect={false}
          secureTextEntry={!visible}
          value={value}
          onChangeText={onChangeText}
          maxLength={128}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            (visible ? 'Hide ' : 'Show ') + label.toLowerCase()
          }
          onPress={() => setVisible((v) => !v)}
          style={styles.toggle}
        >
          <Icon size={21} color={COLORS.inkMuted} />
        </Pressable>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { gap: 8 },
  label: { ...font('medium'), fontSize: 14, color: COLORS.ink },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderColor: COLORS.border,
    borderWidth: 1,
    backgroundColor: 'white',
  },
  input: {
    flex: 1,
    paddingLeft: 15,
    minHeight: 52,
    color: COLORS.ink,
    fontSize: 16,
  },
  toggle: {
    height: 48,
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
