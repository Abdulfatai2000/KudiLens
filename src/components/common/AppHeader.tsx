import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

export interface AppHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBackPress?: () => void;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  centerTitle?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Reusable screen header supporting optional back button, subtitle, and action slots.
 */
export function AppHeader({
  title,
  subtitle,
  showBack = false,
  onBackPress,
  leftSlot,
  rightSlot,
  centerTitle = false,
  style,
}: AppHeaderProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { paddingVertical: theme.spacing.md }, style]}>
      {leftSlot || showBack || centerTitle ? (
        <View style={styles.sideSlot}>
          {leftSlot ??
            (showBack ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Go back"
                onPress={onBackPress}
                style={({ pressed }) => [
                  styles.iconButton,
                  {
                    backgroundColor: theme.colors.soft,
                    borderRadius: theme.radius.pill,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
              </Pressable>
            ) : null)}
        </View>
      ) : null}

      <View style={[styles.titleWrapper, centerTitle && styles.titleCentered]}>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.screenTitle, { color: theme.colors.text }]}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
            style={[theme.typography.caption, { color: theme.colors.textMuted, marginTop: 2 }]}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      {rightSlot || centerTitle ? (
        <View style={[styles.sideSlot, styles.rightAligned]}>{rightSlot}</View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    gap: 10,
  },
  sideSlot: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
  },
  rightAligned: {
    alignItems: 'flex-end',
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrapper: {
    flex: 1,
  },
  titleCentered: {
    alignItems: 'center',
  },
});
