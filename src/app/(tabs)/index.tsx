import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';

import { CategoryBreakdown } from '@/components/analytics/CategoryBreakdown';
import { ErrorState } from '@/components/common/ErrorState';
import { FeedbackMessage } from '@/components/common/FeedbackMessage';
import { LoadingState } from '@/components/common/LoadingState';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SummaryCard } from '@/components/common/SummaryCard';
import { TextButton } from '@/components/common/TextButton';
import { TransactionList } from '@/components/expenses/TransactionList';
import { NavigationButton } from '@/components/navigation/NavigationButton';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useBudgets } from '@/hooks/useBudgets';
import { useExpenses } from '@/hooks/useExpenses';
import { useProfile } from '@/hooks/useProfile';
import { useTheme } from '@/hooks/useTheme';
import { formatNaira } from '@/utils/currency';
import { getInitials } from '@/utils/formatters';

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 17) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

/**
 * Screen 03 — Home Dashboard (FR-HM-01 to FR-HM-05, DESIGN.md Section 7).
 */
export default function HomeScreen() {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const { profile } = useProfile();
  const { homeTotals, loading: analyticsLoading, error, refresh } = useAnalytics();
  const { recentExpenses, loading: expensesLoading } = useExpenses();
  const { dailyBudget } = useBudgets();

  if ((analyticsLoading || expensesLoading) && !recentExpenses.length && homeTotals.monthTotalKobo === 0) {
    return (
      <ScreenContainer>
        <LoadingState message="Loading your dashboard..." />
      </ScreenContainer>
    );
  }

  if (error) {
    return (
      <ScreenContainer contentContainerStyle={{ justifyContent: 'center' }}>
        <ErrorState message={error} onRetry={() => void refresh()} />
      </ScreenContainer>
    );
  }

  const firstName = profile?.firstName?.trim() || 'Friend';
  const greeting = getTimeGreeting();
  const showLimitWarning = Boolean(
    dailyBudget && (dailyBudget.isWarning || dailyBudget.isExceeded)
  );

  const todaySubtitle = dailyBudget && dailyBudget.limitKobo > 0
    ? `${Math.min(dailyBudget.percentage, 999)}% of ${formatNaira(dailyBudget.limitKobo)}`
    : 'Spent today';

  return (
    <ScreenContainer scrollable contentContainerStyle={styles.page}>
      <Animated.View
        entering={reducedMotion ? undefined : FadeInDown.duration(280)}
        style={styles.headerRow}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile settings"
          onPress={() => router.push('/(tabs)/settings')}
          style={({ pressed }) => [
            styles.profileTrigger,
            { opacity: pressed ? 0.78 : 1 },
          ]}
        >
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
              {getInitials(firstName)}
            </Text>
          </View>
          <View style={styles.greetingMeta}>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[theme.typography.overline, { color: theme.colors.textMuted }]}
            >
              {greeting}
            </Text>
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
              style={[theme.typography.screenTitle, { color: theme.colors.text }]}
            >
              Hello, {firstName}
            </Text>
          </View>
        </Pressable>

        <NavigationButton
          iconName="notifications-outline"
          accessibilityLabel="View recurring bills and reminders"
          onPress={() => router.push('/bills')}
        />
      </Animated.View>

      <View style={[styles.statsRow, { gap: theme.spacing.md }]}>
        <SummaryCard
          label="Today"
          amountKobo={homeTotals.todayTotalKobo}
          subtitle={todaySubtitle}
          tone={dailyBudget?.isExceeded ? 'danger' : 'default'}
          onPress={() => router.push('/(tabs)/budgets')}
          style={styles.statCard}
        />
        <SummaryCard
          label="This Month"
          amountKobo={homeTotals.monthTotalKobo}
          subtitle="Month to date"
          onPress={() => router.push('/analytics')}
          style={styles.statCard}
        />
      </View>

      {showLimitWarning && dailyBudget ? (
        <FeedbackMessage
          variant={dailyBudget.isExceeded ? 'danger' : 'warning'}
          message={
            dailyBudget.isExceeded
              ? `You've gone over today's limit by ${formatNaira(dailyBudget.overAmountKobo)}.`
              : `You've used ${dailyBudget.percentage}% of today's spending limit.`
          }
        />
      ) : null}

      <Animated.View entering={reducedMotion ? undefined : FadeInDown.delay(70).duration(300)}>
        <CategoryBreakdown
          title="Monthly Categories"
          slices={homeTotals.monthlySlices}
          layout="side-by-side"
          chartVariant="donut"
          chartSize={124}
          emptyMessage="Add a few expenses to see your monthly breakdown."
        />
      </Animated.View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open spending analytics"
        onPress={() => router.push('/analytics')}
        style={({ pressed }) => [
          styles.insightsCard,
          theme.shadows.card,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.line,
            borderRadius: theme.radius.card,
            padding: theme.spacing.cardPadding,
            opacity: pressed ? 0.88 : 1,
          },
        ]}
      >
        <View
          style={[
            styles.insightsIconWrap,
            { backgroundColor: theme.colors.soft, borderRadius: theme.radius.sm },
          ]}
        >
          <Ionicons name="stats-chart-outline" size={20} color={theme.colors.primary} />
        </View>
        <View style={styles.insightsMeta}>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[theme.typography.body, styles.bold, { color: theme.colors.text }]}
          >
            Spending Insights
          </Text>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[theme.typography.caption, { color: theme.colors.textMuted }]}
          >
            See weekly &amp; monthly breakdown and daily averages
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={theme.colors.textMuted} />
      </Pressable>

      <View style={styles.recentHeader}>
        <Text
          maxFontSizeMultiplier={1.3}
          style={[theme.typography.sectionTitle, { color: theme.colors.text }]}
        >
          Recent Transactions
        </Text>
        <TextButton
          label="See all"
          tone="accent"
          onPress={() => router.push('/(tabs)/history')}
        />
      </View>

      <TransactionList
        expenses={recentExpenses.slice(0, 4)}
        scrollEnabled={false}
        onPressItem={(expense) => router.push(`/expenses/${expense.id}`)}
        emptyTitle="No spending yet today"
        emptyMessage="No spending yet today. Tap + to add your first expense."
        emptyActionLabel="Add Expense"
        onEmptyAction={() => router.push('/(tabs)/add-expense')}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingTop: 10,
    paddingBottom: 28,
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  profileTrigger: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: 16,
    fontWeight: '800',
  },
  greetingMeta: {
    flex: 1,
    gap: 2,
  },
  statsRow: {
    flexDirection: 'row',
  },
  statCard: {
    flex: 1,
  },
  insightsCard: {
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  insightsIconWrap: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightsMeta: {
    flex: 1,
    gap: 2,
  },
  bold: {
    fontWeight: '700',
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
});
