import { useAccount, type Wallet } from '../../wallets/accounts';
import QRCode from 'react-native-qrcode-svg';
import { View, Text } from 'react-native';
import { COLORS } from '../../../theme/tokens';
import { ui } from '../../../theme/ui';
import { pesos, type Method } from '../model';

export function DonationReference({
  reference,
  method,
  centavos,
}: {
  reference: string;
  method: Method;
  centavos: number;
}) {
  return (
    <View style={{ alignItems: 'center', gap: 10 }}>
      <Text style={ui.heading}>
        {method} · {pesos(centavos)}
      </Text>
      {method !== 'Bank transfer' && <Recipient key={method} wallet={method} />}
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

function Recipient({ wallet }: { wallet: Wallet }) {
  const { value, failed } = useAccount(wallet);
  return (
    <View style={[ui.tint, { width: '100%', gap: 4 }]}>
      <Text style={ui.accent}>{wallet} receiving account</Text>
      {value ? (
        <>
          <Text style={ui.heading}>{value.name}</Text>
          <Text selectable style={ui.body}>
            {value.number}
          </Text>
          <Text style={ui.small}>For preview only. Do not transfer funds.</Text>
        </>
      ) : (
        <Text style={ui.body}>
          {failed
            ? 'Account unavailable. Contact staff.'
            : value === undefined
              ? 'Loading...'
              : 'No account listed. Message staff for details.'}
        </Text>
      )}
    </View>
  );
}
