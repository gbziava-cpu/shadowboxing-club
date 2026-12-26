import { useState } from 'react';
import { Alert, Text, Platform } from 'react-native';
import { useStore } from '../../src/store/AppStore';
import { Screen, Card, H2, P, Button, Row, Input } from '../../src/components/ui';
import { colors, money } from '../../src/constants/theme';

export default function AdminShop() {
  const { state, addProduct, updateProduct, deleteProduct } = useStore();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [emoji, setEmoji] = useState('🥊');

  const orders = state.payments.filter((p) => p.kind === 'shop');
  const sales = orders.reduce((s, p) => s + p.amount, 0);
  const nameOf = (id: string) => state.members.find((m) => m.id === id)?.name ?? 'Unknown';

  const add = () => {
    if (!name.trim() || !(Number(price) > 0)) return Alert.alert('Missing info', 'Enter a name and a price.');
    addProduct({ name: name.trim(), category: category.trim() || 'Other', price: Number(price), stock: Number(stock) || 0, emoji: emoji || '🥊' });
    setName(''); setPrice(''); setStock('');
  };

  const editPrice = (id: string, current: number) => {
    Alert.prompt('New price', undefined, (v) => Number(v) > 0 && updateProduct(id, { price: Number(v) }), 'plain-text', String(current), 'decimal-pad');
  };

  return (
    <Screen>
      <Card>
        <H2>Add a product</H2>
        <Row>
          <Input style={{ width: 60, textAlign: 'center' }} value={emoji} onChangeText={setEmoji} />
          <Input style={{ flex: 1 }} placeholder="Product name" value={name} onChangeText={setName} />
        </Row>
        <Input placeholder="Category (Gloves, Apparel…)" value={category} onChangeText={setCategory} />
        <Row>
          <Input style={{ flex: 1 }} placeholder="Price" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
          <Input style={{ flex: 1 }} placeholder="Stock" value={stock} onChangeText={setStock} keyboardType="number-pad" />
        </Row>
        <Button title="Add product" onPress={add} />
      </Card>

      <H2>Products</H2>
      {state.products.map((p) => (
        <Card key={p.id}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={{ color: colors.text, fontWeight: '700', flex: 1 }}>{p.emoji} {p.name}</Text>
            <Text style={{ color: colors.text, fontWeight: '800' }}>{money(p.price)}</Text>
          </Row>
          <P color={p.stock <= 5 ? colors.warning : colors.muted}>{p.category} · {p.stock} in stock</P>
          <Row style={{ flexWrap: 'wrap' }}>
            <Button small variant="ghost" title="−1" onPress={() => updateProduct(p.id, { stock: Math.max(0, p.stock - 1) })} />
            <Button small variant="ghost" title="+1" onPress={() => updateProduct(p.id, { stock: p.stock + 1 })} />
            <Button small variant="ghost" title="+10" onPress={() => updateProduct(p.id, { stock: p.stock + 10 })} />
            <Button small variant="ghost" title="Price −5" onPress={() => updateProduct(p.id, { price: Math.max(1, p.price - 5) })} />
            <Button small variant="ghost" title="Price +5" onPress={() => updateProduct(p.id, { price: p.price + 5 })} />
            {Platform.OS === 'ios' && <Button small variant="ghost" title="Set price" onPress={() => editPrice(p.id, p.price)} />}
            <Button small variant="danger" title="Delete" onPress={() => Alert.alert(`Delete ${p.name}?`, undefined, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => deleteProduct(p.id) }])} />
          </Row>
        </Card>
      ))}

      <H2>Orders · {money(sales)} total</H2>
      {orders.length === 0 && <P>No orders yet.</P>}
      {orders.map((o) => (
        <Card key={o.id}>
          <P color={colors.text}>{nameOf(o.memberId)} · {money(o.amount)}</P>
          <P>{new Date(o.at).toLocaleString()}</P>
          <P>{o.description}</P>
        </Card>
      ))}
    </Screen>
  );
}
