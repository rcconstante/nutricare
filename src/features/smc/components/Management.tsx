import { useState } from 'react';
import { Text, View, Pressable, Alert } from 'react-native';
import {
  UserGroupIcon,
  MegaphoneIcon,
  ChevronRightIcon,
} from 'react-native-heroicons/outline';
import { useData } from '../../../data/Data';
import { publish, type Person, type Post } from '../../../data/workflow';
import { Sheet } from '../../../components/Sheet';
import { ui as s } from '../../../theme/ui';
import { COLORS as c } from '../../../theme/tokens';
import { Action, Input } from './Controls';
import { useStaff } from '../StaffSession';
import { mobileNumber } from '../../auth/registration';
import { pesos } from '../../donor/model';

export function Management() {
  const [panel, setPanel] = useState<'Donors' | 'Announcements'>();
  return (
    <>
      <View style={s.row}>
        {(['Donors', 'Announcements'] as const).map((label) => {
          const Icon = label === 'Donors' ? UserGroupIcon : MegaphoneIcon;
          return (
            <Pressable
              key={label}
              accessibilityRole="button"
              onPress={() => setPanel(label)}
              style={[s.card, s.row, { flex: 1, padding: 12, gap: 6 }]}
            >
              <Icon color={c.primary} size={19} />
              <Text style={[s.accent, { flexShrink: 1 }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      {panel && (
        <Sheet title={panel} close={() => setPanel(undefined)}>
          {panel === 'Donors' ? <Directory /> : <Posts />}
        </Sheet>
      )}
    </>
  );
}
function Directory() {
  const { people } = useData();
  const [query, search] = useState('');
  const [person, open] = useState<Person>();
  const results = people.filter((p) =>
    [p.fullName, p.email, p.phone].some((v) =>
      v.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  if (person)
    return <DonorEditor person={person} back={() => open(undefined)} />;
  return (
    <>
      <Input
        label="Search by name, email or phone"
        value={query}
        onChangeText={search}
      />
      {!results.length && <Text style={s.body}>No matching donors.</Text>}
      {results.map((p) => (
        <Pressable
          key={p.id}
          accessibilityRole="button"
          style={[s.card, s.row]}
          onPress={() => open(p)}
        >
          <View style={{ flex: 1 }}>
            <Text style={s.heading}>{p.fullName}</Text>
            <Text style={s.small}>{p.email}</Text>
          </View>
          <ChevronRightIcon color={c.primary} size={18} />
        </Pressable>
      ))}
    </>
  );
}
function DonorEditor({ person, back }: { person: Person; back: () => void }) {
  const { update, rows, people } = useData();
  const { support } = useStaff();
  const [draft, set] = useState(person);
  const [error, fail] = useState('');
  const history = support.filter((r) => r.donorId === person.id);
  const total = rows.reduce(
    (v, r) =>
      v +
      (r.donorId === person.id && r.kind === 'money' && r.state === 'Verified'
        ? r.centavos
        : 0),
    0,
  );
  async function save() {
    const current = people.find((p) => p.id === person.id);
    if (
      !current ||
      current.fullName !== person.fullName ||
      current.phone !== person.phone ||
      current.note !== person.note
    )
      return fail('The donor record changed. Reopen it before saving.');
    const phone = draft.phone.trim() ? mobileNumber(draft.phone) : '';
    if (
      !draft.fullName.trim() ||
      draft.fullName.trim().length > 120 ||
      phone === null
    )
      return fail(
        'Enter a name of up to 120 characters and a valid mobile number or leave the number blank.',
      );
    if (
      (await update({
        ...draft,
        fullName: draft.fullName.trim(),
        phone,
        note: draft.note.trim(),
      })) === false
    )
      return;
    back();
  }
  return (
    <>
      <Pressable onPress={back}>
        <Text style={s.accent}>Back to directory</Text>
      </Pressable>
      <Text style={s.body}>{person.email}</Text>
      <Input
        label="Full name"
        value={draft.fullName}
        onChangeText={(fullName) => set({ ...draft, fullName })}
      />
      <Input
        label="Contact number"
        value={draft.phone}
        keyboardType="phone-pad"
        onChangeText={(phone) => set({ ...draft, phone })}
      />
      <Input
        label="Staff note (private)"
        maxLength={2000}
        multiline
        value={draft.note}
        onChangeText={(note) => set({ ...draft, note })}
      />
      {!!error && <Text style={{ color: c.danger }}>{error}</Text>}
      <Action label="Save donor" onPress={save} />
      <Text style={s.heading}>Contributions ({history.length})</Text>
      <Text style={s.accent}>{pesos(total)} verified</Text>
      {history.map((r) => (
        <View key={r.id} style={s.tint}>
          <Text style={s.heading}>{r.item}</Text>
          <Text style={s.body}>
            {r.details} ? {r.state}
          </Text>
          <Text style={s.small}>{r.id}</Text>
        </View>
      ))}
    </>
  );
}
function Posts() {
  const { posts, setPosts } = useData();
  const [draft, set] = useState<Post>();
  const [error, fail] = useState('');
  async function save(published: boolean) {
    if (!draft) return;
    if (!draft.title.trim() || !draft.body.trim())
      return fail('Enter a title and message.');
    if (
      draft.updated &&
      posts.find((p) => p.id === draft.id)?.updated !== draft.updated
    )
      return fail('This announcement changed. Reopen it before saving.');
    const post = { ...draft, published, updated: Date.now() };
    if ((await setPosts((old) => publish(old, post))) === false) return;
    set(undefined);
    fail('');
  }
  if (draft)
    return (
      <>
        <Text style={s.body}>
          Published updates appear on donor Home and in notifications. Leave out
          private care details.
        </Text>
        <Input
          label="Title"
          value={draft.title}
          maxLength={80}
          onChangeText={(title) => set({ ...draft, title })}
        />
        <Input
          label="Message"
          multiline
          value={draft.body}
          maxLength={1200}
          onChangeText={(body) => set({ ...draft, body })}
        />
        {!!error && <Text style={{ color: c.danger }}>{error}</Text>}
        <Action
          label={
            draft.published ? 'Update announcement' : 'Publish announcement'
          }
          onPress={() => save(true)}
        />
        <Action
          secondary
          label={draft.published ? 'Unpublish and save draft' : 'Save draft'}
          onPress={() => save(false)}
        />
        <Action
          secondary
          label="Cancel"
          onPress={() => {
            set(undefined);
            fail('');
          }}
        />
      </>
    );
  return (
    <>
      <Action
        label="+ New announcement"
        onPress={() =>
          set({
            id: 'post-' + Date.now(),
            title: '',
            body: '',
            updated: 0,
            published: false,
          })
        }
      />
      {!posts.length && <Text style={s.body}>No announcements yet.</Text>}
      {posts.map((p) => (
        <View key={p.id} style={s.card}>
          <Text style={s.accent}>
            {p.published ? 'Published' : 'Draft'} ·{' '}
            {new Date(p.updated).toLocaleString('en-PH')}
          </Text>
          <Text style={s.heading}>{p.title}</Text>
          <Text style={s.body}>{p.body}</Text>
          <View style={s.row}>
            <Action secondary label="Edit" onPress={() => set(p)} />
            <Action
              secondary
              label="Delete"
              onPress={() =>
                Alert.alert('Delete announcement?', p.title, [
                  { text: 'Cancel' },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () =>
                      setPosts((old) => old.filter((row) => row.id !== p.id)),
                  },
                ])
              }
            />
          </View>
        </View>
      ))}
    </>
  );
}
