import { categoryRepository } from './category.repository';
import { expenseRepository } from './expense.repository';
import { profileRepository } from './profile.repository';

export const budgetRepository = {
  async updateDailyLimit(dailyLimitKobo: number): Promise<void> {
    await profileRepository.updateProfile({
      dailyLimitKobo: Math.round(dailyLimitKobo),
    });
  },

  async updateCategoryBudget(
    categoryId: string,
    monthlyBudgetKobo: number | null
  ): Promise<void> {
    await categoryRepository.updateCategory(categoryId, {
      monthlyBudgetKobo:
        monthlyBudgetKobo !== null ? Math.round(monthlyBudgetKobo) : null,
    });
  },

  async getSpentForRange(startIso: string, endIso: string): Promise<number> {
    return expenseRepository.getTotalSpentBetween(startIso, endIso);
  },

  async getCategorySpentForRange(
    startIso: string,
    endIso: string
  ): Promise<{ categoryId: string; totalKobo: number }[]> {
    return expenseRepository.getCategoryTotalsBetween(startIso, endIso);
  },
};
