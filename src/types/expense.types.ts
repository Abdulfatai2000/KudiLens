import type { Category } from './category.types';

export interface Expense {
  id: string;
  amountKobo: number;
  categoryId: string;
  note: string;
  occurredAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseWithCategory extends Expense {
  category?: Category;
}

export interface ExpenseFormValues {
  amountKobo: number;
  categoryId: string;
  note: string;
  occurredAt: string;
}

export type ExpenseFilterPeriod = 'all' | 'today' | 'week';

export interface ExpenseFilter {
  query?: string;
  period?: ExpenseFilterPeriod;
  categoryId?: string | null;
}
