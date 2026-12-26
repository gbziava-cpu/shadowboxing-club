import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '../../theme/tokens';

/** − 1 + quantity control, clamped to 1–9. */
export function Stepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const btn = (icon: 'remove' | 'add', label: string, next: number) => (
    <Pressable
      onPress={() => onChange(Math.max(1, Math.min(9, next)))}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
    >
      <Ionicons name={icon} size={18} color={colors.text} />
    </Pressable>
  );
  return (
    <View style={{ height: 52, minWidth: 128, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(242,242,240,0.38)', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2 }}>
      {btn('remove', 'Less', value - 1)}
      <Text accessibilityLabel={`Quantity ${value}`} style={{ color: colors.text, fontFamily: fonts.bold, fontSize: 18 }}>{value}</Text>
      {btn('add', 'More', value + 1)}
    </View>
  );
}
