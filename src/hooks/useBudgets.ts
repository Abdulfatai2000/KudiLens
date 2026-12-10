import { useCallback, useEffect, useState } from 'react';

import { subscribeDataChanges } from '@/store';
import {
  budgetStore,
  loadBudgetsStore,
  updateCategoryBudgetAction,
  updateDailyLimitAction,
  type BudgetStoreState,
} from '@/store/budget.store';

export function useBudgets() {
  const [state, setState] = useState<BudgetStoreState>(() =>
    budgetStore.getState()
  );

  useEffect(() => {
    const unsubStore = budgetStore.subscribe(() => {
      setState(budgetStore.getState());
    });
    const unsubData = subscribeDataChanges(() => {
      void loadBudgetsStore();
    });
    return () => {
      unsubStore();
      unsubData();
    };
  }, []);

  const refresh = useCallback(async () => {
    await loadBudgetsStore();
  }, []);

  const updateDailyLimit = useCallback(async (limitKobo: number) => {
    await updateDailyLimitAction(limitKobo);
  }, []);

  const updateCategoryBudget = useCallback(
    async (categoryId: string, monthlyBudgetKobo: number | null) => {
      await updateCategoryBudgetAction(categoryId, monthlyBudgetKobo);
    },
    []
  );

  return {
    ...state,
    refresh,
    updateDailyLimit,
    updateCategoryBudget,
  };
}
