import type { TransactionSection } from '@/components/expenses/TransactionList';
import type { ExpenseWithCategory } from '@/types';
import { formatDayHeading } from '@/utils/date';

export function groupExpensesByDay(
  items: ExpenseWithCategory[]
): TransactionSection[] {
  const groups = new Map<string, TransactionSection>();

  for (const item of items) {
    const d = new Date(item.occurredAt);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const existing = groups.get(key);

    if (existing) {
      existing.data.push(item);
    } else {
      groups.set(key, {
        title: formatDayHeading(d),
        data: [item],
      });
    }
  }

  return Array.from(groups.values());
}