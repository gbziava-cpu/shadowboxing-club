import { View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { colors } from '../../theme/tokens';

function Bar({ filled }: { filled: boolean }) {
  const fill = useAnimatedStyle(() => ({ width: withTiming(filled ? '100%' : '0%', { duration: 320 }) }));
  return (
    <View style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(242,242,240,0.18)', overflow: 'hidden' }}>
      <Animated.View style={[{ height: '100%', backgroundColor: colors.text }, fill]} />
    </View>
  );
}

/** Thin segmented bars; segments up to the current one are filled. */
export function ProgressBars({ count, index }: { count: number; index: number }) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${index + 1} of ${count}`}
      style={{ flexDirection: 'row', gap: 6, flex: 1 }}
    >
      {Array.from({ length: count }, (_, i) => <Bar key={i} filled={i <= index} />)}
    </View>
  );
}
