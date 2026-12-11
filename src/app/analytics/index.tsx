import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Hooks & Utilities
import { useAnalytics } from '@/hooks/useAnalytics';
import { useTheme } from '@/hooks/useTheme';
import { formatNaira } from '@/utils/currency';
import { getLocalMonthRange, getLocalWeekRange } from '@/utils/date';

// Components (Update import paths for LoadingState/ErrorState if they are default exports in your project)
import { CategoryBreakdown } from '@/components/analytics/CategoryBreakdown';
import { SpendingInsightCard } from '@/components/analytics/SpendingInsightCard';
import { AppHeader } from '@/components/common/AppHeader';
import { ErrorState } from '@/components/common/ErrorState'; // Adjust if default export
import { LoadingState } from '@/components/common/LoadingState'; // Adjust if default export
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { SummaryCard } from '@/components/common/SummaryCard';
import { NavigationButton } from '@/components/navigation/NavigationButton';

export default function AnalyticsScreen() {
  const { theme } = useTheme();
  
  // State
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('monthly');
  const [offset, setOffset] = useState(0);
  
  // Data
  const { summary, loading, error, refresh } = useAnalytics(period, offset);

  // Helper to format the Period Label
  const getPeriodLabel = () => {
    if (period === 'weekly') {
      if (offset === 0) return 'This Week';
      if (offset === -1) return 'Last Week';
      const { startIso, endIso } = getLocalWeekRange(new Date(), offset);
      const start = new Date(startIso);
      const end = new Date(endIso);
      return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
    } else {
      if (offset === 0) return 'This Month';
      if (offset === -1) return 'Last Month';
      const { startIso } = getLocalMonthRange(new Date(), offset);
      const start = new Date(startIso);
      return start.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
  };

  const handlePeriodChange = (newPeriod: 'weekly' | 'monthly') => {
    setPeriod(newPeriod);
    setOffset(0); // Always reset offset when switching period
  };

  return (
    <ScreenContainer scrollable>
      <AppHeader 
        title="Analytics" 
        showBack 
        onBackPress={() => router.back()} 
      />

      {loading && <LoadingState message="Analyzing your spending..." />}
      {error && <ErrorState message={error} onRetry={refresh} />}

      {!loading && !error && summary && (
        <View style={styles.content}>
          
          {/* 1. Segmented Control */}
          <View style={[styles.segmentedControl, { backgroundColor: theme.colors.soft }]}>
            <TouchableOpacity
              style={[
                styles.segmentButton,
                period === 'weekly' && { backgroundColor: theme.colors.card }
              ]}
              onPress={() => handlePeriodChange('weekly')}
            >
              <Text 
                maxFontSizeMultiplier={1.3}
                style={[
                  styles.segmentText, 
                  period === 'weekly' 
                    ? { color: theme.colors.text, fontWeight: '700' } 
                    : { color: theme.colors['textMuted'] }
                ]}
              >
                Weekly
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.segmentButton,
                period === 'monthly' && { backgroundColor: theme.colors.card }
              ]}
              onPress={() => handlePeriodChange('monthly')}
            >
              <Text 
                maxFontSizeMultiplier={1.3}
                style={[
                  styles.segmentText, 
                  period === 'monthly' 
                    ? { color: theme.colors.text, fontWeight: '700' } 
                    : { color: theme.colors['textMuted'] }
                ]}
              >
                Monthly
              </Text>
            </TouchableOpacity>
          </View>

          {/* 2. Period Selector Bar */}
          <View style={styles.periodSelector}>
            <NavigationButton
              glyph="<"
              accessibilityLabel="Previous period"
              variant="soft"
              onPress={() => setOffset((prev) => prev - 1)}
            />
            
            <Text 
              maxFontSizeMultiplier={1.3}
              style={[styles.periodLabel, { color: theme.colors.text }]}
            >
              {getPeriodLabel()}
            </Text>

            <NavigationButton
              glyph=">"
              accessibilityLabel="Next period"
              variant="soft"
              onPress={() => {
                if (offset < 0) {
                  setOffset((prev) => Math.min(0, prev + 1));
                }
              }}
            />
          </View>

          {/* 3. Total Spent Summary Card */}
          <SummaryCard 
            label={period === 'weekly' ? 'Weekly Total' : 'Monthly Total'} 
            amountKobo={summary.totalSpentKobo} 
          />

          {/* 4. Spending Breakdown Chart + Legend */}
          <View style={styles.sectionSpacing}>
            <CategoryBreakdown
              title={period === 'weekly' ? 'Weekly Spending Breakdown' : 'Monthly Spending Breakdown'}
              slices={summary.slices}
              layout="stacked"
              chartVariant="pie"
              chartSize={190}
              showSliceLabels={true}
              emptyMessage="Add a few expenses to see your breakdown."
            />
          </View>

          {/* 5. Two Insight Cards Side by Side */}
          <View style={styles.insightRow}>
            <SpendingInsightCard
              label="Highest Day"
              valueText={
                summary.highestDayLabel 
                  ? `${summary.highestDayLabel.split(' ')[0]} · ${formatNaira(summary.highestDayAmountKobo)}` 
                  : '—'
              }
              detail={summary.highestDayLabel ?? 'No spending in period'}
            />
            <View style={styles.insightGap} />
            <SpendingInsightCard
              label="Daily Average"
              amountKobo={summary.dailyAverageKobo}
              detail={period === 'weekly' ? 'Per day this week' : 'Per day this month'}
            />
          </View>

        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingBottom: 40,
    gap: 20, // Note: If you are on an older React Native version, replace this with margins on individual elements
  },
  segmentedControl: {
    flexDirection: 'row',
    borderRadius: 12, // Matching theme.radius.md roughly
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  segmentText: {
    fontSize: 14,
  },
  periodSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  periodLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  sectionSpacing: {
    marginTop: 4,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  insightGap: {
    width: 12,
  },
});