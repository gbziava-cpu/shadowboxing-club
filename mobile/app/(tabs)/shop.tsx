import { useCallback, useRef, useState } from 'react';
import { View, Text, FlatList, Pressable, LayoutChangeEvent, NativeSyntheticEvent, NativeScrollEvent, StyleSheet, Platform } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { useStore } from '../../src/store/AppStore';
import { BuildMedia, Stepper, CategoryTabs } from '../../src/components/showcase';
import { Button } from '../../src/components/auth';
import { productMedia } from '../../src/media/productMedia';
import { colors, fonts } from '../../src/theme/tokens';
import { money } from '../../src/constants/theme';
import type { Product } from '../../src/store/types';

// Short lines under each title. Keep them factual: no specs that haven't been confirmed.
const LINES: Record<string, string> = {
  Gloves: 'Bag work. Pads. Sparring.',
  Wraps: 'Protect the hands that do the work.',
  Protection: 'Walk out the way you walked in.',
  Training: 'Footwork, timing, conditioning.',
  Apparel: 'Train in it. Wear it out.',
};

/** Splits a product name over two lines for the big title. */
function twoLines(name: string) {
  const words = name.split(' ');
  if (words.length < 2) return name;
  const half = Math.ceil(words.length / 2);
  return `${words.slice(0, half).join(' ')}\n${words.slice(half).join(' ')}`;
}

function Page({ p, height, active, last, onNext }: { p: Product; height: number; active: boolean; last: boolean; onNext: () => void }) {
  const { addToCart } = useStore();
  const [shown, setShown] = useState(false);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const media = productMedia(p.name);
  const reveal = useCallback(() => setShown(true), []);
  const fade = (i: number) => FadeIn.duration(350).delay([0, 50, 90][Math.min(i, 2)]);

  const add = () => {
    for (let i = 0; i < qty; i++) addToCart(p.id);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <View style={{ height, overflow: 'hidden', backgroundColor: colors.bg }}>
      {/* Media fills the lower part and melts into the page above it. On short phones it starts
          lower, so the product never sits under the price and buttons (which end ~370 px down). */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: Math.max(height * 0.38, 330) }}>
        <BuildMedia media={media} placeholder={`${p.name}: build video not made yet`} active={active} onReveal={reveal} />
        <Svg style={{ position: 'absolute', left: 0, right: 0, top: -1, height: '34%' } as any} width="100%" height="100%" preserveAspectRatio="none" pointerEvents="none">
          <Defs>
            <LinearGradient id="melt" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.bg} stopOpacity={1} />
              <Stop offset="0.25" stopColor={colors.bg} stopOpacity={0.85} />
              <Stop offset="0.6" stopColor={colors.bg} stopOpacity={0.4} />
              <Stop offset="1" stopColor={colors.bg} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#melt)" />
        </Svg>
      </View>

      {/* Copy pops in mid-build, all at once with a tiny stagger. */}
      <View style={{ position: 'absolute', left: 22, right: 22, top: 118 }}>
        {shown && (
          <>
            <Animated.Text entering={fade(0)} accessibilityRole="header" style={s.title}>{twoLines(p.name)}</Animated.Text>
            <Animated.Text entering={fade(1)} style={s.desc}>{LINES[p.category] ?? p.category}</Animated.Text>
            <Animated.View entering={fade(2)}>
              <Text style={s.meta}>{p.stock > 0 ? `${p.stock} in stock` : 'Sold out'}</Text>
              <Text style={s.price}>{money(p.price)}</Text>
              <View style={{ flexDirection: 'row', gap: 12, marginTop: 16, alignItems: 'center' }}>
                <Stepper value={qty} onChange={setQty} />
                <Button
                  title={p.stock <= 0 ? 'Sold out' : added ? 'Added ✓' : 'Add to cart'}
                  onPress={add}
                  disabled={p.stock <= 0}
                  style={{ flex: 1, minHeight: 52 }}
                />
              </View>
            </Animated.View>
          </>
        )}
      </View>

      <Pressable
        onPress={onNext}
        accessibilityRole="button"
        accessibilityLabel={last ? 'Back to first product' : 'Next product'}
        hitSlop={10}
        style={{ position: 'absolute', alignSelf: 'center', bottom: 12, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(13,13,13,0.55)', alignItems: 'center', justifyContent: 'center' }}
      >
        <Ionicons name={last ? 'chevron-up' : 'chevron-down'} size={26} color={colors.text} style={{ opacity: 0.9 }} />
      </Pressable>
    </View>
  );
}

