import { useData } from '../../../data/Data';
import { pledged } from '../../../data/workflow';
import { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import {
  CubeIcon,
  PlusIcon,
  PlusCircleIcon,
  BeakerIcon,
} from 'react-native-heroicons/outline';
import { ui as s } from '../../../theme/ui';
import { COLORS as c } from '../../../theme/tokens';
import { useStaff } from '../StaffSession';
import { RequestEditor } from '../components/RequestEditor';
import type { Supply } from '../model';
export function RequestScreen() {
  const { rows } = useData();
  const { supplies } = useStaff();
  const [editing, edit] = useState<Supply | 'new'>();
  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <View style={s.row}>
        <View style={{ flex: 1, gap: 5 }}>
          <Text style={s.accent}>PUBLISHED NEEDS</Text>
          <Text style={s.title}>Requests</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New public request"
          style={[s.icon, { backgroundColor: c.primary }]}
          onPress={() => edit('new')}
        >
          <PlusIcon color="white" size={24} />
        </Pressable>
      </View>
      {supplies.map((item) => {
        const Icon =
          item.category === 'Medicine'
            ? PlusCircleIcon
            : item.category === 'Milk'
              ? BeakerIcon
              : CubeIcon;
        return (
          <View key={item.id} style={s.card}>
            <View style={s.row}>
              <View style={s.icon}>
                <Icon size={23} color={c.primary} />
              </View>
              <View style={{ gap: 4, flex: 1 }}>
                <Text style={s.heading}>{item.name}</Text>
                <Text style={s.accent}>
                  {item.category} · {item.quantity} {item.unit}
                </Text>
              </View>
            </View>
            <Text style={s.small}>
              {pledged(rows, item.id)} of {item.quantity} {item.unit} pledged
            </Text>
            {!!item.description && (
              <Text style={s.body}>{item.description}</Text>
            )}
            <Text
              style={[
                s.small,
                s.tint,
                {
                  alignSelf: 'flex-start',
                  padding: 7,
                  color: item.status === 'Open' ? c.primary : '#7341AD',
                },
              ]}
            >
              {item.status}
            </Text>
            <View style={[s.row, s.divider]}>
              <Text style={[s.small, { flex: 1 }]}>{item.posted}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={'Manage ' + item.name}
                onPress={() => edit(item)}
                style={s.tint}
              >
                <Text style={s.accent}>Manage</Text>
              </Pressable>
            </View>
          </View>
        );
      })}
      {editing && (
        <RequestEditor
          item={editing === 'new' ? undefined : editing}
          close={() => edit(undefined)}
        />
      )}
    </ScrollView>
  );
}
