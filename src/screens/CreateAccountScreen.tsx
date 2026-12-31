import { useData } from '../data/Data';
import { mobileNumber } from '../features/auth/registration';
import { usePolicyLink } from './LegalScreen';
import { useRef, useState } from 'react';
import {
  Image,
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
} from 'react-native-heroicons/outline';
import { isValidEmail, isStrongPassword } from '../components/validation';
import { COLORS, font } from '../theme/tokens';
import { AuthBackdrop } from '../components/AuthBackdrop';
import {
  KeyboardAwareScrollView,
  type KeyboardAwareScrollViewRef,
} from '../components/common/KeyboardAwareScrollView';
import { FieldError, ShakeableField } from '../components/common/FieldError';
import { useFormFocus } from '../components/common/useFormFocus';

type CreateAccountScreenProps = {
  onContinue: (
    fullName: string,
    email: string,
    phone: string,
    password: string,
  ) => void;
  onBack: () => void;
  onSwitchToLogin: () => void;
};

export function CreateAccountScreen({
  onContinue,
  onBack,
  onSwitchToLogin,
}: CreateAccountScreenProps) {
  const openPolicy = usePolicyLink();
  const insets = useSafeAreaInsets();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const data = useData();
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const scrollRef = useRef<KeyboardAwareScrollViewRef>(null);
  const formOffsetYRef = useRef(0);
  type SignUpField = 'fullName' | 'email' | 'phone' | 'password';
  const signUpForm = useFormFocus<SignUpField>();
  const [busy, setBusy] = useState(false);
  const handleSignUp = async () => {
    if (busy) return;
    const fieldErrors: Partial<Record<SignUpField, string>> = {};
    if (!fullName.trim()) {
      fieldErrors.fullName = 'Please enter your full name.';
    } else if (fullName.trim().length > 120) {
      fieldErrors.fullName = 'Use at most 120 characters.';
    }
    if (!email.trim() || !isValidEmail(email)) {
      fieldErrors.email = 'Please enter a valid email address.';
    }
    if (!data.cloud && data.taken(email))
      fieldErrors.email = 'Email already registered. Sign in instead.';
    if (!isStrongPassword(password)) {
      fieldErrors.password =
        'Use at least 8 characters with both letters and numbers.';
    }
    const number = mobileNumber(phone);
    if (!number) fieldErrors.phone = 'Enter a valid Philippine mobile number.';
    if (
      signUpForm.reportErrors(
        fieldErrors,
        ['fullName', 'email', 'phone', 'password'],
        {
          scrollTo: (y) => scrollRef.current?.scrollTo(y),
          containerOffsetY: formOffsetYRef.current,
        },
      )
    ) {
      return;
    }

    if (number) {
      setPassword('');
      setBusy(true);
      try {
        await onContinue(fullName.trim(), email.trim(), number, password);
      } finally {
        setBusy(false);
      }
    }
  };

  return (
    <View style={styles.root}>
      <AuthBackdrop />
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <KeyboardAwareScrollView
          ref={scrollRef}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 20) + 12 },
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
            <Text style={styles.title}>{'Create your\nAccount'}</Text>
            <Text style={styles.subtitle}>
              Use a separate password with at least 8 characters, including
              letters and numbers.
            </Text>
          </View>

          <View
            style={styles.form}
            onLayout={(e) => {
              formOffsetYRef.current = e.nativeEvent.layout.y;
            }}
          >
            <ShakeableField
              shakeKey={signUpForm.getShakeKey('fullName')}
              onLayout={signUpForm.registerLayout('fullName')}
              style={styles.fieldGroup}
            >
              <Text
                style={{ ...font('medium'), fontSize: 13, color: COLORS.ink }}
              >
                Full name
              </Text>
              <View
                style={[
                  styles.inputBox,
                  signUpForm.errors.fullName ? styles.inputBoxError : null,
                ]}
              >
                <TextInput
                  ref={signUpForm.registerInput('fullName')}
                  value={fullName}
                  onChangeText={(text) => {
                    setFullName(text);
                    signUpForm.clearError('fullName');
                  }}
                  placeholder="Your complete name"
                  placeholderTextColor={COLORS.textMuted}
                  autoCapitalize="words"
                  returnKeyType="next"
                  onSubmitEditing={() => signUpForm.focusInput('email')}
                  style={styles.input}
                />
              </View>
              <FieldError message={signUpForm.errors.fullName} />
            </ShakeableField>

            <ShakeableField
              shakeKey={signUpForm.getShakeKey('email')}
              onLayout={signUpForm.registerLayout('email')}
              style={styles.fieldGroup}
            >
              <Text
                style={{ ...font('medium'), fontSize: 13, color: COLORS.ink }}
              >
                Email address
              </Text>
              <View
                style={[
                  styles.inputBox,
                  signUpForm.errors.email ? styles.inputBoxError : null,
                ]}
              >
                <TextInput
                  ref={signUpForm.registerInput('email')}
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    signUpForm.clearError('email');
                  }}
                  placeholder="name@email.com"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  onSubmitEditing={() => signUpForm.focusInput('phone')}
                  style={styles.input}
                />
              </View>
              <FieldError message={signUpForm.errors.email} />
            </ShakeableField>

            <ShakeableField
              shakeKey={signUpForm.getShakeKey('phone')}
              onLayout={signUpForm.registerLayout('phone')}
              style={styles.fieldGroup}
            >
              <Text
                style={{ ...font('medium'), fontSize: 13, color: COLORS.ink }}
              >
                Contact number
              </Text>
              <View
                style={[
                  styles.inputBox,
                  signUpForm.errors.phone ? styles.inputBoxError : null,
                ]}
              >
                <TextInput
                  ref={signUpForm.registerInput('phone')}
                  value={phone}
                  onChangeText={(text) => {
                    setPhone(text);
                    signUpForm.clearError('phone');
                  }}
                  placeholder="+63 9XX XXX XXXX"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="phone-pad"
                  maxLength={22}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  onSubmitEditing={() => signUpForm.focusInput('password')}
                  style={styles.input}
                />
              </View>
              <FieldError message={signUpForm.errors.phone} />
            </ShakeableField>

            <ShakeableField
              shakeKey={signUpForm.getShakeKey('password')}
              onLayout={signUpForm.registerLayout('password')}
              style={styles.fieldGroup}
            >
              <Text
                style={{ ...font('medium'), fontSize: 13, color: COLORS.ink }}
              >
                Password
              </Text>
              <View
                style={[
                  styles.inputBox,
                  signUpForm.errors.password ? styles.inputBoxError : null,
                ]}
              >
                <TextInput
                  ref={signUpForm.registerInput('password')}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    signUpForm.clearError('password');
                  }}
                  placeholder="At least 8 characters"
                  placeholderTextColor={COLORS.textMuted}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  returnKeyType="done"
                  onSubmitEditing={handleSignUp}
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
              <FieldError message={signUpForm.errors.password} />
            </ShakeableField>

            <Text style={styles.legalCopy}>
              Review NutriCare&apos;s{' '}
              <Text
                style={styles.legalLink}
                onPress={() => openPolicy('Terms and Conditions')}
              >
                Terms and Conditions
              </Text>{' '}
              and{' '}
              <Text
                style={styles.legalLink}
                onPress={() => openPolicy('Privacy Policy')}
              >
                Privacy Policy
              </Text>
              .
            </Text>

            <Pressable
              accessibilityRole="button"

              onPress={handleSignUp}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.primaryLabel}>Continue</Text>
            </Pressable>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Pressable onPress={onSwitchToLogin} hitSlop={8}>
              <Text style={styles.footerLink}>Log In</Text>
            </Pressable>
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
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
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
    marginTop: 20,
    marginBottom: 28,
  },
  logoBadge: {
    width: 52,
    height: 52,
    borderRadius: 16,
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
    marginBottom: 24,
  },
  title: {
    fontSize: 34,
    lineHeight: 41,
    ...font('bold'),
    color: COLORS.ink,
    letterSpacing: -0.8,
  },
  subtitle: {
    marginTop: 10,
    fontSize: 14,
    color: COLORS.inkMuted,
  },
  form: {
    gap: 14,
  },
  fieldGroup: {
    gap: 4,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    minHeight: 54,
    paddingHorizontal: 16,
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
    paddingVertical: 12,
  },
  legalCopy: {
    marginTop: 2,
    marginBottom: 4,
    fontSize: 12.5,
    lineHeight: 19,
    color: COLORS.inkMuted,
    textAlign: 'center',
  },
  legalLink: {
    color: COLORS.primary,
    ...font('semiBold'),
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
});
