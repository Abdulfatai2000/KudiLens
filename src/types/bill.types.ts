import type { Category } from './category.types';

export type BillFrequency = 'weekly' | 'monthly';

export interface RecurringBill {
  id: string;
  name: string;
  amountKobo: number;
  frequency: BillFrequency;
  nextDueAt: string;
  categoryId: string;
  remind: boolean;
  category?: Category;
}

export interface BillFormValues {
  name: string;
  amountKobo: number;
  frequency: BillFrequency;
  nextDueAt: string;
  categoryId: string;
  remind: boolean;
}
