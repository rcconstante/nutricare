import { LatestAnnouncements } from '../components/Announcements';
import {
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  BuildingLibraryIcon,
  HeartIcon,
  UserGroupIcon,
  PlusCircleIcon,
  EyeIcon,
} from 'react-native-heroicons/outline';
import { COLORS, font } from '../../../theme/tokens';

const values = [
  {
    title: 'Our mission',
    Icon: HeartIcon,
    body: 'We provide care, education and a loving home where each child can grow in dignity and hope.',
  },
  {
    title: 'Our vision',
    Icon: EyeIcon,
    body: 'A community where every child is safe, well nourished and able to build a meaningful future.',
  },
];
function Unit({
  label,
  Icon,
  child,
}: {
  label: string;
  Icon: typeof HeartIcon;
  child?: boolean;
}) {
  return (
    <View style={[s.unit, child && { minWidth: 0, flex: 1 }]}>
      <Icon size={19} color={COLORS.primary} />
      <Text style={s.label}>{label}</Text>
    </View>
  );
}
export function HomeScreen({
  open,
  all,
}: {
  open: (id: string) => void;
  all: () => void;
}) {
  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <ImageBackground
        source={require('../../../../assets/donor-banner.png')}
        style={s.banner}
      >
        <View style={s.intro}>
          <Text style={s.kicker}>REV. FR. VINCENZO IDA</Text>
          <Text accessibilityRole="header" style={s.title}>
            Children’s Home Inc.
          </Text>
        </View>
      </ImageBackground>
      <LatestAnnouncements open={open} all={all} />
      <View style={s.card}>
        {values.map(({ title, Icon, body }, index) => (
          <View key={title} style={[s.row, index === 1 && s.line]}>
            <View style={s.badge}>
              <Icon color={COLORS.primary} size={22} />
            </View>
            <View style={{ flex: 1 }}>
              <Text accessibilityRole="header" style={s.heading}>
                {title}
              </Text>
              <Text style={s.body}>{body}</Text>
            </View>
          </View>
        ))}
      </View>
      <Text accessibilityRole="header" style={s.section}>
        How the Home is guided
      </Text>
      <View style={[s.card, s.tree]}>
        <Unit label="Board of Trustees" Icon={BuildingLibraryIcon} />
        <View style={s.stem} />
        <Unit label="SMC Directress" Icon={HeartIcon} />
        <View style={s.stem} />
        <View style={s.branch} />
        <View style={s.children}>
          <Unit child label="Care & Formation" Icon={UserGroupIcon} />
          <Unit child label="Health & Nutrition" Icon={PlusCircleIcon} />
        </View>
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.surfaceMuted },
  content: {
    padding: 18,
    paddingTop: 10,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
  banner: {
    backgroundColor: COLORS.primary,
    borderRadius: 22,
    overflow: 'hidden',
  },
  intro: {
    paddingHorizontal: 16,
    paddingVertical: 18,
    minHeight: 118,
    justifyContent: 'center',
    backgroundColor: '#00163536',
  },
  kicker: {
    ...font('bold'),
    color: '#D6E8FF',
    fontSize: 10,
    letterSpacing: 1,
  },
  title: {
    ...font('bold'),
    fontSize: 20,
    maxWidth: 155,
    lineHeight: 24,
    letterSpacing: -0.9,
    color: 'white',
    marginTop: 6,
  },

  card: {
    marginTop: 16,
    paddingHorizontal: 16,
    backgroundColor: 'white',
    borderRadius: 20,
    borderColor: COLORS.border,
    borderWidth: 1,
  },
  row: { flexDirection: 'row', gap: 12, paddingVertical: 18 },
  line: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.border,
  },
  badge: {
    backgroundColor: '#EDF4FF',
    height: 39,
    width: 39,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    ...font('semiBold'),
    fontSize: 17,
    color: COLORS.ink,
    letterSpacing: -0.35,
  },
  body: {
    ...font(),
    color: COLORS.inkMuted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 5,
  },
  section: {
    ...font('bold'),
    fontSize: 19,
    letterSpacing: -0.45,
    color: COLORS.ink,
    marginTop: 24,
  },
  tree: {
    alignItems: 'center',
    paddingVertical: 18,
    marginTop: 12,
    paddingHorizontal: 12,
  },
  unit: {
    minWidth: '60%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EDF4FF',
    paddingVertical: 13,
    paddingHorizontal: 10,
    borderRadius: 14,
    gap: 6,
  },
  label: {
    ...font('semiBold'),
    color: COLORS.primary,
    fontSize: 12,
    flexShrink: 1,
    textAlign: 'center',
  },
  stem: { width: 1.5, height: 16, backgroundColor: '#B4CBE9' },
  branch: {
    width: '51%',
    height: 14,
    borderColor: '#B4CBE9',
    borderWidth: 1.5,
    borderBottomWidth: 0,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  children: { width: '100%', flexDirection: 'row', gap: 8 },
});
