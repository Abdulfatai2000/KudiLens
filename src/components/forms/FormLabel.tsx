import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

export interface FormLabelProps {
  label: string;
  required?: boolean;
  rightText?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Overline field label matching docs/DESIGN.md Section 6.2.
 */
export function FormLabel({
  label,
  required = false,
  rightText,
  style,
}: FormLabelProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.row, style]}>
      <Text
        maxFontSizeMultiplier={1.3}
        style={[theme.typography.overline, { color: theme.colors.textMuted }]}
      >
        {label}
        {required ? ' *' : ''}
      </Text>
      {rightText ? (
        <Text
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.caption, { color: theme.colors.textMuted }]}
        >
          {rightText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
});
