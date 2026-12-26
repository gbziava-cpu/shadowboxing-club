import { View, Text, ViewStyle } from 'react-native';
import { colors, fonts } from '../../theme/tokens';

/** Clearly labeled stand-in for artwork that hasn't been supplied yet. */
export function Placeholder({ label, style }: { label: string; style?: ViewStyle }) {
  return (
    <View
      accessibilityLabel={`Placeholder image: ${label}`}
      style={[{ backgroundColor: '#1E1E1C', borderWidth: 1, borderStyle: 'dashed', borderColor: '#4A4A45', alignItems: 'center', justifyContent: 'center', padding: 10 }, style]}
    >
      <Text style={{ color: colors.accent, fontFamily: fonts.bold, fontSize: 9, letterSpacing: 0 }}>PLACEHOLDER</Text>
      <Text style={{ color: colors.label, fontFamily: fonts.regular, fontSize: 12, textAlign: 'center', marginTop: 4 }}>{label}</Text>
    </View>
  );
}
