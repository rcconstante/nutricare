import { Image, Text, View } from 'react-native';
import { COLORS, font } from '../../../theme/tokens';

export function Avatar({
  photo,
  name,
  size,
}: {
  photo?: string;
  name: string;
  size: number;
}) {
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (photo)
    return <Image source={{ uri: photo }} style={shape} resizeMode="cover" />;
  const words = name.trim().split(/\s+/);
  const initials =
    words.length > 1
      ? words[0][0] + words[words.length - 1][0]
      : words[0].slice(0, 1);
  return (
    <View
      style={[
        shape,
        {
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#E8F1FF',
        },
      ]}
    >
      <Text
        style={{
          ...font('bold'),
          fontSize: Math.round(size * 0.35),
          color: COLORS.primary,
        }}
      >
        {initials.toUpperCase()}
      </Text>
    </View>
  );
}
