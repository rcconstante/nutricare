import { preview } from '../../../data/cloud/client';
import type { Account } from '../../wallets/accounts';
import QRCode from 'react-native-qrcode-svg';
import { View, Text } from 'react-native';
import { COLORS } from '../../../theme/tokens';
import { ui } from '../../../theme/ui';
import { pesos, type Method } from '../model';

export function DonationReference({
  recipient,
  reference,
  method,
  centavos,
}: {
  recipient?: Account | null;
  reference: string;
  method: Method;
  centavos: number;
}) {
  return (
    <View style={{ alignItems: 'center', gap: 10 }}>
      <Text style={ui.heading}>
        {method} · {pesos(centavos)}
      </Text>
      {recipient ? (
        <View style={[ui.tint, { width: '100%', gap: 4 }]}>
          <Text style={ui.accent}>{method} receiving account</Text>
          <Text style={ui.heading}>{recipient.name}</Text>
          <Text selectable style={ui.body}>
            {recipient.number}
          </Text>
          <Text style={ui.small}>
            {preview
              ? 'For preview only. Do not transfer funds.'
              : 'Verify the recipient with staff before transferring.'}
          </Text>
        </View>
      ) : (
        <Text style={ui.body}>
          Record an external bank transfer only. Confirm instructions with
          staff.
        </Text>
      )}
      <View
        accessible
        accessibilityLabel={'Donation reference ' + reference}
        style={ui.card}
      >
        <QRCode
          value={'NutriCare reference ' + reference}
          size={160}
          color={COLORS.ink}
        />
      </View>
      <Text selectable style={ui.accent}>
        {reference}
      </Text>
      <Text style={[ui.body, { textAlign: 'center' }]}>
        This code identifies your pledge. It cannot transfer money.
      </Text>
    </View>
  );
}
