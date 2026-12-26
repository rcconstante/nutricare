import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowRightIcon } from 'react-native-heroicons/outline';
import { COLORS, font } from '../theme/tokens';

export function WelcomeScreen({
  register,
  login,
}: {
  register: () => void;
  login: () => void;
}) {
  return (
    <View style={s.page}>
      <SafeAreaView style={s.safe}>
        <ScrollView
          contentContainerStyle={s.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.hero}>
            <Image
              accessible={false}
              source={require('../../assets/welcome.png')}
              resizeMode="contain"
              style={s.mark}
            />
            <Text accessibilityRole="header" style={s.word}>
              NutriCare
            </Text>
            <Text style={s.copy}>
              Support children?s health with donations of supplies and funds.
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={register}
            style={({ pressed }) => [s.button, pressed && s.pressed]}
          >
            <Text style={s.label}>Get started</Text>
            <ArrowRightIcon color="white" size={20} strokeWidth={2} />
          </Pressable>
          <Pressable accessibilityRole="button" onPress={login} style={s.login}>
            <Text style={s.question}>
              Already have an account? <Text style={s.link}>Log in</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.surfaceMuted },
  safe: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
    maxWidth: 510,
    width: '100%',
    alignSelf: 'center',
  },
  hero: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 56,
  },
  mark: { width: 104, height: 104 },
  word: {
    ...font('semiBold'),
    color: COLORS.ink,
    fontSize: 40,
    letterSpacing: -1.6,
    marginTop: 14,
  },
  copy: {
    ...font(),
    fontSize: 16,
    lineHeight: 25,
    textAlign: 'center',
    color: COLORS.inkMuted,
    maxWidth: 300,
    marginTop: 12,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 56,
  },
  label: { ...font('semiBold'), color: 'white', fontSize: 16 },
  pressed: { opacity: 0.8 },
  login: { paddingTop: 20, paddingBottom: 9, alignItems: 'center' },
  question: { ...font(), color: COLORS.inkMuted, fontSize: 14 },
  link: { ...font('bold'), color: COLORS.primary },
});
