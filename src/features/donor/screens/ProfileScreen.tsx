import { Avatar } from '../components/Avatar';
import * as ImagePicker from 'expo-image-picker';

import { usePolicyLink } from '../../../screens/LegalScreen';
import app from '../../../../app.json';
import {
  Alert,
  View,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  DocumentTextIcon,
  ShieldCheckIcon,
  PencilSquareIcon,
  EnvelopeIcon,
  LockClosedIcon,
  InformationCircleIcon,
  ChevronRightIcon,
  ArrowRightOnRectangleIcon,
} from 'react-native-heroicons/outline';
import { COLORS, font } from '../../../theme/tokens';
import type { Profile, EditMode } from '../DonorNavigator';

function Row({
  title,
  Icon,
  action,
  last = false,
}: {
  title: string;
  Icon: typeof EnvelopeIcon;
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
export function ProfileScreen({
  profile,
  updatePhoto,
  edit,
  about,
  onLogout,
}: {
  profile: Profile;
  updatePhoto: (uri?: string) => void;
  edit: (mode: EditMode) => void;
  about: () => void;
  onLogout: () => void;
}) {
  async function choosePhoto() {
    try {
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!picked.canceled) updatePhoto(picked.assets[0].uri);
    } catch {
      Alert.alert(
        'Photo unavailable',
        'Please choose another photo or check photo permissions.',
      );
    }
  }
  function editPhoto() {
    if (!profile.photo) return void choosePhoto();
    Alert.alert('Profile photo', 'Choose an action', [
      { text: 'Choose and crop photo', onPress: () => void choosePhoto() },
      { text: 'Remove photo', onPress: () => updatePhoto() },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }
  const openPolicy = usePolicyLink();

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={s.page}>
        <View style={s.card}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
            onPress={editPhoto}
            style={s.avatar}
          >
            <Avatar name={profile.fullName} photo={profile.photo} size={64} />
            <View
              style={{
                position: 'absolute',
                bottom: -1,
                right: -1,
                padding: 4,
                borderRadius: 12,
                backgroundColor: COLORS.primary,
              }}
            >
              <PencilSquareIcon color="white" size={13} />
            </View>
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={s.name}>{profile.fullName}</Text>
            <Text style={s.role}>Registered donor</Text>
            <Text style={s.email}>{profile.email}</Text>
            {profile.phone ? (
              <Text style={s.email}>{profile.phone}</Text>
            ) : null}
          </View>
        </View>
        <Text accessibilityRole="header" style={s.heading}>
          Account
        </Text>
        <View style={s.group}>
          <Row
            title="Manage profile"
            Icon={PencilSquareIcon}
            action={() => edit('Edit profile')}
          />
          <Row
            title="Change email"
            Icon={EnvelopeIcon}
            action={() => edit('Change email')}
          />
          <Row
            title="Change password"
            Icon={LockClosedIcon}
            action={() => edit('Change password')}
            last
          />
        </View>
        <Text accessibilityRole="header" style={s.heading}>
          NutriCare
        </Text>
        <View style={s.group}>
          <Row title="About us" Icon={InformationCircleIcon} action={about} />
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
        </View>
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
      </ScrollView>
    </SafeAreaView>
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
  avatar: { width: 64, height: 64 },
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
