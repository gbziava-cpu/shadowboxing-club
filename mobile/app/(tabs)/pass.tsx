import { useEffect, useState } from 'react';
import { View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { router } from 'expo-router';
import { useStore, isActive } from '../../src/store/AppStore';
import { secondsUntilRefresh } from '../../src/lib/qr';
import { Screen, Card, H1, H2, P, Button, fmtDate } from '../../src/components/ui';
import { colors, GYM_NAME } from '../../src/constants/theme';

export default function Pass() {
  const { state, me, entryCode } = useStore();
  const [now, setNow] = useState(Date.now());
  const [code, setCode] = useState<string | null>(null);
  const window30 = Math.floor(now / 30000);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Fetch a fresh signed code every 30 seconds.
  useEffect(() => {
    if (isActive(me)) entryCode().then(setCode);
  }, [window30, me?.expiresAt, me?.banned]);

  if (!isActive(me)) {
    return (
      <Screen>
        <H1>My Pass</H1>
        <Card>
          <H2>{me?.banned ? 'Your access is blocked' : 'No active membership'}</H2>
          <P>{me?.banned ? 'Please talk to the front desk.' : 'Buy a membership to get your entrance QR code.'}</P>
        </Card>
        {!me?.banned && <Button title="Choose a plan" onPress={() => router.push('/membership')} />}
      </Screen>
    );
  }

  const myCheckIns = state.checkIns.filter((c) => c.memberId === me!.id);

  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 10, marginTop: 8 }}>
        <P>{GYM_NAME}</P>
        <H1>{me!.name}</H1>
        <View style={{ backgroundColor: '#fff', padding: 18, borderRadius: 20 }}>
          {code ? <QRCode value={code} size={230} /> : <View style={{ width: 230, height: 230 }} />}
        </View>
        <P>Show this at the entrance · refreshes in {secondsUntilRefresh(now)}s</P>
        <P color={colors.success}>Valid until {fmtDate(me!.expiresAt!)}</P>
      </View>
      <Card>
        <H2>Visits</H2>
        <P>{myCheckIns.length} check-ins total</P>
        {myCheckIns.slice(0, 5).map((c) => (
          <P key={c.id} color={colors.text}>• {new Date(c.at).toLocaleString()}</P>
        ))}
      </Card>
    </Screen>
  );
}
