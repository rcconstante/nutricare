import { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { PhotoIcon } from 'react-native-heroicons/outline';
import { Sheet } from '../../../components/Sheet';
import { ui as s } from '../../../theme/ui';
import { COLORS } from '../../../theme/tokens';

export function Proof({
  uri,
  change,
}: {
  uri?: string;
  change?: (uri?: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const { height } = useWindowDimensions();
  async function choose() {
    if (!change || busy) return;
    setBusy(true);
    try {
      const result = await launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 1,
        exif: false,
      });
      if (result.canceled) return;
      const file = result.assets[0];
      if (
        !file?.uri ||
        file.type === 'video' ||
        (file.fileSize ?? 0) > 5 * 1024 * 1024
      )
        throw Error();
      change(file.uri);
    } catch {
      Alert.alert(
        'Unable to attach screenshot',
        'Choose an image up to 5 MB and check your photo permissions.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <View style={{ gap: 10 }}>
      {uri && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="View payment proof"
          style={[s.row, s.tint]}
          onPress={() => setOpen(true)}
        >
          <Image
            source={{ uri }}
            resizeMode="contain"
            style={{ width: 48, height: 54 }}
          />
          <Text style={s.accent}>View payment proof</Text>
        </Pressable>
      )}
      {change && (
        <>
          <View style={s.row}>
            <Pressable
              disabled={busy}
              accessibilityRole="button"
              onPress={choose}
              style={[s.card, s.row, { flex: 1 }]}
            >
              <PhotoIcon size={21} color={COLORS.primary} />
              <Text style={[s.accent, { flex: 1 }]}>
                {uri ? 'Replace screenshot' : 'Attach payment screenshot'}
              </Text>
            </Pressable>
            {uri && (
              <Pressable
                disabled={busy}
                accessibilityRole="button"
                onPress={() => change()}
              >
                <Text style={[s.accent, { color: COLORS.danger }]}>Remove</Text>
              </Pressable>
            )}
          </View>
          <Text style={s.small}>
            Use a redacted receipt. Hide account numbers, balances and unrelated
            transactions. Authorized staff can review submitted proof.
          </Text>
        </>
      )}
      {open && uri && (
        <Sheet title="Payment proof" close={() => setOpen(false)}>
          <Image
            accessibilityLabel="Receipt screenshot"
            source={{ uri }}
            resizeMode="contain"
            style={{ width: '100%', height: height * 0.65 }}
          />
        </Sheet>
      )}
    </View>
  );
}
