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
import { AmountText } from './AmountText';

export interface SummaryCardProps {
  label?: string;
  amountKobo?: number;
  valueText?: string;
  subtitle?: string;
  badge?: React.ReactNode;
  tone?: 'default' | 'danger' | 'success';
  onPress?: () => void;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Standard KudiLens surface card (--card, 1px --line border, radius 14).
 */
export function SummaryCard({
  label,
  amountKobo,
  valueText,
  subtitle,
  badge,
  tone = 'default',
  onPress,
  children,
  style,
}: SummaryCardProps) {
  const { theme } = useTheme();

  const cardStyle: StyleProp<ViewStyle> = [
    styles.card,
    {
      backgroundColor: theme.colors.card,
      borderColor: tone === 'danger' ? theme.colors.danger : theme.colors.line,
      borderRadius: theme.radius.card,
      padding: theme.spacing.cardPadding,
    },
    theme.shadows.card,
    style,
  ];

  const content = (
    <>
      {(label || badge) ? (
        <View style={styles.headerRow}>
          {label ? (
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
              style={[theme.typography.caption, { color: theme.colors.textMuted }]}
            >
              {label}
            </Text>
          ) : (
            <View />
          )}
          {badge}
        </View>
      ) : null}

      {typeof amountKobo === 'number' ? (
        <AmountText
          amountKobo={amountKobo}
          size="title"
          tone={tone}
          style={styles.value}
        />
      ) : valueText ? (
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
          style={[
            theme.typography.screenTitle,
            styles.value,
            {
              color:
                tone === 'danger'
                  ? theme.colors.dangerText
                  : tone === 'success'
                    ? theme.colors.success
                    : theme.colors.text,
            },
          ]}
        >
          {valueText}
        </Text>
      ) : null}

      {subtitle ? (
        <Text
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.caption, { color: theme.colors.textMuted, marginTop: 4 }]}
        >
          {subtitle}
        </Text>
      ) : null}

      {children}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [cardStyle, pressed && { opacity: 0.9, transform: [{ scale: 0.985 }] }]}
      >
        {content}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{content}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  value: {
    marginTop: 6,
  },
});
