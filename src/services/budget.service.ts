import { budgetRepository } from '@/repositories/budget.repository';
import { categoryRepository } from '@/repositories/category.repository';
import { profileRepository } from '@/repositories/profile.repository';
import type { BudgetProgress } from '@/types';
import {
  calculateBudgetPercentage,
  calculateOverAmountKobo,
  getBudgetStatusLevel,
} from '@/utils/calculations';
import { getLocalDayRange, getLocalMonthRange } from '@/utils/date';

export const budgetService = {
  async getDailyBudgetProgress(
    reference: Date = new Date()
  ): Promise<BudgetProgress | null> {
    const profile = await profileRepository.getProfile();
    if (!profile) {
      return null;
    }
    const { startIso, endIso } = getLocalDayRange(reference);
    const spentKobo = await budgetRepository.getSpentForRange(startIso, endIso);
    const limitKobo = profile.dailyLimitKobo;
    const status = getBudgetStatusLevel(spentKobo, limitKobo);

    return {
      id: 'daily_limit',
      label: 'Daily Spending Limit',
      spentKobo,
      limitKobo,
      percentage: calculateBudgetPercentage(spentKobo, limitKobo),
      isWarning: status === 'warning',
      isExceeded: status === 'exceeded',
      overAmountKobo: calculateOverAmountKobo(spentKobo, limitKobo),
    };
  },

  async getCategoryBudgetsProgress(
    reference: Date = new Date()
  ): Promise<BudgetProgress[]> {
    const [categories, categoryTotals] = await Promise.all([
      categoryRepository.getAllCategories(),
      (() => {
        const { startIso, endIso } = getLocalMonthRange(reference);
        return budgetRepository.getCategorySpentForRange(startIso, endIso);
      })(),
    ]);

    const totalsMap = new Map(
      categoryTotals.map((item) => [item.categoryId, item.totalKobo])
    );

    return categories
      .filter((category) => (category.monthlyBudgetKobo ?? 0) > 0)
      .map((category) => {
        const spentKobo = totalsMap.get(category.id) ?? 0;
        const limitKobo = category.monthlyBudgetKobo ?? 0;
        const status = getBudgetStatusLevel(spentKobo, limitKobo);
        return {
          id: category.id,
          label: category.name,
          spentKobo,
          limitKobo,
          percentage: calculateBudgetPercentage(spentKobo, limitKobo),
          isWarning: status === 'warning',
          isExceeded: status === 'exceeded',
          overAmountKobo: calculateOverAmountKobo(spentKobo, limitKobo),
          color: category.color,
          icon: category.icon,
        };
      });
  },

  async updateDailyLimit(limitKobo: number): Promise<void> {
    if (limitKobo <= 0) {
      throw new Error('Daily limit must be greater than ₦0.');
    }
    await budgetRepository.updateDailyLimit(limitKobo);
  },

  async updateCategoryBudget(
    categoryId: string,
    monthlyBudgetKobo: number | null
  ): Promise<void> {
    if (monthlyBudgetKobo !== null && monthlyBudgetKobo < 0) {
      throw new Error('Budget limit cannot be negative.');
    }
    await budgetRepository.updateCategoryBudget(categoryId, monthlyBudgetKobo);
  },
};
