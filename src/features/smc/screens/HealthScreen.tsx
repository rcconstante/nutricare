import { ChildEditor, Medicines } from '../components/ChildEditor';
import { useState } from 'react';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { PlusIcon } from 'react-native-heroicons/outline';
import { ui as s } from '../../../theme/ui';
import { COLORS as c } from '../../../theme/tokens';
import { useStaff } from '../StaffSession';
import { Action } from '../components/Controls';
import { CareEditor } from '../components/CareEditor';
import type { CareEntry } from '../model';
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={[
        s.tint,
        { flexGrow: 1, flexShrink: 1, gap: 5, backgroundColor: '#F2F5FA' },
      ]}
    >
      <Text style={s.small}>{label}</Text>
      <Text style={[s.heading, { fontSize: 14 }]}>
        {value || 'Not recorded'}
      </Text>
    </View>
  );
}
export function HealthScreen() {
  const { children, selected, select } = useStaff();
  const child = children.find((x) => x.id === selected) ?? children[0];
  const [panel, open] = useState<'new' | 'edit' | 'medicine'>();
  const [kind, edit] = useState<CareEntry['kind']>();
  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <View style={s.row}>
        <Text style={[s.title, { flex: 1, fontSize: 23 }]}>Health records</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add child"
          onPress={() => open('new')}
          style={({ pressed }) => [
            s.row,
            {
              minHeight: 46,
              paddingHorizontal: 16,
              borderRadius: 28,
              gap: 5,
              backgroundColor: c.primary,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <PlusIcon size={18} strokeWidth={2.4} color="white" />
          <Text style={[s.white, { fontSize: 14 }]}>Add child</Text>
        </Pressable>
      </View>
      {!child ? (
        <Text style={s.body}>Add a child to start recording care.</Text>
      ) : (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.row}
          >
            {children.map((x) => (
              <Pressable
                key={x.id}
                onPress={() => select(x.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: x.id === child.id }}
                style={[
                  s.row,
                  s.tint,
                  {
                    borderRadius: 25,
                    backgroundColor: x.id === child.id ? c.primary : '#EEF4FF',
                  },
                ]}
              >
                <Text
                  style={[s.accent, x.id === child.id && { color: 'white' }]}
                >
                  {x.initials} · {x.id}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          <View style={s.card}>
            <View style={s.row}>
              <View style={{ flex: 1, gap: 5 }}>
                <Text style={s.heading}>Child {child.id}</Text>
                <Text style={s.small}>
                  {child.age} {child.age === 1 ? 'year' : 'years'} ·{' '}
                  {child.entries.length
                    ? 'Updated ' +
                      new Date(child.entries[0].time).toLocaleString('en-PH')
                    : child.last
                      ? 'Last check-up ' + child.last
                      : 'No check-ups yet'}
                </Text>
              </View>
              <Text
                style={[
                  s.small,
                  {
                    color: '#895400',
                    backgroundColor: '#FFF2CA',
                    padding: 7,
                    borderRadius: 10,
                  },
                ]}
              >
                {child.status}
              </Text>
            </View>
            <View style={[s.row, { flexWrap: 'wrap', alignItems: 'stretch' }]}>
              <Detail label="Height" value={child.height + ' cm'} />
              <Detail label="Weight" value={child.weight + ' kg'} />
            </View>
            <View style={s.row}>
              <Action
                secondary
                label="Edit profile"
                onPress={() => open('edit')}
              />
              <Action
                secondary
                label="Medicines"
                onPress={() => open('medicine')}
              />
            </View>
            <Detail label="Known allergies" value={child.allergies} />
            <Detail label="Daily condition" value={child.condition} />
            <Detail
              label="Regular medicine & schedule"
              value={child.medicine}
            />
            <View style={[s.row, { flexWrap: 'wrap' }]}>
              <Detail label="Last check-up" value={child.last} />
              <Detail label="Next check-up" value={child.next} />
            </View>
            <View style={[s.row, { flexWrap: 'wrap' }]}>
              <Action
                secondary
                label="+ Daily record"
                onPress={() => edit('Daily record')}
              />
              <Action label="Check-up" onPress={() => edit('Check-up')} />
            </View>
          </View>
          {child.entries.map((entry) => (
            <View key={entry.time} style={s.card}>
              <Text style={s.heading}>
                {entry.kind} - {entry.recordedFor}
              </Text>
              <Text style={s.small}>
                {new Date(entry.time).toLocaleString('en-PH')}
              </Text>
              <Text style={s.body}>{entry.note}</Text>
              {entry.snapshot && (
                <Text style={s.small}>
                  {[
                    entry.snapshot.height + ' cm',
                    entry.snapshot.weight + ' kg',
                    entry.snapshot.status,
                    entry.snapshot.allergies,
                    entry.snapshot.medicine,
                    entry.snapshot.next && 'Next visit ' + entry.snapshot.next,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              )}
            </View>
          ))}
        </>
      )}
      {panel === 'medicine' ? (
        <Medicines child={child} close={() => open(undefined)} />
      ) : (
        panel && (
          <ChildEditor
            child={panel === 'edit' ? child : undefined}
            close={() => open(undefined)}
          />
        )
      )}
      {kind && (
        <CareEditor child={child} kind={kind} close={() => edit(undefined)} />
      )}
    </ScrollView>
  );
}
