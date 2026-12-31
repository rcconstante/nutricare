import { useData } from '../../../data/Data';
import { useDonor } from '../DonorSession';
import { mobileNumber } from '../../auth/registration';
import { PasswordField } from '../../../components/PasswordField';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import { KeyboardAwareScrollView } from '../../../components/common/KeyboardAwareScrollView';
import { isValidEmail, isStrongPassword } from '../../../components/validation';
import { COLORS, font } from '../../../theme/tokens';
import type { Profile, EditMode } from '../DonorNavigator';

export function AccountEditor({
  profile,
  mode,
  save,
}: {
  profile: Profile;
  mode: EditMode;
  save: (next: Profile) => void;
}) {
  const data = useData();
  const { id } = useDonor();
  const height = useHeaderHeight();
  const [name, setName] = useState(profile.fullName);
  const [phone, setPhone] = useState(profile.phone);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const passwordMode = mode === 'Change password';
  async function submit() {
    if (mode === 'Edit profile') {
      if (!name.trim() || name.trim().length > 120)
        return setError('Enter your full name, up to 120 characters.');
      if (phone.trim() && !mobileNumber(phone))
        return setError('Check your contact number or leave it blank.');
      save({
        ...profile,
        fullName: name.trim().replace(/\s+/g, ' '),
        phone: mobileNumber(phone) ?? '',
      });
    } else if (mode === 'Change email') {
      if (!isValidEmail(email)) return setError('Enter a valid email address.');
      if (email.trim().toLowerCase() === profile.email.toLowerCase())
        return setError('Enter a different email address.');
      if (!data.cloud && data.taken(email))
        return setError('Email already in use.');
      save({ ...profile, email: email.trim() });
    } else {
      if (!isStrongPassword(password))
        return setError(
          'Use at least 8 characters including letters and numbers.',
        );
      if (password !== confirm) return setError('Passwords do not match.');
      setPassword('');
      setConfirm('');
      setError('');
      if (data.cloud) {
        if (!(await data.changePassword(id, password))) return;
      } else data.changePassword(id, password);
      save(profile);
    }
  }
  function field(
    label: string,
    value: string,
    update: (value: string) => void,
    kind: 'name' | 'phone' | 'email',
  ) {
    return (
      <View style={s.field}>
        <Text style={s.label}>{label}</Text>
        <TextInput
          accessibilityLabel={label}
          style={s.input}
          value={value}
          onChangeText={(text) => {
            update(text);
            setError('');
          }}

          autoComplete="off"
          importantForAutofill="no"
          autoCapitalize={kind === 'name' ? 'words' : 'none'}
          autoCorrect={false}
          keyboardType={
            kind === 'email'
              ? 'email-address'
              : kind === 'phone'
                ? 'phone-pad'
                : 'default'
          }
          maxLength={kind === 'phone' ? 24 : 128}
        />
      </View>
    );
  }
  return (
    <KeyboardAwareScrollView
      keyboardVerticalOffset={height}
      contentContainerStyle={s.page}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={s.description}>
        {passwordMode
          ? 'Use at least 8 characters, including letters and numbers.'
          : data.cloud
            ? 'Save changes to your donor account.'
            : 'Changes apply to this session only.'}
      </Text>
      {mode === 'Edit profile' ? (
        <>
          {field('Full name', name, setName, 'name')}
          {field('Contact number (optional)', phone, setPhone, 'phone')}
        </>
      ) : mode === 'Change email' ? (
        <>
          <Text style={s.label}>Current email · {profile.email}</Text>
          {field('New email address', email, setEmail, 'email')}
        </>
      ) : (
        <>
          <PasswordField
            label="New password"
            value={password}
            onChangeText={(v) => {
              setPassword(v);
              setError('');
            }}
          />
          <PasswordField
            label="Confirm password"
            value={confirm}
            onChangeText={(v) => {
              setConfirm(v);
              setError('');
            }}
          />
        </>
      )}
      {error ? (
        <Text accessibilityRole="alert" style={s.error}>
          {error}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        style={({ pressed }) => [s.button, pressed && { opacity: 0.7 }]}
        onPress={submit}
      >
        <Text style={s.action}>
          {passwordMode ? 'Change password' : 'Save changes'}
        </Text>
      </Pressable>
    </KeyboardAwareScrollView>
  );
}
const s = StyleSheet.create({
  page: {
    padding: 22,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
    gap: 20,
    paddingBottom: 54,
  },
  field: { gap: 8 },
  description: {
    ...font(),
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.inkMuted,
  },
  label: { ...font('medium'), fontSize: 14, color: COLORS.ink },
  input: {
    ...font(),
    color: COLORS.ink,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    minHeight: 52,
    fontSize: 16,
    paddingHorizontal: 15,
  },
  error: { ...font(), color: COLORS.danger },
  button: {
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.primary,
    borderRadius: 15,
  },
  action: { ...font('semiBold'), color: 'white', fontSize: 16 },
});
