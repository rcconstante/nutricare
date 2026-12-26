import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Text, Pressable, View, TextInput, Keyboard } from 'react-native';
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
  const { email } = route.params;
  const [code, setCode] = useState('');
  const [resent, setResent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const policy = usePolicyLink();
  const valid = verified ? accepted : acceptsLocalCode(code);
  function proceed() {
    if (!valid) return;
    if (!verified) {
      Keyboard.dismiss();
      setCode('');
      setVerified(true);
      return;
    }
    navigation.reset({
      index: 1,
      routes: [
        { name: 'Welcome' },
        { name: 'Workspace', params: { ...route.params, role: 'donor' } },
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
          <Text style={s.body}>
            NutriCare uses your name, email and mobile number for your account.
            Your donation records and messages help coordinate support for the
            Children’s Home.
          </Text>
          <Text style={s.body}>
            Account credentials and one-time codes are checked on this device.
            Other donors cannot view your profile through the app.
          </Text>
          <Text style={[s.body, s.tint]}>
            Children’s health information is confidential. Only authorized
            personnel may handle it. Never include it in donations or messages.
          </Text>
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
            accessibilityState={{ checked: accepted }}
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
            {resent ? 'Code entry reset. ' : ''}No email is sent in this
            preview. Enter any six digits to continue. Do not use a real
            security code.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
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
        disabled={!valid}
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
