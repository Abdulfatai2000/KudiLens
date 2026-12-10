import type { SQLiteDatabase } from 'expo-sqlite';

import { DEFAULT_CATEGORIES } from '@/constants/categories';

/**
 * Seeds default Nigerian expense categories idempotently on first launch.
 */
export async function seedDefaultCategories(db: SQLiteDatabase): Promise<void> {
  for (const category of DEFAULT_CATEGORIES) {
    await db.runAsync(
      `INSERT OR IGNORE INTO categories (id, name, icon, color, monthly_budget_kobo, is_default)
       VALUES (?, ?, ?, ?, ?, ?)`,
      category.id,
      category.name,
      category.icon,
      category.color,
      category.monthlyBudgetKobo,
      category.isDefault ? 1 : 0
    );
  }
}
