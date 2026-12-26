import { View } from 'react-native';
import { COLORS } from '../theme/tokens';

export function BlankScreen() {
  return <View style={{ flex: 1, backgroundColor: COLORS.surfaceMuted }} />;
}
