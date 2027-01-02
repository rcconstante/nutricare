import { MetricField } from './MetricField';
import { useState } from 'react';
import { Text } from 'react-native';
import { Sheet } from '../../../components/Sheet';
import { ui as s } from '../../../theme/ui';
import { COLORS } from '../../../theme/tokens';
import { useStaff } from '../StaffSession';
import {
  measurement,
  addEntry,
  isDate,
  isoDate,
  type Child,
  type CareEntry,
} from '../model';
import { Action, Input, Choices } from './Controls';

export function CareEditor({
  child,
  kind,
  close,
}: {
  child: Child;
  kind: CareEntry['kind'];
  close: () => void;
}) {
  const { setChildren } = useStaff();
  const [original] = useState(() => JSON.stringify(child));
  const check = kind === 'Check-up';
  const [draft, setDraft] = useState({
    ...child,
    last: check ? isoDate(new Date()) : child.last,
  });
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  async function save() {
    if (original !== JSON.stringify(child))
      return setError('This record changed. Reopen it before saving.');
    if (
      check &&
      (!isDate(draft.last) ||
        !isDate(draft.next) ||
        draft.next < draft.last ||
        draft.last > isoDate(new Date()))
    )
      return setError(
        'Enter a completed check-up date and a valid follow-up date in YYYY-MM-DD format.',
      );
    if (![draft.height, draft.weight].every(measurement))
      return setError('Enter a positive height and weight.');
    if (!note.trim()) return setError('Enter your observations.');
    const entry = {
      kind,
      time: Date.now(),
      note: note.trim(),
      recordedFor: check ? draft.last : isoDate(new Date()),
    };
    const next = addEntry(child, draft, entry);
    if (
      (await setChildren((old) =>
        old.map((row) => (row.id === child.id ? next : row)),
      )) === false
    )
      return;
    close();
  }
  function field(key: 'allergies' | 'last' | 'next', label: string) {
    return (
      <Input
        label={label}
        value={draft[key]}
        onChangeText={(v) => setDraft({ ...draft, [key]: v })}
      />
    );
  }
  return (
    <Sheet title={kind + ' · ' + child.id} close={close}>
      <Choices
        items={['At risk', 'Follow-up', 'Stable'] as const}
        select={(status) => setDraft({ ...draft, status })}
        value={draft.status}
      />
      {check && (
        <>
          {field('last', 'Check-up date (YYYY-MM-DD)')}
          {field('next', 'Next check-up (YYYY-MM-DD)')}
        </>
      )}
      {(['height', 'weight'] as const).map((key) => (
        <MetricField
          key={key}
          metric={key}
          value={draft[key]}
          change={(v) => setDraft((old) => ({ ...old, [key]: v }))}
        />
      ))}
      {field('allergies', 'Known allergies')}
      {check && draft.last < child.last && (
        <Text style={s.accent}>
          Historical visit only. Current details will stay unchanged.
        </Text>
      )}
      <Input
        label={check ? 'Check-up findings' : 'Daily condition'}
        multiline
        value={note}
        onChangeText={setNote}
      />
      <Text style={s.small}>
        Use anonymous training records only. Keep identifying details out of
        notes.
      </Text>
      {!!error && (
        <Text accessibilityRole="alert" style={{ color: COLORS.danger }}>
          {error}
        </Text>
      )}
      <Action label="Save record" onPress={save} />
    </Sheet>
  );
}
