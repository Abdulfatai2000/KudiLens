import React from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { formatNaira, formatSignedExpense } from '@/utils/currency';

export interface AmountTextProps {
  amountKobo: number;
  signed?: boolean;
  showDecimalsWhenWhole?: boolean;
  size?: 'caption' | 'body' | 'section' | 'title' | 'display';
  tone?: 'default' | 'muted' | 'danger' | 'success';
  style?: StyleProp<TextStyle>;
}

/**
 * Formats integer kobo amounts into Naira (₦) with tabular numbers and 130% scaling support.
 */
export function AmountText({
  amountKobo,
  signed = false,
  showDecimalsWhenWhole = false,
  size = 'body',
  tone = 'default',
  style,
}: AmountTextProps) {
  const { theme } = useTheme();

  const textValue = signed
    ? formatSignedExpense(amountKobo)
    : formatNaira(amountKobo, { showDecimalsWhenWhole });

  const sizeStyles: Record<NonNullable<AmountTextProps['size']>, TextStyle> = {
    caption: theme.typography.caption,
    body: { ...theme.typography.body, fontWeight: '700' },
    section: theme.typography.sectionTitle,
    title: theme.typography.screenTitle,
    display: theme.typography.displayAmount,
  };

  const colorMap: Record<NonNullable<AmountTextProps['tone']>, string> = {
    default: theme.colors.text,
    muted: theme.colors.textMuted,
    danger: theme.colors.dangerText,
    success: theme.colors.success,
  };

  return (
    <Text
      maxFontSizeMultiplier={1.3}
      style={[
        sizeStyles[size],
        {
          color: colorMap[tone],
          fontVariant: ['tabular-nums'],
        },
        style,
      ]}
    >
      {textValue}
    </Text>
  );
}
