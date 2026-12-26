import { useState } from 'react';
import { Linking } from 'react-native';
import { useStore } from '../src/store/AppStore';
import { Screen, Card, H2, P, Button } from '../src/components/ui';
import { colors } from '../src/constants/theme';

export default function Fights() {
  const { state } = useStore();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <Screen>
      <P>The fights every boxer should study. Tap one to read what happened and what to learn from it.</P>
      {state.fights.map((f) => (
        <Card key={f.id} onPress={() => setOpen(open === f.id ? null : f.id)}>
          <H2>{f.title}</H2>
          <P color={colors.text}>{f.fighters}</P>
          <P>{f.date} · {f.venue}</P>
          {open === f.id && (
            <>
              <P color={colors.accent}>Result: {f.result}</P>
              <P color={colors.text}>{f.story}</P>
              <P color={colors.warning}>🥊 Lesson: {f.lesson}</P>
              <Button
                small
                variant="ghost"
                title="▶ Watch highlights"
                onPress={() => Linking.openURL(`https://www.youtube.com/results?search_query=${encodeURIComponent(f.fighters + ' highlights')}`)}
              />
            </>
          )}
        </Card>
      ))}
    </Screen>
  );
}
