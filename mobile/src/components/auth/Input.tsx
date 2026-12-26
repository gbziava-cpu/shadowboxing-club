import { forwardRef, useState } from 'react';
import { View, Text, TextInput, TextInputProps, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radii, tap, type } from '../../theme/tokens';

type Props = TextInputProps & {
  label: string;
  error?: string;
  /** Adds a show/hide toggle and hides the text by default. */
  password?: boolean;
};

/** Pill input with a small grey label above and an inline error below. */
export const Input = forwardRef<any, Props>(function Input({ label, error, password, style, ...rest }, ref) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const border = error ? colors.danger : focused ? colors.inputBorderFocus : colors.inputBorder;
  return (
    <View style={{ gap: 6 }}>
      <Text style={[type.label, { paddingLeft: 18 }]}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 54, borderRadius: radii.pill, borderWidth: 1, borderColor: border, backgroundColor: colors.inputBg }}>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor="#5E5E5A"
          selectionColor={colors.accent}
          secureTextEntry={password && hidden}
          autoCapitalize={password ? 'none' : rest.autoCapitalize}
          onFocus={(e) => { setFocused(true); rest.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); rest.onBlur?.(e); }}
          style={[{ flex: 1, minHeight: 52, paddingHorizontal: 20, color: colors.text, fontFamily: fonts.regular, fontSize: 16, outlineStyle: 'none' } as any, style]}
          {...rest}
        />
        {password && (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            style={{ width: tap + 8, height: tap, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.label} />
          </Pressable>
        )}
      </View>
      {!!error && <Text accessibilityLiveRegion="polite" style={{ color: colors.danger, fontFamily: fonts.regular, fontSize: 13, paddingLeft: 18 }}>{error}</Text>}
    </View>
  );
});
