import { client } from '../data/cloud/client';
import { Alert } from 'react-native';
import { DataProvider, useData } from '../data/Data';
import { VerificationScreen } from '../screens/VerificationScreen';
import type { Registration } from '../features/auth/registration';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
  type NativeStackNavigationOptions,
} from '@react-navigation/native-stack';
import { LoginScreen } from '../screens/LoginScreen';
import { CreateAccountScreen } from '../screens/CreateAccountScreen';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { SmcTabs } from '../features/smc/SmcTabs';
import { DonorNavigator } from '../features/donor/DonorNavigator';
import type { DemoRole } from '../features/auth/demoAccounts';

import { LegalScreen, type Policy } from '../screens/LegalScreen';
export type Routes = {
  Legal: { policy: Policy };
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  Verify: Registration & { confirmed?: boolean };
  Workspace: {
    role: DemoRole;
    id?: string;
    email: string;
    fullName?: string;
    phone?: string;
  };
};
const Stack = createNativeStackNavigator<Routes>();
type Props<T extends keyof Routes> = NativeStackScreenProps<Routes, T>;
function legalOptions({ route }: Props<'Legal'>): NativeStackNavigationOptions {
  if (route.params.policy === 'Terms and Conditions')
    return {
      headerShown: false,
      presentation: 'transparentModal',
      animation: 'fade',
    };
  return {
    headerShown: true,
    title: route.params.policy,
    headerBackButtonDisplayMode: 'minimal',
    headerShadowVisible: false,
  };
}
function Welcome({ navigation }: Props<'Welcome'>) {
  return (
    <WelcomeScreen
      login={() => navigation.navigate('Login')}
      register={() => navigation.navigate('Register')}
    />
  );
}
function Login({ navigation }: Props<'Login'>) {
  const data = useData();
  return (
    <LoginScreen
      onBack={navigation.goBack}
      onSwitchToCreateAccount={() => navigation.replace('Register')}
      onContinue={async (role, email, password) => {
        if (!data.cloud) {
          navigation.replace('Workspace', {
            role,
            email,
            id: data.find(email)?.id,
          });
          return;
        }
        const { error } = await client().auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        const account = await data.start();
        if (!account)
          navigation.replace('Verify', {
            email,
            fullName: '',
            phone: '',
            confirmed: true,
          });
      }}
    />
  );
}
function Register({ navigation }: Props<'Register'>) {
  const data = useData();
  return (
    <CreateAccountScreen
      onBack={navigation.goBack}
      onSwitchToLogin={() => navigation.replace('Login')}
      onContinue={async (fullName, email, phone, password) => {
        if (data.cloud) {
          try {
            const { data: result, error } = await client().auth.signUp({
              email,
              password,
              options: { data: { fullName, phone } },
            });
            if (error) throw error;
            if (result.session) {
              data.logout();
              Alert.alert(
                'Email verification required',
                'Enable email confirmations in Supabase before registering.',
              );
              return;
            }
          } catch {
            Alert.alert(
              'Registration unavailable',
              'Check your details and connection, or try again later.',
            );
            return;
          }
        } else data.stage(password);
        navigation.navigate('Verify', { fullName, email, phone });
      }}
    />
  );
}
function Workspace({ navigation, route }: Props<'Workspace'>) {
  const data = useData();
  if (data.cloud) return null;
  const onLogout = () => navigation.replace('Login');
  return route.params.role === 'smc' ? (
    <SmcTabs onLogout={onLogout} />
  ) : (
    <DonorNavigator onLogout={onLogout} id={route.params.id!} />
  );
}
export function RootNavigator() {
  return (
    <DataProvider>
      <Navigation />
    </DataProvider>
  );
}
function Navigation() {
  const data = useData();
  if (data.cloud && data.session) {
    const account = data.session;
    return (
      <NavigationContainer key={account.id}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen
            name="Workspace"
            initialParams={{ id: account.id, role: account.role, email: '' }}
          >
            {() =>
              account.role === 'smc' ? (
                <SmcTabs onLogout={data.logout} />
              ) : (
                <DonorNavigator id={account.id} onLogout={data.logout} />
              )
            }
          </Stack.Screen>
          <Stack.Screen
            name="Legal"
            component={LegalScreen}
            options={legalOptions}
          />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen
          name="Legal"
          component={LegalScreen}
          options={legalOptions}
        />
        <Stack.Screen
          name="Verify"
          component={VerificationScreen}
          options={{
            headerShown: true,
            title: 'Account setup',
            headerBackButtonDisplayMode: 'minimal',
          }}
        />
        <Stack.Screen name="Welcome" component={Welcome} />
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Register" component={Register} />
        <Stack.Screen name="Workspace" component={Workspace} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
