import {
  AnnouncementDetail,
  AnnouncementList,
} from './components/Announcements';
import { DonorSession } from './DonorSession';
import { ChatScreen } from './screens/ChatScreen';
import { useData } from '../../data/Data';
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
  Announcement: { id: string };
  Announcements: undefined;
  Chat: { id: string };
  Tabs: undefined;
  Profile: undefined;
  Edit: { mode: EditMode };
  About: undefined;
};
const Stack = createNativeStackNavigator<Routes>();

export function DonorNavigator({
  id,
  onLogout,
}: {
  id: string;
  onLogout: () => void;
}) {
  const data = useData();
  const profile = data.people.find((p) => p.id === id)!;
  return (
    <DonorSession id={id}>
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
              openPost={(id) => navigation.navigate('Announcement', { id })}
              allPosts={() => navigation.navigate('Announcements')}
              fullName={profile.fullName}
              photo={profile.photo}
              openProfile={() => navigation.navigate('Profile')}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="Announcements">
          {({ navigation }) => (
            <AnnouncementList
              open={(id) => navigation.navigate('Announcement', { id })}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="Announcement">
          {({ route }) => <AnnouncementDetail id={route.params.id} />}
        </Stack.Screen>
        <Stack.Screen name="Profile" options={{ headerTitleAlign: 'center' }}>
          {({ navigation }) => (
            <ProfileScreen
              profile={profile}
              updatePhoto={(photo) => data.update({ ...profile, photo })}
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
              save={async (next) => {
                if (
                  next !== profile &&
                  (await data.update({ ...profile, ...next })) === false
                )
                  return;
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
