export type BudgetStatusLevel = 'normal' | 'warning' | 'exceeded';

export interface BudgetProgress {
  id: string;
  label: string;
  spentKobo: number;
  limitKobo: number;
  percentage: number;
  isWarning: boolean;
  isExceeded: boolean;
  overAmountKobo: number;
  color?: string;
  icon?: string;
}

export interface BudgetFormValues {
  limitKobo: number;
  categoryId?: string;
}
