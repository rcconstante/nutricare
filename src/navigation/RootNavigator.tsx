import { VerificationScreen } from '../screens/VerificationScreen';
import type { Registration } from '../features/auth/registration';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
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
  Verify: Registration;
  Workspace: {
    role: DemoRole;
    email: string;
    fullName?: string;
    phone?: string;
  };
};
const Stack = createNativeStackNavigator<Routes>();
type Props<T extends keyof Routes> = NativeStackScreenProps<Routes, T>;
function Welcome({ navigation }: Props<'Welcome'>) {
  return (
    <WelcomeScreen
      login={() => navigation.navigate('Login')}
      register={() => navigation.navigate('Register')}
    />
  );
}
// Frontend review only. Replace this route with a verified session before adding data.
function Login({ navigation }: Props<'Login'>) {
  return (
    <LoginScreen
      onBack={navigation.goBack}
      onSwitchToCreateAccount={() => navigation.replace('Register')}
      onContinue={(role, email) =>
        navigation.replace('Workspace', { role, email })
      }
    />
  );
}
function Register({ navigation }: Props<'Register'>) {
  return (
    <CreateAccountScreen
      onBack={navigation.goBack}
      onSwitchToLogin={() => navigation.replace('Login')}
      onContinue={(fullName, email, phone) =>
        navigation.navigate('Verify', { fullName, email, phone })
      }
    />
  );
}
function Workspace({ navigation, route }: Props<'Workspace'>) {
  const onLogout = () => navigation.replace('Login');
  return route.params.role === 'smc' ? (
    <SmcTabs onLogout={onLogout} />
  ) : (
    <DonorNavigator
      onLogout={onLogout}
      email={route.params.email}
      phone={route.params.phone}
      fullName={route.params.fullName}
    />
  );
}
export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen
          name="Legal"
          component={LegalScreen}
          options={({ route }) => ({
            headerShown: true,
            title: route.params.policy,
            headerBackButtonDisplayMode: 'minimal',
            headerShadowVisible: false,
          })}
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
