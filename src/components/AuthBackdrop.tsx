import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { COLORS } from '../theme/tokens';

export function AuthBackdrop() {
  return (
    <View style={styles.container} pointerEvents="none">
      <Svg
        width="100%"
        height="260"
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
      >
        <Defs>
          <LinearGradient id="careGlow" x1="0.5" y1="0" x2="0.5" y2="1">
            <Stop
              offset="0%"
              stopColor={COLORS.primaryVibrant}
              stopOpacity="0.34"
            />
            <Stop
              offset="55%"
              stopColor={COLORS.lavenderBorder}
              stopOpacity="0.16"
            />
            <Stop
              offset="100%"
              stopColor={COLORS.surfaceMuted}
              stopOpacity="0"
            />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill="url(#careGlow)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 260,
  },
});
