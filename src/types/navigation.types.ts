export type TabRouteName = 'index' | 'history' | 'add-expense' | 'budgets' | 'settings';

export interface TabBarItem {
  name: TabRouteName;
  label: string;
  isCenterAction?: boolean;
}
