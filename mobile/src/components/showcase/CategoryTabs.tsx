import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, LayoutChangeEvent } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing, useReducedMotion } from 'react-native-reanimated';
import { colors, fonts } from '../../theme/tokens';

const ease = Easing.bezier(0.65, 0, 0.35, 1);

/** Fixed tabs with separators; only the yellow underline slides to the active tab. */
export function CategoryTabs({ tabs, active, onPress }: { tabs: string[]; active: number; onPress: (i: number) => void }) {
  const reduced = useReducedMotion();
  const layouts = useRef<{ x: number; w: number }[]>([]);
  const [measured, setMeasured] = useState(0);
  const x = useSharedValue(0);
  const w = useSharedValue(0);

  useEffect(() => {
    const l = layouts.current[active];
    if (!l) return;
    const cfg = { duration: reduced ? 0 : 550, easing: ease };
    x.value = withTiming(l.x, cfg);
    w.value = withTiming(l.w, cfg);
  }, [active, measured, reduced]);

  const line = useAnimatedStyle(() => ({ width: w.value, transform: [{ translateX: x.value }] }));
  const onLayout = (i: number) => (e: LayoutChangeEvent) => {
    layouts.current[i] = { x: e.nativeEvent.layout.x, w: e.nativeEvent.layout.width };
    setMeasured((m) => m + 1);
  };

  return (
    <View accessibilityRole="tablist" style={{ alignSelf: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {tabs.map((t, i) => (
          <View key={t} style={{ flexDirection: 'row', alignItems: 'center' }}>
            {i > 0 && <View style={{ width: 1, height: 14, backgroundColor: 'rgba(242,242,240,0.45)', marginHorizontal: 7 }} />}
            <Pressable
              onLayout={onLayout(i)}
              onPress={() => onPress(i)}
              accessibilityRole="tab"
              accessibilityState={{ selected: i === active }}
              accessibilityLabel={t}
              style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 2 }}
            >
              <Text style={{ fontFamily: fonts.medium, fontSize: 10.5, letterSpacing: 0.9, color: i === active ? colors.text : colors.muted }}>{t.toUpperCase()}</Text>
            </Pressable>
          </View>
        ))}
      </View>
      <Animated.View style={[{ position: 'absolute', left: 0, bottom: 8, height: 2, backgroundColor: colors.accent }, line]} />
    </View>
  );
}
