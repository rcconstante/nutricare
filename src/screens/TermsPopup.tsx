import { useEffect, useState } from 'react';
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
import { loadTerms, termsPage, type Terms } from '../features/auth/terms';
import { ui } from '../theme/ui';
import { COLORS } from '../theme/tokens';

function open(url: string) {
  Linking.openURL(url).catch(() => Alert.alert('Unable to open link', url));
}

export function TermsPopup({ close }: { close: () => void }) {
  const [attempt, retry] = useState(0);
  const [document, setDocument] = useState<Terms | 'error' | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    let active = true;
    loadTerms(controller.signal)
      .then((terms) => {
        if (active) setDocument(terms);
      })
      .catch(() => {
        if (active) setDocument('error');
      })
      .finally(() => clearTimeout(timer));
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [attempt]);

  return (
    <SafeAreaView style={styles.overlay}>
      <Pressable
        accessibilityLabel="Dismiss"
        style={StyleSheet.absoluteFill}
        onPress={close}
      />
      <View accessibilityViewIsModal style={styles.popup}>
        <View style={[ui.row, styles.header]}>
          <Text
            accessibilityRole="header"
            style={[ui.heading, { flex: 1, fontSize: 19 }]}
          >
            Terms and Conditions
          </Text>
          <Pressable
            accessibilityLabel="Close terms"
            accessibilityRole="button"
            onPress={close}
            style={styles.close}
          >
            <XMarkIcon size={22} color={COLORS.ink} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          {document === null ? (
            <ActivityIndicator
              accessibilityLabel="Loading terms"
              color={COLORS.primary}
            />
          ) : document === 'error' ? (
            <>
              <Text accessibilityRole="alert" style={ui.body}>
                Could not load the Terms and Conditions. Check your connection
                and try again.
              </Text>
              <Pressable
                accessibilityRole="button"
                style={ui.button}
                onPress={() => {
                  setDocument(null);
                  retry((n) => n + 1);
                }}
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
            </>
          )}
        </ScrollView>
        <Pressable
          accessibilityRole="link"
          style={[ui.row, ui.divider, styles.footer]}
          onPress={() => open(termsPage)}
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
