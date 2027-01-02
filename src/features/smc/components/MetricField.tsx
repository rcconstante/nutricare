import { Pressable, Text, TextInput, View, StyleSheet } from 'react-native';
import { MinusIcon, PlusIcon } from 'react-native-heroicons/outline';
import { COLORS as c } from '../../../theme/tokens';
import { ui as s } from '../../../theme/ui';
import {
  metrics,
  metricInput,
  adjustMetric,
  type Metric,
} from '../measurements';

export function MetricField({
  metric,
  value,
  change,
}: {
  metric: Metric;
  value: string;
  change: (v: string) => void;
}) {
  const { label, unit } = metrics[metric];
  function control(direction: -1 | 1) {
    const next = adjustMetric(metric, value, direction);
    const Icon = direction === 1 ? PlusIcon : MinusIcon;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          (direction === 1 ? 'Increase ' : 'Decrease ') + label.toLowerCase()
        }
        disabled={next === null}
        onPress={() => {
          if (next !== null) change(next);
        }}
        style={({ pressed }) => [
          styles.step,
          { opacity: next === null ? 0.35 : pressed ? 0.6 : 1 },
        ]}
      >
        <Icon size={19} color={c.primary} strokeWidth={2.2} />
      </Pressable>
    );
  }
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.small}>
        {label}
        {metric === 'age' ? ' (0\u201317)' : ''}
      </Text>
      <View style={[s.row, s.field, styles.frame]}>
        {control(-1)}
        <TextInput
          value={value}
          placeholder={metric === 'age' ? '0-17' : '0.00'}
          placeholderTextColor={c.textMuted}
          accessibilityLabel={label + ' (' + unit + ')'}
          keyboardType={metric === 'age' ? 'number-pad' : 'decimal-pad'}
          onChangeText={(raw) => {
            const next = metricInput(metric, raw);
            if (next !== null) change(next);
          }}
          style={[s.heading, styles.input]}
        />
        <Text style={s.body}>{unit}</Text>
        {control(1)}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  frame: { padding: 4, gap: 8, backgroundColor: 'white' },
  step: {
    width: 44,
    height: 44,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#edf4ff',
  },
  input: {
    flex: 1,
    minWidth: 0,
    width: 0,
    textAlign: 'center',
    paddingVertical: 10,
    minHeight: 44,
  },
});
