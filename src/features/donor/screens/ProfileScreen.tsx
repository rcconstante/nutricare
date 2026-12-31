import { Avatar } from '../components/Avatar';
import * as ImagePicker from 'expo-image-picker';

import {
  Row,
  PolicyRows,
  SettingsFooter,
  settingsStyles as s,
} from '../../../components/Settings';
import { Alert, View, Pressable, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  PencilSquareIcon,
  EnvelopeIcon,
  LockClosedIcon,
  InformationCircleIcon,
} from 'react-native-heroicons/outline';
import { COLORS } from '../../../theme/tokens';
import type { Profile, EditMode } from '../DonorNavigator';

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

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={s.page}>
        <View style={s.card}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
            onPress={editPhoto}
            style={{ width: 64, height: 64 }}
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
          <PolicyRows />
        </View>
        <SettingsFooter onLogout={onLogout} />
      </ScrollView>
    </SafeAreaView>
  );
}
