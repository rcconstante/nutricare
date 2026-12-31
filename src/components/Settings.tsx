import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  ArrowRightOnRectangleIcon,
  ChevronRightIcon,
  DocumentTextIcon,
  ShieldCheckIcon,
} from 'react-native-heroicons/outline';
import { usePolicyLink } from '../screens/LegalScreen';
import { COLORS, font } from '../theme/tokens';
import app from '../../app.json';

export function Row({
  title,
  Icon,
  action,
  last = false,
}: {
  title: string;
  Icon: typeof DocumentTextIcon;
  action: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={action}
      style={({ pressed }) => [s.row, !last && s.divider, pressed && s.pressed]}
    >
      <View style={s.icon}>
        <Icon color={COLORS.primary} size={20} />
      </View>
      <Text style={s.title}>{title}</Text>
      <ChevronRightIcon size={17} color={COLORS.textMuted} />
    </Pressable>
  );
}

export function PolicyRows() {
  const openPolicy = usePolicyLink();
  return (
    <>
      <Row
        title="Terms and Conditions"
        Icon={DocumentTextIcon}
        action={() => openPolicy('Terms and Conditions')}
      />
      <Row
        title="Privacy Policy"
        Icon={ShieldCheckIcon}
        action={() => openPolicy('Privacy Policy')}
        last
      />
    </>
  );
}

export function SettingsFooter({ onLogout }: { onLogout: () => void }) {
  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={onLogout}
        style={({ pressed }) => [s.logout, pressed && s.pressed]}
      >
        <ArrowRightOnRectangleIcon size={21} color={COLORS.danger} />
        <Text style={s.exit}>Log out</Text>
      </Pressable>
      <Text
        style={{
          ...font(),
          textAlign: 'center',
          color: COLORS.inkMuted,
          fontSize: 12,
          marginVertical: 18,
        }}
      >
        NutriCare v{app.expo.version}
      </Text>
    </>
  );
}

const s = StyleSheet.create({
  page: { padding: 20, maxWidth: 560, width: '100%', alignSelf: 'center' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    paddingVertical: 12,
  },
  name: {
    ...font('bold'),
    fontSize: 21,
    color: COLORS.ink,
    letterSpacing: -0.6,
  },
  role: {
    ...font('medium'),
    fontSize: 13,
    color: COLORS.primary,
    marginTop: 4,
  },
  email: { ...font(), fontSize: 13, color: COLORS.inkMuted, marginTop: 5 },
  heading: {
    ...font('bold'),
    fontSize: 14,
    color: COLORS.ink,
    marginTop: 18,
    marginBottom: 11,
  },
  group: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    paddingHorizontal: 15,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 54,
    paddingVertical: 10,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.border,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#EDF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1, ...font('medium'), fontSize: 15, color: COLORS.ink },
  pressed: { opacity: 0.6 },
  logout: {
    backgroundColor: '#FFF0F1',
    borderRadius: 15,
    marginTop: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  exit: { color: COLORS.danger, ...font('semiBold'), fontSize: 15 },
});

export { s as settingsStyles };
