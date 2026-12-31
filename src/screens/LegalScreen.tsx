import { TermsPopup } from './TermsPopup';
import { useNavigation } from '@react-navigation/native';
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { Alert, Linking, ScrollView, Text, View } from 'react-native';
import type { Routes } from '../navigation/RootNavigator';
import { COLORS, font } from '../theme/tokens';

import {
  documents,
  contact,
  policyDate,
  privacyLinks,
  type Policy,
} from '../features/auth/policies';
export type { Policy } from '../features/auth/policies';
export function usePolicyLink() {
  const navigation = useNavigation<NativeStackNavigationProp<Routes>>();
  return (policy: Policy) => navigation.navigate('Legal', { policy });
}
export function LegalScreen({
  route,
  navigation,
}: NativeStackScreenProps<Routes, 'Legal'>) {
  if (route.params.policy === 'Terms and Conditions')
    return <TermsPopup close={navigation.goBack} />;
  return (
    <ScrollView
      contentContainerStyle={{
        padding: 22,
        gap: 24,
        backgroundColor: COLORS.surfaceMuted,
        flexGrow: 1,
        paddingBottom: 54,
      }}
    >
      <Text style={{ ...font('semiBold'), color: COLORS.primary }}>
        Updated {policyDate}
      </Text>
      {documents[route.params.policy].map(([title, body]) => (
        <View key={title} style={{ gap: 8 }}>
          <Text style={{ ...font('bold'), fontSize: 18, color: COLORS.ink }}>
            {title}
          </Text>
          <Text
            style={{
              ...font(),
              fontSize: 15,
              lineHeight: 23,
              color: COLORS.inkMuted,
            }}
          >
            {body}
          </Text>
        </View>
      ))}
      <Text
        accessibilityRole="link"
        style={{ ...font('semiBold'), color: COLORS.primary }}
        onPress={() =>
          Linking.openURL('mailto:' + contact).catch(() =>
            Alert.alert('Contact NutriCare', contact),
          )
        }
      >
        {contact}
      </Text>
      {privacyLinks.map(([name, url]) => (
        <Text
          key={url}
          accessibilityRole="link"
          style={{
            ...font('semiBold'),
            color: COLORS.primary,
            textDecorationLine: 'underline',
          }}
          onPress={() =>
            Linking.openURL(url).catch(() =>
              Alert.alert('Unable to open link', url),
            )
          }
        >
          {name}
        </Text>
      ))}
    </ScrollView>
  );
}
