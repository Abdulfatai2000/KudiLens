import { useCallback, useEffect, useState } from 'react';

import type { SpendingChartSlice } from '@/components/analytics/SpendingChart';
import {
  analyticsService,
  type AnalyticsPeriod,
  type PeriodAnalyticsSummary,
} from '@/services/analytics.service';
import { subscribeDataChanges } from '@/store';

export function useAnalytics(
  period: AnalyticsPeriod = 'monthly',
  offset = 0
) {
  const [summary, setSummary] = useState<PeriodAnalyticsSummary>({
    period,
    totalSpentKobo: 0,
    dailyAverageKobo: 0,
    highestDayLabel: null,
    highestDayAmountKobo: 0,
    slices: [],
  });
  const [homeTotals, setHomeTotals] = useState<{
    todayTotalKobo: number;
    monthTotalKobo: number;
    monthlySlices: SpendingChartSlice[];
  }>({
    todayTotalKobo: 0,
    monthTotalKobo: 0,
    monthlySlices: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [periodData, homeData] = await Promise.all([
        analyticsService.getPeriodAnalytics(period, offset),
        analyticsService.getHomeTotals(),
      ]);
      setSummary(periodData);
      setHomeTotals(homeData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to compute analytics.'
      );
    } finally {
      setLoading(false);
    }
  }, [period, offset]);

  useEffect(() => {
    void refresh();
    return subscribeDataChanges(() => {
      void refresh();
    });
  }, [refresh]);

  return {
    summary,
    homeTotals,
    loading,
    error,
    refresh,
  };
}
