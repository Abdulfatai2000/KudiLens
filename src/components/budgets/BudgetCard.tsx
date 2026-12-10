import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { SummaryCard } from '@/components/common/SummaryCard';
import { useTheme } from '@/hooks/useTheme';
import { calculateBudgetPercentage, clampPercentage, getBudgetStatusLevel } from '@/utils/calculations';
import { formatNaira } from '@/utils/currency';
import { formatPercentage, getCategoryIconName } from '@/utils/formatters';
import { BudgetProgressBar } from './BudgetProgressBar';
import { BudgetStatus } from './BudgetStatus';

export interface BudgetCardProps {
  title: string;
  spentKobo: number;
  limitKobo: number;
  icon?: string;
  accentColor?: string;
  showStatusBadge?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Budget progress card showing spent vs limit, capped % label, progress bar, and warning state.
 */
export function BudgetCard({
  title,
  spentKobo,
  limitKobo,
  icon,
  accentColor,
  showStatusBadge = true,
  onPress,
  style,
}: BudgetCardProps) {
  const { theme } = useTheme();
  const rawPct = calculateBudgetPercentage(spentKobo, limitKobo);
  const displayPct = clampPercentage(rawPct);
  const status = getBudgetStatusLevel(spentKobo, limitKobo);
  const isAlert = status === 'warning' || status === 'exceeded';

  return (
    <SummaryCard onPress={onPress} style={style}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          {icon ? (
            <View
              style={[
                styles.iconChip,
                { backgroundColor: theme.colors.soft, borderRadius: theme.radius.sm },
              ]}
            >
              <Ionicons
                name={getCategoryIconName(icon)}
                size={16}
                color={accentColor ?? theme.colors.text}
              />
            </View>
          ) : null}
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
            style={[theme.typography.sectionTitle, { color: theme.colors.text }]}
          >
            {title}
          </Text>
        </View>

        <Text
          maxFontSizeMultiplier={1.3}
          style={[
            theme.typography.caption,
            styles.pctText,
            { color: isAlert ? theme.colors.dangerText : theme.colors.textMuted },
          ]}
        >
          {formatPercentage(displayPct)}
        </Text>
      </View>

      <View style={[styles.amountsRow, { marginTop: theme.spacing.sm }]}>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.body, styles.tabular, { color: theme.colors.text }]}
        >
          {formatNaira(spentKobo)}{' '}
          <Text style={{ color: theme.colors.textMuted }}>
            / {limitKobo > 0 ? formatNaira(limitKobo) : 'No limit set'}
          </Text>
        </Text>
      </View>

      {limitKobo > 0 ? (
        <BudgetProgressBar
          spentKobo={spentKobo}
          limitKobo={limitKobo}
          percentage={rawPct}
          accentColor={accentColor}
          style={{ marginTop: theme.spacing.md }}
        />
      ) : null}

      {showStatusBadge && limitKobo > 0 && isAlert ? (
        <BudgetStatus
          spentKobo={spentKobo}
          limitKobo={limitKobo}
          showNormalState={false}
          style={{ marginTop: theme.spacing.md }}
        />
      ) : null}
    </SummaryCard>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconChip: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pctText: {
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  amountsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
    fontWeight: '700',
  },
});
