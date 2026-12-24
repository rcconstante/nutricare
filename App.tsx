import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.mark} accessible={false}>
        <View style={styles.leaf} />
        <View style={[styles.leaf, styles.right]} />
      </View>
      <Text accessibilityRole="header" style={styles.title}>NutriCare</Text>
      <Text style={styles.caption}>Children’s health and donations</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F3F9F4', padding: 24 },
  mark: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, marginBottom: 14 },
  leaf: { width: 30, height: 34, backgroundColor: '#86BB63', borderTopRightRadius: 30, borderBottomLeftRadius: 30 },
  right: { width: 38, height: 48, backgroundColor: '#097563', transform: [{ scaleX: -1 }] },
  title: { fontSize: 38, fontWeight: '800', letterSpacing: -1, color: '#104B41' },
  caption: { marginTop: 6, fontSize: 16, color: '#44685E', textAlign: 'center' },
});
