import { useMemo, useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { useStore } from '../../src/store/AppStore';
import { Screen, Card, H2, P, Button, Row, Pill, fmtTime } from '../../src/components/ui';
import { colors } from '../../src/constants/theme';

const dayKey = (d: Date) => d.toDateString();

export default function Classes() {
  const { state, book, cancelBooking } = useStore();
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => new Date(Date.now() + i * 86400000)), []);
  const [selected, setSelected] = useState(dayKey(days[0]));
  const userId = state.user!.id;
  const now = new Date().toISOString();

  const list = state.classes.filter((c) => dayKey(new Date(c.start)) === selected);

  const onBook = async (id: string) => {
    const err = await book(id);
    if (err) Alert.alert('Could not book', err);
    else Alert.alert('Booked! 🥊', "We'll remind you 1 hour before class.");
  };

  return (
    <Screen>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {days.map((d, i) => (
          <Pill
            key={i}
            label={i === 0 ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}
            active={dayKey(d) === selected}
            onPress={() => setSelected(dayKey(d))}
          />
        ))}
      </ScrollView>

      {list.length === 0 && <P>No classes on this day.</P>}

      {list.map((c) => {
        const booked = state.bookings[c.id] ?? [];
        const mine = booked.includes(userId);
        const spots = c.capacity - booked.length;
        const past = c.start < now;
        return (
          <Card key={c.id} style={mine ? { borderColor: colors.accent } : undefined}>
            <Row style={{ justifyContent: 'space-between' }}>
              <H2>{c.title}</H2>
              <P color={colors.text}>{fmtTime(c.start)}</P>
            </Row>
            <P>{c.coach} · {c.durationMin} min · {spots > 0 ? `${spots} spots left` : 'Full'}</P>
            {past ? (
              <P>Finished</P>
            ) : mine ? (
              <Button small variant="ghost" title="✓ Booked · Cancel" onPress={() => cancelBooking(c.id)} />
            ) : (
              <Button small title="Book" disabled={spots <= 0} onPress={() => onBook(c.id)} />
            )}
          </Card>
        );
      })}
    </Screen>
  );
}
