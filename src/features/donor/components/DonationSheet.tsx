import { randomUUID } from 'expo-crypto';
import { loadAccount, useAccount, type Account } from '../../wallets/accounts';
import { Proof } from './Proof';
import { PaymentMethods } from './PaymentMethods';
import { DonationInput } from './DonationInput';
import { DonationReference } from './DonationReference';
import { type ComponentRef, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Keyboard,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CubeIcon,
  BanknotesIcon,
  XMarkIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
} from 'react-native-heroicons/outline';
import { COLORS as c } from '../../../theme/tokens';
import { useDonor } from '../DonorSession';
import { parseValue, pesos, remaining, type Method, type Need } from '../model';
import { ui as s } from '../../../theme/ui';

export function DonationSheet({
  need,
  close,
}: {
  need: Need;
  close: () => void;
}) {
  const { gifts, submit, requests } = useDonor();
  const active = requests.find((r) => r.id === need.id);
  const changed =
    !active || active.name !== need.name || active.unit !== need.unit;
  const [recipient, setRecipient] = useState<Account>();

  const [proof, setProof] = useState<string>();
  const [money, setMoney] = useState(false);
  const [input, setInput] = useState('');
  const [step, setStep] = useState<'amount' | 'review' | 'reference' | 'done'>(
    'amount',
  );
  const [method, setMethod] = useState<Method>('GCash');
  const gcash = useAccount('GCash'),
    maya = useAccount('Maya');
  const wallet = method === 'GCash' ? gcash : method === 'Maya' ? maya : null;
  const blocked = money && wallet && !wallet.value;
  const [failure, fail] = useState('');
  const [reference] = useState(
    () => 'NC-' + randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase(),
  );
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  function goBack() {
    if (saving) return;
    if (step === 'reference') setStep('review');
    else if (step === 'review') setStep('amount');
    else close();
  }
  const insets = useSafeAreaInsets();
  const lock = useRef(false);
  const [saving, setSaving] = useState(false);
  const max = active ? remaining(active, gifts) : 0;
  const value = parseValue(input, money, max);
  const titles = {
    amount: need.name,
    review: money ? 'Choose payment method' : 'Review your pledge',
    reference: 'Donation reference',
    done: 'Pledge recorded',
  };
  const actions = {
    amount: 'Continue',
    review: money ? 'Show QR code' : 'Confirm item pledge',
    reference: 'Save pledge',
    done: 'Done',
  };
  const disabled =
    saving ||
    (step !== 'done' &&
      (changed || !value || (step !== 'amount' && !!blocked)));
  const error = money
    ? 'Enter a positive amount in whole pesos.'
    : 'Enter a whole number from 1 to ' + max + '.';
  async function advance(createdAt: number) {
    Keyboard.dismiss();
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (step === 'done') return close();
    if (disabled) return;
    if (step === 'amount') return setStep('review');
    if (step === 'review' && money) {
      if (method !== 'Bank transfer') {
        setSaving(true);
        try {
          const current = await loadAccount(method);
          if (!current) {
            fail(
              'Account unavailable. Please choose a different payment method.',
            );
            return;
          }
          if (
            recipient &&
            (recipient.name !== current.name ||
              recipient.number !== current.number)
          )
            setProof(undefined);
          setRecipient(current);
        } catch {
          fail('Could not check the receiving account. Please try again.');
          return;
        } finally {
          setSaving(false);
        }
      }
      fail('');
      setStep('reference');
      return;
    }
    if (lock.current) return;
    lock.current = true;
    setSaving(true);

    const base = { id: reference, createdAt, requestId: need.id };
    const saved = await submit(
      money
        ? {
            ...base,
            kind: 'money',
            centavos: value,
            method,
            proofUri: proof,
            recipient: method === 'Bank transfer' ? undefined : recipient,
          }
        : { ...base, kind: 'items', quantity: value },
    );
    setSaving(false);
    if (!saved) {
      lock.current = false;
      fail(
        'Could not confirm this pledge. Check History and the latest request and recipient before retrying.',
      );
      return;
    }
    setStep('done');
  }
  return (
    <Modal visible transparent animationType="slide" onRequestClose={goBack}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{
          flex: 1,
          justifyContent: 'flex-end',
          backgroundColor: '#08193280',
          paddingTop: insets.top + 16,
        }}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          disabled={saving}
          onPress={close}
          accessibilityLabel="Dismiss"
        />
        <View
          style={{
            backgroundColor: 'white',
            borderTopRightRadius: 26,
            borderTopLeftRadius: 26,
            maxHeight: '100%',
            overflow: 'hidden',
          }}
        >
          <ScrollView
            ref={scroll}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={[
              s.content,
              { padding: 22, paddingBottom: Math.max(22, insets.bottom) },
            ]}
          >
            <View style={s.row}>
              {(step === 'review' || step === 'reference') && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Back"
                  hitSlop={10}
                  onPress={goBack}
                >
                  <ArrowLeftIcon size={22} color={c.ink} />
                </Pressable>
              )}
              <Text style={[s.heading, { flex: 1, fontSize: 19 }]}>
                {titles[step]}
              </Text>
              <Pressable
                accessibilityRole="button"
                hitSlop={10}
                accessibilityLabel="Close"
                disabled={saving}
                onPress={close}
              >
                <XMarkIcon size={24} color={c.inkMuted} />
              </Pressable>
            </View>
            {step === 'amount' ? (
              <>
                <View style={[s.row, { alignItems: 'stretch' }]}>
                  {[false, true].map((isMoney) => {
                    const Icon = isMoney ? BanknotesIcon : CubeIcon;
                    return (
                      <Pressable
                        key={String(isMoney)}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: money === isMoney }}
                        style={[
                          s.card,
                          { flex: 1, gap: 8, padding: 13 },
                          money === isMoney && s.active,
                        ]}
                        onPress={() => {
                          if (isMoney !== money) {
                            setInput('');
                            setMoney(isMoney);
                            setProof(undefined);
                          }
                        }}
                      >
                        <Icon size={25} color={c.primary} />
                        <Text style={s.heading}>
                          {isMoney ? 'Give money' : 'Give supplies'}
                        </Text>
                        <Text style={s.small}>
                          {isMoney ? 'Record a pledge' : 'Pledge items'}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                <Text style={s.body}>
                  {money
                    ? 'Donation amount (₱)'
                    : 'Quantity · ' + max + ' ' + need.unit + ' needed'}
                </Text>
                <DonationInput
                  key={String(money)}
                  money={money}
                  value={input}
                  update={(next) => {
                    if (next !== input) setProof(undefined);
                    setInput(next);
                  }}
                />
                {!!input && !value && (
                  <Text
                    accessibilityRole="alert"
                    style={[s.small, { color: c.danger }]}
                  >
                    {error}
                  </Text>
                )}
              </>
            ) : step === 'review' ? (
              <>
                <Text style={s.body}>{need.name}</Text>
                {money && (
                  <PaymentMethods
                    method={method}
                    setMethod={(next) => {
                      if (saving) return;
                      fail('');
                      if (next !== method) {
                        setProof(undefined);
                        setRecipient(undefined);
                      }
                      setMethod(next);
                    }}
                  />
                )}
                {blocked && (
                  <Text style={s.body}>
                    {wallet.failed
                      ? 'Unable to load account.'
                      : wallet.value === undefined
                        ? 'Loading account...'
                        : 'No ' +
                          method +
                          ' account listed. Choose another method or message staff.'}
                  </Text>
                )}
                <View
                  style={[s.tint, s.row, { justifyContent: 'space-between' }]}
                >
                  <Text style={s.body}>Total donation</Text>
                  <Text style={s.heading}>
                    {money ? pesos(value) : value + ' ' + need.unit}
                  </Text>
                </View>
              </>
            ) : step === 'reference' ? (
              <>
                <DonationReference
                  recipient={method === 'Bank transfer' ? null : recipient}
                  reference={reference}
                  method={method}
                  centavos={value}
                />
                <Proof uri={proof} change={setProof} />
              </>
            ) : (
              <View style={[s.tint, s.row]}>
                <CheckCircleIcon size={28} color={c.primary} />
                <Text style={[s.body, { flex: 1 }]}>
                  Your pledge is saved in History. No funds or supplies have
                  been transferred.
                </Text>
              </View>
            )}
            {changed && step !== 'done' && (
              <Text style={{ color: c.danger }}>
                This request changed or closed. Reopen it to review the latest
                details.
              </Text>
            )}
            {!!failure && (
              <Text accessibilityRole="alert" style={{ color: c.danger }}>
                {failure}
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              disabled={disabled}
              style={({ pressed }) => [
                s.button,
                {
                  opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
                },
              ]}
              onPress={() => advance(Date.now())}
            >
              <Text style={s.white}>
                {saving ? 'Saving...' : actions[step]}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
