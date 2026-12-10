export type CategoryIconName =
  | 'utensils'
  | 'bus'
  | 'wifi'
  | 'receipt'
  | 'shopping'
  | 'home'
  | 'heart'
  | 'gift'
  | 'bolt'
  | 'tag';

export interface Category {
  id: string;
  name: string;
  icon: CategoryIconName | string;
  color: string;
  monthlyBudgetKobo: number | null;
  isDefault: boolean;
}

export interface CategoryFormValues {
  name: string;
  icon: CategoryIconName | string;
  color: string;
  monthlyBudgetKobo: number | null;
}
