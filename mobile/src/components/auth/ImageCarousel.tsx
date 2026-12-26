import { useEffect } from 'react';
import { View, Image, ImageSourcePropType, useWindowDimensions } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing, cancelAnimation, useReducedMotion, SharedValue,
} from 'react-native-reanimated';
import { colors } from '../../theme/tokens';
import { Placeholder } from './Placeholder';

export type CarouselItem = { image?: ImageSourcePropType; placeholder?: string; label: string };

const CARD_W = 92;
const CARD_H = 120;
const GAP = 12;
const STEP = CARD_W + GAP;

function Card({ item, index, total, offset, screenW }: { item: CarouselItem; index: number; total: number; offset: SharedValue<number>; screenW: number }) {
  const loop = total * STEP;
  const style = useAnimatedStyle((): any => {
    // Position on the endless strip, wrapped so cards re-enter from the right.
    let x = (index * STEP - offset.value) % loop;
    if (x < -STEP) x += loop;
    const center = x + CARD_W / 2 - screenW / 2;
    const d = Math.max(-1.6, Math.min(1.6, center / (screenW / 2))); // -1 left edge … 1 right edge
    return {
      transform: [
        { translateX: x },
        { translateY: d * d * 26 },          // shallow curve: edges sit lower
        { rotate: `${d * 9}deg` },            // tilt toward the edges
      ],
    };
  });
  return (
    <Animated.View
      accessible={false}
      style={[{ position: 'absolute', left: 0, top: 0, width: CARD_W, height: CARD_H, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card }, style]}
    >
      {item.image
        ? <Image source={item.image} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        : <Placeholder label={item.placeholder ?? item.label} style={{ flex: 1 }} />}
    </Animated.View>
  );
}

/** Row of small rounded cards on a shallow curve, looping slowly sideways and cropped by the screen.
 *  Stops when the phone's reduced-motion setting is on. */
export function ImageCarousel({ items, speed = 22 }: { items: CarouselItem[]; speed?: number }) {
  const { width: screenW } = useWindowDimensions();
  const reduced = useReducedMotion();
  // Repeat the list until it is wider than the screen so the loop never shows a gap.
  const reps = Math.max(1, Math.ceil((screenW + STEP * 2) / (items.length * STEP)));
  const all = Array.from({ length: reps }, () => items).flat();
  const loop = all.length * STEP;
  const offset = useSharedValue(STEP); // start slightly shifted so the row is centered-ish

  useEffect(() => {
    if (reduced) { cancelAnimation(offset); return; }
    const start = offset.value % loop;
    offset.value = start;
    offset.value = withRepeat(withTiming(start + loop, { duration: (loop / speed) * 1000, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(offset);
  }, [reduced, loop, speed]);

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel="Photos from Shadowboxing Club"
      style={{ height: CARD_H + 50, marginHorizontal: -24, overflow: 'hidden' }}
    >
      {all.map((item, i) => <Card key={i} item={item} index={i} total={all.length} offset={offset} screenW={screenW} />)}
    </View>
  );
}
