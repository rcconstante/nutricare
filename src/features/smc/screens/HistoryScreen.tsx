import { useState } from 'react';
import { ScrollView, Text, Alert } from 'react-native';
import { Sheet } from '../../../components/Sheet';
import { ui as s } from '../../../theme/ui';
import { useStaff } from '../StaffSession';
import type { Support } from '../model';
import { SupportRow } from '../components/SupportRow';
import { Action } from '../components/Controls';
export function HistoryScreen() {
  const { support, setSupport } = useStaff();
  const [item, show] = useState<Support>();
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
          onPress: () => {
            setSupport((old) =>
              old.map((row) => (row.id === item.id ? { ...row, state } : row)),
            );
            show(undefined);
          },
        },
      ],
    );
  }
  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Text style={s.title}>Support history</Text>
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
          {item.money && (
            <Text style={s.body}>
              Verify the transfer against the receiving account before
              confirming. A screenshot alone does not establish payment.
            </Text>
          )}
          {(item.state === 'Pending' || item.state === 'Needs review') && (
            <Action
              label={item.money ? 'Verify transfer' : 'Confirm delivery'}
              onPress={() => confirm(item.money ? 'Verified' : 'Received')}
            />
          )}
          {item.state !== 'Needs review' && (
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
