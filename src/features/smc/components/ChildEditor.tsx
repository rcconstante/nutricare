import { useState } from 'react';
import { Text, View } from 'react-native';
import { Sheet } from '../../../components/Sheet';
import { ui as s } from '../../../theme/ui';
import { COLORS } from '../../../theme/tokens';
import { useStaff } from '../StaffSession';
import { type Child, type Medication, measurement, validTime } from '../model';
import { Action, Choices, Input } from './Controls';

export function ChildEditor({
  child,
  close,
}: {
  child?: Child;
  close: () => void;
}) {
  const { children, setChildren, select } = useStaff();
  const [id, setId] = useState(child?.id ?? 'NC-');
  const [initials, setInitials] = useState(child?.initials ?? '');
  const [age, setAge] = useState(child ? String(child.age) : '');
  const [height, setHeight] = useState(child?.height ?? '');
  const [weight, setWeight] = useState(child?.weight ?? '');
  const [allergies, setAllergies] = useState(child?.allergies ?? '');
  const [status, setStatus] = useState<Child['status']>(
    child?.status ?? 'Stable',
  );
  const [original] = useState(() => JSON.stringify(child));
  const [error, fail] = useState('');
  async function save() {
    if (original !== JSON.stringify(child))
      return fail('This record changed. Reopen it before saving.');
    const code = id.trim().toUpperCase();
    if (
      !/^NC-\d{3,8}$/.test(code) ||
      (!child && children.some((r) => r.id === code))
    )
      return fail('Use a unique ID such as NC-042.');
    if (
      !/^[A-ZÑ]{1,5}$/.test(initials.trim().toUpperCase()) ||
      !/^\d{1,2}$/.test(age) ||
      Number(age) > 17
    )
      return fail('Enter initials and age in years (0 to 17).');
    if (!measurement(height) || !measurement(weight))
      return fail('Enter positive height and weight.');
    const next: Child = {
      condition: '',
      medicine: '',
      last: '',
      next: '',
      entries: [],
      ...child,
      id: code,
      initials: initials.trim().toUpperCase(),
      age: Number(age),
      height,
      weight,
      allergies: allergies.trim(),
      status,
    };
    if (
      (await setChildren((old) =>
        child ? old.map((r) => (r.id === code ? next : r)) : [next, ...old],
      )) === false
    )
      return;
    select(code);
    close();
  }
  return (
    <Sheet title={child ? 'Edit profile' : 'Add child'} close={close}>
      <Text style={s.small}>Use an anonymous ID and initials only.</Text>
      <Input
        label="Child ID"
        editable={!child}
        value={id}
        onChangeText={setId}
        autoCapitalize="characters"
      />
      <Input
        label="Initials"
        value={initials}
        onChangeText={setInitials}
        maxLength={5}
        autoCapitalize="characters"
      />
      <Input
        label="Age (years)"
        value={age}
        onChangeText={setAge}
        keyboardType="number-pad"
      />
      <Input
        label="Height (cm)"
        value={height}
        onChangeText={setHeight}
        keyboardType="decimal-pad"
      />
      <Input
        label="Weight (kg)"
        value={weight}
        onChangeText={setWeight}
        keyboardType="decimal-pad"
      />
      <Input
        label="Known allergies"
        value={allergies}
        onChangeText={setAllergies}
      />
      <Choices
        items={['Stable', 'Follow-up', 'At risk'] as const}
        value={status}
        select={setStatus}
      />
      {!!error && <Text style={{ color: COLORS.danger }}>{error}</Text>}
      <Action label="Save profile" onPress={save} />
    </Sheet>
  );
}

export function Medicines({
  child,
  close,
}: {
  child: Child;
  close: () => void;
}) {
  const { setChildren } = useStaff();
  const [items, set] = useState<Medication[]>(child.medications ?? []);
  const [original] = useState(() => JSON.stringify(child));
  const [error, fail] = useState('');
  async function save() {
    if (original !== JSON.stringify(child))
      return fail('This record changed. Reopen it before saving.');
    const normalized = items
      .map((m) => ({
        name: m.name.trim(),
        dose: m.dose.trim(),
        instructions: m.instructions.trim(),
        time: m.time.trim(),
      }))
      .sort((a, b) => a.time.localeCompare(b.time));
    if (
      normalized.some(
        (m) => !m.name || !m.dose || !m.instructions || !validTime(m.time),
      )
    )
      return fail(
        'Complete each medicine and enter a 24-hour time such as 08:30.',
      );
    if (
      new Set(
        normalized.map(
          (m) =>
            m.name.toLowerCase() +
            ':' +
            m.time +
            ':' +
            m.instructions.toLowerCase(),
        ),
      ).size !== items.length
    )
      return fail('Remove duplicate schedule entries.');
    const summary =
      normalized
        .map((m) => [m.time, m.name, m.dose, m.instructions].join(' · '))
        .join('\n') || 'None recorded';
    if (
      (await setChildren((old) =>
        old.map((r) =>
          r.id === child.id
            ? { ...r, medicine: summary, medications: normalized }
            : r,
        ),
      )) === false
    )
      return;
    close();
  }
  return (
    <Sheet title="Medicine schedule" close={close}>
      <Text style={s.small}>
        {child.id} · Record each scheduled dose separately.
      </Text>
      {items.map((m, i) => (
        <View key={i} style={s.card}>
          {(['name', 'dose', 'time', 'instructions'] as const).map((key, j) => (
            <Input
              key={key}
              label={
                [
                  'Medicine',
                  'Prescribed dose',
                  'Time (HH:MM)',
                  'Frequency or days',
                ][j]
              }
              value={m[key]}
              onChangeText={(v) =>
                set(
                  items.map((row, k) => (i === k ? { ...row, [key]: v } : row)),
                )
              }
            />
          ))}
          <Action
            secondary
            label="Remove dose"
            onPress={() => set(items.filter((_, k) => k !== i))}
          />
        </View>
      ))}
      <Action
        secondary
        label="+ Add dose"
        onPress={() =>
          set([...items, { name: '', dose: '', instructions: '', time: '' }])
        }
      />
      {!!error && <Text style={{ color: COLORS.danger }}>{error}</Text>}
      <Action label="Save schedule" onPress={save} />
    </Sheet>
  );
}
