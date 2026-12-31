import { announcementPreview } from './announcements';
import { Notifications, useNoticeState } from '../../components/Notifications';
import { useDonor } from './DonorSession';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  HomeIcon,
  ClipboardDocumentListIcon,
  ChatBubbleLeftRightIcon,
  ClockIcon,
} from 'react-native-heroicons/outline';
import { RoleTabBar } from '../../navigation/RoleTabBar';
import { ProfileLink } from './components/ProfileLink';
import { HomeScreen } from './screens/HomeScreen';
import { RequestScreen } from './screens/RequestScreen';
import { MessagesScreen } from './screens/MessagesScreen';
import { HistoryScreen } from './screens/HistoryScreen';

type Routes = {
  Home: undefined;
  Request: undefined;
  Messages: undefined;
  History: undefined;
};
const Tab = createBottomTabNavigator<Routes>();
export function DonorTabs({
  openPost,
  allPosts,
  openProfile,
  fullName,
  photo,
}: {
  openPost: (id: string) => void;
  allPosts: () => void;
  openProfile: () => void;
  fullName: string;
  photo?: string;
}) {
  const { threads, gifts, posts, id, requests } = useDonor();
  const notices = useNoticeState(id);
  return (
    <Tab.Navigator
      tabBar={RoleTabBar}
      screenOptions={({ navigation }) => ({
        headerRight: () => (
          <Notifications
            {...notices}
            items={[
              ...posts.map((p) => ({
                id: p.id + '-' + p.updated,
                title: p.title,
                body: announcementPreview(p.body).text,
                open: () => openPost(p.id),
              })),
              ...threads
                .filter((t) => t.unread)
                .map((t) => ({
                  id: t.id + t.messages.length,
                  title: t.name,
                  body: 'New message',
                  open: () => navigation.navigate('Messages'),
                })),
              ...gifts.map((g) => ({
                id: g.id + ':' + g.revision,
                title:
                  g.state === 'Pending'
                    ? g.revision
                      ? 'Pledge updated'
                      : 'Pledge recorded'
                    : g.state,
                body: g.id,
                open: () => navigation.navigate('History'),
              })),
              {
                id: 'requests' + requests.map((r) => r.id).join(','),
                title: 'Current requests',
                body: 'See the latest needs from the Home.',
                open: () => navigation.navigate('Request'),
              },
            ]}
          />
        ),
        headerShadowVisible: false,
        headerTitleAlign: 'left',
        headerTitle: () => (
          <ProfileLink name={fullName} photo={photo} onPress={openProfile} />
        ),
      })}
    >
      <Tab.Screen
        name="Home"
        options={{
          tabBarIcon: ({ size, color }) => (
            <HomeIcon size={size} color={color} strokeWidth={1.8} />
          ),
        }}
      >
        {() => <HomeScreen open={openPost} all={allPosts} />}
      </Tab.Screen>
      <Tab.Screen
        name="Request"
        component={RequestScreen}
        options={{
          tabBarIcon: ({ size, color }) => (
            <ClipboardDocumentListIcon
              size={size}
              color={color}
              strokeWidth={1.8}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Messages"
        component={MessagesScreen}
        options={{
          tabBarBadge: threads.filter((t) => t.unread).length || undefined,
          tabBarIcon: ({ size, color }) => (
            <ChatBubbleLeftRightIcon
              size={size}
              color={color}
              strokeWidth={1.8}
            />
          ),
        }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{
          tabBarIcon: ({ size, color }) => (
            <ClockIcon size={size} color={color} strokeWidth={1.8} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
