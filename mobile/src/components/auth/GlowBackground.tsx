import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { colors } from '../../theme/tokens';

/** Very faint warm radial glow behind the content. */
export function GlowBackground({ tint = colors.bg, cy = '32%', strength = 0.13 }: { tint?: string; cy?: string; strength?: number }) {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: tint }]} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="glow" cx="50%" cy={cy} rx="75%" ry="45%" fx="50%" fy={cy}>
            <Stop offset="0" stopColor={colors.glow} stopOpacity={strength} />
            <Stop offset="1" stopColor={colors.glow} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#glow)" />
      </Svg>
    </View>
  );
}
