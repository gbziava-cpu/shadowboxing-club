import { router } from 'expo-router';
import { useStore } from '../../src/store/AppStore';
import { Screen, Card, H2, P, Button } from '../../src/components/ui';
import { money } from '../../src/constants/theme';

export default function More() {
  const { state, logout } = useStore();
  const myPayments = state.payments.filter((p) => p.memberId === state.user!.id).sort((a, b) => b.at.localeCompare(a.at));

  const links: [string, string, string][] = [
    ['🏢 The Gym', 'The space, the equipment and the floor plan', '/gym'],
    ['💳 Membership plans', 'Buy or renew your membership', '/membership'],
    ['🏆 Legendary fights', 'The greatest fights and what to learn from them', '/fights'],
    ['🎵 Boxing playlist', 'Training music picked by the club', '/playlist'],
    ['🛒 Cart', 'Your equipment cart', '/cart'],
  ];

  return (
    <Screen>
      {links.map(([title, sub, href]) => (
        <Card key={href} onPress={() => router.push(href as any)}>
          <H2>{title}</H2>
          <P>{sub}</P>
        </Card>
      ))}

      {state.user?.role === 'owner' && <Button title="Open admin panel" onPress={() => router.push('/admin')} />}

      <Card>
        <H2>Purchase history</H2>
        {myPayments.length === 0 && <P>No purchases yet.</P>}
        {myPayments.map((p) => (
          <P key={p.id}>{new Date(p.at).toLocaleDateString()} · {p.description} · {money(p.amount)}</P>
        ))}
      </Card>

      <P>Signed in as {state.user?.email}</P>
      <Button title="Log out" variant="danger" onPress={logout} />
    </Screen>
  );
}
