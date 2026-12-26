import { Image, Text, View, useWindowDimensions } from 'react-native';
import { Screen, Card, H1, H2, P, Row } from '../src/components/ui';
import { colors, GYM_NAME } from '../src/constants/theme';

// Facts come from the approved floor plan. Anything not supplied yet is marked
// "to be confirmed": do not fill these in with guesses.
const FACTS: [string, string][] = [
  ['11 × 23 m', 'Footprint'],
  ['253 m²', 'Total floor area'],
  ['5 m', 'Ceiling height'],
  ['5 × 5 m', 'Boxing ring'],
];

const ZONES: [string, string][] = [
  ['Boxing ring', 'A 5 × 5 m ring at the centre of the gym, with shadowboxing mirror walls on both sides.'],
  ['Heavy bags', 'A row of chain-mounted heavy bags for power and combination work.'],
  ['Speed & double-end bags', 'A dedicated station for timing, rhythm and hand speed.'],
  ['Strength & conditioning', 'Power rack, free weights, plyo boxes and battle ropes.'],
  ['Locker rooms', "Men's and women's lockers, each with its own shower and WC."],
  ['Reception', 'Front desk at the entrance: check in with your QR pass.'],
];

const TBC = 'To be confirmed';

export default function Gym() {
  const { width } = useWindowDimensions();
  const w = Math.min(width - 32, 700);

  return (
    <Screen>
      <Image source={require('../assets/images/gym-render.jpg')} style={{ width: w, height: w * 0.5625, borderRadius: 14 }} resizeMode="cover" />
      <H1>{GYM_NAME}</H1>
      <P color={colors.text}>Raw concrete, matte black and one job: boxing. Ring, bags, mirrors and iron, with nothing in the way.</P>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {FACTS.map(([value, label]) => (
          <Card key={label} style={{ width: (w - 10) / 2 }}>
            <Text style={{ color: colors.accent, fontSize: 22, fontWeight: '900' }}>{value}</Text>
            <P size={12}>{label}</P>
          </Card>
        ))}
      </View>

      <H2>Inside the gym</H2>
      {ZONES.map(([title, body]) => (
        <Card key={title}>
          <Row>
            <View style={{ width: 4, alignSelf: 'stretch', backgroundColor: colors.concrete, borderRadius: 2 }} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 16 }}>{title}</Text>
              <P>{body}</P>
            </View>
          </Row>
        </Card>
      ))}

      <H2>From above</H2>
      <Image source={require('../assets/images/gym-top.jpg')} style={{ width: w, height: w * 0.75, borderRadius: 14 }} resizeMode="cover" />

      <H2>Floor plan</H2>
      <Image source={require('../assets/images/floor-plan.jpg')} style={{ width: w, height: w * 1.777, borderRadius: 14, backgroundColor: '#fff' }} resizeMode="contain" />

      <H2>Visit us</H2>
      <Card>
        <P>Address</P>
        <P color={colors.text}>{TBC}</P>
        <P>Opening hours</P>
        <P color={colors.text}>{TBC}</P>
        <P>Phone</P>
        <P color={colors.text}>{TBC}</P>
      </Card>
    </Screen>
  );
}
