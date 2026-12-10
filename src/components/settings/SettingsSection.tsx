import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

export interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Grouped settings section with overline title and bordered card container.
 */
export function SettingsSection({
  title,
  children,
  style,
}: SettingsSectionProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.section, style]}>
      <Text
        maxFontSizeMultiplier={1.3}
        style={[
          theme.typography.overline,
          {
            color: theme.colors.textMuted,
            marginBottom: theme.spacing.sm,
            paddingHorizontal: 4,
          },
        ]}
      >
        {title}
      </Text>

      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.line,
            borderRadius: theme.radius.card,
          },
          theme.shadows.card,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: '100%',
  },
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
});
