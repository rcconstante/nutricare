import {
  View,
  Text,
  Pressable,
  TextInput,
  type TextInputProps,
} from 'react-native';
import { ui as s } from '../../../theme/ui';
import { COLORS as c } from '../../../theme/tokens';
export function Action({
  label,
  onPress,
  secondary = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        s.button,
        secondary && s.tint,
        { opacity: pressed ? 0.65 : 1, flexGrow: 1 },
      ]}
      onPress={onPress}
    >
      <Text style={secondary ? s.accent : s.white}>{label}</Text>
    </Pressable>
  );
}
export function Input({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.small}>{label}</Text>
      <TextInput
        maxLength={240}
        accessibilityLabel={label}
        placeholderTextColor={c.textMuted}
        style={[
          s.field,
          props.multiline && { minHeight: 86, textAlignVertical: 'top' },
        ]}
        {...props}
      />
    </View>
  );
}
export function Choices<T extends string>({
  items,
  value,
  select,
}: {
  items: readonly T[];
  value: string;
  select: (v: T) => void;
}) {
  return (
    <View style={[s.row, { flexWrap: 'wrap', gap: 6 }]}>
      {items.map((label) => (
        <Pressable
          key={label}
          accessibilityRole="radio"
          accessibilityState={{ checked: value === label }}
          onPress={() => select(label)}
          style={[
            s.tint,
            { paddingHorizontal: 11, borderRadius: 22 },
            value === label && { backgroundColor: c.primary },
          ]}
        >
          <Text style={[s.accent, value === label && { color: 'white' }]}>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
