import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import type { AppIconName } from '@/utils/formatters';
import { PrimaryButton } from './PrimaryButton';

export interface EmptyStateProps {
  title?: string;
  message: string;
  icon?: React.ReactNode;
  iconName?: AppIconName;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Friendly empty state card/container matching docs/DESIGN.md Section 11 copy guidelines.
 */
export function EmptyState({
  title,
  message,
  icon,
  iconName = 'wallet-outline',
  actionLabel,
  onAction,
  style,
}: EmptyStateProps) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { paddingHorizontal: theme.spacing.xxl, paddingVertical: theme.spacing.xxxl },
        style,
      ]}
    >
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: theme.colors.soft, borderRadius: theme.radius.pill },
        ]}
      >
        {icon ?? <Ionicons name={iconName} size={28} color={theme.colors.textMuted} />}
      </View>

      {title ? (
        <Text
          maxFontSizeMultiplier={1.3}
          style={[
            theme.typography.sectionTitle,
            styles.centeredText,
            { color: theme.colors.text, marginTop: theme.spacing.md },
          ]}
        >
          {title}
        </Text>
      ) : null}

      <Text
        maxFontSizeMultiplier={1.3}
        style={[
          theme.typography.body,
          styles.centeredText,
          { color: theme.colors.textMuted, marginTop: theme.spacing.sm },
        ]}
      >
        {message}
      </Text>

      {actionLabel && onAction ? (
        <View style={styles.actionWrap}>
          <PrimaryButton label={actionLabel} onPress={onAction} fullWidth={false} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centeredText: {
    textAlign: 'center',
  },
  actionWrap: {
    marginTop: 16,
  },
});
