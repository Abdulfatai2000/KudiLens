import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { formatShortDate, formatTime } from '@/utils/date';
import { FormError } from './FormError';
import { FormLabel } from './FormLabel';

export interface DateFieldProps {
  label?: string;
  value: string | Date;
  includeTime?: boolean;
  onPress?: () => void;
  error?: string | null;
  containerStyle?: StyleProp<ViewStyle>;
}

/**
 * Pressable date/time selector field formatted cleanly for local time.
 */
export function DateField({
  label,
  value,
  includeTime = true,
  onPress,
  error,
  containerStyle,
}: DateFieldProps) {
  const { theme } = useTheme();
  const formattedDate = formatShortDate(value);
  const formattedTime = includeTime ? formatTime(value) : '';
  const displayValue = formattedTime ? `${formattedDate} · ${formattedTime}` : formattedDate;

  return (
    <View style={containerStyle}>
      {label ? <FormLabel label={label} /> : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label ? `${label}: ${displayValue}` : displayValue}
        onPress={onPress}
        disabled={!onPress}
        style={({ pressed }) => [
          styles.field,
          {
            backgroundColor: theme.colors.card,
            borderColor: error ? theme.colors.danger : theme.colors.line,
            borderRadius: theme.radius.input,
            paddingHorizontal: theme.spacing.md,
            opacity: pressed && onPress ? 0.8 : 1,
          },
        ]}
      >
        <Ionicons name="calendar-outline" size={18} color={theme.colors.textMuted} />
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.body, styles.valueText, { color: theme.colors.text }]}
        >
          {displayValue || 'Select date'}
        </Text>
        {onPress ? (
          <Ionicons name="chevron-forward" size={18} color={theme.colors.textMuted} />
        ) : null}
      </Pressable>

      <FormError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    height: 48,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  valueText: {
    flex: 1,
  },
});
