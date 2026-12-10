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
import type { ThemeMode } from '@/types';

export interface ThemeSelectorProps {
  value?: ThemeMode;
  onChange?: (mode: ThemeMode) => void;
  style?: StyleProp<ViewStyle>;
}

const THEME_OPTIONS: { mode: ThemeMode; label: string }[] = [
  { mode: 'light', label: 'Light' },
  { mode: 'dark', label: 'Dark' },
  { mode: 'system', label: 'System' },
];

/**
 * Segmented Light / Dark / System selector.
 * Automatically binds to ThemeContext when value/onChange props are omitted.
 */
export function ThemeSelector({ value, onChange, style }: ThemeSelectorProps) {
  const { theme, mode, setMode } = useTheme();
  const activeMode = value ?? mode;
  const handleSelect = onChange ?? setMode;

  return (
    <View
      style={[
        styles.track,
        {
          backgroundColor: theme.colors.soft,
          borderRadius: theme.radius.md,
          padding: 4,
        },
        style,
      ]}
    >
      {THEME_OPTIONS.map((option) => {
        const selected = option.mode === activeMode;
        return (
          <Pressable
            key={option.mode}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={`${option.label} theme`}
            onPress={() => handleSelect(option.mode)}
            style={[
              styles.segment,
              {
                backgroundColor: selected ? theme.colors.card : 'transparent',
                borderRadius: theme.radius.sm,
              },
              selected ? theme.shadows.card : undefined,
            ]}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[
                theme.typography.body,
                {
                  color: selected ? theme.colors.text : theme.colors.textMuted,
                  fontWeight: selected ? '700' : '500',
                },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    minHeight: 44,
  },
  segment: {
    flex: 1,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
