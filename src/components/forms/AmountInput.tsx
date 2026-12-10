import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { CURRENCY_SYMBOL } from '@/constants/app';
import { useTheme } from '@/hooks/useTheme';
import { koboToNaira, parseNairaInput } from '@/utils/currency';
import { FormError } from './FormError';
import { FormLabel } from './FormLabel';

export interface AmountInputProps {
  label?: string;
  required?: boolean;
  amountKobo?: number;
  onChangeKobo?: (kobo: number) => void;
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  error?: string | null;
  editable?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

/**
 * Naira (₦) prefixed numeric input for limits, budgets, and bills.
 */
export function AmountInput({
  label,
  required = false,
  amountKobo,
  onChangeKobo,
  value,
  onChangeText,
  placeholder = '5,000',
  error,
  editable = true,
  containerStyle,
}: AmountInputProps) {
  const { theme } = useTheme();
  const [focused, setFocused] = useState(false);
  const [internalText, setInternalText] = useState(() =>
    typeof amountKobo === 'number' && amountKobo > 0
      ? String(koboToNaira(amountKobo))
      : ''
  );

  useEffect(() => {
    if (value === undefined && typeof amountKobo === 'number') {
      const parsedCurrent = parseNairaInput(internalText);
      if (parsedCurrent !== amountKobo) {
        setInternalText(amountKobo > 0 ? String(koboToNaira(amountKobo)) : '');
      }
    }
  }, [amountKobo, internalText, value]);

  const displayedText = value !== undefined ? value : internalText;
  const borderColor = error
    ? theme.colors.danger
    : focused
      ? theme.colors.primary
      : theme.colors.line;

  const handleTextChange = (raw: string) => {
    // Allow digits and a single decimal point with up to 2 decimal places (BR-05)
    const sanitized = raw.replace(/[^0-9.]/g, '');
    const parts = sanitized.split('.');
    const normalized =
      parts.length > 1
        ? `${parts[0]}.${parts.slice(1).join('').slice(0, 2)}`
        : parts[0];

    if (value === undefined) {
      setInternalText(normalized);
    }
    onChangeText?.(normalized);
    onChangeKobo?.(parseNairaInput(normalized));
  };

  return (
    <View style={containerStyle}>
      {label ? <FormLabel label={label} required={required} /> : null}

      <View
        style={[
          styles.box,
          {
            backgroundColor: theme.colors.card,
            borderColor,
            borderWidth: focused && !error ? 2 : 1,
            borderRadius: theme.radius.input,
            paddingHorizontal: theme.spacing.md,
          },
        ]}
      >
        <Text
          maxFontSizeMultiplier={1.3}
          style={[styles.prefix, { color: theme.colors.textMuted }]}
        >
          {CURRENCY_SYMBOL}
        </Text>
        <TextInput
          value={displayedText}
          onChangeText={handleTextChange}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textMuted}
          keyboardType="decimal-pad"
          editable={editable}
          maxFontSizeMultiplier={1.3}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.input,
            theme.typography.body,
            { color: theme.colors.text, fontVariant: ['tabular-nums'] },
          ]}
        />
      </View>

      <FormError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  prefix: {
    fontSize: 16,
    fontWeight: '700',
  },
  input: {
    flex: 1,
    paddingVertical: 0,
  },
});
