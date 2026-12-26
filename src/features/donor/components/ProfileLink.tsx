import { Pressable, Text } from 'react-native';
import { Avatar } from './Avatar';
import { COLORS, font } from '../../../theme/tokens';
export function ProfileLink({
  name,
  photo,
  onPress,
}: {
  name: string;
  photo?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={'Open profile for ' + name}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        minHeight: 48,
        opacity: pressed ? 0.65 : 1,
      })}
    >
      <Avatar name={name} photo={photo} size={39} />
      <Text
        numberOfLines={1}
        style={{
          ...font('bold'),
          fontSize: 18,
          color: COLORS.ink,
          flexShrink: 1,
        }}
      >
        {name}
      </Text>
    </Pressable>
  );
}
