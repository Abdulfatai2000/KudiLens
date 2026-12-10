import { budgetService } from '@/services/budget.service';
import type { BudgetProgress } from '@/types';
import { ReactiveStore, emitDataChange } from './index';

export interface BudgetStoreState {
  dailyBudget: BudgetProgress | null;
  categoryBudgets: BudgetProgress[];
  loading: boolean;
  error: string | null;
}

export const budgetStore = new ReactiveStore<BudgetStoreState>({
  dailyBudget: null,
  categoryBudgets: [],
  loading: false,
  error: null,
});

export async function loadBudgetsStore(): Promise<void> {
  budgetStore.setState((prev) => ({ ...prev, loading: true, error: null }));
  try {
    const [dailyBudget, categoryBudgets] = await Promise.all([
      budgetService.getDailyBudgetProgress(),
      budgetService.getCategoryBudgetsProgress(),
    ]);
    budgetStore.setState({
      dailyBudget,
      categoryBudgets,
      loading: false,
      error: null,
    });
  } catch (err) {
    budgetStore.setState((prev) => ({
      ...prev,
      loading: false,
      error: err instanceof Error ? err.message : 'Failed to load budgets.',
    }));
  }
}

export async function updateDailyLimitAction(limitKobo: number): Promise<void> {
  await budgetService.updateDailyLimit(limitKobo);
  await loadBudgetsStore();
  emitDataChange();
}

export async function updateCategoryBudgetAction(
  categoryId: string,
  monthlyBudgetKobo: number | null
): Promise<void> {
  await budgetService.updateCategoryBudget(categoryId, monthlyBudgetKobo);
  await loadBudgetsStore();
  emitDataChange();
}
