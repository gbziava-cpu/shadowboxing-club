import { useRef, useState } from 'react';
import { View, Text, Platform } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useStore } from '../../src/store/AppStore';
import { Screen, Card, H2, P, Button, Row } from '../../src/components/ui';
import { colors } from '../../src/constants/theme';

// Put a phone or tablet running this screen at each entrance.
export default function Scan() {
  const { state, checkIn, checkInCode } = useStore();
  const [permission, requestPermission] = useCameraPermissions();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const lock = useRef(false);

  const show = (r: { ok: boolean; message: string }) => {
    setResult(r);
    setTimeout(() => { lock.current = false; setResult(null); }, 2500);
  };

  const handle = async (data: string) => {
    if (lock.current) return;
    lock.current = true;
    show(await checkInCode(data));
  };

  const canUseCamera = Platform.OS !== 'web' && permission?.granted;

  return (
    <Screen>
      {result && (
        <View style={{ backgroundColor: result.ok ? colors.success : colors.danger, padding: 20, borderRadius: 14 }}>
          <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', textAlign: 'center' }}>{result.ok ? '✅ ' : '⛔ '}{result.message}</Text>
        </View>
      )}

      {canUseCamera ? (
        <View style={{ height: 360, borderRadius: 16, overflow: 'hidden' }}>
          <CameraView style={{ flex: 1 }} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={({ data }) => handle(data)} />
        </View>
      ) : (
        <Card>
          <H2>Camera</H2>
          <P>{Platform.OS === 'web' ? 'Scanning works in the phone app. Use manual check-in below.' : 'The scanner needs camera access.'}</P>
          {Platform.OS !== 'web' && <Button title="Allow camera" onPress={requestPermission} />}
        </Card>
      )}

      <Card>
        <H2>Manual check-in</H2>
        <P>For when a member forgot their phone, or for testing on a simulator.</P>
        {state.members.map((m) => (
          <Row key={m.id} style={{ justifyContent: 'space-between' }}>
            <P color={colors.text}>{m.name}</P>
            <Button small variant="ghost" title="Check in" onPress={async () => show(await checkIn(m.id))} />
          </Row>
        ))}
      </Card>
    </Screen>
  );
}
