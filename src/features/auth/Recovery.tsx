import { client, disconnect } from '../../data/cloud/client';
import { useState } from 'react';
import { Text } from 'react-native';
import { useData } from '../../data/Data';
import { Sheet } from '../../components/Sheet';
import { PasswordField } from '../../components/PasswordField';
import { isValidEmail, isStrongPassword } from '../../components/validation';
import { ui } from '../../theme/ui';
import { Action, Input } from '../smc/components/Controls';
import { acceptsLocalCode } from './registration';
export function Recovery({
  initial,
  close,
  done,
}: {
  initial: string;
  close: () => void;
  done: (email: string) => void;
}) {
  const data = useData();
  const [email, setEmail] = useState(initial);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, fail] = useState('');
  const [busy, setBusy] = useState(false);
  async function request() {
    if (busy) return;
    if (!isValidEmail(email.trim())) return fail('Enter a valid email.');
    setBusy(true);
    try {
      const { error } = await client().auth.resetPasswordForEmail(email.trim());
      if (error) throw error;
      fail('If this address is registered, check your email for a code.');
    } catch {
      fail('Unable to request a code. Try again later.');
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    if (busy) return;
    if (!acceptsLocalCode(code)) return fail('Enter six digits.');
    if (!isStrongPassword(password) || password !== repeat)
      return fail(
        'Use matching passwords with at least eight characters, letters and numbers.',
      );
    if (data.cloud) {
      setBusy(true);
      try {
        const { error, data: result } = await client().auth.verifyOtp({
          type: 'recovery',
          token: code,
          email: email.trim(),
        });
        if (error || !result.session) throw Error();
        const change = await client().auth.updateUser({ password });
        if (change.error) throw change.error;
        done(email.trim());
      } catch {
        fail('Reset failed. Check your code or request another one.');
      } finally {
        disconnect();
        setBusy(false);
      }
      return;
    }
    const person = data.find(email);
    if (!person) return fail('Enter a registered donor email.');
    data.changePassword(person.id, password);
    done(person.email);
  }
  return (
    <Sheet title="Reset password" close={close}>
      <Input
        label="Email address"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      {data.cloud ? (
        <Action label="Email reset code" onPress={request} />
      ) : (
        <Text style={ui.small}>
          Local preview only. Use any six digits and a fictional password.
        </Text>
      )}
      <Input
        label="Email code"
        keyboardType="number-pad"
        value={code}
        maxLength={6}
        onChangeText={(v) => setCode(v.replace(/\D/g, ''))}
      />
      <PasswordField
        label="New password"
        value={password}
        onChangeText={setPassword}
      />
      <PasswordField
        label="Confirm password"
        value={repeat}
        onChangeText={setRepeat}
      />
      {!!error && (
        <Text accessibilityRole="alert" style={ui.body}>
          {error}
        </Text>
      )}
      <Action label="Reset password" onPress={save} />
    </Sheet>
  );
}
