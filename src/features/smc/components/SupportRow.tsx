import { View, Text, Pressable } from 'react-native';
import {
  BanknotesIcon,
  CubeIcon,
  CheckCircleIcon,
  ClockIcon,
} from 'react-native-heroicons/outline';
import { ui as s } from '../../../theme/ui';
import type { Support } from '../model';
export function SupportRow({
  item,
  onPress,
}: {
  item: Support;
  onPress: () => void;
}) {
  const Icon = item.money ? BanknotesIcon : CubeIcon;
  const done = ['Verified', 'Received'].includes(item.state);
  const Status = done ? CheckCircleIcon : ClockIcon;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[s.card, s.row]}
    >
      <View style={[s.icon, { backgroundColor: '#DEF8ED' }]}>
        <Icon size={23} color="#107451" />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={s.heading}>{item.item}</Text>
        <Text style={s.small}>
          {item.donor} · {item.details}
        </Text>
        <Text style={s.accent}>{item.state}</Text>
      </View>
      <Status size={21} color={done ? '#107451' : '#A05808'} />
    </Pressable>
  );
}
