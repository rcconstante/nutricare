import { SettingsScreen } from './screens/SettingsScreen';
import { COLORS } from '../../theme/tokens';
import { View, Text, Pressable } from 'react-native';

import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';

import { ui } from '../../theme/ui';
import { Notifications, useNoticeState } from '../../components/Notifications';
import { Conversation } from '../messages/Conversation';
import { StaffSession, useStaff } from './StaffSession';
import { staffAlerts } from './alerts';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  Cog6ToothIcon,
  Squares2X2Icon,
  HeartIcon,
  ClipboardDocumentListIcon,
  ChatBubbleLeftRightIcon,
  ClockIcon,
} from 'react-native-heroicons/outline';
import { RoleTabBar, headerOptions } from '../../navigation/RoleTabBar';
import { OverviewScreen } from './screens/OverviewScreen';
import { HealthScreen } from './screens/HealthScreen';
import { RequestScreen } from './screens/RequestScreen';
import { MessageScreen } from './screens/MessageScreen';
import { HistoryScreen } from './screens/HistoryScreen';

export type Routes = {
  Overview: undefined;
  Health: undefined;
  Request: undefined;
  Message: undefined;
  History: undefined;
};
const Tab = createBottomTabNavigator<Routes>();
export function SmcTabs({ onLogout }: { onLogout: () => void }) {
  return (
    <StaffSession>
      <Stack.Navigator>
        <Stack.Screen
          name="Tabs"
          component={Tabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Settings"
          options={{
            title: 'Settings',
            headerBackButtonDisplayMode: 'minimal',
            headerShadowVisible: false,
          }}
        >
          {() => <SettingsScreen onLogout={onLogout} />}
        </Stack.Screen>
        <Stack.Screen
          name="StaffChat"
          options={{
            title: 'Messages',
            headerBackButtonDisplayMode: 'minimal',
            headerShadowVisible: false,
          }}
          component={StaffChat}
        />
      </Stack.Navigator>
    </StaffSession>
  );
}
export type StackRoutes = {
  Tabs: undefined;
  Settings: undefined;
  StaffChat: { id: string };
};
const Stack = createNativeStackNavigator<StackRoutes>();
function StaffChat({
  route,
}: NativeStackScreenProps<StackRoutes, 'StaffChat'>) {
  const { threads, send, read } = useStaff();
  return (
    <Conversation
      thread={threads.find((t) => t.id === route.params.id)}
      send={send}
      markRead={read}
    />
  );
}
function Tabs({
  navigation: stack,
}: NativeStackScreenProps<StackRoutes, 'Tabs'>) {
  const data = useStaff(),
    notice = useNoticeState();
  return (
    <Tab.Navigator
      tabBar={RoleTabBar}
      screenOptions={({ navigation }) => ({
        ...headerOptions,
        headerTitle: () => <Text style={ui.heading}>SMC Staff</Text>,
        headerRight: () => (
          <View style={ui.row}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Settings"
              onPress={() => stack.navigate('Settings')}
              style={{ padding: 10 }}
            >
              <Cog6ToothIcon size={24} color={COLORS.ink} />
            </Pressable>
            <Notifications {...notice} items={staffAlerts(data, navigation)} />
          </View>
        ),
      })}
    >
      <Tab.Screen
        name="Overview"
        component={OverviewScreen}
        options={{
          tabBarIcon: ({ size, color }) => (
            <Squares2X2Icon size={size} color={color} strokeWidth={1.8} />
          ),
        }}
      />
      <Tab.Screen
        name="Health"
        component={HealthScreen}
        options={{
          tabBarIcon: ({ size, color }) => (
            <HeartIcon size={size} color={color} strokeWidth={1.8} />
          ),
        }}
      />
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
        name="Message"
        component={MessageScreen}
        options={{
          tabBarBadge: data.unread || undefined,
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
