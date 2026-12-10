import type { SpendingChartSlice } from '@/components/analytics/SpendingChart';
import { categoryRepository } from '@/repositories/category.repository';
import { expenseRepository } from '@/repositories/expense.repository';
import {
  formatDayHeading,
  getLocalDayRange,
  getLocalMonthRange,
  getLocalWeekRange,
} from '@/utils/date';

export type AnalyticsPeriod = 'weekly' | 'monthly';

export interface PeriodAnalyticsSummary {
  period: AnalyticsPeriod;
  totalSpentKobo: number;
  dailyAverageKobo: number;
  highestDayLabel: string | null;
  highestDayAmountKobo: number;
  slices: SpendingChartSlice[];
}

export const analyticsService = {
  async getHomeTotals(reference: Date = new Date()): Promise<{
    todayTotalKobo: number;
    monthTotalKobo: number;
    monthlySlices: SpendingChartSlice[];
  }> {
    const dayRange = getLocalDayRange(reference);
    const monthRange = getLocalMonthRange(reference);

    const [todayTotalKobo, monthTotalKobo, categoryTotals, categories] =
      await Promise.all([
        expenseRepository.getTotalSpentBetween(dayRange.startIso, dayRange.endIso),
        expenseRepository.getTotalSpentBetween(monthRange.startIso, monthRange.endIso),
        expenseRepository.getCategoryTotalsBetween(
          monthRange.startIso,
          monthRange.endIso
        ),
        categoryRepository.getAllCategories(),
      ]);

    const totalsMap = new Map(
      categoryTotals.map((item) => [item.categoryId, item.totalKobo])
    );

    const monthlySlices: SpendingChartSlice[] = categories
      .map((category) => ({
        id: category.id,
        label: category.name,
        amountKobo: totalsMap.get(category.id) ?? 0,
        color: category.color,
      }))
      .filter((slice) => slice.amountKobo > 0);

    return { todayTotalKobo, monthTotalKobo, monthlySlices };
  },

  async getPeriodAnalytics(
    period: AnalyticsPeriod,
    offset = 0,
    reference: Date = new Date()
  ): Promise<PeriodAnalyticsSummary> {
    const range =
      period === 'weekly'
        ? getLocalWeekRange(reference, offset)
        : getLocalMonthRange(reference, offset);

    const [expenses, categories] = await Promise.all([
      expenseRepository.getExpensesBetween(range.startIso, range.endIso),
      categoryRepository.getAllCategories(),
    ]);

    const totalSpentKobo = expenses.reduce((sum, e) => sum + e.amountKobo, 0);

    const byCategory = new Map<string, number>();
    const byDay = new Map<string, { totalKobo: number; date: Date }>();

    for (const expense of expenses) {
      byCategory.set(
        expense.categoryId,
        (byCategory.get(expense.categoryId) ?? 0) + expense.amountKobo
      );

      const d = new Date(expense.occurredAt);
      const dayKey = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const existingDay = byDay.get(dayKey);
      byDay.set(dayKey, {
        totalKobo: (existingDay?.totalKobo ?? 0) + expense.amountKobo,
        date: existingDay?.date ?? d,
      });
    }

    let highestDayLabel: string | null = null;
    let highestDayAmountKobo = 0;
    for (const entry of byDay.values()) {
      if (entry.totalKobo > highestDayAmountKobo) {
        highestDayAmountKobo = entry.totalKobo;
        highestDayLabel = formatDayHeading(entry.date, reference);
      }
    }

    const startDate = new Date(range.startIso);
    const endDate = new Date(range.endIso);
    const effectiveEnd = endDate > reference && offset === 0 ? reference : endDate;
    const daySpan = Math.max(
      1,
      Math.ceil((effectiveEnd.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
    );
    const dailyAverageKobo =
      totalSpentKobo > 0 ? Math.round(totalSpentKobo / daySpan) : 0;

    const slices: SpendingChartSlice[] = categories
      .map((category) => ({
        id: category.id,
        label: category.name,
        amountKobo: byCategory.get(category.id) ?? 0,
        color: category.color,
      }))
      .filter((slice) => slice.amountKobo > 0)
      .sort((a, b) => b.amountKobo - a.amountKobo);

    return {
      period,
      totalSpentKobo,
      dailyAverageKobo,
      highestDayLabel,
      highestDayAmountKobo,
      slices,
    };
  },
};
