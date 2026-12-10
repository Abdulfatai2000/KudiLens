import { expenseService, type SaveExpenseResult } from '@/services/expense.service';
import type {
  ExpenseFilter,
  ExpenseFormValues,
  ExpenseWithCategory,
} from '@/types';
import { ReactiveStore, emitDataChange } from './index';

export interface ExpenseStoreState {
  expenses: ExpenseWithCategory[];
  loading: boolean;
  error: string | null;
}

export const expenseStore = new ReactiveStore<ExpenseStoreState>({
  expenses: [],
  loading: false,
  error: null,
});

export async function loadExpensesStore(filter?: ExpenseFilter): Promise<void> {
  expenseStore.setState((prev) => ({ ...prev, loading: true, error: null }));
  try {
    const expenses = await expenseService.listExpenses(filter);
    expenseStore.setState({ expenses, loading: false, error: null });
  } catch (err) {
    expenseStore.setState((prev) => ({
      ...prev,
      loading: false,
      error: err instanceof Error ? err.message : 'Failed to load expenses.',
    }));
  }
}

export async function addExpenseAction(
  values: ExpenseFormValues
): Promise<SaveExpenseResult> {
  const result = await expenseService.addExpense(values);
  await loadExpensesStore();
  emitDataChange();
  return result;
}

export async function updateExpenseAction(
  id: string,
  patch: Partial<ExpenseFormValues>
): Promise<ExpenseWithCategory | null> {
  const updated = await expenseService.updateExpense(id, patch);
  await loadExpensesStore();
  emitDataChange();
  return updated;
}

export async function deleteExpenseAction(id: string): Promise<void> {
  await expenseService.deleteExpense(id);
  await loadExpensesStore();
  emitDataChange();
}
