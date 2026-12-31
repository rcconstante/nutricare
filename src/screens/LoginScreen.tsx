import { Recovery } from '../features/auth/Recovery';
import { useData } from '../data/Data';
import { usePolicyLink } from './LegalScreen';
import { useRef, useState } from 'react';
import {
  Image,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  ArrowLeftIcon,
  EyeIcon,
  EyeSlashIcon,
  CheckIcon,
} from 'react-native-heroicons/outline';
import { isValidEmail } from '../components/validation';
import { COLORS, font } from '../theme/tokens';
import { AuthBackdrop } from '../components/AuthBackdrop';
import {
  KeyboardAwareScrollView,
  type KeyboardAwareScrollViewRef,
} from '../components/common/KeyboardAwareScrollView';
import { FieldError, ShakeableField } from '../components/common/FieldError';
import { useFormFocus } from '../components/common/useFormFocus';

import {
  demoAccounts,
  matchDemo,
  type DemoRole,
} from '../features/auth/demoAccounts';

type LoginScreenProps = {
  onContinue: (
    role: DemoRole,
    email: string,
    password: string,
  ) => Promise<void>;
  onBack: () => void;
  onSwitchToCreateAccount: () => void;
};

export function LoginScreen({
  onContinue,
  onBack,
  onSwitchToCreateAccount,
}: LoginScreenProps) {
  const [recover, reset] = useState(false);
  const openPolicy = usePolicyLink();
  const insets = useSafeAreaInsets();
  const data = useData();
  const [email, setEmail] = useState(data.remember);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const scrollRef = useRef<KeyboardAwareScrollViewRef>(null);
  const formOffsetYRef = useRef(0);
  const loginForm = useFormFocus<'email' | 'password'>();
  const selected = data.cloud
    ? undefined
    : matchDemo(email, password)?.role === 'smc'
      ? demoAccounts[0]
      : data.matches(email, password)
        ? demoAccounts[1]
        : undefined;
  function autofill(account: (typeof demoAccounts)[number]) {
    Keyboard.dismiss();
    loginForm.clearAll();
    setShowPassword(false);
    setEmail(
      account.role === 'donor'
        ? data.people.find((p) => p.id === 'MS')!.email
        : account.email,
    );
    setPassword(account.password);
  }
  const [busy, setBusy] = useState(false);
  const handleLogin = async () => {
    if (busy) return;
    const fieldErrors: Partial<Record<'email' | 'password', string>> = {};
    if (!email.trim()) {
      fieldErrors.email = 'Please enter your email address.';
    } else if (!isValidEmail(email)) {
      fieldErrors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      fieldErrors.password = 'Please enter your password.';
    }

    if (!data.cloud && !selected && password) {
      fieldErrors.password = 'Email or password is incorrect.';
    }
    if (
      loginForm.reportErrors(fieldErrors, ['email', 'password'], {
        scrollTo: (y) => scrollRef.current?.scrollTo(y),
        containerOffsetY: formOffsetYRef.current,
      })
    ) {
      return;
    }

    data.setRemember(rememberMe ? email.trim() : '');
    setBusy(true);
    try {
      await onContinue(selected?.role ?? 'donor', email.trim(), password);
    } catch {
      loginForm.reportErrors(
        {
          password:
            'Unable to sign in. Check your credentials, verified email and connection.',
        },
        ['password'],
        {
          scrollTo: (y) => scrollRef.current?.scrollTo(y),
          containerOffsetY: formOffsetYRef.current,
        },
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={styles.root}>
      <AuthBackdrop />
      {recover && (
        <Recovery
          initial={email}
          close={() => reset(false)}
          done={(address) => {
            setEmail(address);
            setPassword('');
            reset(false);
          }}
        />
      )}
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <KeyboardAwareScrollView
          ref={scrollRef}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 24) + 12 },
          ]}
        >
          <View style={styles.topRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={onBack}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.pressed,
              ]}
            >
              <ArrowLeftIcon size={20} color={COLORS.ink} strokeWidth={2} />
            </Pressable>
          </View>

          <View style={styles.logoWrap}>
            <View style={styles.logoBadge}>
              <Image
                source={require('../../assets/icon.png')}
                style={styles.logo}
                resizeMode="cover"
              />
            </View>
          </View>

          <View style={styles.header}>
            <Text style={styles.title}>{'Sign in to your\nAccount'}</Text>
            <Text style={styles.subtitle}>
              {data.cloud
                ? 'Enter your verified email and password.'
                : 'Select your role or enter your details.'}
            </Text>
          </View>

          {!data.cloud && (
            <View style={styles.roles}>
              {demoAccounts.map((account) => {
                const active = selected?.role === account.role;
                return (
                  <Pressable
                    key={account.role}
                    accessibilityRole="button"
                    accessibilityLabel={'Autofill ' + account.label}
                    accessibilityState={{ selected: active }}
                    onPress={() => autofill(account)}
                    style={({ pressed }) => [
                      styles.role,
                      active && styles.activeRole,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text
                      style={[styles.roleLabel, active && styles.activeLabel]}
                    >
                      {account.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
          <View
            style={styles.form}
            onLayout={(e) => {
              formOffsetYRef.current = e.nativeEvent.layout.y;
            }}
          >
            <ShakeableField
              shakeKey={loginForm.getShakeKey('email')}
              onLayout={loginForm.registerLayout('email')}
              style={styles.fieldGroup}
            >
              <View
                style={[
                  styles.inputBox,
                  loginForm.errors.email ? styles.inputBoxError : null,
                ]}
              >
                <TextInput
                  ref={loginForm.registerInput('email')}
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    loginForm.clearError('email');
                  }}
                  placeholder="Email address"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  onSubmitEditing={() => loginForm.focusInput('password')}
                  style={styles.input}
                />
              </View>
              <FieldError message={loginForm.errors.email} />
            </ShakeableField>

            <ShakeableField
              shakeKey={loginForm.getShakeKey('password')}
              onLayout={loginForm.registerLayout('password')}
              style={styles.fieldGroup}
            >
              <View
                style={[
                  styles.inputBox,
                  loginForm.errors.password ? styles.inputBoxError : null,
                ]}
              >
                <TextInput
                  ref={loginForm.registerInput('password')}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    loginForm.clearError('password');
                  }}
                  placeholder="Password"
                  placeholderTextColor={COLORS.textMuted}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  returnKeyType="done"
                  onSubmitEditing={() => void handleLogin()}
                  style={styles.input}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                  onPress={() => setShowPassword((prev) => !prev)}
                  hitSlop={10}
                >
                  {showPassword ? (
                    <EyeIcon
                      size={19}
                      color={COLORS.textMuted}
                      strokeWidth={1.8}
                    />
                  ) : (
                    <EyeSlashIcon
                      size={19}
                      color={COLORS.textMuted}
                      strokeWidth={1.8}
                    />
                  )}
                </Pressable>
              </View>
              <FieldError message={loginForm.errors.password} />
            </ShakeableField>

            <View style={styles.optionsRow}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: rememberMe }}
                onPress={() => setRememberMe((prev) => !prev)}
                style={styles.rememberRow}
                hitSlop={8}
              >
                <View
                  style={[
                    styles.checkbox,
                    rememberMe && styles.checkboxChecked,
                  ]}
                >
                  {rememberMe ? (
                    <CheckIcon size={12} color="#FFFFFF" strokeWidth={2.6} />
                  ) : null}
                </View>
                <Text style={styles.rememberText}>Remember me</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => reset(true)}
                hitSlop={8}
              >
                <Text style={styles.forgotText}>Forgot Password ?</Text>
              </Pressable>
            </View>

            <Pressable
              accessibilityRole="button"

              disabled={busy}
              onPress={handleLogin}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.primaryLabel}>Log In</Text>
            </Pressable>
          </View>

          <View style={styles.footer}>
            <View style={styles.switchRow}>
              <Text style={styles.footerText}>
                Don&apos;t have an account?{' '}
              </Text>
              <Pressable onPress={onSwitchToCreateAccount} hitSlop={8}>
                <Text style={styles.footerLink}>Sign Up</Text>
              </Pressable>
            </View>

            <View style={styles.legalRow}>
              <Pressable
                onPress={() => openPolicy('Terms and Conditions')}
                hitSlop={8}
              >
                <Text style={styles.legalLink}>Terms and Conditions</Text>
              </Pressable>
              <Text style={styles.legalDot}>·</Text>
              <Pressable
                onPress={() => openPolicy('Privacy Policy')}
                hitSlop={8}
              >
                <Text style={styles.legalLink}>Privacy Policy</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAwareScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.surfaceMuted,
  },
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 26,
    paddingTop: 32,
    paddingBottom: 32,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrap: {
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 22,
  },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: 17,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 4,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  header: {
    marginBottom: 14,
  },
  title: {
    fontSize: 34,
    lineHeight: 42,
    ...font('bold'),
    color: COLORS.ink,
    letterSpacing: -0.8,
  },
  subtitle: {
    marginTop: 12,
    fontSize: 14,
    color: COLORS.inkMuted,
  },
  roles: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  role: {
    flex: 1,
    minHeight: 46,
    paddingHorizontal: 4,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'white',
  },
  activeRole: { borderColor: COLORS.primary, backgroundColor: '#EAF2FF' },
  roleLabel: {
    ...font('semiBold'),
    fontSize: 13,
    textAlign: 'center',
    color: COLORS.inkMuted,
  },
  activeLabel: { color: COLORS.primary },
  form: {
    gap: 18,
  },
  fieldGroup: {
    gap: 4,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    minHeight: 56,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  inputBoxError: {
    borderColor: COLORS.danger,
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.ink,
    paddingVertical: 14,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    marginBottom: 14,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: COLORS.textMuted,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  rememberText: {
    fontSize: 13,
    color: COLORS.inkMuted,
  },
  forgotText: {
    fontSize: 13,
    ...font('semiBold'),
    color: COLORS.primary,
  },
  primaryButton: {
    minHeight: 54,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 3,
  },
  primaryLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    ...font('semiBold'),
  },
  pressed: {
    opacity: 0.82,
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 32,
    alignItems: 'center',
    gap: 12,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerText: {
    fontSize: 13,
    color: COLORS.inkMuted,
  },
  footerLink: {
    fontSize: 13,
    ...font('bold'),
    color: COLORS.primary,
  },
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legalLink: {
    fontSize: 12,
    color: COLORS.inkMuted,
  },
  legalDot: {
    fontSize: 12,
    color: COLORS.inkMuted,
  },
});