export default function Shop() {
  const { state } = useStore();
  const list = useRef<FlatList<Product>>(null);
  const [height, setHeight] = useState(0);
  const [index, setIndex] = useState(0);
  // Fixed category order (gloves first); within a category, items with a build video lead.
  const ORDER = ['Gloves', 'Wraps', 'Protection', 'Training', 'Apparel'];
  const rank = (c: string) => (ORDER.indexOf(c) + 1 || 99);
  const products = [...state.products].sort((a, b) =>
    rank(a.category) - rank(b.category) || Number(!productMedia(a.name)) - Number(!productMedia(b.name)) || a.name.localeCompare(b.name));
  const cats = Array.from(new Set(products.map((p) => p.category)));
  const activeCat = Math.max(0, cats.indexOf(products[index]?.category));
  const count = state.cart.reduce((n, c) => n + c.qty, 0);

  const goTo = (i: number) => {
    const next = ((i % products.length) + products.length) % products.length;
    list.current?.scrollToIndex({ index: next, animated: true });
    setIndex(next);
  };
  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (height) setIndex(Math.round(e.nativeEvent.contentOffset.y / height));
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }} onLayout={(e: LayoutChangeEvent) => setHeight(e.nativeEvent.layout.height)}>
      {height > 0 && (
        <FlatList
          ref={list}
          data={products}
          keyExtractor={(p) => p.id}
          pagingEnabled
          decelerationRate="fast"
          snapToInterval={height}
          showsVerticalScrollIndicator={false}
          getItemLayout={(_, i) => ({ length: height, offset: height * i, index: i })}
          onMomentumScrollEnd={onEnd}
          onScrollEndDrag={Platform.OS === 'web' ? onEnd : undefined}
          windowSize={3}
          renderItem={({ item, index: i }) => (
            <Page p={item} height={height} active={i === index} last={i === products.length - 1} onNext={() => goTo(i + 1)} />
          )}
        />
      )}

      {/* Fixed top bar: never moves; a dark fade keeps it readable over dust and smoke. */}
      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        <Svg style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 150 } as any} width="100%" height="100%" preserveAspectRatio="none" pointerEvents="none">
          <Defs>
            <LinearGradient id="top" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.bg} stopOpacity={0.85} />
              <Stop offset="1" stopColor={colors.bg} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#top)" />
        </Svg>
        <SafeAreaView edges={['top']} pointerEvents="box-none">
          <View pointerEvents="box-none" style={{ height: 50, marginHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: 'rgba(242,242,240,0.28)' }}>
            <Text style={{ color: colors.text, fontFamily: fonts.bold, fontSize: 15, letterSpacing: 3.5 }}>THE SHOP</Text>
            <Pressable onPress={() => router.push('/cart')} accessibilityRole="button" accessibilityLabel={`Cart, ${count} items`} style={{ width: 44, height: 44, alignItems: 'flex-end', justifyContent: 'center' }}>
              <Ionicons name="bag-outline" size={24} color={colors.text} />
              {count > 0 && (
                <View style={{ position: 'absolute', right: -6, top: 4, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
                  <Text style={{ color: colors.onAccent, fontFamily: fonts.bold, fontSize: 11 }}>{count}</Text>
                </View>
              )}
            </Pressable>
          </View>
          <CategoryTabs tabs={cats} active={activeCat} onPress={(c) => goTo(products.findIndex((p) => p.category === cats[c]))} />
        </SafeAreaView>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  title: { color: colors.text, fontFamily: fonts.bold, fontSize: 40, lineHeight: 42, letterSpacing: -0.5 },
  desc: { color: colors.muted, fontFamily: fonts.regular, fontSize: 15, marginTop: 10 },
  meta: { color: colors.muted, fontFamily: fonts.regular, fontSize: 13, marginTop: 8 },
  price: { color: colors.text, fontFamily: fonts.bold, fontSize: 30, marginTop: 6 },
});
