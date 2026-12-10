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
import { getCategoryIconName } from '@/utils/formatters';

export interface CategoryChipProps {
  label: string;
  selected?: boolean;
  icon?: string;
  color?: string;
  variant?: 'picker' | 'filter';
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Pill chip for category picking (gold active) or history filtering (inverted active).
 */
export function CategoryChip({
  label,
  selected = false,
  icon,
  color,
  variant = 'picker',
  onPress,
  style,
}: CategoryChipProps) {
  const { theme } = useTheme();

  const backgroundColor = selected
    ? variant === 'picker'
      ? theme.colors.primary
      : theme.colors.text
    : theme.colors.card;

  const textColor = selected
    ? variant === 'picker'
      ? theme.colors.onPrimary
      : theme.colors.bg
    : theme.colors.text;

  const borderColor = selected
    ? variant === 'picker'
      ? theme.colors.primary
      : theme.colors.text
    : theme.colors.line;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor,
          borderColor,
          borderRadius: theme.radius.pill,
          paddingHorizontal: theme.spacing.md,
          opacity: pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      {color ? (
        <View
          style={[
            styles.dot,
            {
              backgroundColor: selected && variant === 'picker' ? theme.colors.onPrimary : color,
            },
          ]}
        />
      ) : null}
      {icon ? (
        <Ionicons name={getCategoryIconName(icon)} size={14} color={textColor} />
      ) : null}
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
        style={[
          theme.typography.caption,
          { color: textColor, fontWeight: selected ? '700' : '500' },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 36,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
