import { CategoryColors } from '@/theme/colors';
import type { Category } from '@/types';

export const CUSTOM_CATEGORY_COLORS = [
  CategoryColors.food,
  CategoryColors.transport,
  CategoryColors.data,
  CategoryColors.misc,
  ...CategoryColors.customCycle,
] as const;

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat_food',
    name: 'Food',
    icon: 'utensils',
    color: CategoryColors.food,
    monthlyBudgetKobo: null,
    isDefault: true,
  },
  {
    id: 'cat_transport',
    name: 'Transport',
    icon: 'bus',
    color: CategoryColors.transport,
    monthlyBudgetKobo: null,
    isDefault: true,
  },
  {
    id: 'cat_data',
    name: 'Data',
    icon: 'wifi',
    color: CategoryColors.data,
    monthlyBudgetKobo: null,
    isDefault: true,
  },
  {
    id: 'cat_misc',
    name: 'Misc',
    icon: 'receipt',
    color: CategoryColors.misc,
    monthlyBudgetKobo: null,
    isDefault: true,
  },
];
