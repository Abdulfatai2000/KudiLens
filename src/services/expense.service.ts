import { expenseRepository } from '@/repositories/expense.repository';
import type {
  ExpenseFilter,
  ExpenseFormValues,
  ExpenseWithCategory,
} from '@/types';
import {
  getLocalDayRange,
  getLocalWeekRange,
  isSameLocalDay,
} from '@/utils/date';
import { validateNote, validatePositiveKobo } from '@/utils/validation';
import { budgetService } from './budget.service';

export interface SaveExpenseResult {
  expense: ExpenseWithCategory;
  dailyLimitExceeded: boolean;
  categoryBudgetExceeded: boolean;
}

export const expenseService = {
  async listExpenses(filter?: ExpenseFilter): Promise<ExpenseWithCategory[]> {
    let items: ExpenseWithCategory[];

    if (filter?.period === 'today') {
      const { startIso, endIso } = getLocalDayRange();
      items = await expenseRepository.getExpensesBetween(startIso, endIso);
    } else if (filter?.period === 'week') {
      const { startIso, endIso } = getLocalWeekRange();
      items = await expenseRepository.getExpensesBetween(startIso, endIso);
    } else {
      items = await expenseRepository.getAllExpenses();
    }

    if (filter?.categoryId) {
      items = items.filter((item) => item.categoryId === filter.categoryId);
    }

    const query = filter?.query?.trim().toLowerCase();
    if (query) {
      items = items.filter((item) => {
        const noteMatch = item.note.toLowerCase().includes(query);
        const categoryMatch = (item.category?.name ?? '')
          .toLowerCase()
          .includes(query);
        return noteMatch || categoryMatch;
      });
    }

    return items;
  },

  async getRecentExpenses(limit = 5): Promise<ExpenseWithCategory[]> {
    return expenseRepository.getRecentExpenses(limit);
  },

  async getExpenseById(id: string): Promise<ExpenseWithCategory | null> {
    return expenseRepository.getExpenseById(id);
  },

  async addExpense(values: ExpenseFormValues): Promise<SaveExpenseResult> {
    const amountError = validatePositiveKobo(values.amountKobo, 'Expense amount');
    if (amountError) {
      throw new Error(amountError);
    }
    const noteError = validateNote(values.note);
    if (noteError) {
      throw new Error(noteError);
    }

    const expense = await expenseRepository.createExpense(values);
    const expenseDate = new Date(expense.occurredAt);
    const isToday = isSameLocalDay(expenseDate, new Date());

    const [dailyProgress, categoryProgressList] = await Promise.all([
      isToday ? budgetService.getDailyBudgetProgress() : Promise.resolve(null),
      budgetService.getCategoryBudgetsProgress(expenseDate),
    ]);

    const categoryProgress = categoryProgressList.find(
      (item) => item.id === expense.categoryId
    );

    return {
      expense,
      dailyLimitExceeded: Boolean(dailyProgress?.isExceeded),
      categoryBudgetExceeded: Boolean(categoryProgress?.isExceeded),
    };
  },

  async updateExpense(
    id: string,
    patch: Partial<ExpenseFormValues>
  ): Promise<ExpenseWithCategory | null> {
    if (patch.amountKobo !== undefined) {
      const amountError = validatePositiveKobo(patch.amountKobo, 'Expense amount');
      if (amountError) {
        throw new Error(amountError);
      }
    }
    if (patch.note !== undefined) {
      const noteError = validateNote(patch.note);
      if (noteError) {
        throw new Error(noteError);
      }
    }
    return expenseRepository.updateExpense(id, patch);
  },

  async deleteExpense(id: string): Promise<void> {
    await expenseRepository.deleteExpense(id);
  },
};
