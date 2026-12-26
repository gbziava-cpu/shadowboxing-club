import { useRef, useState } from 'react';
import { View, ScrollView, Pressable, Text, useWindowDimensions, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OnboardingSlide, ProgressBars, GlowBackground, Button } from '../src/components/auth';
import type { Slide } from '../src/components/auth/OnboardingSlide';
import { markOnboardingSeen } from '../src/hooks/useOnboarding';
import { colors, fonts, space, tap } from '../src/theme/tokens';

const SLIDES: Slide[] = [
  {
    headline: 'Train in\nthe shadow.',
    body: 'Classes, coaching and a ring that waits for no one. Meet Shadow, your corner man.',
    image: require('../assets/images/shadow.jpg'),
    tint: colors.slideTints[0],
  },
  {
    headline: 'Your pass is\nyour phone.',
    body: 'Show your QR code at the door. It refreshes every 30 seconds, so nobody can borrow it.',
    image: require('../assets/images/gym-render.jpg'),
    tint: colors.slideTints[1],
  },
  {
    headline: 'Book. Fight.\nRepeat.',
    body: 'Reserve your spot in group classes and get a reminder an hour before the bell.',
    placeholder: 'Shadow pose 2 (e.g. throwing a jab). Add the art to assets/images and swap it in.',
    tint: colors.slideTints[2],
  },
];

export default function Onboarding() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const scroller = useRef<any>(null);
  const [index, setIndex] = useState(0);
  const last = index === SLIDES.length - 1;

  const finish = async () => {
    await markOnboardingSeen();
    router.replace('/login');
  };
  const go = (i: number) => {
    const next = Math.max(0, Math.min(SLIDES.length - 1, i));
    scroller.current?.scrollTo({ x: next * width, animated: true });
    setIndex(next);
  };
  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  return (
    <View style={{ flex: 1 }}>
      <GlowBackground tint={SLIDES[index].tint} cy="38%" />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg, paddingHorizontal: space.xl, paddingTop: space.sm }}>
          <ProgressBars count={SLIDES.length} index={index} />
          <Pressable
            onPress={finish}
            accessibilityRole="button"
            accessibilityLabel="Skip introduction"
            hitSlop={8}
            style={{ minHeight: tap, minWidth: tap, alignItems: 'flex-end', justifyContent: 'center', opacity: last ? 0 : 1 }}
            disabled={last}
          >
            <Text style={{ color: colors.label, fontFamily: fonts.medium, fontSize: 14 }}>Skip</Text>
          </Pressable>
        </View>

        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onScrollEnd}
          scrollEventThrottle={16}
          style={{ flex: 1 }}
        >
          {SLIDES.map((s, i) => (
            <Pressable
              key={i}
              onPress={() => (i < SLIDES.length - 1 ? go(i + 1) : undefined)}
              accessible={false}
              style={{ width, flex: 1 }}
            >
              <OnboardingSlide slide={s} width={width} active={i === index} />
            </Pressable>
          ))}
        </ScrollView>

        <View style={{ paddingHorizontal: space.xl, paddingBottom: space.lg, gap: space.sm }}>
          <Button
            title={last ? 'Get started' : 'Next'}
            onPress={() => (last ? finish() : go(index + 1))}
            accessibilityHint={last ? 'Opens the log in screen' : 'Shows the next slide'}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}
