import { useState } from 'react';
import { Alert } from 'react-native';
import { useStore, isActive } from '../../src/store/AppStore';
import { Screen, Card, H2, P, Button, Row, Input, Pill, fmtDate } from '../../src/components/ui';
import { colors } from '../../src/constants/theme';

type Filter = 'all' | 'active' | 'expired' | 'blocked';

export default function Members() {
  const { state, extendMember, setBanned, deleteMember } = useStore();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const list = state.members
    .filter((m) => `${m.name} ${m.email}`.toLowerCase().includes(q.toLowerCase()))
    .filter((m) => filter === 'all' || (filter === 'active' ? isActive(m) : filter === 'blocked' ? m.banned : !isActive(m) && !m.banned));

  const visits = (id: string) => state.checkIns.filter((c) => c.memberId === id).length;
  const planName = (id: string | null) => state.plans.find((p) => p.id === id)?.name ?? 'No plan';

  return (
    <Screen>
      <Input placeholder="Search by name or email" value={q} onChangeText={setQ} autoCapitalize="none" />
      <Row style={{ flexWrap: 'wrap' }}>
        {(['all', 'active', 'expired', 'blocked'] as Filter[]).map((f) => (
          <Pill key={f} label={f[0].toUpperCase() + f.slice(1)} active={filter === f} onPress={() => setFilter(f)} />
        ))}
      </Row>
      <P>{list.length} members</P>

      {list.map((m) => {
        const active = isActive(m);
        return (
          <Card key={m.id}>
            <H2>{m.name}</H2>
            <P>{m.email}</P>
            <P color={m.banned ? colors.danger : active ? colors.success : colors.warning}>
              {m.banned ? 'Blocked' : active ? `${planName(m.planId)} · until ${fmtDate(m.expiresAt!)}` : m.expiresAt ? `Expired ${fmtDate(m.expiresAt)}` : 'Never bought a plan'}
            </P>
            <P>Joined {fmtDate(m.joinedAt)} · {visits(m.id)} {visits(m.id) === 1 ? 'visit' : 'visits'}</P>
            <Row style={{ flexWrap: 'wrap' }}>
              <Button small variant="ghost" title="+7 days" onPress={() => extendMember(m.id, 7)} />
              <Button small variant="ghost" title="+30 days" onPress={() => extendMember(m.id, 30)} />
              <Button small variant="ghost" title={m.banned ? 'Unblock' : 'Block'} onPress={() => setBanned(m.id, !m.banned)} />
              <Button
                small
                variant="danger"
                title="Remove"
                onPress={() => Alert.alert(`Remove ${m.name}?`, 'This permanently deletes their account, bookings and visit history.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: () => deleteMember(m.id) }])}
              />
            </Row>
          </Card>
        );
      })}
    </Screen>
  );
}
