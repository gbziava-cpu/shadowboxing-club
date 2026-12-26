import { ReactNode } from 'react';
import { View, Text, KeyboardAvoidingView, ScrollView, Platform, Pressable } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlowBackground } from './GlowBackground';
import { ImageCarousel, CarouselItem } from './ImageCarousel';
import { entrance } from '../../hooks/useEntrance';
import { colors, fonts, space, tap, type } from '../../theme/tokens';

export const CAROUSEL: CarouselItem[] = [
  { label: 'Shadow', image: require('../../../assets/images/shadow.jpg') },
  { label: 'The gym', image: require('../../../assets/images/gym-render.jpg') },
  { label: 'Coach photo', placeholder: 'Coach photo' },
  { label: 'Top view', image: require('../../../assets/images/gym-top.jpg') },
  { label: 'Members training', placeholder: 'Members training' },
  { label: 'Floor plan', image: require('../../../assets/images/floor-plan.jpg') },
];

type Props = {
  headline: string;
  subtitle: string;
  children: ReactNode;          // fields + primary button
  footerText: string;
  footerAction: string;
  onFooter: () => void;
  extra?: ReactNode;            // shown under the footer (demo shortcuts)
};

/** Shared layout for Log in and Sign up: headline, form, carousel, switch link. */
export function AuthLayout({ headline, subtitle, children, footerText, footerAction, onFooter, extra }: Props) {
  return (
    <View style={{ flex: 1 }}>
      <GlowBackground cy="18%" />
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, paddingHorizontal: space.xl, paddingTop: space.xxl, paddingBottom: space.xxl, gap: space.lg }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            showsVerticalScrollIndicator={false}
          >
            <Animated.View entering={entrance(0)} style={{ gap: space.sm, marginBottom: space.sm }}>
              <Text accessibilityRole="header" style={type.headline}>{headline}</Text>
              <Text style={[type.body, { textAlign: 'center' }]}>{subtitle}</Text>
            </Animated.View>

            {children}

            <View style={{ flex: 1, minHeight: space.lg }} />
            <Animated.View entering={entrance(6)}>
              <ImageCarousel items={CAROUSEL} />
            </Animated.View>

            <Animated.View entering={entrance(7)} style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
              <Text style={[type.body, { fontSize: 14 }]}>{footerText} </Text>
              <Pressable onPress={onFooter} accessibilityRole="link" accessibilityLabel={footerAction} hitSlop={10} style={{ minHeight: tap, justifyContent: 'center' }}>
                <Text style={{ color: colors.accent, fontFamily: fonts.bold, fontSize: 14 }}>{footerAction}</Text>
              </Pressable>
            </Animated.View>
            {extra}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

/** Wraps a form element in the staggered entrance. */
export function Rise({ order, children }: { order: number; children: ReactNode }) {
  return <Animated.View entering={entrance(order)}>{children}</Animated.View>;
}

/** Inline banner for form-level errors and notices. */
export function FormMessage({ text, tone }: { text: string; tone: 'error' | 'notice' }) {
  if (!text) return null;
  const c = tone === 'error' ? colors.danger : colors.success;
  return (
    <View accessibilityLiveRegion="polite" style={{ borderRadius: 14, borderWidth: 1, borderColor: c, backgroundColor: c + '14', paddingVertical: 10, paddingHorizontal: 14 }}>
      <Text style={{ color: c, fontFamily: fonts.medium, fontSize: 14, textAlign: 'center' }}>{text}</Text>
    </View>
  );
}
