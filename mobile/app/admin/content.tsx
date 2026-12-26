import { useState } from 'react';
import { Alert } from 'react-native';
import { useStore } from '../../src/store/AppStore';
import { Screen, Card, H2, P, Button, Row, Input, Pill, fmtDate } from '../../src/components/ui';
import { colors, money } from '../../src/constants/theme';

type Tab = 'news' | 'plans' | 'playlist' | 'fights' | 'chat';

export default function Content() {
  const [tab, setTab] = useState<Tab>('news');
  const tabs: [Tab, string][] = [['news', '📣 Announcements'], ['plans', '💳 Plans'], ['playlist', '🎵 Playlist'], ['fights', '🏆 Fights'], ['chat', '💬 Chat']];
  return (
    <Screen>
      <Row style={{ flexWrap: 'wrap' }}>
        {tabs.map(([id, label]) => <Pill key={id} label={label} active={tab === id} onPress={() => setTab(id)} />)}
      </Row>
      {tab === 'news' && <News />}
      {tab === 'plans' && <Plans />}
      {tab === 'playlist' && <PlaylistAdmin />}
      {tab === 'fights' && <FightsAdmin />}
      {tab === 'chat' && <ChatModeration />}
    </Screen>
  );
}

function News() {
  const { state, addAnnouncement, deleteAnnouncement } = useStore();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  return (
    <>
      <Card>
        <H2>Send an announcement</H2>
        <P>Shows on every member's home screen and notifies members who have the app open.</P>
        <Input placeholder="Title (e.g. Gym closed on Monday)" value={title} onChangeText={setTitle} />
        <Input placeholder="Message" value={body} onChangeText={setBody} multiline style={{ minHeight: 80 }} />
        <Button title="Publish & notify" disabled={!title.trim()} onPress={() => { addAnnouncement(title.trim(), body.trim()); setTitle(''); setBody(''); }} />
      </Card>
      {state.announcements.map((a) => (
        <Card key={a.id}>
          <H2>{a.title}</H2>
          <P>{fmtDate(a.at)}</P>
          <P color={colors.text}>{a.body}</P>
          <Button small variant="danger" title="Delete" onPress={() => deleteAnnouncement(a.id)} />
        </Card>
      ))}
    </>
  );
}

function Plans() {
  const { state, updatePlan } = useStore();
  const sold = (id: string) => state.payments.filter((p) => p.kind === 'plan' && p.description.startsWith(state.plans.find((x) => x.id === id)!.name)).length;
  return (
    <>
      {state.plans.map((p) => (
        <Card key={p.id}>
          <Row style={{ justifyContent: 'space-between' }}>
            <H2>{p.name}</H2>
            <H2>{money(p.price)}</H2>
          </Row>
          <P>{p.days} days · sold {sold(p.id)} times</P>
          <Row style={{ flexWrap: 'wrap' }}>
            <Button small variant="ghost" title="Price −5" onPress={() => updatePlan(p.id, { price: Math.max(1, p.price - 5) })} />
            <Button small variant="ghost" title="Price +5" onPress={() => updatePlan(p.id, { price: p.price + 5 })} />
            <Button small variant="ghost" title="Days −1" onPress={() => updatePlan(p.id, { days: Math.max(1, p.days - 1) })} />
            <Button small variant="ghost" title="Days +1" onPress={() => updatePlan(p.id, { days: p.days + 1 })} />
          </Row>
        </Card>
      ))}
    </>
  );
}

function PlaylistAdmin() {
  const { state, addTrack, deleteTrack } = useStore();
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  return (
    <>
      <Card>
        <H2>Add a song</H2>
        <Input placeholder="Song title" value={title} onChangeText={setTitle} />
        <Input placeholder="Artist" value={artist} onChangeText={setArtist} />
        <Button title="Add" disabled={!title.trim() || !artist.trim()} onPress={() => { addTrack(title.trim(), artist.trim()); setTitle(''); setArtist(''); }} />
      </Card>
      {state.playlist.map((t) => (
        <Card key={t.id}>
          <Row style={{ justifyContent: 'space-between' }}>
            <P color={colors.text}>{t.title} · {t.artist}</P>
            <Button small variant="danger" title="Remove" onPress={() => deleteTrack(t.id)} />
          </Row>
        </Card>
      ))}
    </>
  );
}

function FightsAdmin() {
  const { state, addFight, deleteFight } = useStore();
  const empty = { title: '', fighters: '', date: '', venue: '', result: '', story: '', lesson: '' };
  const [f, setF] = useState(empty);
  const field = (k: keyof typeof empty, placeholder: string, multiline = false) => (
    <Input placeholder={placeholder} value={f[k]} onChangeText={(v) => setF({ ...f, [k]: v })} multiline={multiline} style={multiline ? { minHeight: 70 } : undefined} />
  );
  return (
    <>
      <Card>
        <H2>Add a fight</H2>
        {field('title', 'Name (e.g. Fight of the Century)')}
        {field('fighters', 'Fighters (A vs B)')}
        {field('date', 'Date')}
        {field('venue', 'Venue')}
        {field('result', 'Result')}
        {field('story', 'What happened', true)}
        {field('lesson', 'Lesson for our boxers', true)}
        <Button title="Add fight" disabled={!f.title.trim() || !f.fighters.trim()} onPress={() => { addFight(f); setF(empty); }} />
      </Card>
      {state.fights.map((x) => (
        <Card key={x.id}>
          <H2>{x.title}</H2>
          <P>{x.fighters}</P>
          <Button small variant="danger" title="Remove" onPress={() => Alert.alert(`Remove ${x.title}?`, undefined, [{ text: 'Cancel', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: () => deleteFight(x.id) }])} />
        </Card>
      ))}
    </>
  );
}

function ChatModeration() {
  const { state, deleteMessage, setBanned } = useStore();
  const msgs = [...state.messages].reverse().slice(0, 50);
  return (
    <>
      <P>Latest 50 messages. Remove anything inappropriate, or block the sender.</P>
      {msgs.map((m) => (
        <Card key={m.id}>
          <P>#{m.channel} · {m.userName} · {new Date(m.at).toLocaleString()}</P>
          <P color={colors.text}>{m.text}</P>
          <Row>
            <Button small variant="danger" title="Delete" onPress={() => deleteMessage(m.id)} />
            {m.userId !== state.user?.id && <Button small variant="ghost" title="Block sender" onPress={() => setBanned(m.userId, true)} />}
          </Row>
        </Card>
      ))}
    </>
  );
}
