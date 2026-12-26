import React, { ReactNode } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, TextInputProps, ViewStyle, StyleProp } from 'react-native';
import { colors } from '../constants/theme';

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  if (!scroll) return <View style={{ flex: 1, backgroundColor: colors.bg, padding: 16, gap: 12 }}>{children}</View>;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const base: ViewStyle = { backgroundColor: colors.card, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: colors.border, gap: 6 };
  if (onPress) return <Pressable onPress={onPress} style={({ pressed }) => [base, { opacity: pressed ? 0.7 : 1 }, style]}>{children}</Pressable>;
  return <View style={[base, style]}>{children}</View>;
}

export const H1 = ({ children }: { children: ReactNode }) => <Text style={{ color: colors.text, fontSize: 26, fontWeight: '800' }}>{children}</Text>;
export const H2 = ({ children }: { children: ReactNode }) => <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>{children}</Text>;
export const P = ({ children, color = colors.muted, size = 14 }: { children: ReactNode; color?: string; size?: number }) => (
  <Text style={{ color, fontSize: size, lineHeight: size * 1.4 }}>{children}</Text>
);

export function Button({ title, onPress, variant = 'primary', disabled, small }: { title: string; onPress: () => void; variant?: 'primary' | 'ghost' | 'danger'; disabled?: boolean; small?: boolean }) {
  const bg = variant === 'primary' ? colors.accent : variant === 'danger' ? '#3A1214' : 'transparent';
  const fg = variant === 'danger' ? colors.danger : variant === 'primary' ? colors.onAccent : colors.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        backgroundColor: bg,
        borderWidth: variant === 'ghost' ? 1 : 0,
        borderColor: colors.border,
        paddingVertical: small ? 7 : 13,
        paddingHorizontal: small ? 12 : 18,
        borderRadius: 10,
        alignItems: 'center',
        opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
      })}
    >
      <Text style={{ color: fg, fontWeight: '700', fontSize: small ? 13 : 15 }}>{title}</Text>
    </Pressable>
  );
}

export function Input(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={colors.muted}
      {...props}
      style={[{ minWidth: 0, backgroundColor: colors.card, color: colors.text, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, fontSize: 15 }, props.style]}
    />
  );
}

export const Row = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8 }, style]}>{children}</View>
);

export function Pill({ label, active, onPress, color }: { label: string; active?: boolean; onPress?: () => void; color?: string }) {
  return (
    <Pressable onPress={onPress} style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, backgroundColor: active ? colors.accent : colors.card, borderWidth: 1, borderColor: active ? colors.accent : colors.border }}>
      <Text style={{ color: color ?? (active ? colors.onAccent : colors.text), fontWeight: '700', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
export const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
