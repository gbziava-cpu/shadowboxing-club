import { Image, View, Text } from 'react-native';
import { router } from 'expo-router';
import { useStore, isActive } from '../../src/store/AppStore';
import { Screen, Card, H1, H2, P, Button, Row, fmtDate, fmtTime } from '../../src/components/ui';
import { colors } from '../../src/constants/theme';

export default function Home() {
  const { state, me } = useStore();
  const active = isActive(me);
  const plan = state.plans.find((p) => p.id === me?.planId);
  const now = new Date().toISOString();
  const nextClass = state.classes.find((c) => c.start > now && (state.bookings[c.id] ?? []).includes(state.user!.id));
  const news = state.announcements[0];

  return (
    <Screen>
      <H1>Hey {state.user?.name.split(' ')[0]} 👊</H1>

      <Card onPress={() => router.push('/gym')} style={{ padding: 0, overflow: 'hidden' }}>
        <Image source={require('../../assets/images/gym-render.jpg')} style={{ width: '100%', height: 170 }} resizeMode="cover" />
        <View style={{ padding: 14, gap: 2 }}>
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>The Gym</Text>
          <P>Ring, bags, mirrors and iron · see the space</P>
        </View>
      </Card>

      <Card onPress={() => router.push(active ? '/pass' : '/membership')}>
        <P>Membership</P>
        {active ? (
          <>
            <H2>{plan?.name ?? 'Active'}</H2>
            <P color={colors.success}>Active until {fmtDate(me!.expiresAt!)}</P>
          </>
        ) : (
          <>
            <H2>No active membership</H2>
            <P color={colors.warning}>Tap to choose a plan</P>
          </>
        )}
      </Card>

      <Card onPress={() => router.push('/classes')}>
        <P>Your next class</P>
        {nextClass ? (
          <>
            <H2>{nextClass.title}</H2>
            <P>{fmtDate(nextClass.start)} · {fmtTime(nextClass.start)} · {nextClass.coach}</P>
          </>
        ) : (
          <P color={colors.text}>Nothing booked yet. Tap to see the schedule.</P>
        )}
      </Card>

      {news && (
        <Card>
          <P>📣 Announcement · {fmtDate(news.at)}</P>
          <H2>{news.title}</H2>
          <P color={colors.text}>{news.body}</P>
        </Card>
      )}

      <Row style={{ flexWrap: 'wrap' }}>
        <Button small variant="ghost" title="🎵 Playlist" onPress={() => router.push('/playlist')} />
        <Button small variant="ghost" title="🏆 Legendary fights" onPress={() => router.push('/fights')} />
        <Button small variant="ghost" title="🛍️ Shop" onPress={() => router.push('/shop')} />
      </Row>
    </Screen>
  );
}
