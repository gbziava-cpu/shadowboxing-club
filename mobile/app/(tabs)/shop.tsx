import { useState } from 'react';
import { Text, View, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../../src/store/AppStore';
import { Screen, Card, P, Button, Row, Pill } from '../../src/components/ui';
import { colors, money } from '../../src/constants/theme';

export default function Shop() {
  const { state, addToCart } = useStore();
  const [cat, setCat] = useState('All');
  const cats = ['All', ...Array.from(new Set(state.products.map((p) => p.category)))];
  const items = state.products.filter((p) => cat === 'All' || p.category === cat);
  const count = state.cart.reduce((n, c) => n + c.qty, 0);

  return (
    <Screen>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {cats.map((c) => <Pill key={c} label={c} active={c === cat} onPress={() => setCat(c)} />)}
      </ScrollView>

      {count > 0 && <Button title={`View cart (${count})`} onPress={() => router.push('/cart')} />}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {items.map((p) => (
          <Card key={p.id} style={{ width: '47%' }}>
            <Text style={{ fontSize: 44, textAlign: 'center' }}>{p.emoji}</Text>
            <Text style={{ color: colors.text, fontWeight: '700' }} numberOfLines={2}>{p.name}</Text>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={{ color: colors.text, fontWeight: '800' }}>{money(p.price)}</Text>
              <P size={12} color={p.stock > 0 ? colors.muted : colors.danger}>{p.stock > 0 ? `${p.stock} left` : 'Sold out'}</P>
            </Row>
            <Button small title="Add to cart" disabled={p.stock <= 0} onPress={() => addToCart(p.id)} />
          </Card>
        ))}
      </View>
    </Screen>
  );
}
