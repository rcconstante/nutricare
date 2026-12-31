import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Cog6ToothIcon } from 'react-native-heroicons/outline';
import { Sheet } from '../../../components/Sheet';
import { ui as s } from '../../../theme/ui';
import { COLORS } from '../../../theme/tokens';
import {
  account,
  saveAccount,
  useAccount,
  wallets,
  type Wallet,
  type Account,
} from '../../wallets/accounts';
import { Action, Input, Choices } from './Controls';

export function DonationSettings() {
  const [visible, show] = useState(false);
  const [wallet, select] = useState<Wallet>('GCash');
  const close = () => show(false);
  return (
    <>
      <Pressable
        accessibilityLabel="Donation settings"
        accessibilityRole="button"
        hitSlop={6}
        onPress={() => show(true)}
        style={{ padding: 6 }}
      >
        <Cog6ToothIcon size={24} color={COLORS.ink} />
      </Pressable>
      {visible && (
        <Sheet title="Donation accounts" close={close}>
          <Text style={s.body}>
            Set the receiving account shown to donors. Confirm the recipient
            before saving.
          </Text>
          <Choices items={wallets} value={wallet} select={select} />
          <Editor key={wallet} wallet={wallet} close={close} />
        </Sheet>
      )}
    </>
  );
}

function Editor({ wallet, close }: { wallet: Wallet; close: () => void }) {
  const { value, failed } = useAccount(wallet);
  const [name, setName] = useState<string>();
  const [number, setNumber] = useState<string>();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  if (failed)
    return (
      <Text style={s.body}>
        Unable to load this account. Close settings and try again.
      </Text>
    );
  if (value === undefined)
    return <Text style={s.body}>Loading account...</Text>;
  const currentName = name ?? value?.name ?? '';
  const currentNumber = number ?? value?.number ?? '';
  function confirm(next: Account | null) {
    Alert.alert(
      next ? 'Save ' + wallet + ' account?' : 'Remove ' + wallet + ' account?',
      next
        ? 'Donors will see ' +
            next.name +
            ' (' +
            next.number +
            '). Check both details before saving.'
        : 'Donors will no longer see these details.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: next ? 'Save' : 'Remove',
          style: next ? 'default' : 'destructive',
          onPress: async () => {
            setSaving(true);
            try {
              await saveAccount(wallet, next, value ?? null);
              close();
            } catch {
              setSaving(false);
              setError(
                'Could not save. Reopen settings to check the latest account before retrying.',
              );
            }
          },
        },
      ],
    );
  }
  return (
    <View style={{ gap: 14 }}>
      <Input
        label="Account name"
        value={currentName}
        placeholder="Registered account name"
        maxLength={80}
        onChangeText={setName}
      />
      <Input
        label={wallet + ' mobile number'}
        value={currentNumber}
        placeholder="09XX XXX XXXX"
        keyboardType="phone-pad"
        maxLength={20}
        onChangeText={setNumber}
      />
      {!!error && (
        <Text
          accessibilityRole="alert"
          style={[s.small, { color: COLORS.danger }]}
        >
          {error}
        </Text>
      )}
      {saving ? (
        <Text style={s.body}>Saving...</Text>
      ) : (
        <>
          <Action
            label={'Save ' + wallet + ' account'}
            onPress={() => {
              const next = account(currentName, currentNumber);
              if (!next)
                return setError(
                  'Enter an account name and a Philippine mobile number.',
                );
              confirm(next);
            }}
          />
          {value && (
            <Action
              secondary
              label="Remove account"
              onPress={() => confirm(null)}
            />
          )}
        </>
      )}
    </View>
  );
}
