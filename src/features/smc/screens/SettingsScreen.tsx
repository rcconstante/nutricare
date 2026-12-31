import { Alert, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  PolicyRows,
  SettingsFooter,
  settingsStyles as s,
} from '../../../components/Settings';
import { useData } from '../../../data/Data';
import { ui } from '../../../theme/ui';
import { Avatar } from '../../donor/components/Avatar';
import { DonationSettings } from '../components/DonationSettings';

export function SettingsScreen({ onLogout }: { onLogout: () => void }) {
  const data = useData();
  const name = data.cloud ? data.session?.name || 'Staff' : 'Sr. Angela';
  function confirmLogout() {
    Alert.alert('Log out?', 'Sign out of the staff workspace on this device?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: onLogout },
    ]);
  }
  return (
    <SafeAreaView edges={['bottom']} style={ui.page}>
      <ScrollView contentContainerStyle={s.page}>
        <View style={s.card}>
          <Avatar name={name} size={64} />
          <View style={{ flex: 1 }}>
            <Text style={s.name}>{name}</Text>
            <Text style={s.role}>SMC Staff</Text>
          </View>
        </View>
        <Text accessibilityRole="header" style={s.heading}>
          Donations
        </Text>
        <View style={s.group}>
          <DonationSettings />
        </View>
        <Text accessibilityRole="header" style={s.heading}>
          NutriCare
        </Text>
        <View style={s.group}>
          <PolicyRows />
        </View>
        <SettingsFooter onLogout={confirmLogout} />
      </ScrollView>
    </SafeAreaView>
  );
}
