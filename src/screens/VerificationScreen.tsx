import { usePolicy } from '../features/auth/usePolicy';
import { client } from '../data/cloud/client';
import { useData } from '../data/Data';
import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Alert,
  Text,
  Pressable,
  View,
  TextInput,
  Keyboard,
} from 'react-native';
import {
  CheckIcon,
  EnvelopeIcon,
  ShieldCheckIcon,
} from 'react-native-heroicons/outline';
import { KeyboardAwareScrollView } from '../components/common/KeyboardAwareScrollView';
import { ui as s } from '../theme/ui';
import { COLORS as c } from '../theme/tokens';
import type { Routes } from '../navigation/RootNavigator';
import { acceptsLocalCode } from '../features/auth/registration';
import { usePolicyLink } from './LegalScreen';
export function VerificationScreen({
  route,
  navigation,
}: NativeStackScreenProps<Routes, 'Verify'>) {
  const data = useData();
  const { email } = route.params;
  const [code, setCode] = useState('');
  const [resent, setResent] = useState(false);
  const [verified, setVerified] = useState(!!route.params.confirmed);
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const policy = usePolicyLink();
  const { document: notice, reload } = usePolicy(
    verified ? 'Privacy Policy' : undefined,
  );
  const ready = !!notice && notice !== 'error';
  const valid = verified ? ready && accepted : acceptsLocalCode(code);
  async function proceed() {
    if (data.cloud) {
      if (busy || !valid) return;
      setBusy(true);
      try {
        if (!verified) {
          const { error, data: result } = await client().auth.verifyOtp({
            email,
            token: code,
            type: 'email',
          });
          if (error || !result.session) throw Error();
          setCode('');
          setVerified(true);
        } else {
          const { error } = await client().rpc('nc_enroll');
          if (error || !(await data.start())) throw Error();
        }
      } catch {
        Alert.alert(
          verified ? 'Could not finish setup' : 'Invalid or expired code',
          'Check your connection and try again.',
        );
      } finally {
        setBusy(false);
      }
      return;
    }
    if (!valid) return;
    if (!verified) {
      Keyboard.dismiss();
      setCode('');
      setVerified(true);
      return;
    }
    const id = data.register(route.params);
    if (!id) return navigation.goBack();
    navigation.reset({
      index: 1,
      routes: [
        { name: 'Welcome' },
        { name: 'Workspace', params: { ...route.params, id, role: 'donor' } },
      ],
    });
  }
  return (
    <KeyboardAwareScrollView
      key={String(verified)}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[s.content, { paddingTop: 28, gap: 18 }]}
    >
      <View style={s.icon}>
        <ShieldCheckIcon color={c.primary} size={26} />
      </View>
      {verified ? (
        <>
          <Text style={s.title}>Your privacy matters</Text>
          {!notice ? (
            <Text style={s.body}>Loading privacy notice...</Text>
          ) : notice === 'error' ? (
            <View style={s.tint}>
              <Text accessibilityRole="alert" style={s.body}>
                Could not load the privacy notice. Check your connection.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={reload}
                style={{ paddingVertical: 14 }}
              >
                <Text style={s.accent}>Try again</Text>
              </Pressable>
            </View>
          ) : (
            notice.summary?.map((paragraph, i) => (
              <Text
                key={i}
                style={[s.body, i === notice.summary!.length - 1 && s.tint]}
              >
                {paragraph}
              </Text>
            ))
          )}
          <Text
            accessibilityRole="link"
            onPress={() => policy('Privacy Policy')}
            style={s.accent}
          >
            Read the complete privacy notice
          </Text>
          <Text
            accessibilityRole="link"
            onPress={() => policy('Terms and Conditions')}
            style={s.accent}
          >
            Read the Terms and Conditions
          </Text>
          <Pressable
            accessibilityRole="checkbox"
            disabled={!ready}
            accessibilityState={{ checked: accepted, disabled: !ready }}
            onPress={() => setAccepted(!accepted)}
            style={s.row}
          >
            <View
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: c.primary,
                backgroundColor: accepted ? c.primary : 'white',
              }}
            >
              {accepted && <CheckIcon size={22} color="white" />}
            </View>
            <Text style={[s.body, { flex: 1 }]}>
              I have read the Privacy Policy and agree to the Terms and
              Conditions.
            </Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text style={s.accent}>Email verification</Text>
          <Text style={s.title}>Check your email</Text>
          <Text style={s.body}>
            Enter the six-digit code for your email address.
          </Text>
          <View style={[s.card, s.row]}>
            <EnvelopeIcon color={c.primary} size={22} />
            <Text style={[s.heading, { flex: 1 }]}>
              {email[0] + '•••@' + email.split('@')[1]}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.goBack()}
            >
              <Text style={s.accent}>Edit</Text>
            </Pressable>
          </View>
          <TextInput
            placeholder="000000"
            accessibilityLabel="Six-digit code"
            value={code}
            onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            inputMode="numeric"
            autoComplete="off"
            style={[
              s.field,
              { fontSize: 24, textAlign: 'center', letterSpacing: 8 },
            ]}
          />
          <Text style={s.small} accessibilityLiveRegion="polite">
            {data.cloud
              ? resent
                ? 'Another code was requested.'
                : 'Use the latest code sent to your email.'
              : 'Local preview only. Enter any six digits.'}
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={async () => {
              if (data.cloud) {
                setBusy(true);
                try {
                  const { error } = await client().auth.resend({
                    type: 'signup',
                    email,
                  });
                  if (error) throw error;
                } catch {
                  Alert.alert(
                    'Could not resend',
                    'Wait a minute and try again.',
                  );
                  return;
                } finally {
                  setBusy(false);
                }
              }
              setCode('');
              setResent(true);
            }}
          >
            <Text style={s.accent}>Resend code</Text>
          </Pressable>
        </>
      )}
      <Pressable
        accessibilityRole="button"
        disabled={!valid || busy}
        style={[s.button, !valid && { opacity: 0.45 }]}
        onPress={proceed}
      >
        <Text style={s.white}>
          {verified ? 'Continue to my account' : 'Verify email'}
        </Text>
      </Pressable>
    </KeyboardAwareScrollView>
  );
}
