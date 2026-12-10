import { useCallback, useEffect, useMemo, useState } from 'react';

import { expenseService } from '@/services/expense.service';
import { subscribeDataChanges } from '@/store';
import {
  addExpenseAction,
  deleteExpenseAction,
  expenseStore,
  loadExpensesStore,
  updateExpenseAction,
  type ExpenseStoreState,
} from '@/store/expense.store';
import type {
  ExpenseFilter,
  ExpenseFormValues,
  ExpenseWithCategory,
} from '@/types';
import { getLocalDayRange, getLocalWeekRange } from '@/utils/date';

export function useExpenses(filter?: ExpenseFilter) {
  const [state, setState] = useState<ExpenseStoreState>(() =>
    expenseStore.getState()
  );
  const [filteredExpenses, setFilteredExpenses] = useState<
    ExpenseWithCategory[]
  >([]);

  useEffect(() => {
    return expenseStore.subscribe(() => {
      setState(expenseStore.getState());
    });
  }, []);

  const applyFilter = useCallback(async () => {
    if (!filter) {
      setFilteredExpenses(state.expenses);
      return;
    }

    let list = [...state.expenses];
    if (filter.period === 'today') {
      const { startIso, endIso } = getLocalDayRange();
      list = list.filter(
        (item) => item.occurredAt >= startIso && item.occurredAt <= endIso
      );
    } else if (filter.period === 'week') {
      const { startIso, endIso } = getLocalWeekRange();
      list = list.filter(
        (item) => item.occurredAt >= startIso && item.occurredAt <= endIso
      );
    }

    if (filter.categoryId) {
      list = list.filter((item) => item.categoryId === filter.categoryId);
    }

    const q = filter.query?.trim().toLowerCase();
    if (q) {
      list = list.filter((item) => {
        const noteMatch = item.note.toLowerCase().includes(q);
        const catMatch = (item.category?.name ?? '').toLowerCase().includes(q);
        return noteMatch || catMatch;
      });
    }

    setFilteredExpenses(list);
  }, [filter, state.expenses]);

  useEffect(() => {
    void applyFilter();
  }, [applyFilter]);

  useEffect(() => {
    return subscribeDataChanges(() => {
      void loadExpensesStore();
    });
  }, []);

  const recentExpenses = useMemo(
    () => state.expenses.slice(0, 5),
    [state.expenses]
  );

  const refresh = useCallback(async () => {
    await loadExpensesStore();
  }, []);

  const addExpense = useCallback(async (values: ExpenseFormValues) => {
    return addExpenseAction(values);
  }, []);

  const updateExpense = useCallback(
    async (id: string, patch: Partial<ExpenseFormValues>) => {
      return updateExpenseAction(id, patch);
    },
    []
  );

  const deleteExpense = useCallback(async (id: string) => {
    await deleteExpenseAction(id);
  }, []);

  const getById = useCallback(async (id: string) => {
    return expenseService.getExpenseById(id);
  }, []);

  return {
    expenses: filter ? filteredExpenses : state.expenses,
    recentExpenses,
    loading: state.loading,
    error: state.error,
    refresh,
    addExpense,
    updateExpense,
    deleteExpense,
    getById,
  };
}
