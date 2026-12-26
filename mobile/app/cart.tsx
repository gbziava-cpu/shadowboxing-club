import { Alert, Text } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../src/store/AppStore';
import { Screen, Card, H2, P, Button, Row } from '../src/components/ui';
import { colors, money } from '../src/constants/theme';

export default function Cart() {
  const { state, changeQty, checkout } = useStore();
  const lines = state.cart.map((c) => ({ ...c, p: state.products.find((p) => p.id === c.productId) })).filter((l) => l.p);
  const total = lines.reduce((s, l) => s + l.p!.price * l.qty, 0);

  const pay = () => {
    Alert.alert('Confirm order', `${money(total)}. This is a demo payment; no card is charged. Pick up your gear at the front desk.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Pay',
        onPress: async () => {
          const err = await checkout();
          if (err) Alert.alert('Order failed', err);
          else { Alert.alert('Order placed ✅', 'Collect it at the front desk.'); router.back(); }
        },
      },
    ]);
  };

  return (
    <Screen>
      {lines.length === 0 && <P>Your cart is empty.</P>}
      {lines.map((l) => (
        <Card key={l.productId}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={{ color: colors.text, fontWeight: '700', flex: 1 }}>{l.p!.emoji} {l.p!.name}</Text>
            <Text style={{ color: colors.text }}>{money(l.p!.price * l.qty)}</Text>
          </Row>
          <Row>
            <Button small variant="ghost" title="−" onPress={() => changeQty(l.productId, -1)} />
            <Text style={{ color: colors.text, minWidth: 24, textAlign: 'center' }}>{l.qty}</Text>
            <Button small variant="ghost" title="+" onPress={() => changeQty(l.productId, 1)} disabled={l.qty >= l.p!.stock} />
          </Row>
        </Card>
      ))}
      {lines.length > 0 && (
        <>
          <Row style={{ justifyContent: 'space-between' }}>
            <H2>Total</H2>
            <H2>{money(total)}</H2>
          </Row>
          <Button title="Pay now" onPress={pay} />
        </>
      )}
    </Screen>
  );
}
