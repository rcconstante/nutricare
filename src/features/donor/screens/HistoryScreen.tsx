import { PledgeRecipient } from '../../../components/PledgeRecipient';
import { Proof } from '../components/Proof';
import { ScrollView, View, Text } from 'react-native';
import {
  CubeIcon,
  BanknotesIcon,
  ClockIcon,
} from 'react-native-heroicons/outline';
import { COLORS } from '../../../theme/tokens';
import { useDonor } from '../DonorSession';
import { pesos } from '../model';
import { ui as s } from '../../../theme/ui';
export function HistoryScreen() {
  const { gifts, updateProof } = useDonor();
  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Text style={s.title}>Donation history</Text>
      {!gifts.length ? (
        <View style={s.card}>
          <ClockIcon color={COLORS.primary} size={28} />
          <Text style={s.heading}>No donations yet</Text>
          <Text style={s.body}>
            Choose a need in Request to record a donation here.
          </Text>
        </View>
      ) : null}
      {gifts.map((gift) => {
        const item = gift;
        const Icon = gift.kind === 'money' ? BanknotesIcon : CubeIcon;
        return (
          <View key={gift.id} style={s.card}>
            <View style={s.row}>
              <View style={s.icon}>
                <Icon color={COLORS.primary} size={23} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.heading}>{gift.item}</Text>
                <Text style={s.accent}>
                  {gift.kind === 'money'
                    ? pesos(gift.centavos) + ' · ' + gift.method
                    : gift.quantity + ' ' + item.unit}
                </Text>
              </View>
            </View>
            {gift.kind === 'money' && (
              <Text selectable style={s.small}>
                Reference - {gift.id}
              </Text>
            )}
            {gift.kind === 'money' && gift.method !== 'Bank transfer' && (
              <PledgeRecipient recipient={gift.recipient} />
            )}
            {gift.proofUnavailable && (
              <Text style={s.body}>
                Your receipt is attached but temporarily unavailable.
              </Text>
            )}
            {gift.kind === 'money' &&
              !gift.proofUnavailable &&
              (gift.state !== 'Verified' || gift.proofUri) && (
                <Proof
                  uri={gift.proofUri}
                  change={
                    gift.state === 'Verified'
                      ? undefined
                      : (uri) => updateProof(gift.id, uri)
                  }
                />
              )}
            <Text style={s.small}>
              {new Date(gift.createdAt).toLocaleString('en-PH')}
            </Text>
            <Text style={[s.divider, s.body]}>
              {gift.state !== 'Pending'
                ? gift.state
                : gift.kind === 'money'
                  ? 'Pending manual verification'
                  : 'Awaiting staff confirmation'}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );
}
