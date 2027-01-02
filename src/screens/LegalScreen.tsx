import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowTopRightOnSquareIcon,
  XMarkIcon,
} from 'react-native-heroicons/outline';
import { ui } from '../theme/ui';
import { COLORS } from '../theme/tokens';

import { useNavigation } from '@react-navigation/native';
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import type { Routes } from '../navigation/RootNavigator';
import { usePolicy } from '../features/auth/usePolicy';
import { pages, privacyLinks, type Policy } from '../features/auth/policies';

function open(url: string) {
  Linking.openURL(url).catch(() => Alert.alert('Unable to open link', url));
}
export type { Policy } from '../features/auth/policies';
export function usePolicyLink() {
  const navigation = useNavigation<NativeStackNavigationProp<Routes>>();
  return (policy: Policy) => navigation.navigate('Legal', { policy });
}
export function LegalScreen({
  route,
  navigation,
}: NativeStackScreenProps<Routes, 'Legal'>) {
  const policy = route.params.policy;
  const { document, reload } = usePolicy(policy);
  return (
    <SafeAreaView style={styles.overlay}>
      <Pressable
        accessibilityLabel="Dismiss"
        style={StyleSheet.absoluteFill}
        onPress={navigation.goBack}
      />
      <View accessibilityViewIsModal style={styles.popup}>
        <View style={[ui.row, styles.header]}>
          <Text
            accessibilityRole="header"
            style={[ui.heading, { flex: 1, fontSize: 19 }]}
          >
            {policy}
          </Text>
          <Pressable
            accessibilityLabel={
              policy === 'Privacy Policy' ? 'Close privacy' : 'Close terms'
            }
            accessibilityRole="button"
            onPress={navigation.goBack}
            style={styles.close}
          >
            <XMarkIcon size={22} color={COLORS.ink} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          {document === null ? (
            <ActivityIndicator
              accessibilityLabel="Loading document"
              color={COLORS.primary}
            />
          ) : document === 'error' ? (
            <>
              <Text accessibilityRole="alert" style={ui.body}>
                Could not load the {policy}. Check your connection and try
                again.
              </Text>
              <Pressable
                accessibilityRole="button"
                style={ui.button}
                onPress={reload}
              >
                <Text style={ui.white}>Try again</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={ui.accent}>Updated {document.updated}</Text>
              {document.sections.map(({ heading, body }, index) => (
                <View key={index} style={{ gap: 7 }}>
                  <Text accessibilityRole="header" style={ui.heading}>
                    {heading}
                  </Text>
                  <Text
                    selectable
                    style={[ui.body, { fontSize: 15, lineHeight: 23 }]}
                  >
                    {body}
                  </Text>
                </View>
              ))}
              <Text
                accessibilityRole="link"
                style={ui.accent}
                onPress={() => open('mailto:' + document.contact)}
              >
                {document.contact}
              </Text>
              {policy === 'Privacy Policy' &&
                privacyLinks.map(([title, url]) => (
                  <Text
                    key={url}
                    accessibilityRole="link"
                    style={ui.accent}
                    onPress={() => open(url)}
                  >
                    {title}
                  </Text>
                ))}
            </>
          )}
        </ScrollView>
        <Pressable
          accessibilityRole="link"
          style={[ui.row, ui.divider, styles.footer]}
          onPress={() => open(pages[policy])}
        >
          <Text style={ui.accent}>Open in browser</Text>
          <ArrowTopRightOnSquareIcon size={16} color={COLORS.primary} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    padding: 16,
    backgroundColor: '#10244480',
    justifyContent: 'center',
    alignItems: 'center',
  },
  popup: {
    width: '100%',
    maxWidth: 580,
    maxHeight: '92%',
    borderRadius: 22,
    backgroundColor: 'white',
    overflow: 'hidden',
  },
  header: {
    paddingLeft: 20,
    paddingRight: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  close: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: { padding: 20, gap: 22 },
  footer: { justifyContent: 'center', paddingBottom: 15, minHeight: 50 },
});
