import { View, Text, Alert } from 'react-native';
import { router } from 'expo-router';
import { useStore, isActive } from '../../src/store/AppStore';
import { Screen, Card, H2, P, Button } from '../../src/components/ui';
import { colors, money } from '../../src/constants/theme';

function Stat({ label, value, color = colors.text }: { label: string; value: string | number; color?: string }) {
  return (
    <Card style={{ width: '47%' }}>
      <P size={12}>{label}</P>
      <Text style={{ color, fontSize: 24, fontWeight: '800' }}>{value}</Text>
    </Card>
  );
}

export default function Dashboard() {
  const { state, mode, logout, resetDemo } = useStore();
  const today = new Date().toDateString();
  const monthAgo = Date.now() - 30 * 86400000;
  const active = state.members.filter(isActive).length;
  const checkInsToday = state.checkIns.filter((c) => new Date(c.at).toDateString() === today).length;
  const revenue30 = state.payments.filter((p) => new Date(p.at).getTime() > monthAgo).reduce((s, p) => s + p.amount, 0);
  const lowStock = state.products.filter((p) => p.stock <= 5).length;
  const classesToday = state.classes.filter((c) => new Date(c.start).toDateString() === today);
  const nameOf = (id: string) => state.members.find((m) => m.id === id)?.name ?? 'Unknown';

  const sections: [string, string, string][] = [
    ['📷 Entrance scanner', 'Scan member QR codes at the door', '/admin/scan'],
    ['👥 Members', 'Memberships, extend, block, remove', '/admin/members'],
    ['📅 Class schedule', 'Add or remove classes, see who booked', '/admin/classes'],
    ['🛍️ Shop & orders', 'Products, prices, stock, sales', '/admin/shop'],
    ['📣 Content & settings', 'Announcements, plans, playlist, fights, chat', '/admin/content'],
  ];

  return (
    <Screen>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <Stat label="Members" value={state.members.length} />
        <Stat label="Active memberships" value={active} color={colors.success} />
        <Stat label="Check-ins today" value={checkInsToday} />
        <Stat label="Revenue, last 30 days" value={money(revenue30)} color={colors.accent} />
        <Stat label="Classes today" value={classesToday.length} />
        <Stat label="Low-stock items" value={lowStock} color={lowStock ? colors.warning : colors.text} />
      </View>

      {sections.map(([title, sub, href]) => (
        <Card key={href} onPress={() => router.push(href as any)}>
          <H2>{title}</H2>
          <P>{sub}</P>
        </Card>
      ))}

      <Card>
        <H2>Latest check-ins</H2>
        {state.checkIns.length === 0 && <P>No check-ins yet.</P>}
        {state.checkIns.slice(0, 8).map((c) => (
          <P key={c.id} color={colors.text}>{new Date(c.at).toLocaleString()} · {nameOf(c.memberId)}</P>
        ))}
      </Card>

      <Card>
        <H2>Latest payments</H2>
        {[...state.payments].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8).map((p) => (
          <P key={p.id}>{new Date(p.at).toLocaleDateString()} · {nameOf(p.memberId)} · {p.description} · {money(p.amount)}</P>
        ))}
      </Card>

      <Button variant="ghost" title="Open member app view" onPress={() => router.push('/')} />
      {mode === 'demo' && <Button
        variant="ghost"
        title="Reset demo data"
        onPress={() => Alert.alert('Reset demo data?', 'This erases every change made in the app and restores the sample data.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Reset', style: 'destructive', onPress: resetDemo }])}
      />}
      <Button variant="danger" title="Log out" onPress={async () => { await logout(); router.replace('/login'); }} />
    </Screen>
  );
}
