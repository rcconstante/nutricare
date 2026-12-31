import { useState } from 'react';
import { ScrollView, View, Text, Pressable } from 'react-native';
import {
  BeakerIcon,
  CubeIcon,
  PlusCircleIcon,
} from 'react-native-heroicons/outline';
import { COLORS as c } from '../../../theme/tokens';
import { useDonor } from '../DonorSession';
import { remaining, type Need } from '../model';
import { ui as s } from '../../../theme/ui';
import { DonationSheet } from '../components/DonationSheet';

const icons: Record<string, typeof CubeIcon> = {
  Milk: BeakerIcon,
  Medicine: PlusCircleIcon,
  Vitamins: CubeIcon,
};
export function RequestScreen() {
  const [need, setNeed] = useState<Need | null>(null);
  const { gifts, requests } = useDonor();
  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Text accessibilityRole="header" style={s.title}>
        Current requests
      </Text>

      {!requests.length && <Text style={s.body}>No open requests.</Text>}
      {requests.map((item) => {
        const Icon = icons[item.category] ?? CubeIcon,
          left = remaining(item, gifts);
        return (
          <View key={item.id} style={s.card}>
            <View style={s.row}>
              <View style={s.icon}>
                <Icon size={23} color={c.primary} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.heading}>{item.name}</Text>
                <Text style={s.accent}>
                  {item.category} · {left} {item.unit} needed
                </Text>
              </View>
            </View>
            <Text style={s.body}>{item.description}</Text>
            <Text
              style={[
                s.small,
                {
                  alignSelf: 'flex-start',
                  borderRadius: 9,
                  overflow: 'hidden',
                  paddingHorizontal: 9,
                  paddingVertical: 4,
                  color: item.partial ? '#6D3DA9' : c.primary,
                  backgroundColor: item.partial ? '#F5EEFF' : '#EDF5FF',
                },
              ]}
            >
              {!left
                ? 'Fully pledged'
                : left !== item.quantity
                  ? 'Partly pledged'
                  : item.partial
                    ? 'Partially fulfilled'
                    : 'Open'}
            </Text>
            <View
              style={[
                s.row,
                s.divider,
                { justifyContent: 'space-between', flexWrap: 'wrap' },
              ]}
            >
              <Text style={s.small}>{item.posted}</Text>
              {left > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={'Support ' + item.name}
                  style={({ pressed }) => [s.tint, pressed && { opacity: 0.6 }]}
                  onPress={() => setNeed(item)}
                >
                  <Text style={s.accent}>Support this request</Text>
                </Pressable>
              )}
            </View>
          </View>
        );
      })}
      {need && <DonationSheet need={need} close={() => setNeed(null)} />}
    </ScrollView>
  );
}
