import { Text, View, TextInput } from 'react-native';
import { COLORS } from '../../../theme/tokens';
import { formatEntry } from '../model';
import { ui } from '../../../theme/ui';

type Props = { money: boolean; value: string; update: (value: string) => void };
export function DonationInput({ money, value, update }: Props) {
  return (
    <View style={[ui.row, ui.field, { paddingVertical: 0 }]}>
      {money && <Text style={ui.heading}>₱</Text>}
      <TextInput
        accessibilityLabel={money ? 'Amount in pesos' : 'Quantity'}
        placeholderTextColor={COLORS.textMuted}
        style={{ flex: 1, minHeight: 50, fontSize: 17, color: COLORS.ink }}
        placeholder={money ? '1,000' : '10'}
        value={value}
        onChangeText={(next) => {
          const formatted = formatEntry(next, money);
          if (formatted !== null) update(formatted);
        }}
        keyboardType="number-pad"
        inputMode="numeric"
        autoCorrect={false}
        returnKeyType="done"
      />
    </View>
  );
}
