import type { TabBarItem } from '@/types';

export const MAIN_TABS: TabBarItem[] = [
  { name: 'index', label: 'Home' },
  { name: 'history', label: 'History' },
  { name: 'add-expense', label: 'Add', isCenterAction: true },
  { name: 'budgets', label: 'Budgets' },
  { name: 'settings', label: 'Settings' },
];
