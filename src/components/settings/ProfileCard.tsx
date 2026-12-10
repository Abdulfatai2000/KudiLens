import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { SummaryCard } from '@/components/common/SummaryCard';
import { useTheme } from '@/hooks/useTheme';
import { formatNaira } from '@/utils/currency';
import { getInitials } from '@/utils/formatters';

export interface ProfileCardProps {
  firstName: string;
  dailyLimitKobo: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Settings profile card displaying user initials avatar, name, and daily spending limit.
 */
export function ProfileCard({
  firstName,
  dailyLimitKobo,
  onPress,
  style,
}: ProfileCardProps) {
  const { theme } = useTheme();
  const initials = getInitials(firstName);

  return (
    <SummaryCard onPress={onPress} style={style}>
      <View style={styles.row}>
        <View
          style={[
            styles.avatar,
            {
              backgroundColor: theme.colors.primary,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <Text style={[styles.initials, { color: theme.colors.onPrimary }]}>
            {initials}
          </Text>
        </View>

        <View style={styles.meta}>
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
            style={[theme.typography.sectionTitle, { color: theme.colors.text }]}
          >
            {firstName || 'KudiLens User'}
          </Text>
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
            style={[
              theme.typography.caption,
              styles.limitText,
              { color: theme.colors.textMuted },
            ]}
          >
            Daily Limit: {formatNaira(dailyLimitKobo)}
          </Text>
        </View>

        {onPress ? (
          <Text style={[styles.chevron, { color: theme.colors.textMuted }]}>›</Text>
        ) : null}
      </View>
    </SummaryCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: 18,
    fontWeight: '800',
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  limitText: {
    fontVariant: ['tabular-nums'],
  },
  chevron: {
    fontSize: 22,
    fontWeight: '600',
  },
});
