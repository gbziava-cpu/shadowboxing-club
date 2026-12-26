import { useState } from 'react';
import { Alert, View } from 'react-native';
import { useStore } from '../../src/store/AppStore';
import { Screen, Card, H2, P, Button, Row, Input, fmtDate, fmtTime } from '../../src/components/ui';
import { colors } from '../../src/constants/theme';

const pad = (n: number) => String(n).padStart(2, '0');
const tomorrow18 = () => {
  const d = new Date(Date.now() + 86400000);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} 18:00`;
};

export default function AdminClasses() {
  const { state, addClass, deleteClass } = useStore();
  const [title, setTitle] = useState('');
  const [coach, setCoach] = useState('');
  const [when, setWhen] = useState(tomorrow18());
  const [duration, setDuration] = useState('60');
  const [capacity, setCapacity] = useState('20');
  const [showPast, setShowPast] = useState(false);

  const now = new Date().toISOString();
  const list = state.classes.filter((c) => showPast || c.start >= now);
  const nameOf = (id: string) => state.members.find((m) => m.id === id)?.name ?? 'Unknown';

  const add = () => {
    const start = new Date(when.trim().replace(' ', 'T'));
    if (!title.trim() || !coach.trim()) return Alert.alert('Missing info', 'Enter a class name and a coach.');
    if (isNaN(start.getTime())) return Alert.alert('Wrong date', 'Use the format YYYY-MM-DD HH:MM, for example 2027-01-05 18:30');
    addClass({ title: title.trim(), coach: coach.trim(), start: start.toISOString(), durationMin: Number(duration) || 60, capacity: Number(capacity) || 20 });
    setTitle('');
    Alert.alert('Class added', 'Members can book it now.');
  };

  return (
    <Screen>
      <Card>
        <H2>Add a class</H2>
        <Input placeholder="Class name (e.g. Kids Boxing)" value={title} onChangeText={setTitle} />
        <Input placeholder="Coach" value={coach} onChangeText={setCoach} />
        <View style={{ gap: 4 }}>
          <P size={12}>Date and time</P>
          <Input placeholder="YYYY-MM-DD HH:MM" value={when} onChangeText={setWhen} autoCapitalize="none" accessibilityLabel="Date and time" />
        </View>
        <Row style={{ alignItems: 'flex-start' }}>
          <View style={{ flex: 1, gap: 4 }}>
            <P size={12}>Length (minutes)</P>
            <Input placeholder="Minutes" value={duration} onChangeText={setDuration} keyboardType="number-pad" accessibilityLabel="Length in minutes" />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <P size={12}>Spots</P>
            <Input placeholder="Spots" value={capacity} onChangeText={setCapacity} keyboardType="number-pad" accessibilityLabel="Spots" />
          </View>
        </Row>
        <Button title="Add class" onPress={add} />
      </Card>

      <Button small variant="ghost" title={showPast ? 'Hide past classes' : 'Show past classes'} onPress={() => setShowPast(!showPast)} />

      {list.map((c) => {
        const booked = state.bookings[c.id] ?? [];
        return (
          <Card key={c.id}>
            <Row style={{ justifyContent: 'space-between' }}>
              <H2>{c.title}</H2>
              <P color={colors.text}>{booked.length}/{c.capacity}</P>
            </Row>
            <P>{fmtDate(c.start)} · {fmtTime(c.start)} · {c.coach} · {c.durationMin} min</P>
            {booked.length > 0 && <P color={colors.text}>Booked: {booked.map(nameOf).join(', ')}</P>}
            <Button
              small
              variant="danger"
              title="Delete class"
              onPress={() => Alert.alert('Delete class?', `${c.title} on ${fmtDate(c.start)}`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => deleteClass(c.id) }])}
            />
          </Card>
        );
      })}
    </Screen>
  );
}
