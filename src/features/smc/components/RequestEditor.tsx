import { useData } from '../../../data/Data';
import { pledged } from '../../../data/workflow';
import { useState } from 'react';
import { Text } from 'react-native';
import { Sheet } from '../../../components/Sheet';
import { COLORS } from '../../../theme/tokens';
import { ui as s } from '../../../theme/ui';
import { useStaff } from '../StaffSession';
import type { Supply } from '../model';
import { Action, Choices, Input } from './Controls';

export function RequestEditor({
  item,
  close,
}: {
  item?: Supply;
  close: () => void;
}) {
  const { rows } = useData();
  const { setSupplies, supplies } = useStaff();
  const [category, setCategory] = useState(item?.category ?? 'Food');
  const [name, setName] = useState(item?.name ?? '');
  const [quantity, setQuantity] = useState(item ? String(item.quantity) : '');
  const [unit, setUnit] = useState(item?.unit ?? '');
  const [description, setNote] = useState(item?.description ?? '');
  const [status, setStatus] = useState<Supply['status']>(
    item?.status ?? 'Open',
  );
  const [error, setError] = useState('');
  async function save() {
    if (
      item &&
      JSON.stringify(item) !==
        JSON.stringify(supplies.find((r) => r.id === item.id))
    )
      return setError('This request changed. Reopen it before saving.');
    if (!name.trim() || !Number(quantity) || !unit.trim())
      return setError('Enter an item, a positive quantity and its unit.');
    if (item && Number(quantity) < pledged(rows, item.id))
      return setError('Quantity cannot be lower than items already pledged.');
    if (
      item &&
      rows.some((r) => r.requestId === item.id) &&
      (unit.trim() !== item.unit || name.trim() !== item.name)
    )
      return setError(
        'This request has donations. Keep its name and unit or create a new request.',
      );
    const now = new Date();
    const data: Supply = {
      id: item?.id ?? String(now.getTime()),
      name: name.trim(),
      quantity: Number(quantity),
      unit: unit.trim(),
      category,
      status,
      posted: item?.posted ?? now.toLocaleString('en-PH'),
      description: description.trim(),
    };
    if (
      (await setSupplies((old) =>
        item
          ? old.map((row) => (row.id === data.id ? data : row))
          : [data, ...old],
      )) === false
    )
      return;
    close();
  }
  return (
    <Sheet title={item ? 'Manage request' : 'What is needed?'} close={close}>
      <Text style={s.small}>
        Public request · Leave out names and private care details.
      </Text>
      <Choices
        items={['Medicine', 'Vitamins', 'Milk', 'Food', 'Other']}
        value={category}
        select={setCategory}
      />
      <Input
        label="Item name"
        value={name}
        onChangeText={setName}
        maxLength={80}
      />
      <Input
        label="Quantity"
        keyboardType="number-pad"
        value={quantity}
        onChangeText={(v) => {
          if (/^\d{0,6}$/.test(v)) setQuantity(v);
        }}
      />
      <Input
        label="Unit"
        placeholder="e.g. bottles, boxes or packs"
        value={unit}
        onChangeText={setUnit}
        maxLength={25}
      />
      <Input
        label="Short note (optional)"
        multiline
        value={description}
        onChangeText={setNote}
      />
      {item && (
        <Choices
          items={['Open', 'Partially fulfilled', 'Closed'] as const}
          value={status}
          select={setStatus}
        />
      )}
      {!!error && (
        <Text accessibilityRole="alert" style={{ color: COLORS.danger }}>
          {error}
        </Text>
      )}
      <Action
        label={item ? 'Save changes' : 'Publish request'}
        onPress={save}
      />
    </Sheet>
  );
}
