import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { FormError } from './FormError';
import { FormLabel } from './FormLabel';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  required?: boolean;
  error?: string | null;
  leftAdornment?: React.ReactNode;
  rightAdornment?: React.ReactNode;
  showCharCount?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<ViewStyle>;
}

/**
 * Standard form text input (48px tall, 10px radius, 2px gold focus border).
 */
export function TextField({
  label,
  required = false,
  error,
  leftAdornment,
  rightAdornment,
  showCharCount = false,
  maxLength,
  value,
  containerStyle,
  inputStyle,
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps) {
  const { theme } = useTheme();
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? theme.colors.danger
    : focused
      ? theme.colors.primary
      : theme.colors.line;

  const rightHint =
    showCharCount && typeof maxLength === 'number'
      ? `${(value ?? '').length}/${maxLength}`
      : undefined;

  return (
    <View style={containerStyle}>
      {label ? (
        <FormLabel label={label} required={required} rightText={rightHint} />
      ) : null}

      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: theme.colors.card,
            borderColor,
            borderWidth: focused && !error ? 2 : 1,
            borderRadius: theme.radius.input,
            paddingHorizontal: theme.spacing.md,
          },
          inputStyle,
        ]}
      >
        {leftAdornment}
        <TextInput
          value={value}
          maxLength={maxLength}
          placeholderTextColor={theme.colors.textMuted}
          maxFontSizeMultiplier={1.3}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            theme.typography.body,
            { color: theme.colors.text },
          ]}
          {...rest}
        />
        {rightAdornment}
      </View>

      <FormError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  inputBox: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 0,
  },
});
