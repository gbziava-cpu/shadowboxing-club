import { Alert } from 'react-native';
import { useStore, isActive } from '../src/store/AppStore';
import { Screen, Card, H1, H2, P, Button, Row, fmtDate } from '../src/components/ui';
import { colors, money } from '../src/constants/theme';

export default function Membership() {
  const { state, me, buyPlan } = useStore();
  const active = isActive(me);

  const buy = (planId: string) => {
    const plan = state.plans.find((p) => p.id === planId)!;
    // Phase 2: this opens a real Stripe payment sheet. Gym memberships are a
    // real-world service, so Apple/Google allow paying outside in-app purchase.
    Alert.alert(`Buy ${plan.name}?`, `${money(plan.price)}. This is a demo payment; no card is charged.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Pay',
        onPress: async () => {
          const err = await buyPlan(planId);
          if (!err) Alert.alert('Payment successful 🎉', 'Your QR pass is ready in the My Pass tab.');
        },
      },
    ]);
  };

  return (
    <Screen>
      <H1>Choose your plan</H1>
      {active && <P color={colors.success}>Your membership is active until {fmtDate(me!.expiresAt!)}. Buying again adds time to it.</P>}
      {state.plans.map((p) => (
        <Card key={p.id} style={me?.planId === p.id && active ? { borderColor: colors.accent } : undefined}>
          <Row style={{ justifyContent: 'space-between' }}>
            <H2>{p.name}</H2>
            <H2>{money(p.price)}</H2>
          </Row>
          {p.perks.map((perk) => <P key={perk}>✓ {perk}</P>)}
          <Button title={active ? 'Extend' : 'Buy'} onPress={() => buy(p.id)} />
        </Card>
      ))}
    </Screen>
  );
}
