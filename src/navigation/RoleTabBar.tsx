import Svg, { Rect } from 'react-native-svg';
import type {
  BottomTabBarProps,
  BottomTabNavigationOptions,
} from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowRightOnRectangleIcon } from 'react-native-heroicons/outline';
import { COLORS, font } from '../theme/tokens';

export function headerOptions(
  onLogout: () => void,
): BottomTabNavigationOptions {
  return {
    headerShadowVisible: false,
    headerTitleAlign: 'left',
    headerTitleStyle: { ...font('bold'), fontSize: 24, color: COLORS.ink },
    headerStyle: { backgroundColor: COLORS.surfaceMuted },
    headerRight: () => (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Log out"
        onPress={onLogout}
        style={styles.logout}
      >
        <ArrowRightOnRectangleIcon size={23} color={COLORS.inkMuted} />
      </Pressable>
    ),
  };
}

export function RoleTabBar({
  state,
  navigation,
  descriptors,
  insets,
}: BottomTabBarProps) {
  return (
    <View
      style={[
        styles.frame,
        {
          paddingBottom: Math.max(insets.bottom, 12),
          paddingLeft: insets.left + 12,
          paddingRight: insets.right + 12,
        },
      ]}
    >
      <View style={styles.shadow}>
        <View style={styles.bar} accessibilityRole="tablist">
          {state.routes.map((route, index) => {
            const focused = index === state.index;
            const { options } = descriptors[route.key];
            const color = focused ? COLORS.primary : COLORS.inkMuted;
            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityLabel={route.name}
                accessibilityState={{ selected: focused }}
                style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
                onPress={() => {
                  const event = navigation.emit({
                    type: 'tabPress',
                    target: route.key,
                    canPreventDefault: true,
                  });
                  if (!focused && !event.defaultPrevented)
                    navigation.navigate(route.name);
                }}
                onLongPress={() =>
                  navigation.emit({ type: 'tabLongPress', target: route.key })
                }
              >
                <View style={styles.pill}>
                  {focused && (
                    <Svg
                      pointerEvents="none"
                      style={StyleSheet.absoluteFill}
                      width="100%"
                      height={30}
                    >
                      <Rect
                        width="100%"
                        height={30}
                        rx={15}
                        ry={15}
                        fill={COLORS.primary}
                      />
                    </Svg>
                  )}
                  {options.tabBarIcon?.({
                    focused,
                    color: focused ? 'white' : color,
                    size: 21,
                  })}
                  {options.tabBarBadge ? (
                    <View
                      accessibilityLabel="Unread messages"
                      style={{
                        position: 'absolute',
                        right: 1,
                        top: 0,
                        width: 10,
                        height: 10,
                        borderRadius: 5,
                        backgroundColor: '#D64256',
                        borderWidth: 1.5,
                        borderColor: 'white',
                      }}
                    />
                  ) : null}
                </View>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={[
                    styles.label,
                    { color },
                    font(focused ? 'semiBold' : 'medium'),
                  ]}
                >
                  {route.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  frame: { backgroundColor: COLORS.surfaceMuted, paddingTop: 8 },
  shadow: {
    backgroundColor: 'white',
    borderRadius: 22,
    shadowColor: COLORS.ink,
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 14,
    elevation: 5,
  },
  bar: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 22,
    paddingHorizontal: 4,
    paddingVertical: 9,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.border,
  },
  tab: { flex: 1, alignItems: 'center', gap: 4, minHeight: 48 },
  label: { fontSize: 11, lineHeight: 15 },
  pill: {
    width: 54,
    maxWidth: '96%',
    height: 30,

    alignItems: 'center',
    justifyContent: 'center',
  },

  pressed: { opacity: 0.65 },
  logout: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
});
