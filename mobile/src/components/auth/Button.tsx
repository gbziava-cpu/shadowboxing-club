import { Pressable, Text, ActivityIndicator, ViewStyle } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { colors, radii, tap, type } from '../../theme/tokens';

const APressable = Animated.createAnimatedComponent(Pressable);

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'text';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityHint?: string;
};

/** Full-width yellow pill (the only primary button), or a quiet text button. Scales to 0.97 on press. */
export function Button({ title, onPress, variant = 'primary', loading, disabled, style, accessibilityHint }: Props) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const primary = variant === 'primary';
  const off = disabled || loading;
  return (
    <APressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.97, { damping: 20, stiffness: 400 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 20, stiffness: 400 }); }}
      hitSlop={primary ? 0 : 8}
      style={[
        {
          minHeight: primary ? 56 : tap,
          borderRadius: radii.pill,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 20,
          backgroundColor: primary ? colors.accent : 'transparent',
          opacity: disabled && !loading ? 0.5 : 1,
          alignSelf: primary ? 'stretch' : 'center',
        },
        style,
        anim,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={primary ? colors.onAccent : colors.text} />
      ) : (
        <Text style={[type.button, { color: primary ? colors.onAccent : colors.text, fontSize: primary ? 16 : 14 }]}>{title}</Text>
      )}
    </APressable>
  );
}
