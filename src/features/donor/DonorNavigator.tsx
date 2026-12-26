import { DonorSession } from './DonorSession';
import { ChatScreen } from './screens/ChatScreen';
import { useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS, font } from '../../theme/tokens';
import { DonorTabs } from './DonorTabs';
import { ProfileScreen } from './screens/ProfileScreen';
import { AccountEditor } from './screens/AccountEditor';
import { AboutScreen } from './screens/AboutScreen';

export type Profile = {
  fullName: string;
  email: string;
  phone: string;
  photo?: string;
};
export type EditMode = 'Edit profile' | 'Change email' | 'Change password';
export type Routes = {
  Chat: { id: string };
  Tabs: undefined;
  Profile: undefined;
  Edit: { mode: EditMode };
  About: undefined;
};
const Stack = createNativeStackNavigator<Routes>();

export function DonorNavigator({
  phone = '',
  onLogout,
  email,
  fullName,
}: {
  phone?: string;
  onLogout: () => void;
  email: string;
  fullName?: string;
}) {
  const [profile, setProfile] = useState<Profile>(() => ({
    email,
    phone,
    fullName:
      fullName ||
      (email.toLowerCase() === 'donor@example.com'
        ? 'Maria Santos'
        : email
            .split('@')[0]
            .split(/[._+-]/)
            .filter(Boolean)
            .map((word) => word[0].toUpperCase() + word.slice(1))
            .join(' ') || 'Donor'),
  }));
  return (
    <DonorSession>
      <Stack.Navigator
        screenOptions={{
          headerBackButtonDisplayMode: 'minimal',
          headerShadowVisible: false,
          headerTintColor: COLORS.ink,
          headerStyle: { backgroundColor: COLORS.surfaceMuted },
          headerTitleStyle: { ...font('semiBold'), fontSize: 18 },
          contentStyle: { backgroundColor: COLORS.surfaceMuted },
        }}
      >
        <Stack.Screen name="Tabs" options={{ headerShown: false }}>
          {({ navigation }) => (
            <DonorTabs
              fullName={profile.fullName}
              photo={profile.photo}
              openProfile={() => navigation.navigate('Profile')}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="Profile" options={{ headerTitleAlign: 'center' }}>
          {({ navigation }) => (
            <ProfileScreen
              profile={profile}
              updatePhoto={(photo) => setProfile((old) => ({ ...old, photo }))}
              edit={(mode) => navigation.navigate('Edit', { mode })}
              about={() => navigation.navigate('About')}
              onLogout={onLogout}
            />
          )}
        </Stack.Screen>
        <Stack.Screen
          name="Edit"
          options={({ route }) => ({ title: route.params.mode })}
        >
          {({ navigation, route }) => (
            <AccountEditor
              profile={profile}
              mode={route.params.mode}
              save={(next) => {
                setProfile(next);
                navigation.goBack();
              }}
            />
          )}
        </Stack.Screen>
        <Stack.Screen
          name="About"
          component={AboutScreen}
          options={{ title: 'About us' }}
        />
        <Stack.Screen name="Chat" options={{ title: 'Messages' }}>
          {({ route }) => <ChatScreen id={route.params.id} />}
        </Stack.Screen>
      </Stack.Navigator>
    </DonorSession>
  );
}
