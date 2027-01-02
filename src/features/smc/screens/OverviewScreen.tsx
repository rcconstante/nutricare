import { useData } from '../../../data/Data';
import { Management } from '../components/Management';
import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  HeartIcon,
  CheckCircleIcon,
  GiftIcon,
  ChevronRightIcon,
  ExclamationTriangleIcon,
  ChatBubbleLeftRightIcon,
  PlusCircleIcon,
} from 'react-native-heroicons/outline';
import { ui as s } from '../../../theme/ui';
import { COLORS as c, font } from '../../../theme/tokens';
import { clock } from '../../donor/model';
import type { Routes } from '../SmcTabs';
import { staffAlerts } from '../alerts';
import { useStaff } from '../StaffSession';
import { SupportRow } from '../components/SupportRow';

function EmptyUpdate({ support = false }: { support?: boolean }) {
  const Icon = support ? GiftIcon : CheckCircleIcon;
  return (
    <View style={[s.card, s.row, { padding: 14 }]}>
      <View
        style={[
          s.icon,
          {
            borderRadius: 22,
            backgroundColor: support ? '#EDF4FF' : '#E4F7F0',
          },
        ]}
      >
        <Icon size={24} color={support ? c.primary : '#167455'} />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={[s.heading, { fontSize: 15 }]}>
          {support ? 'No donations yet' : 'No priority updates'}
        </Text>
        <Text style={s.small}>
          {support
            ? 'New pledges and donations will appear here.'
            : 'Nothing needs your attention right now.'}
        </Text>
      </View>
    </View>
  );
}
function Greeting() {
  const data = useData();
  const [now, tick] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => tick(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);
  const hour = now.getHours();
  return (
    <View style={{ gap: 7 }}>
      <Text style={s.accent}>
        {now
          .toLocaleDateString('en-PH', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })
          .toUpperCase()}{' '}
        · {clock(now.getTime())}
      </Text>
      <Text style={s.title}>
        Good {hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'},{' '}
        {data.cloud ? data.session?.name : 'Sr. Angela'}
      </Text>
      <Text style={s.body}>Here are today’s essential care updates.</Text>
    </View>
  );
}
export function OverviewScreen() {
  const data = useStaff(),
    nav = useNavigation<BottomTabNavigationProp<Routes>>();
  const notices = staffAlerts(data, nav);
  const [all, expand] = useState(false);
  const history = () => nav.navigate('History');
  const stats = [
    { label: 'At risk', value: data.risk.length, child: data.risk[0] },
    { label: 'Follow-ups', value: data.follow.length, child: data.follow[0] },
    { label: 'Open requests', value: data.open.length },
  ];
  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Greeting />
      <View style={styles.attention}>
        <View style={s.row}>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={[s.small, { color: '#C8DEFF', letterSpacing: 1 }]}>
              ATTENTION TODAY
            </Text>
            <Text style={[s.title, { color: 'white' }]}>
              {data.total} care {data.total === 1 ? 'item' : 'items'}
            </Text>
          </View>
          <View style={[s.icon, { backgroundColor: '#FFFFFF24' }]}>
            <HeartIcon color="white" size={24} />
          </View>
        </View>
        <View style={[s.row, s.divider, { borderColor: '#FFFFFF50' }]}>
          {stats.map((stat) => (
            <Pressable
              key={stat.label}
              accessibilityRole="button"
              style={{ flex: 1, gap: 4, alignItems: 'center' }}
              onPress={() => {
                if (stat.child) data.select(stat.child.id);
                nav.navigate(
                  stat.label === 'Open requests' ? 'Request' : 'Health',
                );
              }}
            >
              <Text style={styles.count}>{stat.value}</Text>
              <Text
                style={[s.small, { color: '#E5F0FF', textAlign: 'center' }]}
              >
                {stat.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Management />
      <View style={styles.heading}>
        <Text style={s.heading}>Priority updates</Text>
        {notices.length > 3 && (
          <Pressable hitSlop={10} onPress={() => expand(!all)}>
            <Text style={s.accent}>{all ? 'Show less' : 'View all'}</Text>
          </Pressable>
        )}
      </View>
      {!notices.length && <EmptyUpdate />}
      {notices.slice(0, all ? undefined : 3).map((row) => {
        const Icon = row.id.startsWith('inbox')
          ? ChatBubbleLeftRightIcon
          : row.id.endsWith('risk')
            ? ExclamationTriangleIcon
            : PlusCircleIcon;
        const color =
          Icon === ExclamationTriangleIcon
            ? '#B36C08'
            : Icon === PlusCircleIcon
              ? '#C4415C'
              : c.primary;
        return (
          <Pressable
            key={row.id}
            accessibilityRole="button"
            onPress={row.open}
            style={[s.card, s.row, { padding: 13 }]}
          >
            <View
              style={[
                s.icon,
                { backgroundColor: color + '10', borderRadius: 22 },
              ]}
            >
              <Icon size={21} color={color} />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={s.heading}>{row.title}</Text>
              <Text style={s.small}>{row.body}</Text>
            </View>
            <ChevronRightIcon size={17} color={c.textMuted} />
          </Pressable>
        );
      })}
      <View style={styles.heading}>
        <Text style={s.heading}>Recent support</Text>
        {data.support.length > 0 && (
          <Pressable hitSlop={10} onPress={history}>
            <Text style={s.accent}>View all</Text>
          </Pressable>
        )}
      </View>
      {!data.support.length && <EmptyUpdate support />}
      {data.support.slice(0, 2).map((row) => (
        <SupportRow key={row.id} item={row} onPress={history} />
      ))}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 9,
  },
  attention: {
    backgroundColor: c.primary,
    padding: 20,
    gap: 21,
    borderRadius: 22,
  },
  count: { ...font('bold'), fontSize: 21, color: 'white' },
});
