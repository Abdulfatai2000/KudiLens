import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { formatKeypadDisplay, formatNaira } from '@/utils/currency';

export interface ExpenseAmountDisplayProps {
  amountKobo?: number;
  rawInput?: string;
  helperText?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Large centered Naira display for Add/Edit Expense (40 / 800 tabular-nums).
 */
export function ExpenseAmountDisplay({
  amountKobo = 0,
  rawInput,
  helperText,
  style,
}: ExpenseAmountDisplayProps) {
  const { theme } = useTheme();

  const displayText =
    rawInput !== undefined ? formatKeypadDisplay(rawInput) : formatNaira(amountKobo);
  const isZero = rawInput !== undefined ? !rawInput || rawInput === '0' : amountKobo <= 0;

  return (
    <View style={[styles.container, style]}>
      <Text
        adjustsFontSizeToFit
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
        style={[
          theme.typography.displayAmount,
          {
            color: isZero ? theme.colors.textMuted : theme.colors.text,
          },
        ]}
      >
        {displayText}
      </Text>
      {helperText ? (
        <Text
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.caption, { color: theme.colors.textMuted, marginTop: 4 }]}
        >
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
});
