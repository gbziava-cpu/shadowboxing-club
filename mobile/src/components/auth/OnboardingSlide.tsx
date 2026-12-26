import { View, Image, ImageSourcePropType, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';
import { colors, space, type } from '../../theme/tokens';
import { entrance } from '../../hooks/useEntrance';
import { Placeholder } from './Placeholder';

export type Slide = {
  headline: string;          // two short lines, separated by \n
  body: string;
  image?: ImageSourcePropType;
  placeholder?: string;      // shown when no image is supplied yet
  tint: string;
};

/** One onboarding page: large artwork, bold centered two-line headline, short body. */
export function OnboardingSlide({ slide, width, active }: { slide: Slide; width: number; active: boolean }) {
  const { height } = useWindowDimensions();
  const art = Math.max(180, Math.min(width - 48, 380, height * 0.42));
  return (
    <View style={{ width, flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xl, gap: space.xl }}>
      {active && (
        <>
          <Animated.View entering={entrance(0)} style={{ width: art, height: art, borderRadius: 28, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }}>
            {slide.image
              ? <Image source={slide.image} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessibilityIgnoresInvertColors />
              : <Placeholder label={slide.placeholder ?? 'Artwork'} style={{ flex: 1 }} />}
          </Animated.View>
          <Animated.Text entering={entrance(1)} accessibilityRole="header" style={type.headline}>{slide.headline}</Animated.Text>
          <Animated.Text entering={entrance(2)} style={[type.body, { textAlign: 'center', maxWidth: 320 }]}>{slide.body}</Animated.Text>
        </>
      )}
    </View>
  );
}
