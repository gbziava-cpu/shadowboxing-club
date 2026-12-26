import { Linking } from 'react-native';
import { useStore } from '../src/store/AppStore';
import { Screen, Card, P, Row, Button } from '../src/components/ui';
import { colors } from '../src/constants/theme';
import { Text, View } from 'react-native';

const spotify = (q: string) => Linking.openURL(`https://open.spotify.com/search/${encodeURIComponent(q)}`);
const youtube = (q: string) => Linking.openURL(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`);

export default function Playlist() {
  const { state } = useStore();
  return (
    <Screen>
      <P>Picked by the club for training. Tap a song to play it in Spotify or YouTube.</P>
      {state.playlist.map((t, i) => (
        <Card key={t.id}>
          <Row>
            <Text style={{ color: colors.accent, fontWeight: '800', width: 24 }}>{i + 1}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>{t.title}</Text>
              <P>{t.artist}</P>
            </View>
          </Row>
          <Row>
            <Button small variant="ghost" title="Spotify" onPress={() => spotify(`${t.title} ${t.artist}`)} />
            <Button small variant="ghost" title="YouTube" onPress={() => youtube(`${t.title} ${t.artist}`)} />
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
