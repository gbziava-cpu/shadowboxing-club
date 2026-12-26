import { useRef, useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useStore } from '../../src/store/AppStore';
import { Input, Button, Pill, Row } from '../../src/components/ui';
import { colors } from '../../src/constants/theme';

const CHANNELS = [
  { id: 'general', label: '# general' },
  { id: 'sparring', label: '# sparring partners' },
  { id: 'nutrition', label: '# nutrition' },
];

// Phase 1: messages are stored on this phone. Phase 2 makes them live for everyone.
export default function Chat() {
  const { state, sendMessage } = useStore();
  const [channel, setChannel] = useState('general');
  const [text, setText] = useState('');
  const scroll = useRef<any>(null);
  const msgs = state.messages.filter((m) => m.channel === channel);

  const send = () => {
    sendMessage(channel, text);
    setText('');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, padding: 12 }}>
        {CHANNELS.map((c) => <Pill key={c.id} label={c.label} active={c.id === channel} onPress={() => setChannel(c.id)} />)}
      </ScrollView>

      <ScrollView ref={scroll} contentContainerStyle={{ padding: 12, gap: 8 }} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}>
        {msgs.length === 0 && <Text style={{ color: colors.muted, textAlign: 'center' }}>No messages yet. Say hi 👋</Text>}
        {msgs.map((m) => {
          const mine = m.userId === state.user!.id;
          return (
            <View key={m.id} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
              {!mine && <Text style={{ color: colors.muted, fontSize: 12, marginBottom: 2 }}>{m.userName}</Text>}
              <View style={{ backgroundColor: mine ? colors.accent : colors.card, padding: 10, borderRadius: 14 }}>
                <Text style={{ color: mine ? colors.onAccent : colors.text, fontSize: 15 }}>{m.text}</Text>
              </View>
              <Text style={{ color: colors.muted, fontSize: 10, alignSelf: mine ? 'flex-end' : 'flex-start' }}>
                {new Date(m.at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          );
        })}
      </ScrollView>

      <Row style={{ padding: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
        <Input style={{ flex: 1 }} placeholder="Message" value={text} onChangeText={setText} onSubmitEditing={send} returnKeyType="send" />
        <Button title="Send" onPress={send} disabled={!text.trim()} />
      </Row>
    </KeyboardAvoidingView>
  );
}
