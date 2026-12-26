import { ScrollView, Text, StyleSheet, Image } from 'react-native';
import { COLORS, font } from '../../../theme/tokens';
export function AboutScreen() {
  const banner = require('../../../../assets/donor-banner.png');
  const image = Image.resolveAssetSource(banner);
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Image
        source={require('../../../../assets/icon.png')}
        resizeMode="contain"
        style={s.icon}
      />
      <Text style={s.title}>NutriCare</Text>
      <Text style={s.text}>
        NutriCare connects registered donors with Rev. Fr. Vincenzo Ida
        Children’s Home Inc.
      </Text>
      <Text style={s.text}>
        The SMC Sisters and staff share requests for supplies and financial
        support. Donors can respond to requests, follow their contributions and
        message staff directly.
      </Text>
      <Text style={s.text}>
        Staff verify monetary donations manually. NutriCare does not process
        payments.
      </Text>
      <Image
        resizeMode="contain"
        source={banner}
        style={{
          width: '100%',
          height: undefined,
          maxWidth: 432,
          alignSelf: 'center',
          aspectRatio:
            image?.width && image.height ? image.width / image.height : 3,
          borderRadius: 16,
        }}
      />
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page: {
    padding: 24,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
    gap: 16,
  },
  icon: { width: 52, height: 52, borderRadius: 17 },
  title: { ...font('bold'), fontSize: 24, color: COLORS.ink },
  text: { ...font(), fontSize: 16, lineHeight: 25, color: COLORS.inkMuted },
});
