import { PledgeRecipient } from '../../../components/PledgeRecipient';
import { useState } from 'react';
import { Image, ScrollView, Text, Alert } from 'react-native';
import { Sheet } from '../../../components/Sheet';
import { ui as s } from '../../../theme/ui';
import { useStaff } from '../StaffSession';
import type { Support } from '../model';
import { SupportRow } from '../components/SupportRow';
import { Action } from '../components/Controls';
export function HistoryScreen() {
  const { support, review } = useStaff();
  const [selected, show] = useState<Support>();
  const latest = support.find((row) => row.id === selected?.id);
  const item = latest?.revision === selected?.revision ? latest : selected;
  function confirm(state: Support['state']) {
    if (!item) return;
    Alert.alert(
      'Update donation status',
      state === 'Verified'
        ? 'Have you independently matched this reference and amount to the transaction record?'
        : state === 'Received'
          ? 'Have you received and counted these supplies?'
          : 'Flag this donation for review?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            const fresh = support.find((r) => r.id === item.id);
            if (
              !fresh ||
              fresh.state !== item.state ||
              fresh.revision !== item.revision
            ) {
              show(undefined);
              Alert.alert(
                'Donation changed',
                'Review the latest details before confirming.',
              );
              return;
            }
            if ((await review(item.id, state)) === false) return;
            show(undefined);
          },
        },
      ],
    );
  }
  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Text style={s.title}>Support history</Text>
      {!support.length && <Text style={s.body}>No donations yet.</Text>}
      {support.map((row) => (
        <SupportRow key={row.id} item={row} onPress={() => show(row)} />
      ))}
      {item && (
        <Sheet title={item.item} close={() => show(undefined)}>
          <Text style={s.heading}>{item.donor}</Text>
          <Text style={s.body}>
            {item.details} · {item.id}
          </Text>
          <Text style={s.accent}>{item.state}</Text>
          {item.wallet && <PledgeRecipient recipient={item.recipient} />}
          {item.proofUnavailable && (
            <Text style={s.body}>
              The attached receipt is temporarily unavailable. Wait for it to
              load before verifying.
            </Text>
          )}
          {item.proofUri && (
            <Image
              accessibilityLabel="Proof of transfer"
              resizeMode="contain"
              source={{ uri: item.proofUri }}
              style={{ height: 350, width: '100%' }}
            />
          )}
          {item.money && (
            <Text style={s.body}>
              Verify the transfer against the receiving account before
              confirming. A screenshot alone does not establish payment.
            </Text>
          )}
          {!item.proofUnavailable &&
            (item.state === 'Pending' || item.state === 'Needs review') && (
              <Action
                label={item.money ? 'Verify transfer' : 'Confirm delivery'}
                onPress={() => confirm(item.money ? 'Verified' : 'Received')}
              />
            )}
          {item.state === 'Pending' && (
            <Action
              secondary
              label="Flag for review"
              onPress={() => confirm('Needs review')}
            />
          )}
        </Sheet>
      )}
    </ScrollView>
  );
}
